import { error } from '@sveltejs/kit';
import { streamOutlineHtml } from '$lib/server/outline-stream';
import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ params, setHeaders }) {
	const education = await db(
		getPrisma().education.findFirst({
			where: { id: params.slug, userId: APP_USER_ID },
			include: { logo: true }
		}),
		'education.detail'
	);

	if (!education) error(404, 'Not found');

	setHeaders(PUBLIC_CACHE_HEADERS);

	return {
		education,
		outlineHtml: streamOutlineHtml(education.outlineDocUrl, `education/${education.id}`)
	};
}
