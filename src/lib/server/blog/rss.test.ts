import { describe, expect, it } from 'vitest';
import { renderRss } from './rss';

const feed = {
	title: 'Fiekzz & friends',
	description: 'Notes',
	blogUrl: 'https://fiekzz.com/blog'
};

describe('renderRss', () => {
	it('lists each post with an absolute link, date, summary, and tags, escaping XML', () => {
		const xml = renderRss({
			...feed,
			posts: [
				{
					slug: 'hello',
					title: 'Tips <for> "Svelte" & Workers',
					summary: null,
					tags: ['c++', 'r&d'],
					publishedAt: new Date('2026-12-20T09:00:00Z'),
					coverUrl: null
				}
			]
		});
		expect(xml).toContain('<title>Fiekzz &amp; friends</title>');
		expect(xml).toContain('<title>Tips &lt;for&gt; &quot;Svelte&quot; &amp; Workers</title>');
		expect(xml).toContain('<link>https://fiekzz.com/blog/hello</link>');
		expect(xml).toContain('<guid isPermaLink="true">https://fiekzz.com/blog/hello</guid>');
		expect(xml).toContain('<pubDate>Sun, 20 Dec 2026 09:00:00 GMT</pubDate>');
		expect(xml).toContain('<category>r&amp;d</category>');
		expect(xml).not.toContain('<description></description>');
	});

	it('is a valid empty channel when nothing is published', () => {
		const xml = renderRss({ ...feed, posts: [] });
		expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
		expect(xml).toContain('<atom:link href="https://fiekzz.com/blog/rss.xml" rel="self"');
		expect(xml).not.toContain('<item>');
		expect(xml.trimEnd().endsWith('</channel></rss>')).toBe(true);
	});
});
