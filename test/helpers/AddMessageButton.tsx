import {type ReactElement} from 'react';
import {useLogger} from '../../ui/src/context/loggingContextValue.ts';

/**
 * Test helper that appends a fixed log message.
 *
 * @returns The button element.
 */
export const AddMessageButton = (): ReactElement => {
	const {addMessage} = useLogger();

	return (
		<button
			type="button"
			onClick={(): void => {
				addMessage('entry', 'details', 'success');
			}}
		>
			Add
		</button>
	);
};
