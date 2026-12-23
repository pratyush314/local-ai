'use client';

import { useRef, useState } from 'react';

import {
	useCreateWorkspaceDirectoryMutation,
	useScanWorkspaceDirectoryMutation,
	useIndexWorkspaceDirectoryMutation,
} from '../queries/workspace.mutations';

import {
	WORKSPACE_SETUP_LABELS,
	WORKSPACE_SETUP_FAILURE_LABELS,
} from '../constants/workspace-setup.constants';

import type {
	PendingWorkspaceSetup,
	WorkspaceSetupActiveStage,
	WorkspaceSetupStage,
	WorkspaceSetupState,
} from '../types/workspace-setup.types';

function getFolderName(path: string): string {
	const segments = path.split(/[\\/]/).filter(Boolean);

	return segments.at(-1) ?? 'Workspace';
}

export function useWorkspaceSetup() {
	const { mutateAsync: createDirectory } =
		useCreateWorkspaceDirectoryMutation();

	const { mutateAsync: scanDirectory } = useScanWorkspaceDirectoryMutation();

	const { mutateAsync: indexDirectory } = useIndexWorkspaceDirectoryMutation();

	const [state, setState] = useState<WorkspaceSetupState>({
		status: 'idle',
	});

	const isRunningRef = useRef(false);

	async function executeSetup(setup: PendingWorkspaceSetup): Promise<void> {
		if (isRunningRef.current) {
			return;
		}

		isRunningRef.current = true;

		let currentSetup = { ...setup };

		let currentStage: WorkspaceSetupActiveStage =
			currentSetup.workspaceDirectoryId ? 'scanning' : 'registering';

		function updateStage(stage: WorkspaceSetupActiveStage) {
			currentStage = stage;

			setState({
				status: 'running',
				stage,
				setup: { ...currentSetup },
			});
		}

		try {
			let directoryId = currentSetup.workspaceDirectoryId;

			if (!directoryId) {
				updateStage('registering');

				const directory = await createDirectory({
					projectId: currentSetup.projectId,

					input: {
						name: getFolderName(currentSetup.folderPath),

						path: currentSetup.folderPath,
					},
				});

				directoryId = directory.id;

				currentSetup = {
					...currentSetup,
					workspaceDirectoryId: directoryId,
				};
			}

			updateStage('scanning');

			const scan = await scanDirectory({
				projectId: currentSetup.projectId,
				directoryId,
			});

			updateStage('indexing');

			const indexing = await indexDirectory({
				projectId: currentSetup.projectId,
				directoryId,
			});

			setState({
				status: 'completed',

				setup: { ...currentSetup },

				result: {
					scan,
					indexing,
				},
			});
		} catch (error) {
			setState({
				status: 'failed',

				stage: currentStage,

				setup: { ...currentSetup },

				error:
					error instanceof Error
						? error.message
						: WORKSPACE_SETUP_FAILURE_LABELS[currentStage],
			});
		} finally {
			isRunningRef.current = false;
		}
	}

	async function registerFolder(
		projectId: string,
		projectName: string,
		folderPath: string,
	): Promise<void> {
		if (isRunningRef.current || state.status === 'failed') {
			return;
		}

		await executeSetup({
			projectId,
			projectName,
			folderPath,
		});
	}

	async function retrySetup(): Promise<void> {
		if (state.status !== 'failed' || isRunningRef.current) {
			return;
		}

		await executeSetup(state.setup);
	}

	function resetSetup(): void {
		if (isRunningRef.current) {
			return;
		}

		setState({
			status: 'idle',
		});
	}

	function clearSetupForProject(projectId: string): void {
		if (isRunningRef.current) {
			return;
		}

		setState((currentState) => {
			if (
				currentState.status !== 'idle' &&
				currentState.setup.projectId === projectId
			) {
				return {
					status: 'idle',
				};
			}

			return currentState;
		});
	}

	const isSettingUpWorkspace = state.status === 'running';

	const pendingSetup =
		state.status === 'running' || state.status === 'failed'
			? state.setup
			: null;

	const setupError = state.status === 'failed' ? state.error : null;

	const setupResult = state.status === 'completed' ? state.result : null;

	const setupStage: WorkspaceSetupStage =
		state.status === 'running' || state.status === 'failed'
			? state.stage
			: state.status;

	return {
		state,

		pendingSetup,
		setupError,
		setupStage,
		setupResult,

		setupStageLabel: WORKSPACE_SETUP_LABELS[setupStage],

		isSettingUpWorkspace,

		registerFolder,
		retrySetup,
		resetSetup,
		clearSetupForProject,
	};
}
