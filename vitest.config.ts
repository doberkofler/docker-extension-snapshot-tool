import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vitest/config';

// The Docker extension client publishes only a browser main field, which Vitest's
// Node resolver does not consult. Resolve the shipped browser bundle explicitly.
const dockerExtensionClient = fileURLToPath(new URL('ui/node_modules/@docker/extension-api-client/dist/index.js', import.meta.url));

export default defineConfig({
	test: {
		alias: {'@docker/extension-api-client': dockerExtensionClient},
		environment: 'node',
		include: ['test/**/*.test.{ts,tsx}'],
		reporters: ['default'],
		testTimeout: 30_000,
		hookTimeout: 30_000,
		coverage: {
			enabled: false,
			provider: 'v8',
			include: ['shared/src/**/*.ts', 'backend/src/**/*.ts', 'ui/src/**/*.{ts,tsx}'],
			reporter: ['text', 'html'],
			thresholds: {
				statements: 90,
				lines: 90,
				functions: 90,
				branches: 75,
			},
		},
	},
});
