import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ setHeaders }) {
	const prisma = getPrisma();

	const [projects, skills] = await Promise.all([
		db(
			prisma.projects.findMany({
				where: { userId: APP_USER_ID, hiddenAt: null },
				include: {
					logo: true,
					skills: {
						include: {
							logo: true,
							skillsCategory: true,
							markdown: true
						}
					},
					links: true
				}
			}),
			'projects.list'
		),
		db(
			prisma.skills.findMany({
				where: { userId: APP_USER_ID },
				include: { markdown: true, logo: true }
			}),
			'projects.skills'
		)
	]);

	setHeaders(PUBLIC_CACHE_HEADERS);

	return { projects, skills };
}
