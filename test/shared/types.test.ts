import {describe, expect, it} from 'vitest';
import {dateFromStringSchema} from '../../shared/src/types.ts';

describe('dateFromStringSchema', () => {
	it('parses a valid date string', () => {
		const date = dateFromStringSchema.parse('2025-11-02T22:33:14.000Z');

		expect(date).toBeInstanceOf(Date);
		expect(date.toISOString()).toBe('2025-11-02T22:33:14.000Z');
	});

	it('rejects an invalid date string', () => {
		expect(() => dateFromStringSchema.parse('not-a-date')).toThrow('Invalid date string');
	});
});
