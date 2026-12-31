// @vitest-environment jsdom
import {type ReactElement, type ReactNode} from 'react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {act, cleanup, renderHook, waitFor} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {useDockerData} from '../../ui/src/hooks/useDockerData.ts';
import {type ContainerInfo, type DockerDesktopClient, type ImageInfo} from '../../ui/src/utilities/docker.ts';

const mocks = vi.hoisted(() => ({
	fetchContainers: vi.fn<(client: DockerDesktopClient) => Promise<ContainerInfo[]>>(),
	fetchImages: vi.fn<(client: DockerDesktopClient) => Promise<ImageInfo[]>>(),
}));

vi.mock(import('../../ui/src/utilities/docker'), () => ({
	fetchContainers: mocks.fetchContainers,
	fetchImages: mocks.fetchImages,
}));

const ddClient = {} as DockerDesktopClient;
const createdAt = new Date('2025-11-02T21:33:14.000Z');

const container = (name: string): ContainerInfo => ({
	ID: name,
	Names: name,
	Image: 'alpine',
	Status: 'Up',
	CreatedAt: createdAt,
});

const image = (repository: string): ImageInfo => ({
	ID: repository,
	Repository: repository,
	Tag: 'latest',
	Size: '1MB',
	CreatedAt: createdAt,
});

const createWrapper = (): ((props: {readonly children: ReactNode}) => ReactElement) => {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {retry: false},
		},
	});

	const Wrapper = ({children}: {readonly children: ReactNode}): ReactElement => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;

	return Wrapper;
};

describe('useDockerData', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	afterEach(() => {
		cleanup();
	});

	it('loads and sorts containers and images', async () => {
		mocks.fetchContainers.mockResolvedValue([container('zeta'), container('alpha')]);
		mocks.fetchImages.mockResolvedValue([image('ubuntu'), image('alpine')]);

		const {result} = renderHook(() => useDockerData(ddClient), {wrapper: createWrapper()});

		await waitFor(() => {
			expect(result.current.loading).toBe(false);
		});

		expect(result.current.containers.map((item) => item.Names)).toStrictEqual(['alpha', 'zeta']);
		expect(result.current.images.map((item) => item.Repository)).toStrictEqual(['alpine', 'ubuntu']);
		expect(result.current.error).toBeNull();
	});

	it('exposes load errors', async () => {
		mocks.fetchContainers.mockRejectedValue(new Error('docker failed'));
		mocks.fetchImages.mockResolvedValue([]);

		const {result} = renderHook(() => useDockerData(ddClient), {wrapper: createWrapper()});

		await waitFor(() => {
			expect(result.current.error).toBe('docker failed');
		});

		expect(result.current.containers).toStrictEqual([]);
		expect(result.current.images).toStrictEqual([]);
	});

	it('refetches data on demand', async () => {
		mocks.fetchContainers.mockResolvedValueOnce([container('first')]).mockResolvedValueOnce([container('second')]);
		mocks.fetchImages.mockResolvedValue([]);

		const {result} = renderHook(() => useDockerData(ddClient), {wrapper: createWrapper()});

		await waitFor(() => {
			expect(result.current.containers[0]?.Names).toBe('first');
		});

		await act(async () => {
			await result.current.loadDockerData();
		});

		await waitFor(() => {
			expect(result.current.containers[0]?.Names).toBe('second');
		});
	});
});
