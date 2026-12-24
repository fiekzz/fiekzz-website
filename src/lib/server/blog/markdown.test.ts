import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
	it('renders GFM tables and strikethrough', () => {
		const html = renderMarkdown('| a | b |\n| - | - |\n| 1 | 2 |\n\n~~old~~');
		expect(html).toContain('<table>');
		expect(html).toContain('<td>1</td>');
		expect(html).toContain('<del>old</del>');
	});

	it('drops raw HTML, block and inline, but keeps the text around it', () => {
		const html = renderMarkdown(
			'<script>alert(1)</script>\n\nHello <b onclick="steal()">bold</b> world\n\n<iframe src="https://evil.test"></iframe>'
		);
		expect(html).not.toMatch(/<script|<b |<iframe|onclick/);
		expect(html).toContain('Hello bold world');
	});

	it('escapes HTML inside code', () => {
		expect(renderMarkdown('`<img src=x onerror=alert(1)>`')).toContain(
			'<code>&lt;img src=x onerror=alert(1)&gt;</code>'
		);
	});

	it.each([
		['https://example.com', 'https://example.com'],
		['http://example.com', 'http://example.com'],
		['mailto:me@example.com', 'mailto:me@example.com'],
		['/projects', '/projects'],
		['#intro', '#intro']
	])('keeps a link to %s', (target, href) => {
		expect(renderMarkdown(`[go](${target})`)).toContain(
			`<a href="${href}" rel="noopener noreferrer">go</a>`
		);
	});

	it.each(['javascript:alert(1)', 'data:text/html,hi', '//evil.test/path', 'vbscript:msgbox(1)'])(
		'turns a link to %s into plain text',
		(target) => {
			const html = renderMarkdown(`[go](${target})`);
			expect(html).not.toContain('<a');
			expect(html).toContain('go');
		}
	);

	it('escapes quotes in link titles', () => {
		expect(renderMarkdown('[go](https://example.com "say \\"hi\\"")')).toContain(
			'title="say &quot;hi&quot;"'
		);
	});

	it('keeps https images, lazy-loaded, with escaped alt text', () => {
		expect(renderMarkdown('![a "cat" & dog](https://cdn.example.com/cat.png)')).toContain(
			'<img src="https://cdn.example.com/cat.png" alt="a &quot;cat&quot; &amp; dog" loading="lazy">'
		);
	});

	it.each(['http://cdn.example.com/cat.png', 'data:image/png;base64,AAAA', 'javascript:alert(1)', '/cat.png'])(
		'shows only the alt text for an image from %s',
		(src) => {
			const html = renderMarkdown(`![a cat](${src})`);
			expect(html).not.toContain('<img');
			expect(html).toContain('a cat');
		}
	);
});
