import {type ReactElement} from 'react';
import {Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography} from '@mui/material';
import {type LoggingMessage} from '../context/loggingContextValue';
import {formatDate} from '../utilities/util';

type Props = {
	readonly open: boolean;
	readonly onClose: () => void;
	readonly message: LoggingMessage | null;
};

// Dialog showing all details of a log entry.
export const LoggingMessageDialog = ({open, onClose, message}: Props): ReactElement | null => {
	if (!message) {
		return null;
	}

	return (
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
			<DialogTitle>Log Entry #{message.id}</DialogTitle>
			<DialogContent dividers>
				<Typography variant="body2" sx={{mb: 1}}>
					<b>Timestamp:</b> {formatDate(message.timestamp)}
				</Typography>
				<Typography variant="body2" sx={{mb: 1}}>
					<b>Severity:</b> {message.severity}
				</Typography>
				<Typography variant="body2" sx={{mb: 1}}>
					<b>Message:</b> {message.message}
				</Typography>
				<Typography
					variant="body2"
					sx={{
						whiteSpace: 'pre-wrap',
						maxHeight: 300,
						overflowY: 'auto',
						border: '1px solid',
						borderColor: 'divider',
						p: 1,
						mt: 1,
					}}
				>
					{message.context}
				</Typography>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose}>Close</Button>
			</DialogActions>
		</Dialog>
	);
};
