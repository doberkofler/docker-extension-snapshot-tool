import {type ReactElement, type ReactNode, useMemo} from 'react';
import {type DockerDesktopClient} from '../utilities/docker';
import {AppContext} from './appContextValue';

type Props = {
	readonly ddClient: DockerDesktopClient;
	readonly children: ReactNode;
};

// Provide the Docker Desktop client to the component tree.
export const AppContextProvider = ({ddClient, children}: Props): ReactElement => {
	const value = useMemo(() => ({ddClient}), [ddClient]);

	return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
