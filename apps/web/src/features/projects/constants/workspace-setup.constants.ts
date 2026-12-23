import type {
	WorkspaceSetupActiveStage,
	WorkspaceSetupStage,
} from '../types/workspace-setup.types';

export const WORKSPACE_SETUP_STEPS = [
	{
		id: 'registering',
		label: 'Register local folder',
		description: 'Connect the selected folder to your project.',
	},
	{
		id: 'scanning',
		label: 'Scan workspace files',
		description: 'Discover files and detect workspace changes.',
	},
	{
		id: 'indexing',
		label: 'Index workspace content',
		description: 'Prepare supported file content for project context.',
	},
] as const satisfies ReadonlyArray<{
	id: WorkspaceSetupActiveStage;
	label: string;
	description: string;
}>;

export const WORKSPACE_SETUP_LABELS: Record<WorkspaceSetupStage, string> = {
	idle: '',
	registering: 'Registering folder...',
	scanning: 'Scanning workspace files...',
	indexing: 'Indexing workspace content...',
	completed: 'Workspace setup completed.',
};

export const WORKSPACE_SETUP_FAILURE_LABELS: Record<
	WorkspaceSetupActiveStage,
	string
> = {
	registering: 'Folder registration failed',
	scanning: 'Workspace scanning failed',
	indexing: 'Content indexing failed',
};
