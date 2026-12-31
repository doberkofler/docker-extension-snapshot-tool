import {afterEach, describe, expect, it, vi} from 'vitest';
import {logError, logInfo} from '../../backend/src/logger.ts';

describe('logger', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('writes info messages to stdout', () => {
		const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true);

		logInfo('hello');

		expect(write).toHaveBeenCalledWith('hello\n');
	});

	it('writes error messages to stderr', () => {
		const write = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

		logError('failed');
		logError('failed with error', new Error('boom'));

		expect(write).toHaveBeenNthCalledWith(1, 'failed\n');
		expect(write.mock.calls[1]?.[0]).toContain('failed with error\nError\nboom');
	});
});
