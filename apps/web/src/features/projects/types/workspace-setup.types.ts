import type {
	WorkspaceContentIndexResult,
	WorkspaceScanResult,
} from '@local-ai/contracts/workspace';

export interface PendingWorkspaceSetup {
	projectId: string;
	projectName: string;
	folderPath: string;
	workspaceDirectoryId?: string;
}

export interface WorkspaceSetupResult {
	scan: WorkspaceScanResult;
	indexing: WorkspaceContentIndexResult;
}

export type WorkspaceSetupActiveStage = 'registering' | 'scanning' | 'indexing';

export type WorkspaceSetupStage =
	| 'idle'
	| WorkspaceSetupActiveStage
	| 'completed';

export type WorkspaceSetupState =
	| {
			status: 'idle';
	  }
	| {
			status: 'running';
			stage: WorkspaceSetupActiveStage;
			setup: PendingWorkspaceSetup;
	  }
	| {
			status: 'failed';
			stage: WorkspaceSetupActiveStage;
			setup: PendingWorkspaceSetup;
			error: string;
	  }
	| {
			status: 'completed';
			setup: PendingWorkspaceSetup;
			result: WorkspaceSetupResult;
	  };
