import {describe, expect, it} from 'vitest';
import {errorToString} from '../../backend/src/util.ts';

describe('errorToString', () => {
	it('returns string errors unchanged', () => {
		expect(errorToString('boom')).toBe('boom');
	});

	it('formats Error instances with message and stack', () => {
		const error = new Error('boom');
		const result = errorToString(error);

		expect(result).toContain('Error');
		expect(result).toContain('boom');
		expect(result).toContain(error.stack ?? '');
	});

	it('formats Error instances without message or stack', () => {
		const error = new Error('placeholder');
		error.message = '';
		error.stack = '';

		expect(errorToString(error)).toBe('Error');
	});

	it('inspects non-Error values', () => {
		expect(errorToString({code: 42})).toContain('code: 42');
	});
});
