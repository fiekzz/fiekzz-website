import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Page from './contract-badge.harness.svelte';

const row = {
	id: 'exp-1',
	company: 'Acme',
	location: 'Kuala Lumpur',
	type: 'Software Development',
	name: 'Developer',
	shortDescription: '',
	color: '000000',
	periodFrom: new Date('2025-01-15'),
	periodTo: null,
	logo: null,
	skills: [],
	links: []
};

// The visible text of the experience list page, as a visitor first receives it.
function pageText(contract: string) {
	const { body } = render(Page, {
		props: { data: { experience: [{ ...row, contract }] } } as never
	});
	return body.replace(/<!--.*?-->/gs, '').replace(/<[^>]*>/g, '\n');
}

describe('experience list contract type badge', () => {
	// Stored values on the left, as the content editor writes them.
	it.each([
		['full-time', 'Full-time'],
		['part-time', 'Part-time'],
		['self-employed', 'Self-employed'],
		['freelance', 'Freelance'],
		['contract', 'Contract'],
		['internship', 'Internship']
	])('shows %s as %s', (stored, label) => {
		expect(pageText(stored)).toMatch(new RegExp(`^\\s*${label}\\s*$`, 'm'));
	});
});
