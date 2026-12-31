import {type ReactElement} from 'react';
import {TableCell, TableHead, TableRow, Typography} from '@mui/material';

// Header row for the images table.
export const ImageTableHead = (): ReactElement => (
	<TableHead>
		<TableRow sx={{backgroundColor: 'grey.100'}}>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					ID
				</Typography>
			</TableCell>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Name
				</Typography>
			</TableCell>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Tag
				</Typography>
			</TableCell>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Size
				</Typography>
			</TableCell>
			<TableCell align="center">
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Actions
				</Typography>
			</TableCell>
		</TableRow>
	</TableHead>
);
