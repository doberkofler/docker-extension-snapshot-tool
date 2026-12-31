import {type ReactElement, type ReactNode, useMemo} from 'react';
import {ThemeProvider, useMediaQuery} from '@mui/material';
import {createTheme, type ThemeOptions} from '@mui/material/styles';
import {z} from 'zod';

const ThemeOptionsShape = z.custom<ThemeOptions>((value: unknown): boolean => typeof value === 'object' && value !== null);
const ThemeOptionsBagShape = z.object({light: ThemeOptionsShape, dark: ThemeOptionsShape});
type ThemeOptionsBag = z.infer<typeof ThemeOptionsBagShape>;

const fallbackThemes: ThemeOptionsBag = {light: {}, dark: {}};

const readDockerThemes = (): ThemeOptionsBag => {
	const parsed = ThemeOptionsBagShape.safeParse(Reflect.get(globalThis, '__ddMuiV6Themes'));
	return parsed.success ? parsed.data : fallbackThemes;
};

// Replicates Docker Desktop's MUI theme provider using the theme options that
// the extension host injects into `window.__ddMuiV6Themes`.
export const DockerThemeProvider = ({children}: {readonly children: ReactNode}): ReactElement => {
	const prefersDark = useMediaQuery('(prefers-color-scheme: dark)', {noSsr: true});
	const themes = useMemo(() => readDockerThemes(), []);
	const themeOptions = prefersDark ? themes.dark : themes.light;
	const isDialog = new URLSearchParams(globalThis.location.search).get('dialog') === 'true';
	const theme = useMemo(() => {
		const nextTheme = createTheme(themeOptions);
		if (isDialog) {
			nextTheme.palette.background.default = nextTheme.palette.background.paper;
		}
		return nextTheme;
	}, [isDialog, themeOptions]);

	return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
};
