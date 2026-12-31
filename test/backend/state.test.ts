import {beforeEach, describe, expect, it, vi} from 'vitest';
import {loadState, saveState, StateShape} from '../../backend/src/state.ts';

const fsMocks = vi.hoisted(() => ({
	readFile: vi.fn<(...args: unknown[]) => Promise<string>>(),
	writeFile: vi.fn<(...args: unknown[]) => Promise<void>>(),
	unlink: vi.fn<(...args: unknown[]) => Promise<void>>(),
}));

vi.mock(import('node:fs/promises'), () => ({
	default: fsMocks as never,
}));

const state = StateShape.parse({
	operation: 'commit',
	containerId: 'container-1',
	imageName: 'image:tag',
	status: 'complete',
	started: '2025-11-02T22:33:14.000Z',
	error: '',
});

describe('state persistence', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.spyOn(process.stdout, 'write').mockReturnValue(true);
		vi.spyOn(process.stderr, 'write').mockReturnValue(true);
	});

	it('loads and validates a persisted state', async () => {
		fsMocks.readFile.mockResolvedValue(JSON.stringify({...state, started: '2025-11-02T22:33:14.000Z'}));

		const loaded = await loadState();

		expect(fsMocks.readFile).toHaveBeenCalledWith('/data/export-state.json', 'utf8');
		expect(loaded).toStrictEqual(state);
	});

	it('returns null when the state file is missing', async () => {
		const missing = Object.assign(new Error('missing'), {code: 'ENOENT'});
		fsMocks.readFile.mockRejectedValue(missing);

		await expect(loadState()).resolves.toBeNull();
	});

	it('rethrows other read failures', async () => {
		fsMocks.readFile.mockRejectedValue(Object.assign(new Error('denied'), {code: 'EACCES'}));

		await expect(loadState()).rejects.toThrow('denied');
	});

	it('rethrows invalid JSON', async () => {
		fsMocks.readFile.mockResolvedValue('{');

		await expect(loadState()).rejects.toThrow(SyntaxError);
	});

	it('writes a state and deletes the state file when given null', async () => {
		await saveState(state);
		expect(fsMocks.writeFile).toHaveBeenCalledWith('/data/export-state.json', JSON.stringify(state, null, '\t'));

		await saveState(null);
		expect(fsMocks.unlink).toHaveBeenCalledWith('/data/export-state.json');
	});

	it('ignores a missing state file on delete', async () => {
		fsMocks.unlink.mockRejectedValue(new Error('missing'));

		await expect(saveState(null)).resolves.toBeUndefined();
	});
});
