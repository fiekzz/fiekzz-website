import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load() {
	const categories = await db(
		getPrisma().skillsCategory.findMany({
			where: {
				userId: APP_USER_ID,
				Skills: { some: { id: { not: undefined } } }
			},
			include: {
				Skills: {
					include: {
						logo: true,
						markdown: true
					}
				}
			},
			cacheStrategy: CACHE
		}),
		'skills.categories'
	);

	return { categories };
}
