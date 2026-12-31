import {type ReactElement} from 'react';
import {Alert, Box, CircularProgress, Dialog, DialogContent, DialogTitle, Typography} from '@mui/material';

type Props = {
	readonly isOpen: boolean;
	readonly description: string;
};

// Modal dialog shown while a Docker operation is running.
export const OperationDialog = ({isOpen, description}: Props): ReactElement => (
	// The controlled dialog has no onClose handler, so it cannot be dismissed while an operation runs.
	<Dialog open={isOpen} maxWidth="md" fullWidth>
		<DialogTitle>Operation in Progress</DialogTitle>
		<DialogContent>
			<Box sx={{display: 'flex', alignItems: 'center', gap: 2, mb: 2}}>
				<CircularProgress />
				<Typography>{description}</Typography>
			</Box>
			<Alert severity="warning">Do not leave this extension. Doing so will interrupt the operation.</Alert>
		</DialogContent>
	</Dialog>
);
