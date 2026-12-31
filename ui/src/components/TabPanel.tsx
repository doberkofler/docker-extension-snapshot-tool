import {type ReactElement, type ReactNode} from 'react';
import {Box} from '@mui/material';

type Props = {
	readonly children?: ReactNode;
	readonly index: number;
	readonly value: number;
};

// Accessible tab panel container.
export const TabPanel = ({children, value, index}: Props): ReactElement => (
	<div role="tabpanel" hidden={value !== index} id={`tabpanel-${index}`} aria-labelledby={`tab-${index}`}>
		{value === index && <Box sx={{p: 1}}>{children}</Box>}
	</div>
);
