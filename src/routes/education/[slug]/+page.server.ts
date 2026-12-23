import { error } from '@sveltejs/kit';
import { streamOutlineHtml } from '$lib/server/outline-stream';
import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load({ params }) {
	const education = await db(
		getPrisma().education.findFirst({
			where: { id: params.slug, userId: APP_USER_ID },
			include: { logo: true },
			cacheStrategy: CACHE
		}),
		'education.detail'
	);

	if (!education) error(404, 'Not found');

	return {
		education,
		outlineHtml: streamOutlineHtml(education.outlineDocUrl, `education/${education.id}`)
	};
}
