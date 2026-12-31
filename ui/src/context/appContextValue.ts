import {createContext, useContext} from 'react';
import {type DockerDesktopClient} from '../utilities/docker';

export type AppContextValue = {
	readonly ddClient: DockerDesktopClient;
};

export const AppContext = createContext<AppContextValue | null>(null);

/**
 * Access the application context.
 *
 * @returns The application context value.
 * @throws {Error} If used outside of AppContextProvider.
 */
export const useApp = (): AppContextValue => {
	const context = useContext(AppContext);

	if (!context) {
		throw new Error('useApp must be used within AppContextProvider');
	}

	return context;
};
