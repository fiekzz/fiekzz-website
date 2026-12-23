import { APP_USER_ID } from '$lib/server/outline-env';
import { withTimeout } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load() {
	try {
		const siteSettings = await withTimeout(
			getPrisma().siteSettings.findUnique({
				where: { userId: APP_USER_ID },
				include: { AppMedia: true },
				cacheStrategy: CACHE
			}),
			'layout.siteSettings'
		);

		return { siteSettings };
	} catch (e) {
		// Site chrome degrades to defaults; pages themselves surface DB failures.
		console.error('[layout] siteSettings load failed:', e);
		return { siteSettings: null };
	}
}
