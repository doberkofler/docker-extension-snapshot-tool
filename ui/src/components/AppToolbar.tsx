import {type ReactElement, type SyntheticEvent} from 'react';
import {Box, Tab, Tabs} from '@mui/material';
import UploadIcon from '@mui/icons-material/Upload';
import RefreshIcon from '@mui/icons-material/Refresh';
import {ActionIconButton} from './ActionIconButton';

type Props = {
	readonly value: number;
	readonly onChange: (event: SyntheticEvent, newValue: number) => void;
	readonly onLoadImage: () => void;
	readonly onRefresh: () => void;
};

// Tab navigation and global toolbar actions.
export const AppToolbar = ({value, onChange, onLoadImage, onRefresh}: Props): ReactElement => (
	<Box sx={{borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
		<Tabs value={value} onChange={onChange} aria-label="snapshot tool sections">
			<Tab label="Container" id="tab-0" aria-controls="tabpanel-0" />
			<Tab label="Images" id="tab-1" aria-controls="tabpanel-1" />
			<Tab label="Logging" id="tab-2" aria-controls="tabpanel-2" />
		</Tabs>
		<Box sx={{ml: 2}}>
			<ActionIconButton title="Load image" size="medium" icon={<UploadIcon />} ariaLabel="load" onClick={onLoadImage} />
			<ActionIconButton title="Refresh" size="medium" icon={<RefreshIcon />} ariaLabel="refresh" onClick={onRefresh} />
		</Box>
	</Box>
);
