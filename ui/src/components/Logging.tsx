import {type ReactElement, useState} from 'react';
import {Paper, Table, TableBody, TableContainer} from '@mui/material';
import {type LoggingMessage, useLogger} from '../context/loggingContextValue';
import {LoggingMessageDialog} from './LoggingMessageDialog';
import {LoggingRow} from './LoggingRow';
import {LoggingTableHead} from './LoggingTableHead';

// Logging table showing application log entries.
export const Logging = (): ReactElement => {
	const {messages} = useLogger();
	const [selected, setSelected] = useState<LoggingMessage | null>(null);
	const [open, setOpen] = useState(false);

	const handleRowDoubleClick = (message: LoggingMessage): void => {
		setSelected(message);
		setOpen(true);
	};

	return (
		<>
			<LoggingMessageDialog
				open={open}
				onClose={(): void => {
					setOpen(false);
				}}
				message={selected}
			/>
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
				<Table stickyHeader size="small" aria-label="logging table">
					<LoggingTableHead />
					<TableBody>
						{messages.map((message) => (
							<LoggingRow key={message.id} message={message} onSelect={handleRowDoubleClick} />
						))}
					</TableBody>
				</Table>
			</TableContainer>
		</>
	);
};
