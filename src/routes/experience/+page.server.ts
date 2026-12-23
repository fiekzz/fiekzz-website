import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load() {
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
			},
			cacheStrategy: CACHE
		}),
		'experience.list'
	);

	return { experience };
}
