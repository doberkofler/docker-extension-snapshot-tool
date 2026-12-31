import fs from 'node:fs/promises';
import {dateFromStringSchema} from '@extension/shared/src/types.ts';
import {z} from 'zod';
import {logError, logInfo} from './logger.ts';

const BaseShape = z.strictObject({
	status: z.enum(['idle', 'running', 'complete', 'failed']),
	started: dateFromStringSchema,
	error: z.string(),
});

const CommitShape = z.strictObject({
	operation: z.literal('commit'),
	containerId: z.string(),
	imageName: z.string(),
	...BaseShape.shape,
});

const SaveShape = z.strictObject({
	operation: z.literal('save'),
	imageId: z.string(),
	exportFilename: z.string(),
	...BaseShape.shape,
});

export const StateShape = z.discriminatedUnion('operation', [CommitShape, SaveShape]);
export type State = z.infer<typeof StateShape>;

const STATE_FILE = '/data/export-state.json';

const isErrnoException = (error: unknown): error is NodeJS.ErrnoException => error instanceof Error && 'code' in error;

/**
 * Load the persisted operation state from the state file.
 *
 * @returns The parsed state, or null when no state file exists.
 */
export const loadState = async (): Promise<State | null> => {
	try {
		const data = await fs.readFile(STATE_FILE, 'utf8');
		logInfo(`[loadState] State loaded from "${STATE_FILE}"`);
		const json: unknown = JSON.parse(data);
		return StateShape.parse(json);
	} catch (error) {
		if (isErrnoException(error) && error.code === 'ENOENT') {
			logInfo(`[loadState] No existing state file "${STATE_FILE}"`);
			return null;
		}

		logError(`[loadState] Error loading state file "${STATE_FILE}":`, error);
		throw error;
	}
};

/**
 * Persist the operation state or remove the state file.
 *
 * @param state - The state to persist, or null to remove the state file.
 */
export const saveState = async (state: State | null): Promise<void> => {
	if (state) {
		await fs.writeFile(STATE_FILE, JSON.stringify(state, null, '\t'));
		logInfo(`[saveState] State saved to "${STATE_FILE}": ${state.status}`);
		return;
	}

	try {
		await fs.unlink(STATE_FILE);
		logInfo(`[saveState] State file "${STATE_FILE}" deleted`);
	} catch {
		// The state file is already absent.
	}
};
