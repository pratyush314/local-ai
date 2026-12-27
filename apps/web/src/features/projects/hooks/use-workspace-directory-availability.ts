'use client';

import { useCallback } from 'react';

import { useQuery } from '@tanstack/react-query';

import { workspaceQueries } from '../queries/workspace.queries';

export function useWorkspaceDirectoryAvailability(
	projectId: string,
	directoryId: string,
) {
	const { data, dataUpdatedAt, isFetching, isError, isPaused, error, refetch } =
		useQuery(workspaceQueries.availability(projectId, directoryId));

	const checkAvailability = useCallback(async () => {
		await refetch({
			cancelRefetch: false,
		});
	}, [refetch]);

	return {
		available: data?.available ?? null,

		checkedAt: dataUpdatedAt > 0 ? new Date(dataUpdatedAt).toISOString() : null,

		isChecking: isFetching,
		isError,
		isPaused,

		error: error?.message ?? null,

		checkAvailability,
	};
}
