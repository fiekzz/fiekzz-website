import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ setHeaders }) {
	const prisma = getPrisma();

	const [skills, socialLinks] = await Promise.all([
		db(
			prisma.skills.findMany({
				where: { userId: APP_USER_ID },
				include: { logo: true }
			}),
			'home.skills'
		),
		db(
			prisma.socialLinks.findMany({
				where: { userId: APP_USER_ID, enabled: true },
				include: { AppMedia: true }
			}),
			'home.socialLinks'
		)
	]);

	setHeaders(PUBLIC_CACHE_HEADERS);

	return { skills, socialLinks };
}
