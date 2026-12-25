<script lang="ts">
	import Assets from '$lib/data/assets';
	import type { Asset, Experience } from '$lib/data/types';
	import { computeExactDuration, getMonthAndYear, href } from '$lib/utils';
	import { ellipsify } from '@riadh-adrani/utils';
	import SkillBadge from '../common/skill-badge/skill-badge.svelte';
	import { Avatar, AvatarFallback } from '../ui/avatar';
	import AvatarImage from '../ui/avatar/avatar-image.svelte';
	import { Badge } from '../ui/badge';
	import { CardContent, CardTitle } from '../ui/card';
	import FancyCard from '../ui/card/fancy-card.svelte';
	import Icon from '../ui/icon/icon.svelte';
	import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
	import Muted from '../ui/typography/muted.svelte';

	const { it }: { it: Experience } = $props();

	const exactDuration = computeExactDuration(it.period.from, it.period.to);

	let from = $derived(getMonthAndYear(it.period.from));
	let to = $derived(getMonthAndYear(it.period.to));

	let period = $derived(`${from} - ${to}`);

	let badges = $derived([
		{ label: it.company, icon: 'i-carbon-building', tooltip: 'Company' },
		{ label: it.location, icon: 'i-carbon-location', tooltip: 'Location' },
		{ label: it.contract, icon: 'i-carbon-hourglass', tooltip: 'Contract Type' }
	] as const);

	function logoUrl(logo: Asset | string): string {
		return logo as string;
	}
</script>

<FancyCard color={it.color} href={href(`/experience/${it.slug}`)}>
	<CardContent class="flex flex-col gap-8 sm:flex-row">
		<Avatar>
			<AvatarFallback>
				<img src={Assets.Unknown.light} alt={it.name} />
			</AvatarFallback>
			<AvatarImage src={logoUrl(it.logo)} />
		</Avatar>
		<div class="flex flex-col gap-4">
			<CardTitle>{it.name}</CardTitle>
			<div class="flex flex-row flex-wrap gap-1">
				{#each badges as badge (badge.icon)}
					<Tooltip delayDuration={300}>
						<TooltipTrigger>
							<Badge variant="secondary" class="flex flex-row items-center gap-1">
								<Icon icon={badge.icon} />
								{badge.label}
							</Badge>
						</TooltipTrigger>
						<TooltipContent>{badge.tooltip}</TooltipContent>
					</Tooltip>
				{/each}
			</div>
			<Tooltip delayDuration={300}>
				<TooltipTrigger>
					<Muted className="flex flex-row items-center gap-2">
						<Icon icon="i-carbon-calendar" />
						<div>{period}</div>
					</Muted>
				</TooltipTrigger>
				<TooltipContent>Date range</TooltipContent>
			</Tooltip>
			<Tooltip delayDuration={300}>
				<TooltipTrigger>
					<Muted className="flex flex-row items-center gap-2">
						<Icon icon="i-carbon-time" />
						<div>{exactDuration}</div>
					</Muted>
				</TooltipTrigger>
				<TooltipContent side="bottom">Exact duration</TooltipContent>
			</Tooltip>
			<div class="py-2 text-sm text-muted-foreground">{ellipsify(it.shortDescription, 150)}</div>
			<div class="flex flex-row flex-wrap gap-2">
				{#each it.skills as skill (skill.slug)}
					<SkillBadge id={skill.slug} name={skill.name} imageUrl={logoUrl(skill.logo)} color={skill.color} />
				{/each}
			</div>
		</div>
	</CardContent>
</FancyCard>
