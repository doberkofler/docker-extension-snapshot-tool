import {createRoot} from 'react-dom/client';
import {PromptDialog} from './PromptDialog';

type PromptOptions = {
	readonly title: string;
	readonly label?: string | undefined;
	readonly defaultValue?: string | undefined;
};

// Imperatively open a prompt dialog and resolve with the entered value.
export const showPrompt = async (options: PromptOptions): Promise<string | null> => {
	const result = await new Promise<string | null>((resolve) => {
		const container = document.createElement('div');
		document.body.append(container);

		const root = createRoot(container);

		const handleClose = (value: string | null): void => {
			root.unmount();
			container.remove();
			resolve(value);
		};

		root.render(<PromptDialog open title={options.title} label={options.label} defaultValue={options.defaultValue} onClose={handleClose} />);
	});

	return result;
};
