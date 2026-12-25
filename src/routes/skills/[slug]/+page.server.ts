import { error } from '@sveltejs/kit';
import { MarkdownContent } from '$lib/data/md/markdown-content.js';
import { listLivePosts } from '$lib/server/blog/posts';
import { APP_USER_ID } from '$lib/server/outline-env';
import { PUBLIC_CACHE_HEADERS } from '$lib/server/cache-headers';
import { db } from '$lib/server/with-timeout';
import { getPrisma } from '$lib/utils/prisma-util';

export async function load({ params, setHeaders }) {
	const prisma = getPrisma();
	const skillId = params.slug;

	const [skill, experiences, projects, posts] = await Promise.all([
		db(
			prisma.skills.findFirst({
				where: { id: skillId, userId: APP_USER_ID },
				include: { markdown: true, logo: true, skillsCategory: true }
			}),
			'skills.detail'
		),
		db(
			prisma.experience.findMany({
				where: { userId: APP_USER_ID, skills: { some: { id: skillId } } },
				include: { skills: { include: { logo: true } }, logo: true }
			}),
			'skills.experiences'
		),
		db(
			prisma.projects.findMany({
				where: { userId: APP_USER_ID, hiddenAt: null, skills: { some: { id: skillId } } },
				include: { skills: { include: { logo: true } }, logo: true }
			}),
			'skills.projects'
		),
		listLivePosts({ skillId })
	]);

	if (!skill) error(404, 'Not found');

	const url = skill.markdown?.mediaURL;
	const markdownContent = url ? ((await new MarkdownContent(url).getContent()) ?? null) : null;

	setHeaders(PUBLIC_CACHE_HEADERS);

	return { skill, markdownContent, experiences, projects, posts };
}
