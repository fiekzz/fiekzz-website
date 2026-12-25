import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchOutlineDocumentHtml } from './outline';

const config = { apiUrl: 'https://outline.test/api', apiKey: 'test-key' };

async function exportOf(html: string): Promise<string> {
	vi.stubGlobal(
		'fetch',
		vi.fn(async () => new Response(html, { headers: { 'content-type': 'text/html' } }))
	);
	return fetchOutlineDocumentHtml('doc', config);
}

afterEach(() => vi.unstubAllGlobals());

describe('fetchOutlineDocumentHtml Mermaid blocks', () => {
	it('keeps the mermaid class Outline puts on a diagram block', async () => {
		const html = await exportOf(
			'<div class="code-block" data-language="mermaidjs"><pre class="mermaid">flowchart LR\n  a --> b</pre></div>'
		);
		expect(html).toContain('<pre class="mermaid">flowchart LR\n  a --&gt; b</pre>');
	});

	it('leaves ordinary code blocks unmarked', async () => {
		const html = await exportOf(
			'<div class="code-block" data-language="yaml"><pre class="language-yaml"><code>min_instances: 1</code></pre></div>'
		);
		expect(html).toContain('<pre><code>min_instances: 1</code></pre>');
	});

	it('drops the mermaid class anywhere but a pre, and drops other classes on a pre', async () => {
		const html = await exportOf(
			'<div class="mermaid">graph TD</div><code class="mermaid">x</code><pre class="mermaid evil">y</pre>'
		);
		expect(html).toBe('<div>graph TD</div><code>x</code><pre class="mermaid">y</pre>');
	});
});
