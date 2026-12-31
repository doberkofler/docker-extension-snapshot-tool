import {useQuery} from '@tanstack/react-query';
import {fetchContainers, fetchImages, type ContainerInfo, type DockerDesktopClient, type ImageInfo} from '../utilities/docker';
import {sortByStringProp} from '../utilities/util';

export type UseDockerDataResult = {
	containers: ContainerInfo[];
	images: ImageInfo[];
	loading: boolean;
	error: string | null;
	loadDockerData: () => Promise<void>;
};

const fetchDockerData = async (ddClient: DockerDesktopClient): Promise<{containers: ContainerInfo[]; images: ImageInfo[]}> => {
	const [containerData, imageData] = await Promise.all([fetchContainers(ddClient), fetchImages(ddClient)]);
	return {
		containers: sortByStringProp(containerData, 'Names'),
		images: sortByStringProp(imageData, 'Repository'),
	};
};

/**
 * Custom hook for Docker data.
 *
 * @param ddClient - The Docker Desktop client.
 * @returns The Docker data and refresh action.
 */
export const useDockerData = (ddClient: DockerDesktopClient): UseDockerDataResult => {
	const query = useQuery({
		queryKey: ['docker-data'],
		queryFn: async (): Promise<{containers: ContainerInfo[]; images: ImageInfo[]}> => {
			const data = await fetchDockerData(ddClient);
			return data;
		},
	});

	const loadDockerData = async (): Promise<void> => {
		await query.refetch();
	};

	return {
		containers: query.data?.containers ?? [],
		images: query.data?.images ?? [],
		loading: query.isFetching,
		error: query.error?.message ?? null,
		loadDockerData,
	};
};
