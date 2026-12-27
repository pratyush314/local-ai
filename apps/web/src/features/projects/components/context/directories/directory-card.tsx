'use client';

import {
	AlertCircle,
	AlertTriangle,
	Check,
	CheckCircle2,
	Copy,
	Database,
	Folder,
	LoaderCircle,
	RefreshCw,
	ScanLine,
	X,
} from 'lucide-react';

import type { WorkspaceDirectory } from '@local-ai/contracts/workspace';

import { Button } from '@/components/ui/button';

import { useCopyToClipboard } from '@/features/chat/hooks/use-copy-to-clipboard';

import type { DirectoryOperationState } from '@/features/projects/types/workspace-directory-operation.types';

import { DirectoryOperationSummary } from './directory-operation-summary';
import { useWorkspaceDirectoryAvailability } from '@/features/projects/hooks/use-workspace-directory-availability';
import { DirectoryActionsMenu } from './directory-actions-menu';
import { DirectoryAvailability } from './directory-availability';

interface DirectoryCardProps {
	directory: WorkspaceDirectory;

	operation?: DirectoryOperationState;

	disabled: boolean;

	onScan: () => void;
	onIndex: () => void;
	onSync: () => void;
	onRetry: () => void;
	onClearOperation: () => void;

	onRename: () => void;
	onRemove: () => void;
}

function getOperationTitle(operation: DirectoryOperationState): string {
	if (operation.status === 'running') {
		return operation.stage === 'scanning'
			? 'Scanning workspace files...'
			: 'Indexing pending files...';
	}

	if (operation.status === 'failed') {
		return operation.stage === 'scanning' ? 'Scan failed' : 'Indexing failed';
	}

	if ((operation.results.indexing?.failed ?? 0) > 0) {
		return 'Completed with file failures';
	}

	if (operation.kind === 'scan') {
		return 'Scan completed';
	}

	if (operation.kind === 'index') {
		return 'Indexing completed';
	}

	return 'Scan and indexing completed';
}

export function DirectoryCard({
	directory,
	operation,
	disabled,
	onScan,
	onIndex,
	onSync,
	onRetry,
	onClearOperation,
	onRename,
	onRemove,
}: DirectoryCardProps) {
	const { copy, isCopied, hasError: hasCopyError } = useCopyToClipboard();

	const availability = useWorkspaceDirectoryAvailability(
		directory.projectId,
		directory.id,
	);

	const isRunning = operation?.status === 'running';

	const isFailed = operation?.status === 'failed';

	const hasFileFailures =
		operation?.status === 'completed' &&
		(operation.results.indexing?.failed ?? 0) > 0;

	const actionsDisabled = disabled || isRunning;

	return (
		<article className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-3">
			<div className="flex min-w-0 items-start gap-2.5">
				<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
					<Folder className="size-4" aria-hidden="true" />
				</div>

				<div className="min-w-0 flex-1">
					<h4 className="truncate text-sm font-semibold" title={directory.name}>
						{directory.name}
					</h4>

					<p className="mt-0.5 wrap-anywhere text-xs text-muted-foreground">
						Status: {directory.status}
					</p>
				</div>

				<DirectoryActionsMenu
					disabled={actionsDisabled}
					isCheckingAvailability={
						availability.isChecking || availability.isPaused
					}
					onRename={onRename}
					onRemove={onRemove}
					onCheckAvailability={() => void availability.checkAvailability()}
				/>
			</div>

			<div className="flex min-w-0 items-start gap-1 rounded-lg border border-border bg-background p-2">
				<p
					className="min-w-0 flex-1 wrap-anywhere font-mono text-xs leading-5 text-muted-foreground"
					title={directory.path}
				>
					{directory.path}
				</p>

				<Button
					type="button"
					variant="ghost"
					size="icon-xs"
					onClick={() => void copy(directory.path)}
					aria-label={
						isCopied ? 'Directory path copied' : 'Copy directory path'
					}
					title={isCopied ? 'Copied' : 'Copy path'}
				>
					{isCopied ? (
						<Check className="size-3.5 text-success" aria-hidden="true" />
					) : (
						<Copy className="size-3.5" aria-hidden="true" />
					)}
				</Button>
			</div>

			{hasCopyError && (
				<p role="alert" className="text-xs text-destructive">
					Unable to copy directory path.
				</p>
			)}

			{isCopied && (
				<span role="status" className="sr-only">
					Directory path copied.
				</span>
			)}

			<DirectoryAvailability
				available={availability.available}
				checkedAt={availability.checkedAt}
				isChecking={availability.isChecking}
				isError={availability.isError}
				isPaused={availability.isPaused}
				error={availability.error}
			/>

			<div className="space-y-1 text-xs text-muted-foreground">
				<p>
					Registered:{' '}
					<time dateTime={directory.createdAt}>
						{new Date(directory.createdAt).toLocaleDateString()}
					</time>
				</p>

				<p>
					Metadata updated:{' '}
					<time dateTime={directory.updatedAt}>
						{new Date(directory.updatedAt).toLocaleDateString()}
					</time>
				</p>
			</div>

			<div className="border-t border-border pt-3">
				{operation ? (
					<div className="space-y-3">
						<div className="flex items-start gap-2">
							{isRunning ? (
								<LoaderCircle
									className="mt-0.5 size-4 shrink-0 animate-spin text-brand motion-reduce:animate-none"
									aria-hidden="true"
								/>
							) : isFailed ? (
								<AlertCircle
									className="mt-0.5 size-4 shrink-0 text-destructive"
									aria-hidden="true"
								/>
							) : hasFileFailures ? (
								<AlertTriangle
									className="mt-0.5 size-4 shrink-0 text-warning"
									aria-hidden="true"
								/>
							) : (
								<CheckCircle2
									className="mt-0.5 size-4 shrink-0 text-success"
									aria-hidden="true"
								/>
							)}

							<div
								role={isFailed ? 'alert' : 'status'}
								className="min-w-0 flex-1 space-y-1"
							>
								<p className="text-xs font-medium leading-5">
									{getOperationTitle(operation)}
								</p>

								{isRunning && (
									<p className="text-xs leading-5 text-muted-foreground">
										Waiting for the local backend to finish.
									</p>
								)}

								{operation.status === 'failed' && (
									<p className="wrap-anywhere text-xs leading-5 text-destructive">
										{operation.error}
									</p>
								)}

								{operation.status !== 'running' && (
									<p className="text-xs text-muted-foreground">
										<time dateTime={operation.finishedAt}>
											{new Date(operation.finishedAt).toLocaleString()}
										</time>
									</p>
								)}
							</div>

							{!isRunning && (
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									disabled={actionsDisabled}
									onClick={onClearOperation}
									aria-label="Dismiss operation result"
									title="Dismiss result"
								>
									<X className="size-3.5" aria-hidden="true" />
								</Button>
							)}
						</div>

						<DirectoryOperationSummary results={operation.results} />

						{isFailed && (
							<Button
								type="button"
								variant="outline"
								size="sm"
								className="w-full"
								disabled={actionsDisabled}
								onClick={onRetry}
							>
								<RefreshCw className="size-3.5" aria-hidden="true" />
								Retry operation
							</Button>
						)}
					</div>
				) : (
					<p className="text-xs leading-5 text-muted-foreground">
						No scan or indexing results in this session.
					</p>
				)}
			</div>

			<div className="space-y-2">
				<div className="grid grid-cols-2 gap-2">
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="min-w-0 gap-1.5 px-2 text-xs"
						disabled={actionsDisabled}
						onClick={onScan}
					>
						<ScanLine className="size-3.5 shrink-0" aria-hidden="true" />
						Rescan
					</Button>

					<Button
						type="button"
						variant="outline"
						size="sm"
						className="min-w-0 gap-1.5 px-2 text-xs"
						disabled={actionsDisabled}
						onClick={onIndex}
						title="Index pending files"
					>
						<Database className="size-3.5 shrink-0" aria-hidden="true" />
						Index pending
					</Button>
				</div>

				<Button
					type="button"
					size="sm"
					className="w-full"
					disabled={actionsDisabled}
					onClick={onSync}
				>
					<RefreshCw className="size-3.5" aria-hidden="true" />
					Scan &amp; index
				</Button>
			</div>
		</article>
	);
}
