import { extractOutlineDocId, fetchOutlineDocumentHtml } from './outline';
import { outlineConfig } from './outline-env';

/**
 * Starts fetching an Outline document for streaming to the client. Failures are
 * logged server-side and re-thrown so the page's `{#await}` still shows its
 * "failed to load" state.
 */
export function streamOutlineHtml(docUrl: string | null | undefined, label: string): Promise<string> | null {
	if (!docUrl) return null;
	return fetchOutlineDocumentHtml(extractOutlineDocId(docUrl), outlineConfig).catch((e) => {
		console.error(`[outline] ${label} failed:`, e);
		throw e;
	});
}
