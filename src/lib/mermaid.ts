import { mode } from 'mode-watcher';

/**
 * Outline exports a Mermaid code block as `<pre class="mermaid">source</pre>`,
 * and the server sanitizer keeps that one class (see SANITIZE_OPTIONS in
 * $lib/server/outline.ts), so this is all it takes to find a diagram.
 */
export const MERMAID_SELECTOR = 'pre.mermaid';

/**
 * Mermaid draws an SVG that shrinks to fit its box. Below this share of its
 * drawn width the labels get too small to read, so the box scrolls instead.
 */
const MIN_SCALE = 0.75;

let nextId = 0;

/**
 * Svelte action that draws each Mermaid block inside `node` as an SVG, in the
 * site's current light or dark theme, and redraws it when the theme changes.
 * Mermaid is imported only when the node holds a diagram. A block Mermaid
 * cannot parse keeps its original <pre>.
 */
export function renderMermaid(node: HTMLElement) {
	const blocks = Array.from(node.querySelectorAll<HTMLPreElement>(MERMAID_SELECTOR), (pre) => ({
		pre,
		source: pre.textContent ?? '',
		figure: null as HTMLDivElement | null
	}));
	if (!blocks.length) return;

	const loaded = import('mermaid').then(({ default: mermaid }) => {
		mermaid.initialize({ startOnLoad: false, securityLevel: 'strict' });
		return mermaid;
	});

	let latest = 0;
	const unsubscribe = mode.subscribe(async (current) => {
		const run = ++latest;
		const dark = current ? current === 'dark' : document.documentElement.classList.contains('dark');
		const mermaid = await loaded;
		for (const block of blocks) {
			try {
				const { svg, width } = await mermaid.render(`mermaid-${nextId++}`, block.source, {
					config: { theme: dark ? 'dark' : 'default' }
				});
				if (run !== latest) return;
				if (!block.figure) {
					block.figure = document.createElement('div');
					block.figure.className = 'mermaid-diagram';
					block.pre.after(block.figure);
				}
				block.figure.innerHTML = svg;
				block.figure.querySelector('svg')?.style.setProperty('min-width', `${Math.round(width * MIN_SCALE)}px`);
				block.pre.hidden = true;
			} catch (e) {
				console.warn('[mermaid] diagram left as text:', e);
			}
		}
	});

	return { destroy: unsubscribe };
}
