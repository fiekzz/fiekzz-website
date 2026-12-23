import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load() {
	const prisma = getPrisma();

	const [projects, skills] = await Promise.all([
		db(
			prisma.projects.findMany({
				where: { userId: APP_USER_ID },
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
				},
				cacheStrategy: CACHE
			}),
			'projects.list'
		),
		db(
			prisma.skills.findMany({
				where: { userId: APP_USER_ID },
				include: { markdown: true, logo: true },
				cacheStrategy: CACHE
			}),
			'projects.skills'
		)
	]);

	return { projects, skills };
}
