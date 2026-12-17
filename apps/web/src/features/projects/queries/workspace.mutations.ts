'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
	CreateWorkspaceDirectoryInput,
	WorkspaceDirectory,
} from '@local-ai/contracts/workspace';

import {
	createWorkspaceDirectory,
	scanWorkspaceDirectory,
	indexWorkspaceDirectory,
} from '../lib/workspace-api';

import { workspaceKeys } from './workspace.keys';

interface CreateWorkspaceDirectoryVariables {
	projectId: string;
	input: CreateWorkspaceDirectoryInput;
}

interface WorkspaceDirectoryVariables {
	projectId: string;
	directoryId: string;
}

export function useCreateWorkspaceDirectoryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...workspaceKeys.all, 'register'],

		retry: false,

		mutationFn: ({ projectId, input }: CreateWorkspaceDirectoryVariables) =>
			createWorkspaceDirectory(projectId, input),

		onSuccess: async (directory, { projectId }) => {
			const queryKey = workspaceKeys.byProject(projectId);

			await queryClient.cancelQueries({
				queryKey,
				exact: true,
			});

			queryClient.setQueryData<WorkspaceDirectory[]>(queryKey, (current) => {
				if (!current) {
					return undefined;
				}

				return [
					...current.filter((item) => item.id !== directory.id),
					directory,
				];
			});

			await queryClient.invalidateQueries({
				queryKey,
				exact: true,
			});
		},
	});
}

export function useScanWorkspaceDirectoryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...workspaceKeys.all, 'scan'],

		retry: false,

		mutationFn: ({ directoryId }: WorkspaceDirectoryVariables) =>
			scanWorkspaceDirectory(directoryId),

		onSettled: async (_, __, { projectId }) => {
			await queryClient.invalidateQueries({
				queryKey: workspaceKeys.byProject(projectId),

				exact: true,
			});
		},
	});
}

export function useIndexWorkspaceDirectoryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...workspaceKeys.all, 'index'],

		retry: false,

		mutationFn: ({ directoryId }: WorkspaceDirectoryVariables) =>
			indexWorkspaceDirectory(directoryId),

		onSettled: async (_, __, { projectId }) => {
			await queryClient.invalidateQueries({
				queryKey: workspaceKeys.byProject(projectId),

				exact: true,
			});
		},
	});
}
