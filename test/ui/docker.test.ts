import {describe, expect, it, vi} from 'vitest';
import {
	containerCommit,
	fetchContainers,
	fetchImages,
	getDefaultImageName,
	getImageFilename,
	imageDelete,
	imageExport,
	type DockerDesktopClient,
	type ImageInfo,
} from '../../ui/src/utilities/docker.ts';

const createdAt = new Date('2025-11-02T21:33:14.000Z');

const imageOf = (overrides: Partial<ImageInfo>): ImageInfo => ({
	ID: 'sha256:image',
	Repository: 'alpine',
	Tag: 'latest',
	Size: '1MB',
	CreatedAt: createdAt,
	...overrides,
});

const createClient = (result: {stdout?: string; stderr?: string; parseJsonLines?: () => unknown}): DockerDesktopClient => {
	const exec = vi
		.fn<(command: string, args: readonly string[]) => Promise<{stdout: string; stderr: string; parseJsonLines: () => unknown}>>()
		.mockResolvedValue({
			stdout: result.stdout ?? '',
			stderr: result.stderr ?? '',
			parseJsonLines: result.parseJsonLines ?? ((): unknown => []),
		});

	return {docker: {cli: {exec}}} as unknown as DockerDesktopClient;
};

describe('docker CLI wrappers', () => {
	const containerRow = {
		ID: 'container-1',
		Names: 'web',
		Image: 'nginx:latest',
		Status: 'Up 2 hours',
		CreatedAt: '2025-11-02 22:33:14 +0100 CET',
	};
	const imageRow = {
		ID: 'sha256:image',
		Repository: 'alpine',
		Tag: 'latest',
		Size: '1MB',
		CreatedAt: '2025-11-02 22:33:14 +0100 CET',
	};

	it('fetches and validates containers', async () => {
		const client = createClient({parseJsonLines: (): unknown => [containerRow]});

		const containers = await fetchContainers(client);

		expect(client.docker.cli.exec).toHaveBeenCalledWith('ps', ['--all', '--format', '"{{json .}}"']);
		expect(containers[0]?.CreatedAt).toStrictEqual(createdAt);
	});

	it('rejects invalid container payloads', async () => {
		const client = createClient({parseJsonLines: (): unknown => [{ID: 1}]});

		await expect(fetchContainers(client)).rejects.toThrow(/ID/u);
	});

	it('fetches and validates images', async () => {
		const client = createClient({parseJsonLines: (): unknown => [imageRow]});

		const images = await fetchImages(client);

		expect(client.docker.cli.exec).toHaveBeenCalledWith('image', ['ls', '--all', '--format', '"{{json .}}"']);
		expect(images[0]?.Repository).toBe('alpine');
	});

	it('rejects invalid image payloads', async () => {
		const client = createClient({parseJsonLines: (): unknown => [{ID: 1}]});

		await expect(fetchImages(client)).rejects.toThrow(/ID/u);
	});

	it('commits, exports, and deletes through the docker CLI', async () => {
		const client = createClient({});

		await containerCommit(client, 'container-1', 'snapshot:1');
		await imageExport(client, 'sha256:image', '/tmp/image.tar');
		await imageDelete(client, 'sha256:image');

		expect(client.docker.cli.exec).toHaveBeenNthCalledWith(1, 'commit', ['container-1', 'snapshot:1']);
		expect(client.docker.cli.exec).toHaveBeenNthCalledWith(2, 'save', ['sha256:image', '-o', '/tmp/image.tar']);
		expect(client.docker.cli.exec).toHaveBeenNthCalledWith(3, 'image', ['rm', 'sha256:image']);
	});
});

describe('image helpers', () => {
	it('starts snapshots at one without an existing snapshot', () => {
		expect(getDefaultImageName('alpine', [])).toBe('alpine-snapshot-1');
		expect(getDefaultImageName('alpine', [imageOf({Repository: 'other-snapshot-4'})])).toBe('alpine-snapshot-1');
	});

	it('increments the newest snapshot number', () => {
		const images = [
			imageOf({ID: 'older', Repository: 'alpine-snapshot-1', CreatedAt: new Date('2025-01-01T00:00:00Z')}),
			imageOf({ID: 'newer', Repository: 'alpine-snapshot-4', CreatedAt: new Date('2025-02-01T00:00:00Z')}),
		];

		expect(getDefaultImageName('alpine', images)).toBe('alpine-snapshot-5');
	});

	it('falls back to one when the snapshot suffix has no number', () => {
		const images = [imageOf({Repository: 'alpine-snapshot-abc'})];

		expect(getDefaultImageName('alpine', images)).toBe('alpine-snapshot-1');
	});

	it('sanitizes export filenames', () => {
		expect(getImageFilename('/tmp', 'my repo/image', 'v1:latest')).toBe('/tmp/my_repo_image_v1_latest.tar');
	});
});
