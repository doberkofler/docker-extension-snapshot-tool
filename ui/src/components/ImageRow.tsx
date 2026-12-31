import {type ReactElement} from 'react';
import {TableCell, TableRow} from '@mui/material';
import {SaveAlt} from '@mui/icons-material';
import DeleteIcon from '@mui/icons-material/Delete';
import {type ImageInfo} from '../utilities/docker';
import {ActionIconButton} from './ActionIconButton';

type Props = {
	readonly image: ImageInfo;
	readonly onExport: (image: ImageInfo) => void;
	readonly onDelete: (image: ImageInfo) => void;
};

// Single row in the images table.
export const ImageRow = ({image, onExport, onDelete}: Props): ReactElement => (
	<TableRow
		hover
		sx={{
			'&:hover': {backgroundColor: 'action.hover'},
		}}
	>
		<TableCell sx={{fontFamily: 'monospace'}}>{image.ID}</TableCell>
		<TableCell>{image.Repository}</TableCell>
		<TableCell>{image.Tag}</TableCell>
		<TableCell>{image.Size}</TableCell>
		<TableCell align="center">
			<ActionIconButton
				title="Export"
				size="small"
				icon={<SaveAlt fontSize="small" />}
				ariaLabel="export"
				onClick={(): void => {
					onExport(image);
				}}
			/>
			<ActionIconButton
				title="Delete"
				size="small"
				icon={<DeleteIcon fontSize="small" />}
				ariaLabel="delete"
				onClick={(): void => {
					onDelete(image);
				}}
			/>
		</TableCell>
	</TableRow>
);
