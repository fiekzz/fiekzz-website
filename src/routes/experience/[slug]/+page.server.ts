import { error } from '@sveltejs/kit';
import { streamOutlineHtml } from '$lib/server/outline-stream';
import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load({ params }) {
	const experience = await db(
		getPrisma().experience.findFirst({
			where: { id: params.slug, userId: APP_USER_ID },
			include: {
				logo: true,
				skills: { include: { logo: true } },
				links: true
			},
			cacheStrategy: CACHE
		}),
		'experience.detail'
	);

	if (!experience) error(404, 'Not found');

	return {
		experience,
		outlineHtml: streamOutlineHtml(experience.outlineDocUrl, `experience/${experience.id}`)
	};
}
