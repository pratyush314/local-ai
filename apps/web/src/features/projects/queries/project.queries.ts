import { queryOptions } from '@tanstack/react-query';

import { getProject, getProjects } from '../lib/project-api';

import { projectKeys } from './project.keys';

export const projectQueries = {
	list: () =>
		queryOptions({
			queryKey: projectKeys.list(),
			queryFn: ({ signal }) => getProjects(signal),
		}),

	detail: (projectId: string) =>
		queryOptions({
			queryKey: projectKeys.detail(projectId),

			queryFn: ({ signal }) => getProject(projectId, signal),

			enabled: Boolean(projectId),
		}),
};
