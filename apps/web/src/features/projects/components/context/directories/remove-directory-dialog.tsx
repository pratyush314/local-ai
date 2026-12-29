'use client';

import { useRef, useState } from 'react';

import { AlertTriangle, LoaderCircle } from 'lucide-react';

import type { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';

import type { WorkspaceDirectory } from '@local-ai/contracts/workspace';

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface RemoveDirectoryDialogProps {
	directory: WorkspaceDirectory;

	finalFocus?: AlertDialogPrimitive.Popup.Props['finalFocus'];

	onClose: () => void;

	onRemove: () => Promise<void>;
}

export function RemoveDirectoryDialog({
	directory,
	finalFocus,
	onClose,
	onRemove,
}: RemoveDirectoryDialogProps) {
	const submissionLockRef = useRef(false);

	const cancelButtonRef = useRef<HTMLButtonElement>(null);

	const [isRemoving, setIsRemoving] = useState(false);

	const [error, setError] = useState<string | null>(null);

	async function handleRemove() {
		if (submissionLockRef.current) {
			return;
		}

		submissionLockRef.current = true;

		setIsRemoving(true);
		setError(null);

		try {
			await onRemove();

			onClose();
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: 'Unable to remove the workspace folder.',
			);
		} finally {
			submissionLockRef.current = false;
			setIsRemoving(false);
		}
	}

	return (
		<AlertDialog
			open
			onOpenChange={(open, eventDetails) => {
				if (open) {
					return;
				}

				if (submissionLockRef.current) {
					eventDetails.cancel();
					return;
				}

				onClose();
			}}
		>
			<AlertDialogContent
				initialFocus={cancelButtonRef}
				finalFocus={finalFocus}
			>
				<AlertDialogHeader>
					<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
						<AlertTriangle className="size-5" aria-hidden="true" />
					</div>

					<AlertDialogTitle>Remove workspace folder?</AlertDialogTitle>

					<AlertDialogDescription>
						Remove &quot;{directory.name}&quot; from this project&apos;s
						workspace.
					</AlertDialogDescription>
				</AlertDialogHeader>

				<div className="min-w-0 space-y-3">
					<div className="min-w-0 rounded-lg border border-border bg-background p-3">
						<p className="wrap-anywhere font-mono text-xs text-muted-foreground">
							{directory.path}
						</p>
					</div>

					<p className="text-sm leading-6 text-muted-foreground">
						The folder will be disconnected from this project. You can register
						it again later.
					</p>

					<p className="text-sm font-medium">
						Your original local folder and files will not be deleted.
					</p>

					{error && (
						<p role="alert" className="wrap-anywhere text-sm text-destructive">
							{error}
						</p>
					)}

					{isRemoving && (
						<div
							role="status"
							className="flex items-center gap-2 text-xs text-muted-foreground"
						>
							<LoaderCircle
								className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
								aria-hidden="true"
							/>
							Removing workspace registration...
						</div>
					)}
				</div>

				<AlertDialogFooter>
					<AlertDialogCancel ref={cancelButtonRef} disabled={isRemoving}>
						Cancel
					</AlertDialogCancel>

					<AlertDialogAction
						variant="destructive"
						disabled={isRemoving}
						onClick={() => void handleRemove()}
					>
						{isRemoving ? 'Removing...' : 'Remove folder'}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
