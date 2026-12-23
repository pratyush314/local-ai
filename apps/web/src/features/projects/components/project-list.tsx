'use client';

import { useState } from 'react';

import type { Project } from '@local-ai/contracts/project';

import { Folder, HardDrive, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useProjects } from '../hooks/use-projects';
import { useProjectActions } from '../hooks/use-project-actions';
import { useWorkspaceSetup } from '../hooks/use-workspace-setup';
import { useProjectFilters } from '../hooks/use-project-filters';

import { CreateProjectDialog } from './create-project-dialog';

import { ProjectCard, type ProjectViewMode } from './project-card';

import { ProjectToolbar } from './project-toolbar';
import { ProjectEmptyState } from './project-empty-state';
import { ProjectListSkeleton } from './project-list-skeleton';

import { RenameProjectDialog } from './rename-project-dialog';
import { DeleteProjectDialog } from './delete-project-dialog';

type ProjectDialogState =
	| { type: 'closed' }
	| { type: 'create' }
	| { type: 'rename'; project: Project }
	| { type: 'delete'; project: Project };

export function ProjectList() {
	const { projects, isLoading, error, refreshProjects } = useProjects();

	const [view, setView] = useState<ProjectViewMode>('grid');

	const {
		search,
		setSearch,
		sortBy,
		setSortBy,
		filteredProjects,
		clearSearch,
		hasSearch,
	} = useProjectFilters(projects);

	const {
		isCreating,
		isUpdating,
		isDeleting,
		createProject,
		updateProject,
		deleteProject,
	} = useProjectActions();

	const [dialog, setDialog] = useState<ProjectDialogState>({
		type: 'closed',
	});

	const {
		resetSetup,
		pendingSetup,
		setupError,
		setupResult,
		setupStageLabel,
		isSettingUpWorkspace,
		registerFolder,
		retrySetup,
		clearSetupForProject,
	} = useWorkspaceSetup();

	const hasPendingWorkspaceSetup = pendingSetup !== null;

	const isCreateDisabled =
		isCreating ||
		isSettingUpWorkspace ||
		isUpdating ||
		isDeleting ||
		hasPendingWorkspaceSetup;

	const areProjectActionsDisabled =
		isCreating || isUpdating || isDeleting || isSettingUpWorkspace;

	function closeDialog() {
		setDialog({ type: 'closed' });
	}

	function openCreateDialog() {
		if (isCreateDisabled || dialog.type !== 'closed') {
			return;
		}

		setDialog({ type: 'create' });
	}

	function openRenameDialog(project: Project) {
		if (areProjectActionsDisabled || dialog.type !== 'closed') {
			return;
		}

		setDialog({
			type: 'rename',
			project,
		});
	}

	function openDeleteDialog(project: Project) {
		if (areProjectActionsDisabled || dialog.type !== 'closed') {
			return;
		}

		setDialog({
			type: 'delete',
			project,
		});
	}

	async function handleCreate(
		name: string,
		folderPath: string | null,
	): Promise<void> {
		const project = await createProject({ name });

		if (folderPath) {
			await registerFolder(project.id, project.name, folderPath);
		}
	}

	async function handleRename(projectId: string, name: string): Promise<void> {
		await updateProject(projectId, { name });
	}

	async function handleDelete(projectId: string): Promise<void> {
		await deleteProject(projectId);

		clearSetupForProject(projectId);
	}

	return (
		<section className="space-y-6">
			<header className="flex flex-wrap items-start justify-between gap-4">
				<div className="min-w-0">
					<h1 className="text-3xl font-semibold tracking-tight">Projects</h1>

					<p className="mt-2 text-sm text-muted-foreground">
						Organize your conversations and local workspaces.
					</p>
				</div>

				<Button
					type="button"
					disabled={isCreateDisabled}
					onClick={openCreateDialog}
					className="shrink-0 gap-2"
				>
					<Plus className="size-4" />
					New project
				</Button>
			</header>

			{!isLoading && !error && projects.length > 0 && (
				<div
					className="
				flex flex-wrap items-center gap-4
				rounded-xl border border-border
				bg-card p-4
			"
				>
					<div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
						<Folder className="size-5" />
					</div>

					<div>
						<p className="text-xs text-muted-foreground">Total projects</p>

						<p className="mt-0.5 text-2xl font-semibold tabular-nums">
							{projects.length}
						</p>
					</div>

					<div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
						<HardDrive className="size-4" />
						Stored locally
					</div>
				</div>
			)}

			{error && (
				<div
					role="alert"
					className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"
				>
					<p>{error}</p>

					<button
						type="button"
						onClick={() => void refreshProjects()}
						className="shrink-0 font-medium underline"
					>
						Retry
					</button>
				</div>
			)}

			{pendingSetup && setupError && (
				<div
					role="alert"
					className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"
				>
					<div>
						<p className="font-medium">
							Project created, but workspace setup did not finish.
						</p>

						<p className="mt-1 text-muted-foreground">
							{pendingSetup.projectName}: {setupError}
						</p>

						<p className="mt-1 break-all text-xs text-muted-foreground">
							{pendingSetup.folderPath}
						</p>
					</div>

					<button
						type="button"
						onClick={async () => await retrySetup()}
						disabled={isSettingUpWorkspace}
						className="font-medium underline disabled:opacity-50"
					>
						{isSettingUpWorkspace ? 'Working...' : 'Retry workspace setup'}
					</button>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						disabled={isSettingUpWorkspace}
						onClick={resetSetup}
					>
						Dismiss setup
					</Button>
					<p className="text-xs text-muted-foreground">
						Dismissing setup keeps the existing project but clears the current
						workspace setup retry.
					</p>
				</div>
			)}

			{isSettingUpWorkspace && (
				<div
					role="status"
					aria-live="polite"
					className="rounded-lg border border-border p-3 text-sm"
				>
					<p className="font-medium">{setupStageLabel}</p>
					<p className="mt-1 text-muted-foreground">
						This may take a while for larger workspaces. Keep this page open.
					</p>
				</div>
			)}

			{setupResult && (
				<div className="space-y-2 rounded-lg border border-border p-4 text-sm">
					<p className="font-medium">Workspace indexing completed</p>

					<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
						<div>
							<p className="text-muted-foreground">Discovered</p>
							<p className="text-lg font-semibold tabular-nums">
								{setupResult.scan.discovered}
							</p>
						</div>

						<div>
							<p className="text-muted-foreground">Indexed</p>
							<p className="text-lg font-semibold tabular-nums">
								{setupResult.indexing.indexed}
							</p>
						</div>

						<div>
							<p className="text-muted-foreground">Skipped</p>
							<p className="text-lg font-semibold tabular-nums">
								{setupResult.scan.skipped}
							</p>
						</div>

						<div>
							<p className="text-muted-foreground">Failed</p>
							<p className="text-lg font-semibold tabular-nums">
								{setupResult.indexing.failed}
							</p>
						</div>
					</div>

					<p className="text-xs text-muted-foreground">
						Added: {setupResult.scan.added} · Changed:{' '}
						{setupResult.scan.changed} · Unchanged: {setupResult.scan.unchanged}{' '}
						· Removed: {setupResult.scan.removed}
					</p>
				</div>
			)}

			{isLoading ? (
				<ProjectListSkeleton view={view} />
			) : error && projects.length === 0 ? null : projects.length === 0 ? (
				<ProjectEmptyState
					variant="empty"
					disabled={isCreateDisabled}
					onCreate={openCreateDialog}
					onClearSearch={clearSearch}
				/>
			) : (
				<div className="space-y-4">
					<ProjectToolbar
						search={search}
						onSearchChange={setSearch}
						sortBy={sortBy}
						onSortChange={setSortBy}
						view={view}
						onViewChange={setView}
						totalCount={projects.length}
						filteredCount={filteredProjects.length}
					/>

					{hasSearch && filteredProjects.length === 0 ? (
						<ProjectEmptyState
							variant="search"
							onCreate={openCreateDialog}
							onClearSearch={clearSearch}
						/>
					) : (
						<div
							className={cn(
								'grid gap-4',
								view === 'grid'
									? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
									: 'grid-cols-1',
							)}
						>
							{filteredProjects.map((project) => (
								<ProjectCard
									key={project.id}
									project={project}
									view={view}
									actionsDisabled={areProjectActionsDisabled}
									onRename={openRenameDialog}
									onDelete={openDeleteDialog}
								/>
							))}
						</div>
					)}
				</div>
			)}

			{dialog.type === 'create' && (
				<CreateProjectDialog
					open
					isCreating={isCreating}
					isProcessing={isSettingUpWorkspace}
					processingLabel={setupStageLabel}
					onClose={closeDialog}
					onCreate={handleCreate}
				/>
			)}

			{dialog.type === 'rename' && (
				<RenameProjectDialog
					key={dialog.project.id}
					project={dialog.project}
					isUpdating={isUpdating}
					onClose={closeDialog}
					onRename={handleRename}
				/>
			)}

			{dialog.type === 'delete' && (
				<DeleteProjectDialog
					key={dialog.project.id}
					project={dialog.project}
					isDeleting={isDeleting}
					onClose={closeDialog}
					onDelete={handleDelete}
				/>
			)}
		</section>
	);
}
