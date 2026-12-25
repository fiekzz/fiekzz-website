import type { Prisma } from '$lib/server/generated/prisma/client';
import { PostStatus } from '$lib/server/generated/prisma/enums';
import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';
import { isLive } from './live';
import { renderMarkdown } from './markdown';

export type PostSummary = {
	slug: string;
	title: string;
	summary: string | null;
	tags: string[];
	publishedAt: Date;
	coverUrl: string | null;
};

export type PostSkill = { id: string; name: string; color: string; logoUrl: string | null };

export type PostDetail = PostSummary & { html: string; updatedAt: Date; skills: PostSkill[] };

const summaryFields = {
	slug: true,
	title: true,
	summary: true,
	tags: true,
	status: true,
	publishedAt: true,
	CoverImage: { select: { mediaURL: true } }
} satisfies Prisma.PostSelect;

type SummaryRow = Prisma.PostGetPayload<{ select: typeof summaryFields }> & { publishedAt: Date };

const toSummary = (row: SummaryRow): PostSummary => ({
	slug: row.slug,
	title: row.title,
	summary: row.summary,
	tags: row.tags,
	publishedAt: row.publishedAt,
	coverUrl: row.CoverImage?.mediaURL ?? null
});

/** This site's live posts, newest first. With a skillId, only those that use that skill. */
export async function listLivePosts({
	skillId,
	now = new Date()
}: { skillId?: string; now?: Date } = {}): Promise<PostSummary[]> {
	const rows = await db(
		getPrisma().post.findMany({
			where: {
				userId: APP_USER_ID,
				status: PostStatus.PUBLISHED,
				// `some: { id: undefined }` would drop every post that has no skills.
				...(skillId !== undefined && { skills: { some: { id: skillId } } })
			},
			orderBy: { publishedAt: 'desc' },
			select: summaryFields
		}),
		'blog.list'
	);
	return rows.filter((row) => isLive(row, now)).map(toSummary);
}

/** One live post of this site with its body rendered, or null if there is none. */
export async function getLivePost(slug: string, now = new Date()): Promise<PostDetail | null> {
	const row = await db(
		getPrisma().post.findUnique({
			where: { userId_slug: { userId: APP_USER_ID, slug } },
			select: {
				...summaryFields,
				bodyMarkdown: true,
				updatedAt: true,
				skills: {
					where: { userId: APP_USER_ID },
					orderBy: { name: 'asc' },
					select: { id: true, name: true, color: true, logo: { select: { mediaURL: true } } }
				}
			}
		}),
		'blog.detail'
	);
	if (!row || !isLive(row, now)) return null;
	return {
		...toSummary(row),
		html: renderMarkdown(row.bodyMarkdown),
		updatedAt: row.updatedAt,
		skills: row.skills.map(({ id, name, color, logo }) => ({
			id,
			name,
			color,
			logoUrl: logo?.mediaURL ?? null
		}))
	};
}
