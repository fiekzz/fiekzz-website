<script lang="ts">
	import { page } from '$app/state';
	import BasePage from '$lib/components/common/base-page/base-page.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import Icon from '$lib/components/ui/icon/icon.svelte';
	import Large from '$lib/components/ui/typography/large.svelte';
	import Muted from '$lib/components/ui/typography/muted.svelte';
	import { href } from '$lib/utils';

	let notFound = $derived(page.status === 404);
</script>

<BasePage title={notFound ? 'Not found' : 'Something went wrong'}>
	<div class="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
		<Icon className="text-3xl" icon="i-carbon-ai-status-failed" />
		<Large>{notFound ? 'Page not found' : 'Temporarily unavailable'}</Large>
		<Muted>
			{notFound
				? 'The page you are looking for does not exist.'
				: 'We could not load this page right now. Please try again in a moment.'}
		</Muted>
		<div class="mt-2 flex flex-row gap-2">
			{#if !notFound}
				<Button on:click={() => location.reload()}>Try again</Button>
			{/if}
			<a href={href('/')}>
				<Button variant="outline">Go home</Button>
			</a>
		</div>
	</div>
</BasePage>
