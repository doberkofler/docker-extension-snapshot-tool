// @vitest-environment jsdom
import {type ReactElement} from 'react';
import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it} from 'vitest';
import {useTheme} from '@mui/material';
import {DockerThemeProvider} from '../../ui/src/theme/DockerThemeProvider.tsx';

const Probe = (): ReactElement => {
	const theme = useTheme();

	return <div data-testid="background">{theme.palette.background.default}</div>;
};

describe('DockerThemeProvider', () => {
	afterEach(() => {
		cleanup();
		Reflect.deleteProperty(globalThis, '__ddMuiV6Themes');
		globalThis.history.replaceState({}, '', '/');
	});

	it('uses the injected Docker theme and dialog background', () => {
		Reflect.set(globalThis, '__ddMuiV6Themes', {
			light: {palette: {background: {default: '#111111', paper: '#222222'}}},
			dark: {palette: {background: {default: '#333333', paper: '#444444'}}},
		});
		globalThis.history.replaceState({}, '', '?dialog=true');

		render(
			<DockerThemeProvider>
				<Probe />
			</DockerThemeProvider>,
		);

		expect(screen.getByTestId('background').textContent).toBe('#222222');
	});

	it('falls back to the default theme when the host themes are absent', () => {
		render(
			<DockerThemeProvider>
				<Probe />
			</DockerThemeProvider>,
		);

		expect(screen.getByTestId('background').textContent).toBe('#fff');
	});
});
