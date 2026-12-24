import { error } from '@sveltejs/kit';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { getLivePost } from '$lib/server/blog/posts';

export async function load({ params, setHeaders }) {
	const post = await getLivePost(params.slug);
	if (!post) error(404, 'Not found');
	setHeaders(PUBLIC_CACHE_HEADERS);
	return { post, metaDescription: post.summary ?? undefined };
}
