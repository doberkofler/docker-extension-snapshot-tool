import {type KnipConfig} from 'knip';

const config: KnipConfig = {
	treatConfigHintsAsErrors: true,
	workspaces: {
		'.': {
			project: ['*.config.ts'],
		},
		backend: {
			entry: ['src/index.ts'],
			project: ['src/**/*.ts'],
		},
		shared: {
			project: ['src/**/*.ts'],
		},
		ui: {
			entry: ['src/main.tsx'],
			project: ['src/**/*.{ts,tsx}'],
		},
	},
};

export default config;
