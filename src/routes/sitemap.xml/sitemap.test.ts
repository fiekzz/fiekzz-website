import { describe, expect, it, vi } from 'vitest';

// /sitemap.xml against in-memory tables, filtered the way Postgres applies each `where`.

type Row = Record<string, unknown>;
const matches = (row: Row, where: Row) =>
	Object.entries(where).every(([key, want]) => row[key] === want);

const SITE = 'site-user';
const projects: Row[] = [
	{ id: 'visible', userId: SITE, hiddenAt: null },
	{ id: 'hidden', userId: SITE, hiddenAt: new Date('2026-12-24T00:00:00Z') },
	{ id: 'other-site', userId: 'someone-else', hiddenAt: null }
];
const posts: Row[] = [
	{
		slug: 'live',
		userId: SITE,
		status: 'PUBLISHED',
		publishedAt: new Date('2026-12-01T00:00:00Z')
	},
	{
		slug: 'scheduled',
		userId: SITE,
		status: 'PUBLISHED',
		publishedAt: new Date('2999-01-01T00:00:00Z')
	},
	{ slug: 'draft', userId: SITE, status: 'DRAFT', publishedAt: null },
	{
		slug: 'other-site-post',
		userId: 'someone-else',
		status: 'PUBLISHED',
		publishedAt: new Date('2026-12-01T00:00:00Z')
	}
].map((post) => ({ title: post.slug, summary: null, tags: [], CoverImage: null, ...post }));

const fakePrisma = {
	projects: {
		findMany: async ({ where }: { where: Row }) => projects.filter((row) => matches(row, where))
	},
	post: {
		findMany: async ({ where }: { where: Row }) => posts.filter((row) => matches(row, where))
	}
};

vi.mock('$lib/utils/prisma-util', () => ({ getPrisma: () => fakePrisma }));
vi.mock('$lib/server/outline-env', () => ({ APP_USER_ID: SITE }));

describe('/sitemap.xml', () => {
	it("lists the site's pages, its visible projects, and its live posts only", async () => {
		const { GET } = await import('./+server');
		const response = await GET({ url: new URL('https://fiekzz.com/sitemap.xml') } as never);
		const locs = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

		expect(response.headers.get('content-type')).toBe('application/xml; charset=utf-8');
		expect(response.headers.get('cache-control')).toContain('s-maxage');
		expect(locs).toEqual([
			'https://fiekzz.com/',
			'https://fiekzz.com/projects',
			'https://fiekzz.com/skills',
			'https://fiekzz.com/blog',
			'https://fiekzz.com/projects/visible',
			'https://fiekzz.com/blog/live'
		]);
	});
});
