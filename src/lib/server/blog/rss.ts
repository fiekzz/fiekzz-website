import type { PostSummary } from './posts';

const XML_ESCAPES: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&apos;'
};

export const escapeXml = (text: string) => text.replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);

export type Feed = {
	title: string;
	description: string;
	/** Absolute URL of the blog list, without a trailing slash. */
	blogUrl: string;
	posts: PostSummary[];
};

function renderItem(post: PostSummary, blogUrl: string): string {
	const url = escapeXml(`${blogUrl}/${post.slug}`);
	return [
		'<item>',
		`<title>${escapeXml(post.title)}</title>`,
		`<link>${url}</link>`,
		`<guid isPermaLink="true">${url}</guid>`,
		`<pubDate>${post.publishedAt.toUTCString()}</pubDate>`,
		post.summary ? `<description>${escapeXml(post.summary)}</description>` : '',
		...post.tags.map((tag) => `<category>${escapeXml(tag)}</category>`),
		'</item>'
	].join('');
}

/** RSS 2.0 feed of the given posts. */
export function renderRss({ title, description, blogUrl, posts }: Feed): string {
	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
		`<title>${escapeXml(title)}</title>`,
		`<link>${escapeXml(blogUrl)}</link>`,
		`<description>${escapeXml(description)}</description>`,
		`<atom:link href="${escapeXml(`${blogUrl}/rss.xml`)}" rel="self" type="application/rss+xml"/>`,
		...posts.map((post) => renderItem(post, blogUrl)),
		'</channel></rss>'
	].join('\n');
}
