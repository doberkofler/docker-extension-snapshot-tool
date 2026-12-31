// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {ActionIconButton} from '../../ui/src/components/ActionIconButton.tsx';
import {ContainerRow} from '../../ui/src/components/ContainerRow.tsx';
import {ContainerTableHead} from '../../ui/src/components/ContainerTableHead.tsx';
import {ImageRow} from '../../ui/src/components/ImageRow.tsx';
import {ImageTableHead} from '../../ui/src/components/ImageTableHead.tsx';
import {LoggingMessageDialog} from '../../ui/src/components/LoggingMessageDialog.tsx';
import {LoggingRow} from '../../ui/src/components/LoggingRow.tsx';
import {LoggingTableHead} from '../../ui/src/components/LoggingTableHead.tsx';
import {OperationDialog} from '../../ui/src/components/OperationDialog.tsx';
import {PromptDialog} from '../../ui/src/components/PromptDialog.tsx';
import {showPrompt} from '../../ui/src/components/showPrompt.tsx';
import {TabPanel} from '../../ui/src/components/TabPanel.tsx';
import {type LoggingMessage} from '../../ui/src/context/loggingContextValue.ts';
import {type ContainerInfo, type ImageInfo} from '../../ui/src/utilities/docker.ts';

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

const logMessage: LoggingMessage = {
	id: 1,
	timestamp: createdAt,
	severity: 'info',
	message: 'hello',
	context: 'details',
};

describe('ActionIconButton', () => {
	afterEach(() => {
		cleanup();
	});

	it('handles clicks and loading state', () => {
		const onClick = vi.fn<() => void>();
		const {rerender} = render(<ActionIconButton title="Run" ariaLabel="run" icon={<span>icon</span>} onClick={onClick} />);

		fireEvent.click(screen.getByRole('button', {name: 'run'}));
		expect(onClick).toHaveBeenCalledTimes(1);

		rerender(<ActionIconButton title="Run" ariaLabel="run" icon={<span>icon</span>} loading onClick={onClick} />);

		expect(screen.getByRole('button', {name: 'run'}).hasAttribute('disabled')).toBe(true);
		expect(screen.getByRole('progressbar')).not.toBeNull();
	});
});

describe('dialogs', () => {
	afterEach(() => {
		cleanup();
	});

	it('renders the operation dialog', () => {
		render(<OperationDialog isOpen description="Working" />);

		expect(screen.getByText('Operation in Progress')).not.toBeNull();
		expect(screen.getByText('Working')).not.toBeNull();
	});

	it('handles prompt dialog input, confirmation, and cancellation', () => {
		const onClose = vi.fn<(value: string | null) => void>();
		render(<PromptDialog open title="Commit" label="Image name" defaultValue="alpine" onClose={onClose} />);

		fireEvent.change(screen.getByLabelText('Image name'), {target: {value: 'nginx'}});
		fireEvent.click(screen.getByRole('button', {name: 'OK'}));

		expect(onClose).toHaveBeenCalledWith('nginx');

		fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));

		expect(onClose).toHaveBeenCalledWith(null);
	});

	it('renders log message dialogs', () => {
		const onClose = vi.fn<() => void>();
		const {container: emptyContainer, rerender} = render(<LoggingMessageDialog open onClose={onClose} message={null} />);

		expect(emptyContainer.firstChild).toBeNull();

		rerender(<LoggingMessageDialog open onClose={onClose} message={logMessage} />);

		expect(screen.getByText('Log Entry #1')).not.toBeNull();
		expect(screen.getByText('hello')).not.toBeNull();
		fireEvent.click(screen.getByRole('button', {name: 'Close'}));
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('shows an imperative prompt and resolves its value', async () => {
		const result = showPrompt({title: 'Prompt', label: 'Value', defaultValue: 'start'});

		await screen.findByLabelText('Value');
		fireEvent.change(screen.getByLabelText('Value'), {target: {value: 'next'}});
		fireEvent.click(screen.getByRole('button', {name: 'OK'}));

		await expect(result).resolves.toBe('next');

		const cancelled = showPrompt({title: 'Prompt'});

		await screen.findByRole('button', {name: 'Cancel'});
		fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));

		await expect(cancelled).resolves.toBeNull();
	});
});

describe('TabPanel and table headers', () => {
	afterEach(() => {
		cleanup();
	});

	it('renders the active tab panel only', () => {
		const {container: root, rerender} = render(
			<TabPanel value={0} index={0}>
				Content
			</TabPanel>,
		);

		expect(screen.getByText('Content')).not.toBeNull();

		rerender(
			<TabPanel value={1} index={0}>
				Content
			</TabPanel>,
		);

		expect(screen.queryByText('Content')).toBeNull();
		expect(root.querySelector('[role="tabpanel"]')?.hasAttribute('hidden')).toBe(true);
		expect(root.querySelector('#tabpanel-0')).not.toBeNull();
	});

	it('renders table headers', () => {
		const {rerender} = render(
			<table>
				<ContainerTableHead />
			</table>,
		);

		expect(screen.getByText('Container ID')).not.toBeNull();

		rerender(
			<table>
				<ImageTableHead />
			</table>,
		);

		expect(screen.getByText('Size')).not.toBeNull();

		rerender(
			<table>
				<LoggingTableHead />
			</table>,
		);

		expect(screen.getByText('Severity')).not.toBeNull();
	});
});

describe('table rows', () => {
	afterEach(() => {
		cleanup();
	});

	it('renders and commits a container row', () => {
		const onCommit = vi.fn<(selected: ContainerInfo) => void>();
		const {rerender} = render(
			<table>
				<tbody>
					<ContainerRow container={container} onCommit={onCommit} />
				</tbody>
			</table>,
		);

		fireEvent.click(screen.getByRole('button', {name: 'commit'}));
		expect(onCommit).toHaveBeenCalledWith(container);

		rerender(
			<table>
				<tbody>
					<ContainerRow container={{...container, Status: 'Exited'}} onCommit={onCommit} />
				</tbody>
			</table>,
		);

		expect(screen.getByText('Exited')).not.toBeNull();
	});

	it('renders and triggers image row actions', () => {
		const onExport = vi.fn<(selected: ImageInfo) => void>();
		const onDelete = vi.fn<(selected: ImageInfo) => void>();
		render(
			<table>
				<tbody>
					<ImageRow image={image} onExport={onExport} onDelete={onDelete} />
				</tbody>
			</table>,
		);

		fireEvent.click(screen.getByRole('button', {name: 'export'}));
		fireEvent.click(screen.getByRole('button', {name: 'delete'}));

		expect(onExport).toHaveBeenCalledWith(image);
		expect(onDelete).toHaveBeenCalledWith(image);
	});

	it('renders logging rows for each severity and selects on double click', () => {
		const onSelect = vi.fn<(selected: LoggingMessage) => void>();
		const {rerender} = render(
			<table>
				<tbody>
					<LoggingRow message={logMessage} onSelect={onSelect} />
				</tbody>
			</table>,
		);

		fireEvent.doubleClick(screen.getByText('hello'));
		expect(onSelect).toHaveBeenCalledWith(logMessage);

		rerender(
			<table>
				<tbody>
					<LoggingRow message={{...logMessage, severity: 'error'}} onSelect={onSelect} />
				</tbody>
			</table>,
		);

		rerender(
			<table>
				<tbody>
					<LoggingRow message={{...logMessage, severity: 'success'}} onSelect={onSelect} />
				</tbody>
			</table>,
		);

		expect(screen.getByText('success')).not.toBeNull();
	});
});
