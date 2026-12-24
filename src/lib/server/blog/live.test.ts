import { describe, expect, it } from 'vitest';
import { isLive } from './live';

const now = new Date('2026-12-24T12:00:00Z');
const past = new Date('2026-12-01T00:00:00Z');
const future = new Date('2027-01-01T00:00:00Z');

describe('isLive', () => {
	it.each([
		['published in the past', true, 'PUBLISHED', past],
		['published exactly now', true, 'PUBLISHED', now],
		['scheduled for the future', false, 'PUBLISHED', future],
		['published without a date', false, 'PUBLISHED', null],
		['a draft', false, 'DRAFT', past],
		['archived', false, 'ARCHIVED', past]
	] as const)('%s: live = %s', (_, expected, status, publishedAt) => {
		expect(isLive({ status, publishedAt }, now)).toBe(expected);
	});
});
