'use client';

import { useCallback } from 'react';

import { useQuery } from '@tanstack/react-query';

import type { WorkspaceDirectory } from '@local-ai/contracts/workspace';

import { workspaceQueries } from '../queries/workspace.queries';

const EMPTY_DIRECTORIES: WorkspaceDirectory[] = [];

export function useWorkspaceDirectories(projectId: string) {
	const { data, isLoading, isFetching, isSuccess, error, refetch } = useQuery(
		workspaceQueries.directories(projectId),
	);

	const refreshDirectories = useCallback(async () => {
		await refetch();
	}, [refetch]);

	return {
		directories: data ?? EMPTY_DIRECTORIES,

		isLoading,
		isFetching,
		isSuccess,

		error: error?.message ?? null,

		refreshDirectories,
	};
}
