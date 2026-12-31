import {linter as defaults} from './oxc.config.ts';

// Project-specific Oxlint overrides.
const rules: Partial<typeof defaults.rules> = {};
type OverrideType = Readonly<{files: readonly string[]; rules: Readonly<Record<string, 'off' | 'warn' | 'error'>>}>;
const overrides: OverrideType[] = [
	{
		// Tests group actions and assertions by behavior. Keep the individual
		// hook and test-block padding rules; the aggregate also enforces assertion padding.
		files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx'],
		rules: {
			'vitest/padding-around-all': 'off',
			'vitest/padding-around-expect-groups': 'off',
			// `vitest/prefer-called-times` requires `toHaveBeenCalledTimes(1)` while
			// `vitest/prefer-called-once` requires `toHaveBeenCalledOnce()`; keep the
			// explicit call-count form for single calls.
			'vitest/prefer-called-once': 'off',
		},
	},
	{
		// React's imperative dialog mount resolves through a callback; wrapping it in
		// a Promise is the only way to await the dialog result.
		files: ['ui/src/components/showPrompt.tsx'],
		rules: {
			'promise/avoid-new': 'off',
		},
	},
	{
		// The Node child_process callback API resolves through a callback; wrapping it
		// in a Promise is the only way to await the command result. This ESM entrypoint
		// is executed directly by the container and never loaded with require(esm).
		files: ['backend/src/app.ts', 'backend/src/index.ts'],
		rules: {
			'promise/avoid-new': 'off',
			'promise/prefer-await-to-callbacks': 'off',
			'node/no-top-level-await': 'off',
		},
	},
];

const config = {
	...defaults,
	rules: {...defaults.rules, ...rules},
	overrides: [...defaults.overrides, ...overrides],
	ignorePatterns: [...defaults.ignorePatterns],
};

export default config;
