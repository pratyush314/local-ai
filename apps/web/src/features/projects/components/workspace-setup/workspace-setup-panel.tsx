'use client';

import Link from 'next/link';

import {
	AlertCircle,
	AlertTriangle,
	ArrowRight,
	CheckCircle2,
	Database,
	Folder,
	LoaderCircle,
	RefreshCw,
	X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { routes } from '@/lib/navigation/routes';

import {
	WORKSPACE_SETUP_FAILURE_LABELS,
	WORKSPACE_SETUP_LABELS,
} from '../../constants/workspace-setup.constants';

import type { WorkspaceSetupState } from '../../types/workspace-setup.types';

import { WorkspaceSetupSteps } from './workspace-setup-steps';
import { WorkspaceSetupSummary } from './workspace-setup-summary';

interface WorkspaceSetupPanelProps {
	state: WorkspaceSetupState;
	onRetry: () => Promise<void>;
	onDismiss: () => void;
}

export function WorkspaceSetupPanel({
	state,
	onRetry,
	onDismiss,
}: WorkspaceSetupPanelProps) {
	if (state.status === 'idle') {
		return null;
	}

	const isRunning = state.status === 'running';

	const isFailed = state.status === 'failed';

	const isCompleted = state.status === 'completed';

	const hasIndexingFailures =
		state.status === 'completed' && state.result.indexing.failed > 0;

	const heading = isRunning
		? 'Preparing your workspace'
		: isFailed
			? 'Workspace setup interrupted'
			: hasIndexingFailures
				? 'Workspace completed with indexing errors'
				: 'Workspace setup completed';

	const StatusIcon = isRunning
		? Database
		: isFailed
			? AlertCircle
			: hasIndexingFailures
				? AlertTriangle
				: CheckCircle2;

	return (
		<section
			aria-label="Workspace setup"
			className="min-w-0 overflow-hidden rounded-xl border border-border bg-card"
		>
			<div className="space-y-4 p-4 sm:p-5">
				<header className="flex items-start gap-3">
					<div
						className={cn(
							'flex size-11 shrink-0 items-center',
							'justify-center rounded-lg border',

							isRunning && 'border-brand/20 bg-brand/10 text-brand',

							isFailed &&
								'border-destructive/20 bg-destructive/10 text-destructive',

							isCompleted &&
								!hasIndexingFailures &&
								'border-success/20 bg-success/10 text-success',

							hasIndexingFailures &&
								'border-warning/20 bg-warning/10 text-warning',
						)}
					>
						<StatusIcon className="size-5" aria-hidden="true" />
					</div>

					<div className="min-w-0 flex-1">
						<h2 className="text-base font-semibold">{heading}</h2>

						<p className="mt-1 wrap-anywhere text-sm text-muted-foreground">
							{state.setup.projectName}
						</p>

						<div className="mt-2 flex items-start gap-2">
							<Folder
								className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>

							<p
								title={state.setup.folderPath}
								className="min-w-0 break-all font-mono text-xs text-muted-foreground"
							>
								{state.setup.folderPath}
							</p>
						</div>
					</div>

					{isCompleted && (
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							aria-label="Dismiss workspace setup result"
							title="Dismiss result"
							onClick={onDismiss}
							className="shrink-0 text-muted-foreground"
						>
							<X className="size-4" aria-hidden="true" />
						</Button>
					)}
				</header>

				<div className="border-t border-border pt-4">
					<WorkspaceSetupSteps state={state} />
				</div>

				{state.status === 'running' && (
					<div
						role="status"
						className="space-y-3 rounded-lg border border-border bg-surface p-3"
					>
						<div className="flex items-center gap-2">
							<LoaderCircle
								className="size-4 shrink-0 text-brand motion-safe:animate-spin"
								aria-hidden="true"
							/>

							<p className="text-sm font-medium">
								{WORKSPACE_SETUP_LABELS[state.stage]}
							</p>
						</div>

						<div
							aria-hidden="true"
							className="h-1 overflow-hidden rounded-full bg-elevated"
						>
							<div className="h-full w-full rounded-full bg-brand motion-safe:animate-pulse" />
						</div>

						<p className="text-xs leading-relaxed text-muted-foreground">
							Larger workspaces may take longer. Keep this page open until setup
							finishes.
						</p>
					</div>
				)}

				{state.status === 'failed' && (
					<div
						role="alert"
						className="space-y-2 rounded-lg border border-destructive/20 bg-destructive/5 p-4"
					>
						<p className="text-sm font-medium text-destructive">
							{WORKSPACE_SETUP_FAILURE_LABELS[state.stage]}
						</p>

						<p className="wrap-anywhere text-sm text-muted-foreground">
							{state.error}
						</p>

						<p className="text-xs leading-relaxed text-muted-foreground">
							Your project has already been created. Retrying setup will reuse
							the existing project.
						</p>
					</div>
				)}

				{state.status === 'completed' && (
					<div className="border-t border-border pt-4">
						<WorkspaceSetupSummary result={state.result} />
					</div>
				)}
			</div>

			{state.status === 'failed' && (
				<footer className="space-y-3 border-t border-border bg-surface p-4 sm:px-5">
					<p className="text-xs leading-relaxed text-muted-foreground">
						Dismissing setup keeps your project and any completed workspace
						operations, but clears the current retry information.
					</p>

					<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
						<Button type="button" variant="ghost" onClick={onDismiss}>
							Dismiss setup
						</Button>

						<Button
							type="button"
							variant="outline"
							onClick={() => void onRetry()}
						>
							<RefreshCw className="size-4" aria-hidden="true" />
							Retry workspace setup
						</Button>
					</div>
				</footer>
			)}

			{state.status === 'completed' && (
				<footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-surface p-4 sm:px-5">
					<Button type="button" variant="ghost" onClick={onDismiss}>
						Dismiss
					</Button>

					<Button
						nativeButton={false}
						render={
							<Link href={routes.projects.detail(state.setup.projectId)} />
						}
					>
						Open project
						<ArrowRight className="size-4" aria-hidden="true" />
					</Button>
				</footer>
			)}
		</section>
	);
}
