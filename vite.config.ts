import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, type Plugin } from 'vite';
import UnoCSS from 'unocss/vite';
import path from 'node:path';

/**
 * The Prisma client (runtime "workerd") imports its query compiler as `*.wasm?module`.
 * Workers can't compile wasm from bytes, so in builds the import stays external and
 * wrangler bundles it as a compiled module. In dev (Node) we compile it ourselves.
 */
function wasmModule(): Plugin {
	let isBuild = false;
	return {
		name: 'wasm-module',
		enforce: 'pre',
		configResolved(config) {
			isBuild = config.command === 'build';
		},
		resolveId(id, importer) {
			if (!id.endsWith('.wasm?module') || !importer) return;
			const file = path.resolve(path.dirname(importer), id);
			return isBuild ? { id: file, external: 'absolute' } : file;
		},
		load(id) {
			if (!id.endsWith('.wasm?module')) return;
			const file = JSON.stringify(id.slice(0, -'?module'.length));
			return `import { readFileSync } from 'node:fs';\nexport default new WebAssembly.Module(readFileSync(${file}));`;
		}
	};
}

export default defineConfig({
	plugins: [wasmModule(), sveltekit(), UnoCSS()]
});
