'use client';

import { useCallback } from 'react';

import { useQuery } from '@tanstack/react-query';

import { projectQueries } from '../queries/project.queries';

export function useProject(projectId: string) {
	const { data, isLoading, isFetching, isSuccess, error, refetch } = useQuery(
		projectQueries.detail(projectId),
	);

	const refreshProject = useCallback(async () => {
		await refetch();
	}, [refetch]);

	return {
		project: data ?? null,

		isLoading,
		isFetching,
		isSuccess,

		error: error?.message ?? null,

		refreshProject,
	};
}
