import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load() {
	const education = await db(
		getPrisma().education.findMany({
			where: { userId: APP_USER_ID },
			include: { logo: true },
			cacheStrategy: CACHE
		}),
		'education.list'
	);

	return { education };
}
