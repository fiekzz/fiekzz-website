import { error } from '@sveltejs/kit';
import { streamOutlineHtml } from '$lib/server/outline-stream';
import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ params, setHeaders }) {
	const project = await db(
		getPrisma().projects.findFirst({
			where: { id: params.slug, userId: APP_USER_ID, hiddenAt: null },
			include: {
				logo: true,
				skills: { include: { logo: true } },
				links: true
			}
		}),
		'projects.detail'
	);

	if (!project) error(404, 'Not found');

	setHeaders(PUBLIC_CACHE_HEADERS);

	return {
		project,
		outlineHtml: streamOutlineHtml(project.outlineDocUrl, `projects/${project.id}`)
	};
}
