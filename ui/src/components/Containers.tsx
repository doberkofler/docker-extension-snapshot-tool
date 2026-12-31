import {type Dispatch, type ReactElement, type SetStateAction} from 'react';
import {Paper, Table, TableBody, TableContainer} from '@mui/material';
import {containerCommit, getDefaultImageName, type ContainerInfo, type DockerDesktopClient, type ImageInfo} from '../utilities/docker';
import {useLogger} from '../context/loggingContextValue';
import {errorToString} from '../utilities/util';
import {showPrompt} from './showPrompt';
import {ContainerRow} from './ContainerRow';
import {ContainerTableHead} from './ContainerTableHead';

type Props = {
	readonly containers: ContainerInfo[];
	readonly images: ImageInfo[];
	readonly ddClient: DockerDesktopClient;
	readonly setOperationDialogOpen: Dispatch<SetStateAction<boolean>>;
	readonly setOperationDialogDescription: Dispatch<SetStateAction<string>>;
	readonly refresh: () => Promise<void>;
};

// Containers table with snapshot commit actions.
export const Containers = ({containers, images, ddClient, setOperationDialogOpen, setOperationDialogDescription, refresh}: Props): ReactElement => {
	const {addMessage} = useLogger();

	const handleCommit = async (container: ContainerInfo): Promise<void> => {
		const defaultImageName = getDefaultImageName(container.Image, images);
		const imageName = await showPrompt({title: 'Commit container to image', label: 'Image name', defaultValue: defaultImageName});
		if (imageName === null || imageName.length === 0) {
			return;
		}

		setOperationDialogDescription(`Commit container "${container.Names}" to image "${imageName}"`);
		setOperationDialogOpen(true);
		try {
			await containerCommit(ddClient, container.ID, imageName);
			await refresh();
			addMessage(`Container "${container.Names}" committed to image "${imageName}"`, '', 'success');
		} catch (error) {
			addMessage(`Failed to commit container "${container.Names}" to image "${imageName}"`, errorToString(error), 'error');
		}
		setOperationDialogOpen(false);
	};

	return (
		<TableContainer
			component={Paper}
			sx={{
				mt: 2,
				borderRadius: 2,
				boxShadow: 3,
				maxHeight: 500,
				overflowY: 'auto',
			}}
		>
			<Table stickyHeader size="small" aria-label="containers table">
				<ContainerTableHead />
				<TableBody>
					{containers.map((container) => (
						<ContainerRow
							key={container.ID}
							container={container}
							onCommit={(selected): void => {
								void handleCommit(selected);
							}}
						/>
					))}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
