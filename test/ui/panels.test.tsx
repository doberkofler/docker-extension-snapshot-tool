// @vitest-environment jsdom
import {type Dispatch, type ReactElement, type SetStateAction, type SyntheticEvent} from 'react';
import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {AppToolbar} from '../../ui/src/components/AppToolbar.tsx';
import {Containers} from '../../ui/src/components/Containers.tsx';
import {Images} from '../../ui/src/components/Images.tsx';
import {Logging} from '../../ui/src/components/Logging.tsx';
import {LoggingProvider} from '../../ui/src/context/LoggingContext.tsx';
import {useLogger} from '../../ui/src/context/loggingContextValue.ts';
import {type ContainerInfo, type DockerDesktopClient, type ImageInfo} from '../../ui/src/utilities/docker.ts';
import {AddMessageButton} from '../helpers/AddMessageButton.tsx';

type PromptOptions = {
	readonly title: string;
	readonly label?: string | undefined;
	readonly defaultValue?: string | undefined;
};

const showPromptMock = vi.hoisted(() => vi.fn<(options: PromptOptions) => Promise<string | null>>());

vi.mock(import('../../ui/src/components/showPrompt.tsx'), () => ({
	showPrompt: showPromptMock,
}));

const createdAt = new Date('2025-11-02T21:33:14.000Z');

const container: ContainerInfo = {
	ID: 'container-1',
	Names: 'web',
	Image: 'alpine',
	Status: 'Up 2 hours',
	CreatedAt: createdAt,
};

const image: ImageInfo = {
	ID: 'sha256:image',
	Repository: 'alpine',
	Tag: 'latest',
	Size: '1MB',
	CreatedAt: createdAt,
};

const MessagesProbe = (): ReactElement => {
	const {messages} = useLogger();

	return <div data-testid="messages">{messages.map((message) => `${message.severity}:${message.message}:${message.context}`).join('|')}</div>;
};

type ExecResult = {stdout: string; stderr: string};

const exec = vi.fn<(command: string, args: readonly string[]) => Promise<ExecResult>>();
const showOpenDialog = vi.fn<() => Promise<{canceled: boolean; filePaths: string[]}>>();
const ddClient = {
	docker: {cli: {exec}},
	desktopUI: {dialog: {showOpenDialog}},
} as unknown as DockerDesktopClient;

const renderContainers = (): {
	refresh: ReturnType<typeof vi.fn<() => Promise<void>>>;
	setOpen: ReturnType<typeof vi.fn<Dispatch<SetStateAction<boolean>>>>;
} => {
	const refresh = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
	const setOpen = vi.fn<Dispatch<SetStateAction<boolean>>>();
	const setDescription = vi.fn<Dispatch<SetStateAction<string>>>();

	render(
		<LoggingProvider>
			<Containers
				containers={[container]}
				images={[image]}
				ddClient={ddClient}
				setOperationDialogOpen={setOpen}
				setOperationDialogDescription={setDescription}
				refresh={refresh}
			/>
			<MessagesProbe />
		</LoggingProvider>,
	);

	return {refresh, setOpen};
};

const renderImages = (): {
	refresh: ReturnType<typeof vi.fn<() => Promise<void>>>;
	setOpen: ReturnType<typeof vi.fn<Dispatch<SetStateAction<boolean>>>>;
} => {
	const refresh = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
	const setOpen = vi.fn<Dispatch<SetStateAction<boolean>>>();
	const setDescription = vi.fn<Dispatch<SetStateAction<string>>>();

	render(
		<LoggingProvider>
			<Images images={[image]} ddClient={ddClient} setOperationDialogOpen={setOpen} setOperationDialogDescription={setDescription} refresh={refresh} />
			<MessagesProbe />
		</LoggingProvider>,
	);

	return {refresh, setOpen};
};

describe('Containers', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	afterEach(() => {
		cleanup();
	});

	it('commits a container after prompting for the image name', async () => {
		showPromptMock.mockResolvedValue('alpine-snapshot-1');
		exec.mockResolvedValue({stdout: '', stderr: ''});
		const {refresh, setOpen} = renderContainers();

		fireEvent.click(screen.getByRole('button', {name: 'commit'}));

		await waitFor(() => {
			expect(screen.getByTestId('messages').textContent).toContain('Container "web" committed to image "alpine-snapshot-1"');
		});

		expect(showPromptMock).toHaveBeenCalledWith({title: 'Commit container to image', label: 'Image name', defaultValue: 'alpine-snapshot-1'});
		expect(exec).toHaveBeenCalledWith('commit', ['container-1', 'alpine-snapshot-1']);
		expect(refresh).toHaveBeenCalledTimes(1);
		expect(setOpen).toHaveBeenNthCalledWith(1, true);
		expect(setOpen).toHaveBeenLastCalledWith(false);
	});

	it('skips committing when the prompt is cancelled', async () => {
		showPromptMock.mockResolvedValue(null);
		const {refresh} = renderContainers();

		fireEvent.click(screen.getByRole('button', {name: 'commit'}));

		await waitFor(() => {
			expect(showPromptMock).toHaveBeenCalledWith({title: 'Commit container to image', label: 'Image name', defaultValue: 'alpine-snapshot-1'});
		});

		expect(exec).not.toHaveBeenCalled();
		expect(refresh).not.toHaveBeenCalled();
	});

	it('logs commit failures', async () => {
		showPromptMock.mockResolvedValue('alpine-snapshot-1');
		exec.mockRejectedValue(new Error('commit failed'));
		const {setOpen} = renderContainers();

		fireEvent.click(screen.getByRole('button', {name: 'commit'}));

		await waitFor(() => {
			expect(screen.getByTestId('messages').textContent).toContain('Failed to commit container "web" to image "alpine-snapshot-1"');
		});

		expect(screen.getByTestId('messages').textContent).toContain('commit failed');
		expect(setOpen).toHaveBeenLastCalledWith(false);
	});
});

describe('Images', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	afterEach(() => {
		cleanup();
	});

	it('exports an image to the selected directory', async () => {
		showOpenDialog.mockResolvedValue({canceled: false, filePaths: ['/tmp']});
		exec.mockResolvedValue({stdout: '', stderr: ''});
		const {refresh, setOpen} = renderImages();

		fireEvent.click(screen.getByRole('button', {name: 'export'}));

		await waitFor(() => {
			expect(screen.getByTestId('messages').textContent).toContain('saved to file "/tmp/alpine_latest.tar"');
		});

		expect(exec).toHaveBeenCalledWith('save', ['sha256:image', '-o', '/tmp/alpine_latest.tar']);
		expect(refresh).toHaveBeenCalledTimes(1);
		expect(setOpen).toHaveBeenNthCalledWith(1, true);
		expect(setOpen).toHaveBeenLastCalledWith(false);
	});

	it('skips exporting when no directory is selected', async () => {
		showOpenDialog.mockResolvedValue({canceled: true, filePaths: []});
		const {setOpen} = renderImages();

		fireEvent.click(screen.getByRole('button', {name: 'export'}));

		await waitFor(() => {
			expect(showOpenDialog).toHaveBeenCalledWith({properties: ['openDirectory']});
		});

		expect(exec).not.toHaveBeenCalled();
		expect(setOpen).not.toHaveBeenCalled();
	});

	it('logs export and delete failures', async () => {
		showOpenDialog.mockResolvedValue({canceled: false, filePaths: ['/tmp']});
		exec.mockRejectedValue(new Error('docker failed'));
		renderImages();

		fireEvent.click(screen.getByRole('button', {name: 'export'}));

		await waitFor(() => {
			expect(screen.getByTestId('messages').textContent).toContain('Failed to export image "alpine:latest"');
		});

		fireEvent.click(screen.getByRole('button', {name: 'delete'}));

		await waitFor(() => {
			expect(screen.getByTestId('messages').textContent).toContain('Failed to delete image "alpine:latest"');
		});
	});

	it('deletes an image', async () => {
		exec.mockResolvedValue({stdout: '', stderr: ''});
		const {refresh} = renderImages();

		fireEvent.click(screen.getByRole('button', {name: 'delete'}));

		await waitFor(() => {
			expect(screen.getByTestId('messages').textContent).toContain('Image "alpine:latest" deleted');
		});

		expect(exec).toHaveBeenCalledWith('image', ['rm', 'sha256:image']);
		expect(refresh).toHaveBeenCalledTimes(1);
	});
});

describe('Logging panel', () => {
	afterEach(() => {
		cleanup();
	});

	it('shows messages and opens details on double click', async () => {
		render(
			<LoggingProvider>
				<Logging />
				<AddMessageButton />
			</LoggingProvider>,
		);

		fireEvent.click(screen.getByRole('button', {name: 'Add'}));

		await waitFor(() => {
			expect(screen.getByText('entry')).not.toBeNull();
		});

		fireEvent.doubleClick(screen.getByText('entry'));

		await waitFor(() => {
			expect(screen.getByText('Log Entry #1')).not.toBeNull();
		});

		expect(screen.getByText('details')).not.toBeNull();

		fireEvent.click(screen.getByRole('button', {name: 'Close'}));

		await waitFor(() => {
			expect(screen.queryByText('Log Entry #1')).toBeNull();
		});
	});
});

describe('AppToolbar', () => {
	afterEach(() => {
		cleanup();
	});

	it('switches tabs and triggers actions', () => {
		const onChange = vi.fn<(event: SyntheticEvent, newValue: number) => void>();
		const onLoadImage = vi.fn<() => void>();
		const onRefresh = vi.fn<() => void>();
		render(<AppToolbar value={0} onChange={onChange} onLoadImage={onLoadImage} onRefresh={onRefresh} />);

		fireEvent.click(screen.getByRole('tab', {name: 'Images'}));

		expect(onChange).toHaveBeenCalledWith(expect.anything(), 1);

		fireEvent.click(screen.getByRole('button', {name: 'load'}));
		fireEvent.click(screen.getByRole('button', {name: 'refresh'}));

		expect(onLoadImage).toHaveBeenCalledTimes(1);
		expect(onRefresh).toHaveBeenCalledTimes(1);
	});
});
