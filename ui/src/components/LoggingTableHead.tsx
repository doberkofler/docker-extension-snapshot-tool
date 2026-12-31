import {type ReactElement} from 'react';
import {TableCell, TableHead, TableRow, Typography} from '@mui/material';

// Header row for the logging table.
export const LoggingTableHead = (): ReactElement => (
	<TableHead>
		<TableRow sx={{backgroundColor: 'grey.100'}}>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Id
				</Typography>
			</TableCell>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Timestamp
				</Typography>
			</TableCell>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Severity
				</Typography>
			</TableCell>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Message
				</Typography>
			</TableCell>
		</TableRow>
	</TableHead>
);
