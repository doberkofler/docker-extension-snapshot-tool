// @vitest-environment jsdom
import {type ReactElement} from 'react';
import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {AppContextProvider} from '../../ui/src/context/AppContext.tsx';
import {useApp} from '../../ui/src/context/appContextValue.ts';
import {type DockerDesktopClient} from '../../ui/src/utilities/docker.ts';

const ddClient = {} as DockerDesktopClient;

const Probe = (): ReactElement => {
	const value = useApp();

	return <div data-testid="value">{value.ddClient === ddClient ? 'same' : 'different'}</div>;
};

describe('AppContext', () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it('provides the Docker Desktop client', () => {
		render(
			<AppContextProvider ddClient={ddClient}>
				<Probe />
			</AppContextProvider>,
		);

		expect(screen.getByTestId('value').textContent).toBe('same');
	});

	it('throws outside the provider', () => {
		vi.spyOn(globalThis.console, 'error').mockReturnValue(undefined);

		expect(() => {
			render(<Probe />);
		}).toThrow('useApp must be used within AppContextProvider');
	});
});
