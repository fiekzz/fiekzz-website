import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ setHeaders }) {
	const resume = await db(
		getPrisma().resume.findFirst({
			where: { isActive: true, userId: APP_USER_ID },
			orderBy: { createdAt: 'desc' },
			include: { AppMedia: true }
		}),
		'resume.active'
	);

	setHeaders(PUBLIC_CACHE_HEADERS);

	return { resume };
}
