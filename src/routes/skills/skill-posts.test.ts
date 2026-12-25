import { describe, expect, it, vi } from 'vitest';

// The skill page load and the blog post functions, run against in-memory tables.
// The fake applies each `where` the way Prisma would for the operators these
// queries use: equality (an undefined value is no filter), `skills: { some }`
// and the unique `userId_slug` key.

type Row = Record<string, unknown>;

function matches(row: Row, where: Row = {}): boolean {
	return Object.entries(where).every(([key, want]) => {
		if (want === undefined) return true;
		if (key === 'userId_slug') return matches(row, want as Row);
		if (key === 'skills') {
			const { some } = want as { some: Row };
			return (row.skills as Row[]).some((skill) => matches(skill, some));
		}
		return row[key] === want;
	});
}

const SITE = 'site-user';
const PAST = new Date('2020-01-01T00:00:00Z');
const FUTURE = new Date('2999-01-01T00:00:00Z');

const go = { id: 'go', userId: SITE, name: 'Go', color: '00ADD8', logo: null };
const docker = {
	id: 'docker',
	userId: SITE,
	name: 'Docker',
	color: '2496ED',
	logo: { mediaURL: 'https://cdn.test/docker.svg' }
};
const unused = { id: 'unused', userId: SITE, name: 'Unused', color: '000000', logo: null };
const foreign = { id: 'foreign', userId: 'someone-else', name: 'A', color: '000000', logo: null };

const post = (slug: string, fields: Row = {}): Row => ({
	userId: SITE,
	slug,
	title: slug,
	summary: null,
	tags: [],
	status: 'PUBLISHED',
	publishedAt: PAST,
	updatedAt: PAST,
	bodyMarkdown: 'Hello',
	CoverImage: null,
	skills: [go],
	...fields
});

const posts: Row[] = [
	post('live', { skills: [go, foreign, docker] }),
	post('no-skills', { skills: [] }),
	post('other-skill', { skills: [docker] }),
	post('draft', { status: 'DRAFT' }),
	post('scheduled', { publishedAt: FUTURE }),
	post('archived', { status: 'ARCHIVED' }),
	post('other-site', { userId: 'someone-else' })
];

type SkillsArgs = { where?: Row; orderBy?: { name?: 'asc' } };

const fakePrisma = {
	post: {
		findMany: async ({ where }: { where: Row }) => posts.filter((row) => matches(row, where)),
		findUnique: async ({ where, select }: { where: Row; select: { skills?: SkillsArgs } }) => {
			const row = posts.find((row) => matches(row, where));
			if (!row) return null;
			const { skills: args, ...rest } = { ...row, skills: select.skills };
			if (!args) return rest;
			const skills = (row.skills as (typeof go)[]).filter((skill) => matches(skill, args.where));
			if (args.orderBy?.name === 'asc') skills.sort((a, b) => a.name.localeCompare(b.name));
			return { ...rest, skills };
		}
	},
	skills: {
		findFirst: async ({ where }: { where: Row }) =>
			[go, docker, unused, foreign].find((row) => matches(row, where)) ?? null
	},
	projects: { findMany: async () => [] },
	experience: { findMany: async () => [] }
};

vi.mock('$lib/utils/prisma-util', () => ({ getPrisma: () => fakePrisma }));
vi.mock('$lib/server/outline-env', () => ({ APP_USER_ID: SITE }));

const slugs = (rows: { slug: string }[]) => rows.map((row) => row.slug);

async function loadSkill(slug: string) {
	const { load } = await import('./[slug]/+page.server');
	const data = await load({ params: { slug }, setHeaders: vi.fn() } as never);
	return data as Exclude<typeof data, void>;
}

describe('/skills/[slug] posts', () => {
	it('lists only the live posts of this site that use the skill', async () => {
		expect(slugs((await loadSkill('go')).posts)).toEqual(['live']);
	});

	it('loads a skill that no post uses', async () => {
		const data = await loadSkill('unused');
		expect(data.skill.id).toBe('unused');
		expect(data.posts).toEqual([]);
	});
});

describe('listLivePosts', () => {
	it('without a skill, still returns posts that have no skills', async () => {
		const { listLivePosts } = await import('$lib/server/blog/posts');
		expect(slugs(await listLivePosts())).toEqual(['live', 'no-skills', 'other-skill']);
	});
});

describe('getLivePost skills', () => {
	it("returns this site's skills by name, and a null logo when there is none", async () => {
		const { getLivePost } = await import('$lib/server/blog/posts');
		expect((await getLivePost('live'))?.skills).toEqual([
			{ id: 'docker', name: 'Docker', color: '2496ED', logoUrl: 'https://cdn.test/docker.svg' },
			{ id: 'go', name: 'Go', color: '00ADD8', logoUrl: null }
		]);
	});

	it('returns an empty list for a post without skills', async () => {
		const { getLivePost } = await import('$lib/server/blog/posts');
		expect((await getLivePost('no-skills'))?.skills).toEqual([]);
	});
});
