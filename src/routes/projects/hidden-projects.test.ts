import { beforeEach, describe, expect, it, vi } from 'vitest';

// The three public loads that read Projects, run against an in-memory table.
// The fake applies each `where` the way Postgres would for the operators these
// loads use: equality (null included) and `skills: { some }`.

type Row = Record<string, unknown>;

function matches(row: Row, where: Row): boolean {
	return Object.entries(where).every(([key, want]) => {
		if (key === 'skills') {
			const { some } = want as { some: Row };
			return (row.skills as Row[]).some((skill) => matches(skill, some));
		}
		return row[key] === want;
	});
}

const SITE = 'site-user';
const skill = { id: 'skill-1' };
const projects: Row[] = [
	{ id: 'visible', userId: SITE, hiddenAt: null, skills: [skill] },
	{ id: 'hidden', userId: SITE, hiddenAt: new Date('2026-12-24T00:00:00Z'), skills: [skill] },
	{ id: 'other-site', userId: 'someone-else', hiddenAt: null, skills: [skill] }
];

const fakePrisma = {
	projects: {
		findMany: async ({ where }: { where: Row }) => projects.filter((row) => matches(row, where)),
		findFirst: async ({ where }: { where: Row }) =>
			projects.find((row) => matches(row, where)) ?? null
	},
	skills: {
		findMany: async () => [skill],
		findFirst: async () => ({ ...skill, markdown: null })
	},
	experience: { findMany: async () => [] },
	post: { findMany: async () => [] }
};

vi.mock('$lib/utils/prisma-util', () => ({ getPrisma: () => fakePrisma }));
vi.mock('$lib/server/outline-env', () => ({ APP_USER_ID: SITE }));
vi.mock('$lib/server/outline-stream', () => ({ streamOutlineHtml: async () => '' }));

const ids = (rows: Row[]) => rows.map((row) => row.id);

describe('hidden projects stay off the public site', () => {
	let setHeaders: ReturnType<typeof vi.fn>;
	beforeEach(() => {
		setHeaders = vi.fn();
	});

	it("/projects lists only this site's visible projects", async () => {
		const { load } = await import('./+page.server');
		const data = await load({ setHeaders } as never);
		expect(ids(data.projects as Row[])).toEqual(['visible']);
	});

	it('/projects/[slug] returns a visible project', async () => {
		const { load } = await import('./[slug]/+page.server');
		const data = await load({ params: { slug: 'visible' }, setHeaders } as never);
		expect((data.project as Row).id).toBe('visible');
	});

	it('/projects/[slug] is a 404 for a hidden project, and nothing is cached', async () => {
		const { load } = await import('./[slug]/+page.server');
		await expect(load({ params: { slug: 'hidden' }, setHeaders } as never)).rejects.toMatchObject({
			status: 404
		});
		expect(setHeaders).not.toHaveBeenCalled();
	});

	it('/skills/[slug] lists only visible projects that use the skill', async () => {
		const { load } = await import('../skills/[slug]/+page.server');
		const data = await load({ params: { slug: skill.id }, setHeaders } as never);
		expect(ids(data.projects as Row[])).toEqual(['visible']);
	});
});
