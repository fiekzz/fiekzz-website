// Fetches the Infisical secrets once, with retries, then runs a command with
// them in its environment:
//
//     node ci/with-secrets.mjs -- bun run check
//     node ci/with-secrets.mjs            (fetch and count only)
//
// This replaces `infisical run -- <cmd>` in the Jenkinsfile. `infisical run`
// fetches and runs in one process, so a Jenkins retry() around it would also
// rerun a failed type check or `wrangler deploy`. Here only the fetch is
// retried: 5 attempts with waits of 5, 10, 20 and 30 s between them, the same
// schedule as the Infisical login stage. The command runs once, and its exit
// code is ours.
//
// The secrets travel through a pipe into this process's memory and then into
// the child's environment. They never touch disk. Infisical's stderr is never
// printed, because the CLI has written secret values to stderr before. On a
// failed attempt only the exit code, HTTP status and request ID are logged.
import { spawnSync } from 'node:child_process';

const DELAYS_S = [5, 10, 20, 30];
const ATTEMPTS = DELAYS_S.length + 1;

const { INFISICAL_PROJECT_ID, INFISICAL_ENV_SLUG, INFISICAL_SECRET_PATH, INFISICAL_API_URL } =
	process.env;
const exportArgs = [
	'export',
	`--projectId=${INFISICAL_PROJECT_ID}`,
	`--env=${INFISICAL_ENV_SLUG}`,
	`--path=${INFISICAL_SECRET_PATH}`,
	`--domain=${INFISICAL_API_URL}`,
	'--format=json',
	'--silent'
];

function fetchSecrets() {
	for (let attempt = 1; ; attempt++) {
		const res = spawnSync('infisical', exportArgs, {
			stdio: ['ignore', 'pipe', 'pipe'],
			encoding: 'utf8',
			maxBuffer: 16 * 1024 * 1024
		});
		let reason;
		if (res.status === 0) {
			// JSON.parse's error message quotes the input, so it must not escape.
			try {
				return JSON.parse(res.stdout);
			} catch {
				reason = 'output was not valid JSON';
			}
		} else {
			const err = `${res.error?.message ?? ''} ${res.stderr ?? ''}`;
			const status =
				err.match(/(?:response[ _]code|status[-_ ]?code)[=: ]*(\d{3})/i)?.[1] ?? 'unknown';
			const requestId = err.match(/\breq-[A-Za-z0-9]+/)?.[0] ?? 'none';
			reason = `exit ${res.status ?? res.signal ?? 'spawn error'}, HTTP status ${status}, request ${requestId}`;
		}
		console.error(`Infisical: secret fetch attempt ${attempt}/${ATTEMPTS} failed (${reason}).`);
		if (attempt === ATTEMPTS) process.exit(1);
		const delay = DELAYS_S[attempt - 1];
		console.error(`Infisical: retrying in ${delay} s.`);
		Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delay * 1000);
	}
}

const secrets = fetchSecrets();
console.error(
	`Infisical: resolved ${secrets.length} secret(s) from ${INFISICAL_ENV_SLUG}${INFISICAL_SECRET_PATH}`
);
if (secrets.length === 0) {
	console.error(
		"ERROR: no secrets resolved - check the machine identity's access to this project/environment."
	);
	process.exit(1);
}

const sep = process.argv.indexOf('--');
const [cmd, ...args] = sep === -1 ? [] : process.argv.slice(sep + 1);
if (!cmd) process.exit(0);

// Infisical values win over same-named Jenkins variables, as with `infisical run`.
const env = { ...process.env };
for (const { key, value } of secrets) env[key] = value;

const child = spawnSync(cmd, args, { stdio: 'inherit', env });
if (child.error) {
	console.error(`with-secrets: could not start ${cmd}: ${child.error.message}`);
	process.exit(127);
}
process.exit(child.status ?? 1);
