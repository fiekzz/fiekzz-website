import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { listLivePosts } from '$lib/server/blog/posts';

export async function load({ setHeaders }) {
	const posts = await listLivePosts();
	setHeaders(PUBLIC_CACHE_HEADERS);
	return { posts };
}
