<script lang="ts">
	import { page } from '$app/state';
	import BasePage from '$lib/components/common/base-page/base-page.svelte';
	import FancyBanner from '$lib/components/common/fancy-banner/fancy-banner.svelte';
	import { SkillLogo } from '$lib/components/common/skill-logo';
	import OutlineDocument from '$lib/components/OutlineDocument.svelte';
	import Badge from '$lib/components/ui/badge/badge.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import Icon from '$lib/components/ui/icon/icon.svelte';
	import Separator from '$lib/components/ui/separator/separator.svelte';
	import H1 from '$lib/components/ui/typography/h1.svelte';
	import Muted from '$lib/components/ui/typography/muted.svelte';
	import { formatPostDate, href } from '$lib/utils';

	let { data } = $props();

	let post = $derived(data.post);
	let canonical = $derived(`${page.url.origin}${page.url.pathname}`);
</script>

<svelte:head>
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={post.title} />
	<meta property="og:url" content={canonical} />
	<meta property="article:published_time" content={post.publishedAt.toISOString()} />
	<meta property="article:modified_time" content={post.updatedAt.toISOString()} />
	{#each post.tags as tag}
		<meta property="article:tag" content={tag} />
	{/each}
	{#if post.coverUrl}
		<meta property="og:image" content={post.coverUrl} />
		<meta name="twitter:card" content="summary_large_image" />
	{:else}
		<meta name="twitter:card" content="summary" />
	{/if}
</svelte:head>

<BasePage title={`${post.title} - Blog`}>
	<FancyBanner img={post.coverUrl ?? undefined}>
		<div class="flex w-full flex-col items-center justify-center gap-4">
			<H1>{post.title}</H1>
			{#if post.summary}
				<Muted>{post.summary}</Muted>
			{/if}
			<Muted>
				<time datetime={post.publishedAt.toISOString()}>{formatPostDate(post.publishedAt)}</time>
			</Muted>
			{#if post.tags.length > 0}
				<div class="flex flex-row flex-wrap justify-center gap-2">
					{#each post.tags as tag}
						<Badge variant="outline">{tag}</Badge>
					{/each}
				</div>
			{/if}
		</div>
	</FancyBanner>
	<Separator />
	<OutlineDocument html={post.html} />
	{#if post.skills.length > 0}
		<div class="flex flex-col gap-3 px-6 pb-8">
			<h2 class="text-[1.4rem] font-semibold">Skills</h2>
			<div class="flex flex-row flex-wrap gap-2">
				{#each post.skills as skill (skill.id)}
					<a href={href(`/skills/${skill.id}`)}>
						<Badge variant="outline" class="flex flex-row items-center justify-center gap-2">
							<span aria-hidden="true" class="inline-flex">
								<SkillLogo
									class="h-[20px] w-[20px]"
									src={skill.logoUrl}
									name={skill.name}
									color={skill.color}
									size={20}
								/>
							</span>
							<Muted>{skill.name}</Muted>
						</Badge>
					</a>
				{/each}
			</div>
		</div>
	{/if}
	<div class="px-6">
		<a href={href('/blog')}>
			<Button variant="ghost" class="flex flex-row items-center gap-2">
				<Icon icon="i-carbon-arrow-left" />
				All posts
			</Button>
		</a>
	</div>
</BasePage>
