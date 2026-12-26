'use client';

import { useCallback } from 'react';

import { useQuery } from '@tanstack/react-query';

import type { WorkspaceDirectory } from '@local-ai/contracts/workspace';

import { workspaceQueries } from '../queries/workspace.queries';

const EMPTY_DIRECTORIES: WorkspaceDirectory[] = [];

export function useWorkspaceDirectories(projectId: string) {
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
	} = useQuery(workspaceQueries.directories(projectId));

	const hasData = data !== undefined;

	const isInitialError = isError && !hasData;

	const isRefreshError = isError && hasData;

	const isRefreshing = isFetching && hasData;

	const refreshDirectories = useCallback(async () => {
		await refetch();
	}, [refetch]);

	return {
		directories: data ?? EMPTY_DIRECTORIES,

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

		refreshDirectories,
	};
}
