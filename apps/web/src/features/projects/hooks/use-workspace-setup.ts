'use client';

import { useRef, useState } from 'react';

import type {
	WorkspaceContentIndexResult,
	WorkspaceScanResult,
} from '@local-ai/contracts/workspace';

import {
	useCreateWorkspaceDirectoryMutation,
	useScanWorkspaceDirectoryMutation,
	useIndexWorkspaceDirectoryMutation,
} from '../queries/workspace.mutations';

interface PendingWorkspaceSetup {
	projectId: string;
	projectName: string;
	folderPath: string;
	workspaceDirectoryId?: string;
}

interface WorkspaceSetupResult {
	scan: WorkspaceScanResult;
	indexing: WorkspaceContentIndexResult;
}

type WorkspaceSetupStage =
	| 'idle'
	| 'registering'
	| 'scanning'
	| 'indexing'
	| 'completed';

const WORKSPACE_SETUP_LABELS: Record<WorkspaceSetupStage, string> = {
	idle: '',
	registering: 'Registering folder...',
	scanning: 'Scanning workspace files...',
	indexing: 'Indexing workspace content...',
	completed: 'Workspace indexed successfully.',
};

function getFolderName(path: string): string {
	const segments = path.split(/[\\/]/).filter(Boolean);

	return segments.at(-1) ?? 'Workspace';
}

export function useWorkspaceSetup() {
	const { mutateAsync: createDirectory } =
		useCreateWorkspaceDirectoryMutation();

	const { mutateAsync: scanDirectory } = useScanWorkspaceDirectoryMutation();

	const { mutateAsync: indexDirectory } = useIndexWorkspaceDirectoryMutation();

	const [pendingSetup, setPendingSetup] =
		useState<PendingWorkspaceSetup | null>(null);

	const [setupError, setSetupError] = useState<string | null>(null);

	const [setupStage, setSetupStage] = useState<WorkspaceSetupStage>('idle');

	const [setupResult, setSetupResult] = useState<WorkspaceSetupResult | null>(
		null,
	);

	const [isSettingUpWorkspace, setIsSettingUpWorkspace] = useState(false);

	const isRunningRef = useRef(false);

	async function executeSetup(setup: PendingWorkspaceSetup): Promise<void> {
		if (isRunningRef.current) {
			return;
		}

		isRunningRef.current = true;

		setIsSettingUpWorkspace(true);
		setSetupError(null);
		setSetupResult(null);
		setPendingSetup(setup);

		let currentSetup = { ...setup };

		let currentStage: WorkspaceSetupStage = 'idle';

		try {
			let directoryId = currentSetup.workspaceDirectoryId;

			if (!directoryId) {
				currentStage = 'registering';
				setSetupStage(currentStage);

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

				setPendingSetup(currentSetup);
			}

			currentStage = 'scanning';
			setSetupStage(currentStage);

			const scan = await scanDirectory({
				projectId: currentSetup.projectId,
				directoryId,
			});

			currentStage = 'indexing';
			setSetupStage(currentStage);

			const indexing = await indexDirectory({
				projectId: currentSetup.projectId,
				directoryId,
			});

			setSetupResult({
				scan,
				indexing,
			});

			setPendingSetup(null);
			setSetupStage('completed');
		} catch (error) {
			setPendingSetup(currentSetup);

			const fallbackMessage =
				currentStage === 'registering'
					? 'The project was created, but its folder could not be registered.'
					: 'Workspace scanning or indexing failed.';

			setSetupError(error instanceof Error ? error.message : fallbackMessage);
		} finally {
			isRunningRef.current = false;
			setIsSettingUpWorkspace(false);
		}
	}

	async function registerFolder(
		projectId: string,
		projectName: string,
		folderPath: string,
	): Promise<void> {
		await executeSetup({
			projectId,
			projectName,
			folderPath,
		});
	}

	async function retrySetup(): Promise<void> {
		if (!pendingSetup || isRunningRef.current) {
			return;
		}

		await executeSetup(pendingSetup);
	}

	function resetSetup(): void {
		if (isRunningRef.current) {
			return;
		}

		setPendingSetup(null);
		setSetupError(null);
		setSetupResult(null);
		setSetupStage('idle');
	}

	function clearSetupForProject(projectId: string): void {
		if (pendingSetup?.projectId === projectId) {
			resetSetup();
		}
	}

	return {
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
