import {type Dispatch, type ReactElement, type SetStateAction} from 'react';
import {Paper, Table, TableBody, TableContainer} from '@mui/material';
import {getImageFilename, imageDelete, imageExport, type DockerDesktopClient, type ImageInfo} from '../utilities/docker';
import {useLogger} from '../context/loggingContextValue';
import {errorToString} from '../utilities/util';
import {ImageRow} from './ImageRow';
import {ImageTableHead} from './ImageTableHead';

type Props = {
	readonly images: ImageInfo[];
	readonly ddClient: DockerDesktopClient;
	readonly setOperationDialogOpen: Dispatch<SetStateAction<boolean>>;
	readonly setOperationDialogDescription: Dispatch<SetStateAction<string>>;
	readonly refresh: () => Promise<void>;
};

// Images table with export and delete actions.
export const Images = ({images, ddClient, setOperationDialogOpen, setOperationDialogDescription, refresh}: Props): ReactElement => {
	const {addMessage} = useLogger();

	const handleExport = async (image: ImageInfo): Promise<void> => {
		const result = await ddClient.desktopUI.dialog.showOpenDialog({
			properties: ['openDirectory'],
		});
		const [directory] = result.filePaths;
		if (result.canceled || !directory) {
			return;
		}

		const fullPath = getImageFilename(directory, image.Repository, image.Tag);

		setOperationDialogDescription(`Export image "${image.Repository}:${image.Tag}" to file "${fullPath}"`);
		setOperationDialogOpen(true);
		try {
			await imageExport(ddClient, image.ID, fullPath);
			await refresh();
			addMessage(`Image "${image.Repository}:${image.Tag}" saved to file "${fullPath}"`, '', 'success');
		} catch (error) {
			addMessage(`Failed to export image "${image.Repository}:${image.Tag}" to file "${fullPath}"`, errorToString(error), 'error');
		}
		setOperationDialogOpen(false);
	};

	const handleDelete = async (image: ImageInfo): Promise<void> => {
		setOperationDialogDescription(`Delete image "${image.Repository}:${image.Tag}"`);
		setOperationDialogOpen(true);
		try {
			await imageDelete(ddClient, image.ID);
			await refresh();
			addMessage(`Image "${image.Repository}:${image.Tag}" deleted`, '', 'success');
		} catch (error) {
			addMessage(`Failed to delete image "${image.Repository}:${image.Tag}"`, errorToString(error), 'error');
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
			<Table stickyHeader size="small" aria-label="images table">
				<ImageTableHead />
				<TableBody>
					{images.map((image) => (
						<ImageRow
							key={image.ID}
							image={image}
							onExport={(selected): void => {
								void handleExport(selected);
							}}
							onDelete={(selected): void => {
								void handleDelete(selected);
							}}
						/>
					))}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
