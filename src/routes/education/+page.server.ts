import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ setHeaders }) {
	const education = await db(
		getPrisma().education.findMany({
			where: { userId: APP_USER_ID },
			include: { logo: true }
		}),
		'education.list'
	);

	setHeaders(PUBLIC_CACHE_HEADERS);

	return { education };
}
