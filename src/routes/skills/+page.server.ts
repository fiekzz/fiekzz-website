import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ setHeaders }) {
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
			}
		}),
		'skills.categories'
	);

	setHeaders(PUBLIC_CACHE_HEADERS);

	return { categories };
}
