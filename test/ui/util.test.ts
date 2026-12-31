import {describe, expect, it} from 'vitest';
import {errorToString, formatDate, parseDockerDate, sortByStringProp, zDockerDateTime} from '../../ui/src/utilities/util.ts';

describe('errorToString', () => {
	it('returns string errors unchanged', () => {
		expect(errorToString('boom')).toBe('boom');
	});

	it('formats Error instances with message and stack', () => {
		const error = new Error('boom');
		const result = errorToString(error);

		expect(result).toContain('boom');
		expect(result).toContain(error.stack ?? '');
	});

	it('formats Error instances without stack', () => {
		const error = new Error('boom');
		error.stack = '';

		expect(errorToString(error)).toBe('boom');
	});

	it('serializes other values and handles failures', () => {
		expect(errorToString({code: 42})).toBe('{"code":42}');
		expect(errorToString(undefined)).toBe('Error');

		expect(errorToString(null)).toBe('null');

		const circular: Record<string, unknown> = {};
		circular['self'] = circular;
		expect(errorToString(circular)).toBe('Error');
	});
});

describe('parseDockerDate', () => {
	it('parses Docker date strings with timezone offsets', () => {
		const date = parseDockerDate('2025-11-02 22:33:14 +0100 CET');

		expect(date.toISOString()).toBe('2025-11-02T21:33:14.000Z');
	});

	it('rejects malformed date strings', () => {
		expect(() => parseDockerDate('2025-11-02T22:33:14Z')).toThrow('Invalid date format');
	});

	it('rejects invalid date values', () => {
		expect(() => parseDockerDate('2025-99-99 22:33:14 +0100 CET')).toThrow(TypeError);
	});

	it('validates dates through Zod', () => {
		expect(zDockerDateTime.parse('2025-11-02 22:33:14 +0100 CET')).toBeInstanceOf(Date);
		expect(() => zDockerDateTime.parse('bad')).toThrow('Invalid date format');
	});
});

describe('sortByStringProp', () => {
	const values = [{name: 'beta'}, {name: 'alpha'}, {name: 'gamma'}];

	it('sorts ascending and descending without mutating the input', () => {
		expect(sortByStringProp(values, 'name').map((value) => value.name)).toStrictEqual(['alpha', 'beta', 'gamma']);
		expect(sortByStringProp(values, 'name', false).map((value) => value.name)).toStrictEqual(['gamma', 'beta', 'alpha']);
		expect(values.map((value) => value.name)).toStrictEqual(['beta', 'alpha', 'gamma']);
	});

	it('rejects non-string properties', () => {
		expect(() => sortByStringProp([{name: 1}, {name: 'two'}], 'name')).toThrow(TypeError);
	});
});

describe('formatDate', () => {
	it('formats dates with zero padding', () => {
		const date = new Date(2025, 0, 2, 3, 4, 5);

		expect(formatDate(date)).toBe('2025.01.02 03:04:05');
	});
});
