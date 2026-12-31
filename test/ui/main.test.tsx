// @vitest-environment jsdom
import {afterEach, describe, expect, it, vi} from 'vitest';

const mocks = vi.hoisted(() => {
	const render = vi.fn<(node: unknown) => void>();
	const createRoot = vi.fn<(container: unknown) => {render: typeof render}>(() => ({render}));

	return {render, createRoot};
});

vi.mock(import('react-dom/client'), () => ({
	createRoot: mocks.createRoot as never,
}));

vi.mock(import('../../ui/src/components/App.tsx'), () => ({
	App: ((): null => null) as never,
}));

describe('main entry', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		vi.resetModules();
		vi.clearAllMocks();
	});

	it('mounts the application into the root element', async () => {
		document.body.innerHTML = '<div id="root"></div>';

		await import('../../ui/src/main.tsx');

		expect(mocks.createRoot).toHaveBeenCalledWith(document.querySelector('#root'));
		expect(mocks.render).toHaveBeenCalledTimes(1);
	});

	it('does nothing without a root element', async () => {
		await import('../../ui/src/main.tsx');

		expect(mocks.createRoot).not.toHaveBeenCalled();
	});
});
