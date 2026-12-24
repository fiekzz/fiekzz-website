import { Marked } from 'marked';

// Port of the editor's src/lib/markdown.ts (hidayahzai-content-editor). Post
// bodies are GFM without raw HTML. Rendering drops HTML, keeps only links with
// safe protocols, and keeps only https images. Change both copies together so
// the editor preview and the public sites render the same.

const ESCAPES: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;'
};

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => ESCAPES[char]);

function protocolOf(href: string): string | null {
	try {
		return new URL(href).protocol;
	} catch {
		return null;
	}
}

const isHttpsUrl = (href: string) => protocolOf(href) === 'https:';

function isSafeLink(href: string): boolean {
	if (href.startsWith('#') || (href.startsWith('/') && !href.startsWith('//'))) return true;
	return ['http:', 'https:', 'mailto:'].includes(protocolOf(href) ?? '');
}

const marked = new Marked({
	gfm: true,
	renderer: {
		html: () => '',
		link({ href, title, tokens }) {
			const text = this.parser.parseInline(tokens);
			if (!isSafeLink(href)) return text;
			const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
			return `<a href="${escapeHtml(href)}"${titleAttr} rel="noopener noreferrer">${text}</a>`;
		},
		image({ href, title, text }) {
			if (!isHttpsUrl(href)) return escapeHtml(text);
			const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
			return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${titleAttr} loading="lazy">`;
		}
	}
});

export function renderMarkdown(markdown: string): string {
	return marked.parse(markdown, { async: false });
}
