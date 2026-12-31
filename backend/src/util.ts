import {inspect} from 'node:util';

/**
 * Convert Error to a string.
 *
 * @param error - The error.
 * @returns The string representation.
 */
export const errorToString = (error: unknown): string => {
	if (typeof error === 'string') {
		return error;
	}

	if (error instanceof Error) {
		const parts = [error.name];
		if (error.message.length > 0) {
			parts.push(error.message);
		}
		if (typeof error.stack === 'string' && error.stack.length > 0) {
			parts.push(error.stack);
		}
		return parts.join('\n');
	}

	return inspect(error, {showHidden: false, depth: 10, colors: false});
};
