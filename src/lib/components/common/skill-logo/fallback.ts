/** Placeholder look for a skill that has no logo: initials on the skill's colour. */
export function skillFallback(name: string, color?: string | null) {
	const words = name.trim().split(/[\s.\-_]+/).filter(Boolean);
	const initials =
		words.length > 1
			? words.slice(0, 2).map((w) => w[0]).join('')
			: (words[0] ?? '?').slice(0, 2);

	const hex = (color ?? '').replace(/^#/, '');
	const bg = /^[0-9a-f]{6}$/i.test(hex) ? `#${hex}` : '#6b7280';
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16));
	const fg = 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#111827' : '#ffffff';

	return { initials: initials.toUpperCase(), bg, fg };
}
