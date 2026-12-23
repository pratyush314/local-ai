'use client';

import { useCallback } from 'react';

import { useQuery } from '@tanstack/react-query';

import type { Project } from '@local-ai/contracts/project';

import { projectQueries } from '../queries/project.queries';

const EMPTY_PROJECTS: Project[] = [];

export function useProjects() {
	const {
		data,
		isLoading,
		isPending,
		isFetching,
		isSuccess,
		isError,
		isPaused,
		error,
		refetch,
	} = useQuery(projectQueries.list());

	const hasData = data !== undefined;

	const isInitialError = isError && !hasData;

	const isRefreshError = isError && hasData;

	const isRefreshing = isFetching && hasData;

	const refreshProjects = useCallback(async () => {
		await refetch();
	}, [refetch]);

	return {
		projects: data ?? EMPTY_PROJECTS,

		hasData,

		isLoading,
		isPending,
		isFetching,
		isSuccess,
		isPaused,

		isInitialError,
		isRefreshError,
		isRefreshing,

		error: error?.message ?? null,

		refreshProjects,
	};
}
