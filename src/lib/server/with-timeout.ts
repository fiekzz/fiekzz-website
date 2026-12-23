import { error } from '@sveltejs/kit';

export const DB_TIMEOUT_MS = 4000;

/** Thrown by `withTimeout` when the wrapped promise does not settle in time. */
export class TimeoutError extends Error {
	readonly label: string;
	readonly timeoutMs: number;

	constructor(label: string, timeoutMs: number) {
		super(`${label} timed out after ${timeoutMs}ms`);
		this.name = 'TimeoutError';
		this.label = label;
		this.timeoutMs = timeoutMs;
	}
}

/** Races `promise` against a timer; rejects with `TimeoutError` if the timer wins. */
export async function withTimeout<T>(
	promise: PromiseLike<T>,
	label = 'operation',
	timeoutMs = DB_TIMEOUT_MS
): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timeout = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new TimeoutError(label, timeoutMs)), timeoutMs);
	});
	try {
		return await Promise.race([promise, timeout]);
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Runs a Prisma call with the DB timeout. Any failure (including timeout) is
 * logged and surfaced as a 503 so the error page renders instead of empty data.
 */
export async function db<T>(promise: PromiseLike<T>, label: string): Promise<T> {
	try {
		return await withTimeout(promise, label);
	} catch (e) {
		console.error(`[db] ${label} failed:`, e);
		error(503, 'Service temporarily unavailable');
	}
}
