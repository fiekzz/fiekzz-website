# fiekzz-website

Portfolio site built with SvelteKit 5 and deployed to Cloudflare Workers. One codebase serves two sites:

| Site | Branch |
| --- | --- |
| fiekzz.com | `fiekzz` |
| hidayahzai.fiekzz.com | `hidayahzai` |

`main` holds the shared code. Each site is deployed from its own branch, and the content shown on each site is selected by the `USERID` environment variable (every database row is filtered by `userId`).

## How it works

- Content (skills, projects, experience, education, resume, site settings, social links) is read from a shared Postgres database through Prisma ORM and the Prisma Postgres serverless driver (`@prisma/adapter-ppg`, HTTP/WebSocket, no TCP). The data is managed from a separate content editor app; this site is read-only.
- Long-form project, experience and education pages are written in Outline and rendered server-side (`src/lib/server/outline.ts`), then streamed to the page.
- Database calls have a 4s timeout; failures render a friendly error page and are logged to Workers logs.
- There is no query cache. Successful page loads send `cache-control: public, max-age=60, s-maxage=300, stale-while-revalidate=600` instead (with `ssr = false` this applies to the `__data.json` responses).
- UI: Tailwind CSS, UnoCSS (Carbon icons), shadcn-svelte style components, `mode-watcher` for dark mode.

The [December 2026 technical write-up](https://outline.fiekzz.com/doc/fiekzzcom-hidayahzai-and-the-content-editor-how-they-work-after-december-2026-BB5dOD1oDE) explains how the sites, the content editor, and the deploy pipeline fit together, and why. It needs an Outline login.

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Direct Prisma Postgres URL: `postgres://USER:KEY@db.prisma.io:5432/postgres?sslmode=require`. The old `prisma+postgres://accelerate...` URL no longer works. |
| `USERID` | Id of the user whose content this deployment shows |
| `OUTLINE_API_URL` | Outline API base URL |
| `OUTLINE_API_TOKEN` | Outline API token |

Never commit values. For local development put them in `.env` (SvelteKit) or `.dev.vars` (`wrangler dev`); both are gitignored. In production they are Worker secrets.

## Local development

```sh
bun install            # or: npm ci
npx svelte-kit sync && npx prisma generate   # generates the Prisma client into src/lib/server/generated (gitignored)
bun run dev            # or: npm run dev
```

Useful scripts: `npm run check` (svelte-check), `npm run build`, `npm run lint`, `npm run format`.

`vite build` does not need `DATABASE_URL`; the Prisma client is created lazily on first request. `prisma generate` reads `tsconfig.json`, which extends `.svelte-kit/tsconfig.json`, so run `svelte-kit sync` first on a fresh clone.

## Deploy

Deploys run through Jenkins (see `Jenkinsfile`). Secrets live in Infisical and are synced to the Worker's runtime secrets before `wrangler deploy`, which runs the build configured in `wrangler.toml`. Every Infisical fetch goes through `ci/with-secrets.mjs`, which retries a failed fetch (5 attempts, 5, 10, 20, and 30 seconds apart) but runs the type check or deploy only once, and never writes a secret to disk. Merge shared changes to `main`, then merge `main` into the site branch(es) you want to release.

### Changing the database connection

The code only accepts the direct `postgres://` URL, and the old `prisma+postgres://` URL only works with the old code. Swap the secret and deploy together:

1. Merge the change.
2. Update `DATABASE_URL` in Infisical for both site projects (fiekzz.com and hidayahzai.fiekzz.com).
3. Run the Jenkins job for each site.

The live Worker only sees the new value after Jenkins syncs it in step 3, so step 2 alone breaks nothing. A deploy of the new code that runs before step 2 (for example a push to a site branch) will fail every database read until step 2 and a rerun.
