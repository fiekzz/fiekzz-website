<script lang="ts">
	import { href } from '$lib/utils';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="alternate" type="application/rss+xml" title="Blog" href={href('/blog/rss.xml')} />
</svelte:head>

{@render children()}
