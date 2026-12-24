<script lang="ts">
	import type { PostSummary } from '$lib/server/blog/posts';
	import { formatPostDate, href } from '$lib/utils';
	import { ellipsify } from '@riadh-adrani/utils';
	import Badge from '../ui/badge/badge.svelte';
	import { CardHeader } from '../ui/card';
	import CardContent from '../ui/card/card-content.svelte';
	import CardTitle from '../ui/card/card-title.svelte';
	import FancyCard from '../ui/card/fancy-card.svelte';
	import Icon from '../ui/icon/icon.svelte';
	import Muted from '../ui/typography/muted.svelte';

	let { post }: { post: PostSummary } = $props();
</script>

<FancyCard class="flex h-full flex-col" href={href(`/blog/${post.slug}`)}>
	{#if post.coverUrl}
		<img
			src={post.coverUrl}
			alt=""
			loading="lazy"
			class="aspect-[1.91/1] w-full rounded-t-lg object-cover"
		/>
	{/if}
	<CardHeader class="flex flex-col gap-2">
		<CardTitle class="leading-snug">{post.title}</CardTitle>
		<Muted className="flex flex-row items-center gap-2">
			<Icon icon="i-carbon-calendar" />
			<time datetime={post.publishedAt.toISOString()}>{formatPostDate(post.publishedAt)}</time>
		</Muted>
	</CardHeader>
	<CardContent class="flex flex-1 flex-col gap-4">
		{#if post.summary}
			<Muted>{ellipsify(post.summary, 160)}</Muted>
		{/if}
		{#if post.tags.length > 0}
			<div class="mt-auto flex flex-row flex-wrap gap-2">
				{#each post.tags as tag}
					<Badge variant="outline">{tag}</Badge>
				{/each}
			</div>
		{/if}
	</CardContent>
</FancyCard>
