import {type ReactElement} from 'react';
import {TableCell, TableRow, Typography} from '@mui/material';
import {Commit} from '@mui/icons-material';
import {type ContainerInfo} from '../utilities/docker';
import {ActionIconButton} from './ActionIconButton';

type Props = {
	readonly container: ContainerInfo;
	readonly onCommit: (container: ContainerInfo) => void;
};

// Single row in the containers table.
export const ContainerRow = ({container, onCommit}: Props): ReactElement => (
	<TableRow
		hover
		sx={{
			'&:hover': {backgroundColor: 'action.hover'},
		}}
	>
		<TableCell>{container.Names}</TableCell>
		<TableCell sx={{fontFamily: 'monospace'}}>{container.ID}</TableCell>
		<TableCell>{container.Image}</TableCell>
		<TableCell>
			<Typography
				variant="body2"
				sx={{
					color: container.Status.includes('Up') ? 'success.main' : 'error.main',
					fontWeight: 500,
				}}
			>
				{container.Status}
			</Typography>
		</TableCell>
		<TableCell align="center">
			<ActionIconButton
				title="Commit"
				size="small"
				icon={<Commit fontSize="small" />}
				ariaLabel="commit"
				onClick={(): void => {
					onCommit(container);
				}}
			/>
		</TableCell>
	</TableRow>
);
