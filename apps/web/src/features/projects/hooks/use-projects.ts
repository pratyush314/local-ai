'use client';

import { useCallback } from 'react';

import { useQuery } from '@tanstack/react-query';

import type { Project } from '@local-ai/contracts/project';

import { projectQueries } from '../queries/project.queries';

const EMPTY_PROJECTS: Project[] = [];

export function useProjects() {
	const { data, isLoading, isFetching, isSuccess, error, refetch } = useQuery(
		projectQueries.list(),
	);

	const refreshProjects = useCallback(async () => {
		await refetch();
	}, [refetch]);

	return {
		projects: data ?? EMPTY_PROJECTS,

		isLoading,
		isFetching,
		isSuccess,

		error: error?.message ?? null,

		refreshProjects,
	};
}
