import type {
	WorkspaceScanResult,
	WorkspaceContentIndexResult,
} from '@local-ai/contracts/workspace';

export type DirectoryOperationKind = 'scan' | 'index' | 'sync';

export type DirectoryOperationStage = 'scanning' | 'indexing';

export interface DirectoryOperationResults {
	scan?: WorkspaceScanResult;

	indexing?: WorkspaceContentIndexResult;
}

export interface DirectoryOperationBase {
	directoryId: string;

	kind: DirectoryOperationKind;

	results: DirectoryOperationResults;

	startedAt: string;
}

export type DirectoryOperationState =
	| (DirectoryOperationBase & {
			status: 'running';

			stage: DirectoryOperationStage;
	  })
	| (DirectoryOperationBase & {
			status: 'failed';

			stage: DirectoryOperationStage;

			error: string;

			finishedAt: string;
	  })
	| (DirectoryOperationBase & {
			status: 'completed';

			finishedAt: string;
	  });

export type DirectoryOperationMap = Record<
	string,
	DirectoryOperationState | undefined
>;
