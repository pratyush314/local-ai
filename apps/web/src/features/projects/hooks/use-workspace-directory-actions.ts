'use client';

import { useCallback, useRef, useState } from 'react';

import type { WorkspaceDirectory } from '@local-ai/contracts/workspace';

import {
	useScanWorkspaceDirectoryMutation,
	useIndexWorkspaceDirectoryMutation,
} from '../queries/workspace.mutations';

import type {
	DirectoryOperationKind,
	DirectoryOperationMap,
	DirectoryOperationResults,
	DirectoryOperationStage,
	DirectoryOperationState,
} from '../types/workspace-directory-operation.types';

interface UseWorkspaceDirectoryActionsOptions {
	projectId: string;

	directories: WorkspaceDirectory[];

	disabled?: boolean;
}

interface ExecuteOperationOptions {
	directoryId: string;

	kind: DirectoryOperationKind;

	resumeFrom?: DirectoryOperationStage;

	previousResults?: DirectoryOperationResults;

	registeredDirectory?: WorkspaceDirectory;
}

export function useWorkspaceDirectoryActions({
	projectId,
	directories,
	disabled = false,
}: UseWorkspaceDirectoryActionsOptions) {
	const [operations, setOperations] = useState<DirectoryOperationMap>({});

	const [activeDirectoryId, setActiveDirectoryId] = useState<string | null>(
		null,
	);

	const operationLockRef = useRef(false);

	const { mutateAsync: scanDirectory } = useScanWorkspaceDirectoryMutation();

	const { mutateAsync: indexDirectory } = useIndexWorkspaceDirectoryMutation();

	const updateOperation = useCallback((operation: DirectoryOperationState) => {
		setOperations((current) => ({
			...current,

			[operation.directoryId]: operation,
		}));
	}, []);

	const executeOperation = useCallback(
		async ({
			directoryId,
			kind,
			resumeFrom,
			previousResults,
			registeredDirectory,
		}: ExecuteOperationOptions) => {
			if (disabled || operationLockRef.current) {
				return;
			}

			const directory =
				registeredDirectory ??
				directories.find((item) => item.id === directoryId);

			if (
				!directory ||
				directory.id !== directoryId ||
				directory.projectId !== projectId
			) {
				return;
			}

			operationLockRef.current = true;

			setActiveDirectoryId(directoryId);

			const startedAt = new Date().toISOString();

			let results: DirectoryOperationResults = {
				...previousResults,
			};

			let stage: DirectoryOperationStage =
				resumeFrom ?? (kind === 'index' ? 'indexing' : 'scanning');

			const publishRunning = () => {
				updateOperation({
					directoryId,

					kind,

					status: 'running',

					stage,

					results: { ...results },

					startedAt,
				});
			};

			try {
				if (stage === 'scanning') {
					// A new scan supersedes any previous
					// indexing result in this workflow.
					results = {};

					publishRunning();

					const scan = await scanDirectory({
						projectId,

						directoryId,
					});

					results = {
						...results,

						scan,
					};
				}

				if (kind === 'index' || kind === 'sync') {
					stage = 'indexing';

					results = {
						...results,

						indexing: undefined,
					};

					publishRunning();

					const indexing = await indexDirectory({
						projectId,

						directoryId,
					});

					results = {
						...results,

						indexing,
					};
				}

				updateOperation({
					directoryId,

					kind,

					status: 'completed',

					results: { ...results },

					startedAt,

					finishedAt: new Date().toISOString(),
				});
			} catch (error) {
				updateOperation({
					directoryId,

					kind,

					status: 'failed',

					stage,

					results: { ...results },

					startedAt,

					finishedAt: new Date().toISOString(),

					error:
						error instanceof Error
							? error.message
							: 'Unable to complete workspace operation.',
				});
			} finally {
				operationLockRef.current = false;

				setActiveDirectoryId(null);
			}
		},
		[
			disabled,
			directories,
			projectId,
			scanDirectory,
			indexDirectory,
			updateOperation,
		],
	);

	const scan = useCallback(
		(directoryId: string) =>
			executeOperation({
				directoryId,

				kind: 'scan',
			}),
		[executeOperation],
	);

	const index = useCallback(
		(directoryId: string) =>
			executeOperation({
				directoryId,

				kind: 'index',
			}),
		[executeOperation],
	);

	const sync = useCallback(
		(directoryId: string) =>
			executeOperation({
				directoryId,

				kind: 'sync',
			}),
		[executeOperation],
	);

	const syncRegisteredDirectory = useCallback(
		(directory: WorkspaceDirectory) =>
			executeOperation({
				directoryId: directory.id,

				kind: 'sync',

				registeredDirectory: directory,
			}),
		[executeOperation],
	);

	const retry = useCallback(
		(directoryId: string) => {
			const operation = operations[directoryId];

			if (operation?.status !== 'failed') {
				return;
			}

			return executeOperation({
				directoryId,

				kind: operation.kind,

				resumeFrom: operation.stage,

				previousResults: operation.results,
			});
		},
		[operations, executeOperation],
	);

	const clearOperation = useCallback((directoryId: string) => {
		if (operationLockRef.current) {
			return;
		}

		setOperations((current) => {
			const next = { ...current };

			delete next[directoryId];

			return next;
		});
	}, []);

	const isOperationRunning = activeDirectoryId !== null;

	const isOperationLocked = useCallback(() => operationLockRef.current, []);

	return {
		operations,

		activeDirectoryId,

		isOperationRunning,

		isOperationLocked,

		scan,

		index,

		sync,

		syncRegisteredDirectory,

		retry,

		clearOperation,
	};
}
