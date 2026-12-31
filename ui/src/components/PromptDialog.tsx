import {type ReactElement, useState} from 'react';
import {Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField} from '@mui/material';

type Props = {
	readonly open: boolean;
	readonly title: string;
	readonly label?: string | undefined;
	readonly defaultValue?: string | undefined;
	readonly onClose: (value: string | null) => void;
};

// Dialog prompting the user for a single text value.
export const PromptDialog = ({open, title, label = 'Enter value', defaultValue = '', onClose}: Props): ReactElement => {
	const [value, setValue] = useState<string>(defaultValue);

	const handleCancel = (): void => {
		onClose(null);
	};
	const handleOk = (): void => {
		onClose(value);
	};

	return (
		<Dialog open={open} onClose={handleCancel} fullWidth maxWidth="xs">
			<DialogTitle>{title}</DialogTitle>
			<DialogContent>
				<TextField
					autoFocus
					margin="dense"
					label={label}
					type="text"
					fullWidth
					variant="standard"
					value={value}
					onChange={(event): void => {
						setValue(event.target.value);
					}}
				/>
			</DialogContent>
			<DialogActions>
				<Button onClick={handleCancel}>Cancel</Button>
				<Button onClick={handleOk} variant="contained">
					OK
				</Button>
			</DialogActions>
		</Dialog>
	);
};
