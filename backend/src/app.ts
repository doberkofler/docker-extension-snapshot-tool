import express, {type Express, type Request, type Response} from 'express';
import {execFile} from 'node:child_process';
import {z} from 'zod';
import {logError, logInfo} from './logger.ts';
import {errorToString} from './util.ts';

const ContainerShape = z.record(z.string(), z.unknown());

export type DockerRunner = (args: readonly string[]) => Promise<string>;

/**
 * Run the Docker CLI with the given arguments.
 *
 * @param args - The Docker CLI arguments.
 * @returns The command stdout.
 */
const runDocker = async (args: readonly string[]): Promise<string> => {
	const stdout = await new Promise<string>((resolve, reject) => {
		execFile('docker', [...args], (error, stdoutText) => {
			if (error) {
				reject(error instanceof Error ? error : new Error(errorToString(error)));
				return;
			}
			resolve(stdoutText);
		});
	});
	return stdout;
};

/**
 * Parse Docker CLI JSON lines into validated container records.
 *
 * @param stdout - The Docker CLI stdout.
 * @returns The parsed container records.
 */
export const parseContainerLines = (stdout: string): Record<string, unknown>[] =>
	stdout
		.split('\n')
		.map((line) => line.trim())
		.filter((line) => line.length > 0)
		.map((line) => ContainerShape.parse(JSON.parse(line)));

const fetchContainers = async (dockerRunner: DockerRunner): Promise<Record<string, unknown>[]> => {
	const stdout = await dockerRunner(['ps', '--all', '--format', '{{json .}}']);
	return parseContainerLines(stdout);
};

const handleContainers = async (response: Response, dockerRunner: DockerRunner): Promise<void> => {
	logInfo('[/containers] Fetching Docker containers');
	try {
		const data = await fetchContainers(dockerRunner);
		logInfo(`[/containers] Found ${data.length} containers`);
		response.json(data);
	} catch (error) {
		logError('[/containers] Error:', error);
		response.status(500).json({error: errorToString(error)});
	}
};

/**
 * Create the Express application serving the extension API.
 *
 * @param dockerRunner - The Docker command runner.
 * @returns The Express application.
 */
export const createApp = (dockerRunner: DockerRunner = runDocker): Express => {
	const app = express();
	app.use(express.json());

	// Logging middleware
	app.use((request: Request, response: Response, next: () => void): void => {
		const start = Date.now();
		const timestamp = new Date().toISOString();

		logInfo(`[${timestamp}] ${request.method} ${request.path}`);

		response.on('finish', (): void => {
			const duration = Date.now() - start;
			logInfo(`[${timestamp}] ${request.method} ${request.path} - ${response.statusCode} (${duration}ms)`);
		});

		next();
	});

	app.get('/containers', (_request: Request, response: Response): void => {
		void handleContainers(response, dockerRunner);
	});

	return app;
};
