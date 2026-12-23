import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load() {
	const resume = await db(
		getPrisma().resume.findFirst({
			where: { isActive: true, userId: APP_USER_ID },
			orderBy: { createdAt: 'desc' },
			include: { AppMedia: true },
			cacheStrategy: CACHE
		}),
		'resume.active'
	);

	return { resume };
}
