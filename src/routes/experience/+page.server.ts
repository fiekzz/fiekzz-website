import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ setHeaders }) {
	const experience = await db(
		getPrisma().experience.findMany({
			where: { userId: APP_USER_ID },
			orderBy: { periodTo: 'desc' },
			include: {
				skills: {
					include: {
						logo: true,
						markdown: true,
						skillsCategory: true
					}
				},
				links: true,
				logo: true
			}
		}),
		'experience.list'
	);

	setHeaders(PUBLIC_CACHE_HEADERS);

	return { experience };
}
