'use client';

import { useCallback, useRef, useState } from 'react';

import {
	createWorkspaceDirectorySchema,
	type CreateWorkspaceDirectoryInput,
	type WorkspaceDirectory,
} from '@local-ai/contracts/workspace';

import { useCreateWorkspaceDirectoryMutation } from '../queries/workspace.mutations';

import { isSameWorkspaceDirectoryPath } from '../lib/workspace-directory-validation';

interface UseRegisterWorkspaceDirectoryOptions {
	projectId: string;

	directories: WorkspaceDirectory[];
}

export function useRegisterWorkspaceDirectory({
	projectId,
	directories,
}: UseRegisterWorkspaceDirectoryOptions) {
	const registrationLockRef = useRef(false);

	const [isRegistering, setIsRegistering] = useState(false);

	const { mutateAsync: createDirectory } =
		useCreateWorkspaceDirectoryMutation();

	const registerDirectory = useCallback(
		async (
			input: CreateWorkspaceDirectoryInput,
		): Promise<WorkspaceDirectory> => {
			if (registrationLockRef.current) {
				throw new Error('A directory registration is already in progress.');
			}

			const parsed = createWorkspaceDirectorySchema.parse(input);

			const alreadyRegistered = directories.some((directory) =>
				isSameWorkspaceDirectoryPath(directory.path, parsed.path),
			);

			if (alreadyRegistered) {
				throw new Error('This folder is already registered with the project.');
			}

			registrationLockRef.current = true;

			setIsRegistering(true);

			try {
				return await createDirectory({
					projectId,

					input: parsed,
				});
			} finally {
				registrationLockRef.current = false;

				setIsRegistering(false);
			}
		},
		[projectId, directories, createDirectory],
	);

	const isRegistrationLocked = useCallback(
		() => registrationLockRef.current,
		[],
	);

	return {
		registerDirectory,

		isRegistering,

		isRegistrationLocked,
	};
}
