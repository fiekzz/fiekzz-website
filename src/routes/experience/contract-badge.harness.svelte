<script lang="ts">
	// Test-only: the experience page inside the tooltip provider the root layout supplies.
	import { Tooltip } from 'bits-ui';
	import Page from './+page.svelte';

	let { data } = $props();
</script>

<Tooltip.Provider>
	<Page {data} />
</Tooltip.Provider>
