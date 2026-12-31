// @vitest-environment jsdom
import {type ReactElement} from 'react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {App} from '../../ui/src/components/App.tsx';
import {LoggingProvider} from '../../ui/src/context/LoggingContext.tsx';
import {useLogger} from '../../ui/src/context/loggingContextValue.ts';

type ExecResult = {
	stdout: string;
	stderr: string;
	parseJsonLines: () => unknown;
};

const mocks = vi.hoisted(() => {
	const exec = vi.fn<(command: string, args: readonly string[]) => Promise<{stdout: string; stderr: string; parseJsonLines: () => unknown}>>();
	const showOpenDialog = vi.fn<() => Promise<{canceled: boolean; filePaths: string[]}>>();
	const client = {
		docker: {cli: {exec}},
		desktopUI: {dialog: {showOpenDialog}},
	};

	return {exec, showOpenDialog, client};
});

vi.mock(import('@docker/extension-api-client'), () => ({
	createDockerDesktopClient: ((): typeof mocks.client => mocks.client) as never,
}));

const MessagesProbe = (): ReactElement => {
	const {messages} = useLogger();

	return <div data-testid="messages">{messages.map((message) => `${message.severity}:${message.message}:${message.context}`).join('|')}</div>;
};

const renderApp = (): void => {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {retry: false},
		},
	});

	render(
		<QueryClientProvider client={queryClient}>
			<LoggingProvider>
				<App />
				<MessagesProbe />
			</LoggingProvider>
		</QueryClientProvider>,
	);
};

const containerRow = {
	ID: 'container-1',
	Names: 'web',
	Image: 'alpine',
	Status: 'Up 2 hours',
	CreatedAt: '2025-11-02 22:33:14 +0100 CET',
};

const imageRow = {
	ID: 'sha256:image',
	Repository: 'alpine',
	Tag: 'latest',
	Size: '1MB',
	CreatedAt: '2025-11-02 22:33:14 +0100 CET',
};

const psCallCount = (): number => mocks.exec.mock.calls.filter(([command]) => command === 'ps').length;

const installExec = (overrides: {stdout?: string; stderr?: string} = {}): void => {
	mocks.exec.mockImplementation(async (command: string, args: readonly string[]): Promise<ExecResult> => {
		await Promise.resolve();

		if (command === 'ps') {
			return {stdout: '', stderr: '', parseJsonLines: (): unknown => [containerRow]};
		}
		if (command === 'image' && args[0] === 'ls') {
			return {stdout: '', stderr: '', parseJsonLines: (): unknown => [imageRow]};
		}
		if (command === 'load') {
			return {stdout: overrides.stdout ?? 'Loaded image: foo:1', stderr: overrides.stderr ?? '', parseJsonLines: (): unknown => []};
		}

		return {stdout: '', stderr: '', parseJsonLines: (): unknown => []};
	});
};

describe('App', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		installExec();
	});

	afterEach(() => {
		cleanup();
	});

	it('loads data, switches tabs, and loads an image', async () => {
		mocks.showOpenDialog.mockResolvedValue({canceled: false, filePaths: ['/tmp/image.tar']});
		renderApp();

		await waitFor(() => {
			expect(screen.getByText('web')).not.toBeNull();
		});

		fireEvent.click(screen.getByRole('tab', {name: 'Images'}));

		await waitFor(() => {
			expect(screen.getByText('sha256:image')).not.toBeNull();
		});

		fireEvent.click(screen.getByRole('tab', {name: 'Logging'}));
		fireEvent.click(screen.getByRole('button', {name: 'load'}));

		await waitFor(() => {
			expect(screen.getByTestId('messages').textContent).toContain('Image "foo:1" loaded from file "/tmp/image.tar"');
		});

		expect(mocks.exec).toHaveBeenCalledWith('load', ['-i', '/tmp/image.tar']);
		expect(screen.getByText('Image "foo:1" loaded from file "/tmp/image.tar"')).not.toBeNull();
	});

	it('refreshes data and handles cancelled image selection', async () => {
		mocks.showOpenDialog.mockResolvedValue({canceled: true, filePaths: []});
		renderApp();

		await waitFor(() => {
			expect(screen.getByText('web')).not.toBeNull();
		});

		const initialPsCalls = psCallCount();

		fireEvent.click(screen.getByRole('button', {name: 'refresh'}));

		await waitFor(() => {
			expect(psCallCount()).toBeGreaterThan(initialPsCalls);
		});

		fireEvent.click(screen.getByRole('button', {name: 'load'}));

		await waitFor(() => {
			expect(mocks.showOpenDialog).toHaveBeenCalledWith({
				properties: ['openFile'],
				filters: [{name: 'Docker Images', extensions: ['tar']}],
			});
		});

		expect(mocks.exec).not.toHaveBeenCalledWith('load', expect.anything());
	});

	it('reports load errors from stderr', async () => {
		installExec({stderr: 'bad tar', stdout: ''});
		mocks.showOpenDialog.mockResolvedValue({canceled: false, filePaths: ['/tmp/bad.tar']});
		renderApp();

		await waitFor(() => {
			expect(screen.getByText('web')).not.toBeNull();
		});

		fireEvent.click(screen.getByRole('button', {name: 'load'}));

		await waitFor(() => {
			expect(screen.getByTestId('messages').textContent).toContain('Error loading image from file "/tmp/bad.tar"');
		});

		expect(screen.getByTestId('messages').textContent).toContain('bad tar');
	});
});
