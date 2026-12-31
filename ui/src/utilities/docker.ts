import {type createDockerDesktopClient} from '@docker/extension-api-client';
import {z} from 'zod';
import {zDockerDateTime} from './util';

export type DockerDesktopClient = ReturnType<typeof createDockerDesktopClient>;

const ContainerInfoShape = z.looseObject({
	ID: z.string(),
	Names: z.string(),
	Image: z.string(),
	Status: z.string(),
	CreatedAt: zDockerDateTime,
});
export type ContainerInfo = z.infer<typeof ContainerInfoShape>;

const ImageInfoShape = z.looseObject({
	ID: z.string(),
	Repository: z.string(),
	Tag: z.string(),
	Size: z.string(),
	CreatedAt: zDockerDateTime,
});
export type ImageInfo = z.infer<typeof ImageInfoShape>;

/**
 * Fetch the list of containers.
 *
 * @param ddClient - The Docker Desktop client.
 * @returns A promise resolving to an array of containers.
 */
export const fetchContainers = async (ddClient: DockerDesktopClient): Promise<ContainerInfo[]> => {
	const result = await ddClient.docker.cli.exec('ps', ['--all', '--format', '"{{json .}}"']);
	const json: unknown = result.parseJsonLines();
	const {data, success, error} = z.array(ContainerInfoShape).safeParse(json);

	if (!success) {
		throw new Error(z.prettifyError(error));
	}

	return data;
};

/**
 * Fetch the list of images.
 *
 * @param ddClient - The Docker Desktop client.
 * @returns A promise resolving to an array of images.
 */
export const fetchImages = async (ddClient: DockerDesktopClient): Promise<ImageInfo[]> => {
	const result = await ddClient.docker.cli.exec('image', ['ls', '--all', '--format', '"{{json .}}"']);
	const json: unknown = result.parseJsonLines();
	const {data, success, error} = z.array(ImageInfoShape).safeParse(json);

	if (!success) {
		throw new Error(z.prettifyError(error));
	}

	return data;
};

/**
 * Commit a container to an image.
 *
 * @param ddClient - The Docker Desktop client.
 * @param containerId - The container id.
 * @param imageName - The image name.
 * @returns A promise when done.
 */
export const containerCommit = async (ddClient: DockerDesktopClient, containerId: string, imageName: string): Promise<void> => {
	await ddClient.docker.cli.exec('commit', [containerId, imageName]);
};

/**
 * Export an image to a file.
 *
 * @param ddClient - The Docker Desktop client.
 * @param imageId - The image id.
 * @param imageFilename - The export filename.
 * @returns A promise when done.
 */
export const imageExport = async (ddClient: DockerDesktopClient, imageId: string, imageFilename: string): Promise<void> => {
	await ddClient.docker.cli.exec('save', [imageId, '-o', imageFilename]);
};

/**
 * Delete an image.
 *
 * @param ddClient - The Docker Desktop client.
 * @param imageId - The image id.
 * @returns A promise when done.
 */
export const imageDelete = async (ddClient: DockerDesktopClient, imageId: string): Promise<void> => {
	await ddClient.docker.cli.exec('image', ['rm', imageId]);
};

/**
 * Compute the default snapshot image name for a container image.
 *
 * @param imageName - The container image name.
 * @param images - The existing images.
 * @returns The next available snapshot image name.
 */
export const getDefaultImageName = (imageName: string, images: readonly ImageInfo[]): string => {
	const prefix = `${imageName}-snapshot-`;
	const lastFilename = images
		.filter((image) => image.Repository.startsWith(imageName))
		.sort((a, b) => a.CreatedAt.getTime() - b.CreatedAt.getTime())
		.map((image) => image.Repository)
		.at(-1);

	if (lastFilename?.startsWith(prefix) === true) {
		const match = /^(?<number>\d+)/u.exec(lastFilename.slice(prefix.length));
		const number = match?.groups?.['number'];
		if (number !== undefined) {
			return `${imageName}-snapshot-${Number.parseInt(number, 10) + 1}`;
		}
	}

	return `${imageName}-snapshot-1`;
};

/**
 * Build the export filename for an image.
 *
 * @param path - The target directory.
 * @param name - The image repository name.
 * @param tag - The image tag.
 * @returns The export filename.
 */
export const getImageFilename = (path: string, name: string, tag: string): string => {
	const safeName = name.replaceAll(/[^\w.-]+/gu, '_');
	const safeTag = tag.replaceAll(/[^\w.-]+/gu, '_');

	return `${path}/${safeName}_${safeTag}.tar`;
};
