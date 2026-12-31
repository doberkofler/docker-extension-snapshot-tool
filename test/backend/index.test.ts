import {beforeEach, describe, expect, it, vi} from 'vitest';

const mocks = vi.hoisted(() => {
	const listen = vi.fn<(path: string, notify: () => void) => void>();
	const createApp = vi.fn<() => {listen: typeof listen}>(() => ({listen}));

	return {
		access: vi.fn<() => Promise<void>>(),
		rm: vi.fn<() => Promise<void>>(),
		listen,
		createApp,
		logInfo: vi.fn<(message: string) => void>(),
	};
});

vi.mock(import('node:fs/promises'), () => ({access: mocks.access, rm: mocks.rm}) as never);
vi.mock(import('../../backend/src/app.ts'), () => ({createApp: mocks.createApp}) as never);
vi.mock(import('../../backend/src/logger.ts'), () => ({logInfo: mocks.logInfo}) as never);

describe('backend entrypoint', () => {
	beforeEach(() => {
		vi.resetModules();
		vi.clearAllMocks();
		mocks.listen.mockImplementation((_path: string, notify: () => void): void => {
			notify();
		});
	});

	it('removes a stale socket and starts listening', async () => {
		mocks.access.mockResolvedValue(undefined);
		mocks.rm.mockResolvedValue(undefined);

		await import('../../backend/src/index.ts');

		expect(mocks.rm).toHaveBeenCalledWith('/run/guest-services/backend.sock', {force: true});
		expect(mocks.listen).toHaveBeenCalledWith('/run/guest-services/backend.sock', expect.any(Function));
		expect(mocks.logInfo).toHaveBeenCalledWith('[startup] Removing old socket file "/run/guest-services/backend.sock"');
		expect(mocks.logInfo).toHaveBeenCalledWith('[server] Backend listening on Unix socket "/run/guest-services/backend.sock"');
	});

	it('starts listening when no socket exists', async () => {
		mocks.access.mockRejectedValue(new Error('ENOENT'));

		await import('../../backend/src/index.ts');

		expect(mocks.rm).not.toHaveBeenCalled();
		expect(mocks.listen).toHaveBeenCalledWith('/run/guest-services/backend.sock', expect.any(Function));
	});
});
