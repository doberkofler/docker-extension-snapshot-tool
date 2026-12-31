import {type ReactElement} from 'react';
import {TableCell, TableRow} from '@mui/material';
import {type LoggingMessage} from '../context/loggingContextValue';
import {formatDate} from '../utilities/util';

type Props = {
	readonly message: LoggingMessage;
	readonly onSelect: (message: LoggingMessage) => void;
};

const severityColor = (severity: LoggingMessage['severity']): string => {
	if (severity === 'error') {
		return 'error.main';
	}
	return severity === 'success' ? 'success.main' : 'text.primary';
};

// Single row in the logging table.
export const LoggingRow = ({message, onSelect}: Props): ReactElement => (
	<TableRow
		hover
		onDoubleClick={(): void => {
			onSelect(message);
		}}
	>
		<TableCell
			sx={{
				whiteSpace: 'nowrap',
				overflow: 'hidden',
				textOverflow: 'ellipsis',
				maxWidth: 50,
			}}
		>
			{message.id.toString()}
		</TableCell>
		<TableCell
			sx={{
				whiteSpace: 'nowrap',
				overflow: 'hidden',
				textOverflow: 'ellipsis',
				maxWidth: 100,
			}}
		>
			{formatDate(message.timestamp)}
		</TableCell>
		<TableCell
			sx={{
				whiteSpace: 'nowrap',
				overflow: 'hidden',
				textOverflow: 'ellipsis',
				maxWidth: 100,
				color: severityColor(message.severity),
				fontWeight: 600,
			}}
		>
			{message.severity}
		</TableCell>
		<TableCell>{message.message}</TableCell>
	</TableRow>
);
