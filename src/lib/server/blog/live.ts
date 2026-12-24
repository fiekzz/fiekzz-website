import { PostStatus } from '$lib/server/generated/prisma/enums';

type Visibility = { status: PostStatus; publishedAt: Date | null };

/** The editor's rule (ADR 0001, decision 7): a post is public once it is PUBLISHED and its publish time has come. */
export function isLive<T extends Visibility>(post: T, now: Date): post is T & { publishedAt: Date } {
	return post.status === PostStatus.PUBLISHED && post.publishedAt !== null && post.publishedAt <= now;
}
