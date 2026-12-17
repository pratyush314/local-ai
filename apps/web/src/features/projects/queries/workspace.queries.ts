import { queryOptions } from '@tanstack/react-query';

import { getWorkspaceDirectories } from '../lib/workspace-api';

import { workspaceKeys } from './workspace.keys';

export const workspaceQueries = {
	directories: (projectId: string) =>
		queryOptions({
			queryKey: workspaceKeys.byProject(projectId),

			queryFn: ({ signal }) => getWorkspaceDirectories(projectId, signal),

			enabled: Boolean(projectId),
		}),
};
