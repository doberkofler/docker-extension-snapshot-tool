import {type ReactElement, type SyntheticEvent, useEffect, useState} from 'react';
import {Box} from '@mui/material';
import {createDockerDesktopClient} from '@docker/extension-api-client';
import {useDockerData} from '../hooks/useDockerData';
import {type AddMessage, useLogger} from '../context/loggingContextValue';
import {Containers} from './Containers';
import {Images} from './Images';
import {AppContextProvider} from '../context/AppContext';
import {AppToolbar} from './AppToolbar';
import {Logging} from './Logging';
import {OperationDialog} from './OperationDialog';
import {TabPanel} from './TabPanel';

const ddClient = createDockerDesktopClient();

const openDialog = async (): Promise<string | null> => {
	const result = await ddClient.desktopUI.dialog.showOpenDialog({
		properties: ['openFile'],
		filters: [{name: 'Docker Images', extensions: ['tar']}],
	});

	if (result.canceled || result.filePaths.length === 0) {
		return null;
	}

	return result.filePaths[0] ?? null;
};

const imageLoad = async (filePath: string, addMessage: AddMessage): Promise<void> => {
	const loadResult = await ddClient.docker.cli.exec('load', ['-i', filePath]);

	if (loadResult.stderr) {
		addMessage(`Error loading image from file "${filePath}"`, loadResult.stderr, 'error');
		return;
	}

	// Output format: "Loaded image: imagename:tag"
	const match = /Loaded image: (?<name>.+)/u.exec(loadResult.stdout);
	const imageName = match?.groups?.['name'] ?? 'unknown';
	addMessage(`Image "${imageName}" loaded from file "${filePath}"`, '', 'success');
};

// Root application component.
export const App = (): ReactElement => {
	const [operationDialogOpen, setOperationDialogOpen] = useState(false);
	const [operationDialogDescription, setOperationDialogDescription] = useState('');
	const {addMessage} = useLogger();
	const [value, setValue] = useState(0);
	const {containers, images, loadDockerData} = useDockerData(ddClient);

	const handleChange = (_event: SyntheticEvent, newValue: number): void => {
		setValue(newValue);
	};

	const handleLoadImage = async (): Promise<void> => {
		const filePath = await openDialog();
		if (filePath !== null) {
			setOperationDialogDescription(`Load image from file "${filePath}"`);
			setOperationDialogOpen(true);
			await imageLoad(filePath, addMessage);
			await loadDockerData();
			setOperationDialogOpen(false);
		}
	};

	useEffect(() => {
		const handleBeforeUnload = (event: BeforeUnloadEvent): void => {
			event.preventDefault();
		};

		if (operationDialogOpen) {
			window.addEventListener('beforeunload', handleBeforeUnload);
		}

		return (): void => {
			window.removeEventListener('beforeunload', handleBeforeUnload);
		};
	}, [operationDialogOpen]);

	return (
		<AppContextProvider ddClient={ddClient}>
			<Box sx={{width: '100%'}}>
				<AppToolbar
					value={value}
					onChange={handleChange}
					onLoadImage={(): void => {
						void handleLoadImage();
					}}
					onRefresh={(): void => {
						void loadDockerData();
					}}
				/>
				<TabPanel value={value} index={0}>
					<Containers
						containers={containers}
						images={images}
						ddClient={ddClient}
						setOperationDialogOpen={setOperationDialogOpen}
						setOperationDialogDescription={setOperationDialogDescription}
						refresh={loadDockerData}
					/>
				</TabPanel>
				<TabPanel value={value} index={1}>
					<Images
						images={images}
						ddClient={ddClient}
						setOperationDialogOpen={setOperationDialogOpen}
						setOperationDialogDescription={setOperationDialogDescription}
						refresh={loadDockerData}
					/>
				</TabPanel>
				<TabPanel value={value} index={2}>
					<Logging />
				</TabPanel>
			</Box>
			<OperationDialog isOpen={operationDialogOpen} description={operationDialogDescription} />
		</AppContextProvider>
	);
};
