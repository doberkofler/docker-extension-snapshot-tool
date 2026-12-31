import {once} from 'node:events';
import {type Server} from 'node:http';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {createApp, parseContainerLines} from '../../backend/src/app.ts';

type ExecFileCallback = (error: Error | null, stdout: string) => void;
type ExecFileMock = (command: string, args: readonly string[], callback: ExecFileCallback) => void;

const execFileMock = vi.hoisted(() => vi.fn<ExecFileMock>());

vi.mock(import('node:child_process'), () => ({
	execFile: execFileMock as never,
}));

const withServer = async (app: ReturnType<typeof createApp>, visit: (url: string) => Promise<void>): Promise<void> => {
	const server: Server = app.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const address = server.address();
	if (typeof address !== 'object' || address === null) {
		throw new Error('Expected a TCP address');
	}

	try {
		await visit(`http://127.0.0.1:${address.port}`);
	} finally {
		const closed = once(server, 'close');
		server.close();
		server.closeAllConnections();
		await closed;
	}
};

describe('parseContainerLines', () => {
	it('parses non-empty JSON lines and rejects non-object values', () => {
		expect(parseContainerLines('{"ID":"one"}\n\n{"ID":"two"}\n')).toStrictEqual([{ID: 'one'}, {ID: 'two'}]);
		expect(() => parseContainerLines('[]')).toThrow(/Invalid input/iu);
	});
});

describe('createApp', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.spyOn(process.stdout, 'write').mockReturnValue(true);
		vi.spyOn(process.stderr, 'write').mockReturnValue(true);
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('returns containers from the injected Docker runner', async () => {
		const dockerRunner = vi.fn<(args: readonly string[]) => Promise<string>>().mockResolvedValue('{"ID":"one"}\n{"ID":"two"}\n');
		const app = createApp(dockerRunner);

		await withServer(app, async (url) => {
			const response = await fetch(`${url}/containers`);
			const body: unknown = await response.json();

			expect(response.status).toBe(200);
			expect(body).toStrictEqual([{ID: 'one'}, {ID: 'two'}]);
		});

		expect(dockerRunner).toHaveBeenCalledWith(['ps', '--all', '--format', '{{json .}}']);
	});

	it('returns a 500 response when the Docker runner fails', async () => {
		const app = createApp(vi.fn<(args: readonly string[]) => Promise<string>>().mockRejectedValue(new Error('docker unavailable')));

		await withServer(app, async (url) => {
			const response = await fetch(`${url}/containers`);
			const body: unknown = await response.json();

			expect(response.status).toBe(500);
			expect(body).toStrictEqual({error: expect.stringContaining('docker unavailable')});
		});
	});

	it('runs Docker through the default runner', async () => {
		execFileMock.mockImplementation((_command: string, _args: readonly string[], finish: ExecFileCallback): void => {
			finish(null, '{"ID":"default"}\n');
		});
		const app = createApp();

		await withServer(app, async (url) => {
			const response = await fetch(`${url}/containers`);
			const body: unknown = await response.json();

			expect(response.status).toBe(200);
			expect(body).toStrictEqual([{ID: 'default'}]);
		});

		expect(execFileMock).toHaveBeenCalledWith('docker', ['ps', '--all', '--format', '{{json .}}'], expect.any(Function));
	});

	it('rejects when the Docker process reports an error', async () => {
		execFileMock.mockImplementation((_command: string, _args: readonly string[], finish: ExecFileCallback): void => {
			finish(new Error('spawn failed'), '');
		});
		const app = createApp();

		await withServer(app, async (url) => {
			const response = await fetch(`${url}/containers`);
			const body: unknown = await response.json();

			expect(response.status).toBe(500);
			expect(body).toStrictEqual({error: expect.stringContaining('spawn failed')});
		});
	});
});
