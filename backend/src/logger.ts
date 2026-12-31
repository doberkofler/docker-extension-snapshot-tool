import {errorToString} from './util.ts';

/**
 * Write an informational log line to stdout.
 *
 * @param message - The message to log.
 */
export const logInfo = (message: string): void => {
	process.stdout.write(`${message}\n`);
};

/**
 * Write an error log line to stderr.
 *
 * @param message - The message to log.
 * @param error - The optional error details.
 */
export const logError = (message: string, error?: unknown): void => {
	const details = error === undefined ? '' : `\n${errorToString(error)}`;
	process.stderr.write(`${message}${details}\n`);
};
