'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
	CreateWorkspaceDirectoryInput,
	WorkspaceDirectory,
} from '@local-ai/contracts/workspace';

import {
	createWorkspaceDirectory,
	updateWorkspaceDirectory,
	removeWorkspaceDirectory,
	scanWorkspaceDirectory,
	indexWorkspaceDirectory,
} from '../lib/workspace-api';

import { workspaceKeys } from './workspace.keys';

interface CreateDirectoryVariables {
	projectId: string;
	input: CreateWorkspaceDirectoryInput;
}

interface DirectoryVariables {
	projectId: string;
	directoryId: string;
}

interface RenameDirectoryVariables extends DirectoryVariables {
	name: string;
}

export function useCreateWorkspaceDirectoryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...workspaceKeys.all, 'register'],

		retry: false,

		mutationFn: ({ projectId, input }: CreateDirectoryVariables) =>
			createWorkspaceDirectory(projectId, input),

		onSuccess: async (directory, { projectId }) => {
			const queryKey = workspaceKeys.byProject(projectId);

			await queryClient.cancelQueries({
				queryKey,
				exact: true,
			});

			queryClient.setQueryData<WorkspaceDirectory[]>(queryKey, (current) => {
				if (!current) {
					return current;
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

export function useRenameWorkspaceDirectoryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...workspaceKeys.all, 'rename'],

		retry: false,

		mutationFn: ({ directoryId, name }: RenameDirectoryVariables) =>
			updateWorkspaceDirectory(directoryId, {
				name,
			}),

		onSuccess: async (directory, { projectId }) => {
			const queryKey = workspaceKeys.byProject(projectId);

			await queryClient.cancelQueries({
				queryKey,
				exact: true,
			});

			queryClient.setQueryData<WorkspaceDirectory[]>(queryKey, (current) =>
				current?.map((item) => (item.id === directory.id ? directory : item)),
			);

			void queryClient.invalidateQueries({
				queryKey,
				exact: true,
			});
		},
	});
}

export function useRemoveWorkspaceDirectoryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...workspaceKeys.all, 'remove'],

		retry: false,

		mutationFn: ({ directoryId }: DirectoryVariables) =>
			removeWorkspaceDirectory(directoryId),

		onSuccess: async (_, { projectId, directoryId }) => {
			const listKey = workspaceKeys.byProject(projectId);

			const availabilityKey = workspaceKeys.directoryAvailability(
				projectId,
				directoryId,
			);

			await Promise.all([
				queryClient.cancelQueries({
					queryKey: listKey,
					exact: true,
				}),

				queryClient.cancelQueries({
					queryKey: availabilityKey,
					exact: true,
				}),
			]);

			queryClient.setQueryData<WorkspaceDirectory[]>(listKey, (current) =>
				current?.filter((directory) => directory.id !== directoryId),
			);

			queryClient.removeQueries({
				queryKey: availabilityKey,
				exact: true,
			});

			void queryClient.invalidateQueries({
				queryKey: listKey,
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

		mutationFn: ({ directoryId }: DirectoryVariables) =>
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

		mutationFn: ({ directoryId }: DirectoryVariables) =>
			indexWorkspaceDirectory(directoryId),

		onSettled: async (_, __, { projectId }) => {
			await queryClient.invalidateQueries({
				queryKey: workspaceKeys.byProject(projectId),
				exact: true,
			});
		},
	});
}
