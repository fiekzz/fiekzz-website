<script lang="ts">
	import { page } from '$app/state';
	import PostCard from '$lib/components/blog/post-card.svelte';
	import EmptyResult from '$lib/components/common/empty-result/empty-result.svelte';
	import SearchPage from '$lib/components/common/search-page/search-page.svelte';
	import TitledPage from '$lib/components/common/titled-page/titled-page.svelte';
	import Icon from '$lib/components/ui/icon/icon.svelte';
	import Toggle from '$lib/components/ui/toggle/toggle.svelte';
	import Large from '$lib/components/ui/typography/large.svelte';
	import Muted from '$lib/components/ui/typography/muted.svelte';

	let { data } = $props();

	let search = $state('');
	let selectedTags: string[] = $state([]);

	let tags = $derived([...new Set(data.posts.flatMap((post) => post.tags))].sort());
	let result = $derived.by(() => {
		const query = search.trim().toLowerCase();
		return data.posts.filter((post) => {
			const tagged =
				selectedTags.length === 0 || post.tags.some((tag) => selectedTags.includes(tag));
			const searched =
				query.length === 0 ||
				[post.title, post.summary ?? '', ...post.tags].some((text) =>
					text.toLowerCase().includes(query)
				);
			return tagged && searched;
		});
	});
	let canonical = $derived(`${page.url.origin}${page.url.pathname}`);
	let documentTitle = $derived(`Blog — ${data.siteSettings?.brandName || page.url.host}`);
	let siteImage = $derived(data.siteSettings?.AppMedia?.mediaURL);

	const toggleTag = (tag: string) => {
		selectedTags = selectedTags.includes(tag)
			? selectedTags.filter((it) => it !== tag)
			: [...selectedTags, tag];
	};
</script>

<svelte:head>
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={documentTitle} />
	<meta property="og:url" content={canonical} />
	<meta name="twitter:card" content="summary" />
	{#if siteImage}
		<meta property="og:image" content={siteImage} />
	{/if}
</svelte:head>

{#if data.posts.length === 0}
	<TitledPage title="Blog" {documentTitle}>
		<div class="flex flex-1 flex-col items-center justify-center gap-2 text-center">
			<Icon className="text-3xl" icon="i-carbon-pen" />
			<Large>No posts yet</Large>
			<Muted>Nothing is published here yet. Check back soon.</Muted>
		</div>
	</TitledPage>
{:else}
	<SearchPage title="Blog" {documentTitle} onSearch={(query) => (search = query)}>
		<div class="flex flex-1 flex-col gap-8">
			{#if tags.length > 0}
				<div class="flex flex-row flex-wrap gap-2">
					{#each tags as tag (tag)}
						<Toggle
							pressed={selectedTags.includes(tag)}
							variant="outline"
							class="flex flex-row items-center gap-2 rounded-lg"
							onclick={() => toggleTag(tag)}
						>
							{#if selectedTags.includes(tag)}
								<Icon icon="i-carbon-close" />
							{/if}
							{tag}
						</Toggle>
					{/each}
				</div>
			{/if}
			{#if result.length === 0}
				<EmptyResult />
			{:else}
				<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
					{#each result as post (post.slug)}
						<PostCard {post} />
					{/each}
				</div>
			{/if}
		</div>
	</SearchPage>
{/if}
