import { error } from '@sveltejs/kit';
import { streamOutlineHtml } from '$lib/server/outline-stream';
import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ params, setHeaders }) {
	const experience = await db(
		getPrisma().experience.findFirst({
			where: { id: params.slug, userId: APP_USER_ID },
			include: {
				logo: true,
				skills: { include: { logo: true } },
				links: true
			}
		}),
		'experience.detail'
	);

	if (!experience) error(404, 'Not found');

	setHeaders(PUBLIC_CACHE_HEADERS);

	return {
		experience,
		outlineHtml: streamOutlineHtml(experience.outlineDocUrl, `experience/${experience.id}`)
	};
}
