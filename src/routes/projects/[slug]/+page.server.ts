import { error } from '@sveltejs/kit';
import { streamOutlineHtml } from '$lib/server/outline-stream';
import { APP_USER_ID } from '$lib/server/outline-env';
import { db } from '$lib/server/with-timeout';
import { CACHE, getPrisma } from '$lib/utils/prisma-util';

export async function load({ params }) {
	const project = await db(
		getPrisma().projects.findFirst({
			where: { id: params.slug, userId: APP_USER_ID },
			include: {
				logo: true,
				skills: { include: { logo: true } },
				links: true
			},
			cacheStrategy: CACHE
		}),
		'projects.detail'
	);

	if (!project) error(404, 'Not found');

	return {
		project,
		outlineHtml: streamOutlineHtml(project.outlineDocUrl, `projects/${project.id}`)
	};
}
