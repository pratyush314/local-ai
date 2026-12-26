'use client';

import { AlertCircle, AlertTriangle, Folder, RefreshCw } from 'lucide-react';

import type { WorkspaceDirectory } from '@local-ai/contracts/workspace';

import { Button } from '@/components/ui/button';

import { cn } from '@/lib/utils';

import type { DirectoryOperationMap } from '@/features/projects/types/workspace-directory-operation.types';

import { DirectoryCard } from './directories/directory-card';

import { DirectoryListSkeleton } from './directories/directory-list-skeleton';

interface ProjectDirectoriesProps {
	directories: WorkspaceDirectory[];

	operations: DirectoryOperationMap;

	hasData: boolean;

	isPending: boolean;

	isFetching: boolean;

	isPaused: boolean;

	isInitialError: boolean;

	isRefreshError: boolean;

	error: string | null;

	disabled: boolean;

	onRefresh: () => void;

	onScan: (directoryId: string) => void;

	onIndex: (directoryId: string) => void;

	onSync: (directoryId: string) => void;

	onRetry: (directoryId: string) => void;

	onClearOperation: (directoryId: string) => void;
}

export function ProjectDirectories({
	directories,
	operations,
	hasData,
	isPending,
	isFetching,
	isPaused,
	isInitialError,
	isRefreshError,
	error,
	disabled,
	onRefresh,
	onScan,
	onIndex,
	onSync,
	onRetry,
	onClearOperation,
}: ProjectDirectoriesProps) {
	return (
		<section
			aria-label="Workspace directories"
			className="min-w-0 space-y-3 p-4"
		>
			<div className="flex items-center justify-between gap-2">
				<div className="flex min-w-0 items-center gap-2">
					<Folder className="size-4 shrink-0 text-brand" aria-hidden="true" />

					<h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						Workspace
					</h3>

					{hasData && (
						<span className="rounded-md bg-elevated px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground">
							{directories.length}
						</span>
					)}
				</div>

				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					disabled={isFetching}
					onClick={onRefresh}
					aria-label="Refresh workspace directories"
					title="Refresh directories"
				>
					<RefreshCw
						aria-hidden="true"
						className={cn(
							'size-3.5',

							isFetching && 'animate-spin motion-reduce:animate-none',
						)}
					/>
				</Button>
			</div>

			{isPaused && (
				<p
					role="status"
					className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-muted-foreground"
				>
					Waiting for a connection to the local backend.
				</p>
			)}

			{isRefreshError && (
				<div
					role="alert"
					className="space-y-2 rounded-lg border border-warning/30 bg-warning/5 p-3"
				>
					<div className="flex items-start gap-2">
						<AlertTriangle
							className="mt-0.5 size-4 shrink-0 text-warning"
							aria-hidden="true"
						/>

						<div className="min-w-0 space-y-1">
							<p className="text-xs font-medium text-warning">
								Couldn&apos;t refresh directories
							</p>

							<p className="text-xs leading-5 text-muted-foreground">
								Showing previously loaded directory information.
							</p>

							{error && (
								<p className="wrap-anywhere text-xs text-muted-foreground">
									{error}
								</p>
							)}
						</div>
					</div>

					<Button
						type="button"
						variant="outline"
						size="xs"
						disabled={isFetching}
						onClick={onRefresh}
					>
						Retry
					</Button>
				</div>
			)}

			{isInitialError ? (
				<div
					role="alert"
					className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3"
				>
					<AlertCircle className="size-5 text-destructive" aria-hidden="true" />

					<p className="text-sm font-medium">Unable to load directories</p>

					<p className="wrap-anywhere text-xs leading-5 text-muted-foreground">
						{error ?? 'Check your local backend and try again.'}
					</p>

					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={isFetching}
						onClick={onRefresh}
					>
						{isFetching ? 'Retrying...' : 'Try again'}
					</Button>
				</div>
			) : isPending && !hasData ? (
				<DirectoryListSkeleton />
			) : hasData && directories.length === 0 ? (
				<div className="space-y-2 rounded-lg border border-dashed border-border p-4">
					<div className="flex size-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
						<Folder className="size-4" aria-hidden="true" />
					</div>

					<p className="text-sm font-medium">No workspace directories</p>

					<p className="text-xs leading-5 text-muted-foreground">
						No local folders have been registered with this project.
					</p>
				</div>
			) : (
				<div className="space-y-3">
					{directories.map((directory) => (
						<DirectoryCard
							key={directory.id}
							directory={directory}
							operation={operations[directory.id]}
							disabled={disabled}
							onScan={() => onScan(directory.id)}
							onIndex={() => onIndex(directory.id)}
							onSync={() => onSync(directory.id)}
							onRetry={() => onRetry(directory.id)}
							onClearOperation={() => onClearOperation(directory.id)}
						/>
					))}
				</div>
			)}
		</section>
	);
}
