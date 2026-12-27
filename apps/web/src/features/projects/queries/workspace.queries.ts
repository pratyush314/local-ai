import { queryOptions } from '@tanstack/react-query';

import {
	getWorkspaceDirectories,
	getWorkspaceDirectoryAvailability,
} from '../lib/workspace-api';

import { workspaceKeys } from './workspace.keys';

export const workspaceQueries = {
	directories: (projectId: string) =>
		queryOptions({
			queryKey: workspaceKeys.byProject(projectId),

			queryFn: ({ signal }) => getWorkspaceDirectories(projectId, signal),

			enabled: Boolean(projectId),
		}),

	availability: (projectId: string, directoryId: string) =>
		queryOptions({
			queryKey: workspaceKeys.directoryAvailability(projectId, directoryId),

			queryFn: ({ signal }) =>
				getWorkspaceDirectoryAvailability(directoryId, signal),

			enabled: false,

			staleTime: 30_000,

			retry: false,

			refetchOnWindowFocus: false,
		}),
};
