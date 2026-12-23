# fiekzz-website

Portfolio site built with SvelteKit 5 and deployed to Cloudflare Workers. One codebase serves two sites:

| Site | Branch |
| --- | --- |
| fiekzz.com | `fiekzz` |
| hidayahzai.fiekzz.com | `hidayahzai` |

`main` holds the shared code. Each site is deployed from its own branch, and the content shown on each site is selected by the `USERID` environment variable (every database row is filtered by `userId`).

## How it works

- Content (skills, projects, experience, education, resume, site settings, social links) is read from a shared Postgres database through Prisma (edge client) and Prisma Accelerate. The data is managed from a separate content editor app; this site is read-only.
- Long-form project, experience and education pages are written in Outline and rendered server-side (`src/lib/server/outline.ts`), then streamed to the page.
- Database calls have a 4s timeout; failures render a friendly error page and are logged to Workers logs.
- UI: Tailwind CSS, UnoCSS (Carbon icons), shadcn-svelte style components, `mode-watcher` for dark mode.

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Prisma Accelerate connection string for the shared Postgres |
| `USERID` | Id of the user whose content this deployment shows |
| `OUTLINE_API_URL` | Outline API base URL |
| `OUTLINE_API_TOKEN` | Outline API token |

Never commit values. For local development put them in `.env` (SvelteKit) or `.dev.vars` (`wrangler dev`); both are gitignored. In production they are Worker secrets.

## Local development

```sh
bun install            # or: npm ci
npx prisma generate    # generates the Prisma client
bun run dev            # or: npm run dev
```

Useful scripts: `npm run check` (svelte-check), `npm run build`, `npm run lint`, `npm run format`.

`vite build` does not need `DATABASE_URL`; the Prisma client is created lazily on first request.

## Deploy

Deploys run through Jenkins (see `Jenkinsfile`). Secrets live in Infisical and are synced to the Worker's runtime secrets before `wrangler deploy`, which runs the build configured in `wrangler.toml`. Merge shared changes to `main`, then merge `main` into the site branch(es) you want to release.
