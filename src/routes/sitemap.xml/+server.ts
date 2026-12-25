import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { listLivePosts } from '$lib/server/blog/posts';
import { escapeXml } from '$lib/server/blog/rss';
import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

const STATIC_PATHS = ['/', '/projects', '/skills', '/blog'];

export async function GET({ url }) {
	const [projects, posts] = await Promise.all([
		db(
			getPrisma().projects.findMany({
				where: { userId: APP_USER_ID, hiddenAt: null },
				select: { id: true }
			}),
			'sitemap.projects'
		),
		listLivePosts()
	]);

	const paths = [
		...STATIC_PATHS,
		...projects.map((project) => `/projects/${project.id}`),
		...posts.map((post) => `/blog/${post.slug}`)
	];
	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...paths.map((path) => `<url><loc>${escapeXml(url.origin + path)}</loc></url>`),
		'</urlset>'
	].join('');

	return new Response(xml, {
		headers: { ...PUBLIC_CACHE_HEADERS, 'content-type': 'application/xml; charset=utf-8' }
	});
}
