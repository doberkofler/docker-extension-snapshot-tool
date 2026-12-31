import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import CssBaseline from '@mui/material/CssBaseline';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {LoggingProvider} from './context/LoggingContext';
import {App} from './components/App';
import {DockerThemeProvider} from './theme/DockerThemeProvider';

const queryClient = new QueryClient();

const container = document.querySelector('#root');
if (container) {
	createRoot(container).render(
		<StrictMode>
			{/* If you eject from MUI (which we don't recommend!), you should add the `dockerDesktopTheme` class to your root <html> element to get some minimal Docker theming. */}
			<DockerThemeProvider>
				<CssBaseline />
				<QueryClientProvider client={queryClient}>
					<LoggingProvider>
						<App />
					</LoggingProvider>
				</QueryClientProvider>
			</DockerThemeProvider>
		</StrictMode>,
	);
}
