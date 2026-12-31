import {access, rm} from 'node:fs/promises';
import {createApp} from './app.ts';
import {logInfo} from './logger.ts';

const SOCKET_PATH = '/run/guest-services/backend.sock';

const socketExists = async (): Promise<boolean> => {
	try {
		await access(SOCKET_PATH);
		return true;
	} catch {
		return false;
	}
};

if (await socketExists()) {
	logInfo(`[startup] Removing old socket file "${SOCKET_PATH}"`);
	await rm(SOCKET_PATH, {force: true});
}

const app = createApp();

app.listen(SOCKET_PATH, (): void => {
	logInfo(`[server] Backend listening on Unix socket "${SOCKET_PATH}"`);
});
