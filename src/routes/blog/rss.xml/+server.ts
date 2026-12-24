import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { listLivePosts } from '$lib/server/blog/posts';
import { renderRss } from '$lib/server/blog/rss';
import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function GET({ url }) {
	const [posts, siteSettings] = await Promise.all([
		listLivePosts(),
		db(
			getPrisma().siteSettings.findUnique({
				where: { userId: APP_USER_ID },
				select: { brandName: true, heroDescription: true }
			}),
			'blog.rss.siteSettings'
		)
	]);
	const siteName = siteSettings?.brandName || url.host;
	const xml = renderRss({
		title: `${siteName} Blog`,
		description: siteSettings?.heroDescription || `Posts from ${siteName}`,
		blogUrl: `${url.origin}/blog`,
		posts
	});
	return new Response(xml, {
		headers: { ...PUBLIC_CACHE_HEADERS, 'content-type': 'application/rss+xml; charset=utf-8' }
	});
}
