<script lang="ts">
	import { SkillLogo } from '$lib/components/common/skill-logo';
	import Button from '$lib/components/ui/button/button.svelte';
	import { Tooltip, TooltipContent, TooltipTrigger } from '$lib/components/ui/tooltip';
	// import type { Skill } from '$lib/data/types';
	import { href } from '$lib/utils';
	// import { mode } from 'mode-watcher';

	interface ISkillBadge {
		id: string
		imageUrl: string
		name: string
		color?: string
	}

	// const { skill }: { skill: Skill } = $props();
	let { id, imageUrl, name, color }: ISkillBadge = $props()
</script>

<Tooltip delayDuration={100}>
	<TooltipTrigger class="group">
		<a href={href(`/skills/${id}`)}>
			<Button size="icon" variant="outline">
				<SkillLogo
					class="size-[18px] grayscale-[0.75] group-hover:grayscale-0"
					src={imageUrl}
					{name}
					{color}
					size={18}
				/>
			</Button>
		</a>
	</TooltipTrigger>
	<TooltipContent>{name}</TooltipContent>
</Tooltip>
