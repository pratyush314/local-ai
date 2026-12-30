'use client';

import {
	useMutation,
	useQueryClient,
	type QueryClient,
} from '@tanstack/react-query';

import type {
	CreateProjectInput,
	Project,
	UpdateProjectInput,
} from '@local-ai/contracts/project';

import { clearProjectDrafts } from '@/features/chat/stores/chat-draft.store';

import { conversationKeys } from '@/features/conversations/queries/conversation.keys';

import {
	createProject,
	updateProject,
	deleteProject,
} from '../lib/project-api';

import { projectKeys } from './project.keys';
import { workspaceKeys } from './workspace.keys';

interface UpdateProjectVariables {
	projectId: string;
	input: UpdateProjectInput;
}

async function syncProjectCache(
	queryClient: QueryClient,
	project: Project,
): Promise<void> {
	await queryClient.cancelQueries({
		queryKey: projectKeys.list(),
		exact: true,
	});

	await queryClient.cancelQueries({
		queryKey: projectKeys.detail(project.id),
		exact: true,
	});

	queryClient.setQueryData(projectKeys.detail(project.id), project);

	queryClient.setQueryData<Project[]>(projectKeys.list(), (current) => {
		if (!current) {
			return undefined;
		}

		const exists = current.some((item) => item.id === project.id);

		if (exists) {
			return current.map((item) => (item.id === project.id ? project : item));
		}

		return [project, ...current];
	});

	await queryClient.invalidateQueries({
		queryKey: projectKeys.lists(),
	});
}

export function useCreateProjectMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...projectKeys.all, 'create'],

		mutationFn: (input: CreateProjectInput) => createProject(input),

		onSuccess: (project) => syncProjectCache(queryClient, project),
	});
}

export function useUpdateProjectMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...projectKeys.all, 'update'],

		mutationFn: ({ projectId, input }: UpdateProjectVariables) =>
			updateProject(projectId, input),

		onSuccess: (project) => syncProjectCache(queryClient, project),
	});
}

export function useDeleteProjectMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...projectKeys.all, 'delete'],

		mutationFn: (projectId: string) => deleteProject(projectId),

		onSuccess: async (_, projectId) => {
			// Remove all existing-conversation and new-chat
			// drafts belonging to the deleted project.
			clearProjectDrafts(projectId);

			await queryClient.cancelQueries({
				queryKey: projectKeys.list(),
				exact: true,
			});

			await queryClient.cancelQueries({
				queryKey: projectKeys.detail(projectId),
			});

			queryClient.setQueryData<Project[]>(projectKeys.list(), (current) =>
				current?.filter((project) => project.id !== projectId),
			);

			queryClient.removeQueries({
				queryKey: projectKeys.detail(projectId),
			});

			await queryClient.cancelQueries({
				queryKey: workspaceKeys.byProject(projectId),
				exact: true,
			});

			queryClient.removeQueries({
				queryKey: workspaceKeys.byProject(projectId),
				exact: true,
			});

			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: projectKeys.lists(),
				}),

				queryClient.invalidateQueries({
					queryKey: conversationKeys.lists(),
				}),

				queryClient.invalidateQueries({
					queryKey: conversationKeys.details(),
				}),
			]);
		},
	});
}
