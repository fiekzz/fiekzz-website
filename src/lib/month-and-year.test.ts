import { afterEach, describe, expect, it } from 'vitest';
import { getMonthAndYear } from './utils';

const originalTz = process.env.TZ;

afterEach(() => {
	if (originalTz === undefined) delete process.env.TZ;
	else process.env.TZ = originalTz;
});

// The editor saves a date as midnight in Malaysia, so 1 March is 29 February 16:00 UTC.
describe.each(['UTC', 'America/New_York', 'Asia/Kuala_Lumpur', 'Pacific/Auckland'])(
	'getMonthAndYear for a reader in %s',
	(timeZone) => {
		it('shows the month that was entered in the editor', () => {
			process.env.TZ = timeZone;
			expect(getMonthAndYear(new Date('2024-02-29T16:00:00Z'))).toBe('March 2024');
			expect(getMonthAndYear(new Date('2025-01-30T16:00:00Z'))).toBe('January 2025');
		});

		it('shows the right year for 1 January', () => {
			process.env.TZ = timeZone;
			expect(getMonthAndYear(new Date('2025-12-31T16:00:00Z'))).toBe('January 2026');
		});
	}
);

it('shows Present when there is no date', () => {
	expect(getMonthAndYear(undefined)).toBe('Present');
});
