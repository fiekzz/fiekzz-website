<script lang="ts">
	import { skillFallback } from './fallback';

	interface Props {
		src?: string | null;
		name: string;
		color?: string | null;
		size: number;
		class?: string;
		loading?: 'lazy' | 'eager';
	}

	let { src, name, color, size, class: className = '', loading }: Props = $props();
	let failed = $state(false);
	let fallback = $derived(skillFallback(name, color));
</script>

{#if src && !failed}
	<img
		{src}
		alt={name}
		width={size}
		height={size}
		{loading}
		class={className}
		onerror={() => (failed = true)}
	/>
{:else}
	<span
		role="img"
		aria-label={name}
		class="inline-flex shrink-0 select-none items-center justify-center rounded-md font-semibold {className}"
		style="width:{size}px;height:{size}px;background:{fallback.bg};color:{fallback.fg};font-size:{Math.max(8, Math.round(size * 0.4))}px"
	>
		{fallback.initials}
	</span>
{/if}
