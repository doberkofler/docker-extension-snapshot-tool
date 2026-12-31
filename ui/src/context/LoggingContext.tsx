import {type ReactElement, type ReactNode, useCallback, useMemo, useState} from 'react';
import {LoggingContext, type LoggingMessage, type LoggingSeverity} from './loggingContextValue';

type Props = {
	readonly children: ReactNode;
};

// Provide logging state and actions to the component tree.
export const LoggingProvider = ({children}: Props): ReactElement => {
	const [messages, setMessages] = useState<LoggingMessage[]>([]);

	const addMessage = useCallback((message: string, context: string, severity: LoggingSeverity): void => {
		setMessages((previous) => [
			...previous,
			{
				id: (previous.at(-1)?.id ?? 0) + 1,
				timestamp: new Date(),
				severity,
				message,
				context,
			},
		]);
	}, []);

	const clear = useCallback((): void => {
		setMessages([]);
	}, []);

	const value = useMemo(() => ({messages, addMessage, clear}), [messages, addMessage, clear]);

	return <LoggingContext.Provider value={value}>{children}</LoggingContext.Provider>;
};
