<script lang="ts">
	import EmptyResult from '$lib/components/common/empty-result/empty-result.svelte';
	import TitledPage from '$lib/components/common/titled-page/titled-page.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import ResumeData from '$lib/data/resume';

	let { data } = $props();

	let resume = $derived(data.resume);
</script>

<TitledPage title={ResumeData.title}>
	{#if !resume}
		<EmptyResult />
	{:else}
		<a href={resume.AppMedia.mediaURL} class="mx-auto">
			<Button>Download</Button>
		</a>
		<iframe src={resume.AppMedia.mediaURL} class="h-[700px] w-full" title={resume.AppMedia.mediaName}
		></iframe>
	{/if}
</TitledPage>
