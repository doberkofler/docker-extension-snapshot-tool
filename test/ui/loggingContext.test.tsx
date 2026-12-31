// @vitest-environment jsdom
import {type ReactElement} from 'react';
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {LoggingProvider} from '../../ui/src/context/LoggingContext.tsx';
import {useLogger} from '../../ui/src/context/loggingContextValue.ts';

const Probe = (): ReactElement => {
	const {messages, addMessage, clear} = useLogger();

	return (
		<div>
			<span data-testid="messages">{messages.map((message) => `${message.id}:${message.severity}:${message.message}:${message.context}`).join('|')}</span>
			<button
				type="button"
				onClick={(): void => {
					addMessage('first', 'context', 'success');
					addMessage('second', '', 'error');
				}}
			>
				Add
			</button>
			<button
				type="button"
				onClick={(): void => {
					clear();
				}}
			>
				Clear
			</button>
		</div>
	);
};

describe('LoggingContext', () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it('adds messages with incrementing ids and clears them', () => {
		render(
			<LoggingProvider>
				<Probe />
			</LoggingProvider>,
		);

		expect(screen.getByTestId('messages').textContent).toBe('');

		fireEvent.click(screen.getByRole('button', {name: 'Add'}));

		expect(screen.getByTestId('messages').textContent).toBe('1:success:first:context|2:error:second:');

		fireEvent.click(screen.getByRole('button', {name: 'Clear'}));

		expect(screen.getByTestId('messages').textContent).toBe('');
	});

	it('throws outside the provider', () => {
		vi.spyOn(globalThis.console, 'error').mockReturnValue(undefined);

		expect(() => {
			render(<Probe />);
		}).toThrow('useLogger must be used within LoggingProvider');
	});
});
