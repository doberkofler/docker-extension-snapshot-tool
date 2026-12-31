import {createContext, useContext} from 'react';

export type LoggingSeverity = 'success' | 'error' | 'info';

export type LoggingMessage = {
	id: number;
	timestamp: Date;
	severity: LoggingSeverity;
	message: string;
	context: string;
};

export type AddMessage = (message: string, context: string, severity: LoggingSeverity) => void;

export type LoggingContextValue = {
	messages: LoggingMessage[];
	addMessage: AddMessage;
	clear: () => void;
};

export const LoggingContext = createContext<LoggingContextValue | null>(null);

/**
 * Access the application logger.
 *
 * @returns The logging context value.
 * @throws {Error} If used outside of LoggingProvider.
 */
export const useLogger = (): LoggingContextValue => {
	const context = useContext(LoggingContext);

	if (!context) {
		throw new Error('useLogger must be used within LoggingProvider');
	}

	return context;
};
