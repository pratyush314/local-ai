'use client';

import { useCallback } from 'react';

import type { UpdateProjectInput } from '@local-ai/contracts/project';

import {
	useCreateProjectMutation,
	useUpdateProjectMutation,
	useDeleteProjectMutation,
} from '../queries/project.mutations';

export function useProjectActions() {
	const {
		mutateAsync: createProject,
		isPending: isCreating,
		error: createError,
	} = useCreateProjectMutation();

	const {
		mutateAsync: updateProjectMutation,
		isPending: isUpdating,
		error: updateError,
	} = useUpdateProjectMutation();

	const {
		mutateAsync: deleteProjectMutation,
		isPending: isDeleting,
		error: deleteError,
	} = useDeleteProjectMutation();

	const updateProject = useCallback(
		async (projectId: string, input: UpdateProjectInput) => {
			return updateProjectMutation({
				projectId,
				input,
			});
		},
		[updateProjectMutation],
	);

	const deleteProject = useCallback(
		async (projectId: string): Promise<void> => {
			await deleteProjectMutation(projectId);
		},
		[deleteProjectMutation],
	);

	return {
		createProject,
		updateProject,
		deleteProject,

		isCreating,
		isUpdating,
		isDeleting,

		createError: createError?.message ?? null,
		updateError: updateError?.message ?? null,
		deleteError: deleteError?.message ?? null,
	};
}
