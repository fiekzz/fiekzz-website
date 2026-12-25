import { describe, expect, it } from 'vitest';
import { skillFallback } from './fallback';

describe('skillFallback', () => {
	it('uses first letters of two words', () => {
		expect(skillFallback('Spring Boot', '6DB33F').initials).toBe('SB');
		expect(skillFallback('Next.js', '000000').initials).toBe('NJ');
	});

	it('uses the first two letters of one word', () => {
		expect(skillFallback('Proxmox', 'E57000').initials).toBe('PR');
		expect(skillFallback('Go', '00ADD8').initials).toBe('GO');
		expect(skillFallback('C++', '00599C').initials).toBe('C+');
	});

	it('accepts colours with or without #, and falls back to grey', () => {
		expect(skillFallback('Go', '#00ADD8').bg).toBe('#00ADD8');
		expect(skillFallback('Go', '00ADD8').bg).toBe('#00ADD8');
		expect(skillFallback('Go', null).bg).toBe('#6b7280');
		expect(skillFallback('Go', 'nope').bg).toBe('#6b7280');
	});

	it('picks readable text on light and dark colours', () => {
		expect(skillFallback('X', 'FFFFFF').fg).toBe('#111827');
		expect(skillFallback('X', '000000').fg).toBe('#ffffff');
	});
});
