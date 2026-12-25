<script lang="ts">
	import NavBar from '$lib/components/common/nav-bar/nav-bar.svelte';
	import '@fontsource-variable/inter';
	import '@fontsource-variable/inter/wght-italic.css';
	import 'virtual:uno.css';
	import '../app.css';
	import '../markdown.css';
	import { ModeWatcher } from 'mode-watcher';
	import { TooltipProvider } from '$lib/components/ui/tooltip';
	import { page } from '$app/state';

	let { children, data } = $props();

	let siteName = $derived(data.siteSettings?.brandName || 'Portfolio');
	let description = $derived(
		page.data.metaDescription || data.siteSettings?.heroDescription || `${siteName} - portfolio website`
	);
</script>

<svelte:head>
	<meta name="description" content={description} />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:description" content={description} />
</svelte:head>

<ModeWatcher />
<TooltipProvider>
	<div class="flex min-h-screen w-full flex-col overflow-x-hidden">
		<NavBar siteSettings={data.siteSettings} />
		<main class="mt-[50px] flex flex-1 flex-col">{@render children()}</main>
	</div>
</TooltipProvider>
