<script lang="ts">
	import EmptyResult from '$lib/components/common/empty-result/empty-result.svelte';
	import SearchPage from '$lib/components/common/search-page/search-page.svelte';
	import CardContent from '$lib/components/ui/card/card-content.svelte';
	import CardTitle from '$lib/components/ui/card/card-title.svelte';
	import FancyCard from '$lib/components/ui/card/fancy-card.svelte';
	import Separator from '$lib/components/ui/separator/separator.svelte';
	import Muted from '$lib/components/ui/typography/muted.svelte';
	import SkillsData from '$lib/data/skills';
	import { href } from '$lib/utils';

	let query = $state('');

	let { data } = $props();

	function onSearch(value: string) {
		query = value;
	}

	const categories = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return data.categories;
		return data.categories
			.map((category) => ({
				...category,
				Skills: category.Skills.filter((skill) => skill.name.toLowerCase().includes(q))
			}))
			.filter((category) => category.Skills.length > 0);
	});
</script>

<SearchPage title={SkillsData.title} {onSearch}>
	{#if categories.length === 0}
		<EmptyResult />
	{:else}
		<div class="mt-4 flex flex-col gap-14">
			{#each categories as category (category.id)}
				<div class="flex flex-col gap-6">
					<div class="flex flex-row items-center gap-2">
						<Separator class="w-[50px]" />
						<Muted>{category.name}</Muted>
						<Separator class="flex-1" />
					</div>
					<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
						{#each category.Skills as item (item.id)}
							<FancyCard
								bgImg={item.logo?.mediaURL || ''}
								color={item.color}
								href={href(`/skills/${item.id}`)}
							>
								<CardContent>
									<CardTitle>{item.name}</CardTitle>
								</CardContent>
							</FancyCard>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	{/if}
</SearchPage>
