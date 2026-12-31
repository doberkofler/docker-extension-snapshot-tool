import {type ReactElement} from 'react';
import {TableCell, TableHead, TableRow, Typography} from '@mui/material';

// Header row for the containers table.
export const ContainerTableHead = (): ReactElement => (
	<TableHead>
		<TableRow sx={{backgroundColor: 'grey.100'}}>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Name
				</Typography>
			</TableCell>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Container ID
				</Typography>
			</TableCell>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Image
				</Typography>
			</TableCell>
			<TableCell>
				<Typography variant="subtitle2" sx={{fontWeight: 600}}>
					Status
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
