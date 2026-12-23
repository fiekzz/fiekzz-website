import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load() {
	const prisma = getPrisma();

	const [skills, socialLinks] = await Promise.all([
		db(
			prisma.skills.findMany({
				where: { userId: APP_USER_ID },
				include: { logo: true },
				cacheStrategy: CACHE
			}),
			'home.skills'
		),
		db(
			prisma.socialLinks.findMany({
				where: { userId: APP_USER_ID, enabled: true },
				include: { AppMedia: true },
				cacheStrategy: CACHE
			}),
			'home.socialLinks'
		)
	]);

	return { skills, socialLinks };
}
