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
import { useProjectOperationLock } from '../hooks/use-project-operation-lock';

import { CreateProjectDialog } from './create-project-dialog';
import { ProjectCard, type ProjectViewMode } from './project-card';
import { ProjectToolbar } from './project-toolbar';
import { ProjectEmptyState } from './project-empty-state';
import { ProjectListSkeleton } from './project-list-skeleton';
import { ProjectQueryError } from './project-query-error';
import { ProjectRefreshStatus } from './project-refresh-status';

import { RenameProjectDialog } from './rename-project-dialog';
import { DeleteProjectDialog } from './delete-project-dialog';
import { WorkspaceSetupPanel } from './workspace-setup/workspace-setup-panel';

type ProjectDialogState =
	| { type: 'closed' }
	| { type: 'create' }
	| { type: 'rename'; project: Project }
	| { type: 'delete'; project: Project };

export function ProjectList() {
	const {
		projects,
		hasData,
		isPending,
		isFetching,
		isPaused,
		isInitialError,
		isRefreshError,
		isRefreshing,
		error,
		refreshProjects,
	} = useProjects();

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

	const { isLocked, runExclusive } = useProjectOperationLock();

	const [dialog, setDialog] = useState<ProjectDialogState>({
		type: 'closed',
	});

	const {
		state: workspaceSetupState,
		pendingSetup,
		setupStageLabel,
		isSettingUpWorkspace,
		registerFolder,
		retrySetup,
		resetSetup,
		clearSetupForProject,
	} = useWorkspaceSetup();

	const [operationError, setOperationError] = useState<string | null>(null);

	const hasPendingWorkspaceSetup = pendingSetup !== null;

	const isOperationBusy =
		isLocked || isCreating || isUpdating || isDeleting || isSettingUpWorkspace;

	const isCreateDisabled =
		!hasData || isOperationBusy || hasPendingWorkspaceSetup;

	const areProjectActionsDisabled = isOperationBusy;

	const isDialogOpen = dialog.type !== 'closed';

	function closeDialog() {
		setDialog({ type: 'closed' });
	}

	function openCreateDialog() {
		if (isCreateDisabled || isDialogOpen) {
			return;
		}

		setDialog({ type: 'create' });
	}

	function openRenameDialog(project: Project) {
		if (areProjectActionsDisabled || isDialogOpen) {
			return;
		}

		setDialog({
			type: 'rename',
			project,
		});
	}

	function openDeleteDialog(project: Project) {
		if (areProjectActionsDisabled || isDialogOpen) {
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
		await runExclusive(async () => {
			const project = await createProject({
				name,
			});

			if (folderPath) {
				await registerFolder(project.id, project.name, folderPath);
			}
		});
	}

	async function handleRename(projectId: string, name: string): Promise<void> {
		await runExclusive(async () => {
			await updateProject(projectId, {
				name,
			});
		});
	}

	async function handleDelete(projectId: string): Promise<void> {
		await runExclusive(async () => {
			await deleteProject(projectId);

			clearSetupForProject(projectId);
		});
	}

	async function handleRetrySetup(): Promise<void> {
		if (isOperationBusy || isDialogOpen) {
			return;
		}

		setOperationError(null);

		try {
			await runExclusive(retrySetup);
		} catch (error) {
			setOperationError(
				error instanceof Error
					? error.message
					: 'Unable to retry workspace setup.',
			);
		}
	}

	function handleDismissSetup() {
		if (isOperationBusy || isDialogOpen) {
			return;
		}

		setOperationError(null);
		resetSetup();
	}

	function handleRefreshProjects() {
		if (isFetching) {
			return;
		}

		void refreshProjects();
	}

	return (
		<section className="min-w-0 space-y-6">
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
					<Plus className="size-4" aria-hidden="true" />
					New project
				</Button>
			</header>

			{hasData && (
				<div
					className="
						flex flex-wrap items-center gap-4
						rounded-xl border border-border
						bg-card p-4
					"
				>
					<div
						className="
							flex size-11 shrink-0 items-center
							justify-center rounded-lg
							bg-brand/10 text-brand
						"
					>
						<Folder className="size-5" aria-hidden="true" />
					</div>

					<div>
						<p className="text-xs text-muted-foreground">Total projects</p>

						<p className="mt-0.5 text-2xl font-semibold tabular-nums">
							{projects.length}
						</p>
					</div>

					<div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
						<HardDrive className="size-4" aria-hidden="true" />
						Stored locally
					</div>
				</div>
			)}

			{isRefreshError && (
				<ProjectQueryError
					variant="refresh"
					message={error ?? 'Unable to refresh projects.'}
					isRetrying={isFetching}
					onRetry={handleRefreshProjects}
				/>
			)}

			{isPaused && (
				<div
					role="status"
					className="
						rounded-lg border border-warning/30
						bg-warning/5 p-3 text-sm text-warning
					"
				>
					Project requests are paused. Waiting for the connection to become
					available.
				</div>
			)}

			{operationError && (
				<div
					role="alert"
					className="
						flex flex-wrap items-center
						justify-between gap-3
						rounded-lg border border-destructive/30
						bg-destructive/5 p-3
						text-sm text-destructive
					"
				>
					<p className="min-w-0 wrap-anywhere">{operationError}</p>

					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => setOperationError(null)}
					>
						Dismiss
					</Button>
				</div>
			)}

			<WorkspaceSetupPanel
				state={workspaceSetupState}
				onRetry={handleRetrySetup}
				onDismiss={handleDismissSetup}
			/>

			{isInitialError ? (
				<ProjectQueryError
					variant="initial"
					message={error ?? 'Unable to load projects.'}
					isRetrying={isFetching}
					onRetry={handleRefreshProjects}
				/>
			) : isPending && !hasData ? (
				<ProjectListSkeleton view={view} />
			) : hasData && projects.length === 0 ? (
				<ProjectEmptyState
					variant="empty"
					disabled={isCreateDisabled}
					onCreate={openCreateDialog}
					onClearSearch={clearSearch}
				/>
			) : hasData ? (
				<div className="min-w-0 space-y-4">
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

					<ProjectRefreshStatus isRefreshing={isRefreshing} />

					{hasSearch && filteredProjects.length === 0 ? (
						<ProjectEmptyState
							variant="search"
							onCreate={openCreateDialog}
							onClearSearch={clearSearch}
						/>
					) : (
						<div
							className={cn(
								'grid min-w-0 gap-4',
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
			) : null}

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
