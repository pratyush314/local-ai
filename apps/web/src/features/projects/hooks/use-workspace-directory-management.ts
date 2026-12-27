'use client';

import { useCallback, useRef, useState } from 'react';

import {
	updateWorkspaceDirectorySchema,
	type WorkspaceDirectory,
} from '@local-ai/contracts/workspace';

import {
	useRenameWorkspaceDirectoryMutation,
	useRemoveWorkspaceDirectoryMutation,
} from '../queries/workspace.mutations';

interface UseWorkspaceDirectoryManagementOptions {
	projectId: string;
	directories: WorkspaceDirectory[];
	disabled?: boolean;
}

type DirectoryManagementOperation = {
	directoryId: string;
	kind: 'rename' | 'remove';
};

export function useWorkspaceDirectoryManagement({
	projectId,
	directories,
	disabled = false,
}: UseWorkspaceDirectoryManagementOptions) {
	const managementLockRef = useRef(false);

	const [activeOperation, setActiveOperation] =
		useState<DirectoryManagementOperation | null>(null);

	const { mutateAsync: renameMutation } = useRenameWorkspaceDirectoryMutation();

	const { mutateAsync: removeMutation } = useRemoveWorkspaceDirectoryMutation();

	const executeOperation = useCallback(
		async <T>(
			operation: DirectoryManagementOperation,
			action: () => Promise<T>,
		): Promise<T> => {
			if (disabled || managementLockRef.current) {
				throw new Error('Another workspace operation is in progress.');
			}

			const belongsToProject = directories.some(
				(directory) =>
					directory.id === operation.directoryId &&
					directory.projectId === projectId,
			);

			if (!belongsToProject) {
				throw new Error(
					'This directory does not belong to the current project.',
				);
			}

			managementLockRef.current = true;

			setActiveOperation(operation);

			try {
				return await action();
			} finally {
				managementLockRef.current = false;

				setActiveOperation(null);
			}
		},
		[disabled, directories, projectId],
	);

	const renameDirectory = useCallback(
		async (directoryId: string, name: string): Promise<WorkspaceDirectory> => {
			const input = updateWorkspaceDirectorySchema.parse({
				name,
			});

			return executeOperation(
				{
					directoryId,
					kind: 'rename',
				},
				() =>
					renameMutation({
						projectId,
						directoryId,
						name: input.name!,
					}),
			);
		},
		[executeOperation, renameMutation, projectId],
	);

	const removeDirectory = useCallback(
		async (directoryId: string): Promise<void> => {
			await executeOperation(
				{
					directoryId,
					kind: 'remove',
				},
				() =>
					removeMutation({
						projectId,
						directoryId,
					}),
			);
		},
		[executeOperation, removeMutation, projectId],
	);

	const isManagementLocked = useCallback(() => managementLockRef.current, []);

	return {
		activeOperation,

		isManagingDirectory: activeOperation !== null,

		isRenaming: activeOperation?.kind === 'rename',

		isRemoving: activeOperation?.kind === 'remove',

		isManagementLocked,

		renameDirectory,
		removeDirectory,
	};
}
