'use client';

import { useRef, useState } from 'react';

import type { Project } from '@local-ai/contracts/project';

import { AlertCircle, Folder, LoaderCircle, Trash2 } from 'lucide-react';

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

interface DeleteProjectDialogProps {
	project: Project;
	isDeleting: boolean;
	onClose: () => void;
	onDelete: (projectId: string) => Promise<void>;
}

export function DeleteProjectDialog({
	project,
	isDeleting,
	onClose,
	onDelete,
}: DeleteProjectDialogProps) {
	const [error, setError] = useState<string | null>(null);

	const [isSubmitting, setIsSubmitting] = useState(false);

	const submittingRef = useRef(false);

	const isBusy = isDeleting || isSubmitting;

	function handleClose() {
		if (isBusy || submittingRef.current) {
			return;
		}

		onClose();
	}

	async function handleDelete() {
		if (isBusy || submittingRef.current) {
			return;
		}

		submittingRef.current = true;

		setIsSubmitting(true);
		setError(null);

		try {
			await onDelete(project.id);
			onClose();
		} catch (error) {
			setError(
				error instanceof Error ? error.message : 'Unable to delete project.',
			);
		} finally {
			submittingRef.current = false;
			setIsSubmitting(false);
		}
	}

	return (
		<AlertDialog
			open
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					handleClose();
				}
			}}
		>
			<AlertDialogContent
				className="
					w-[calc(100%-2rem)]
					max-h-[calc(100dvh-2rem)]
					overflow-y-auto
					rounded-2xl border border-border
					gap-5 ring-0
				"
				aria-busy={isBusy}
			>
				<AlertDialogHeader className="flex flex-col items-start gap-2 text-left">
					<div className="mb-2 flex size-11 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
						<Trash2 className="size-5" aria-hidden="true" />
					</div>

					<AlertDialogTitle className="text-xl font-semibold">
						Delete project?
					</AlertDialogTitle>

					<AlertDialogDescription>
						This action cannot be undone. The project will be permanently
						removed from Local AI.
					</AlertDialogDescription>
				</AlertDialogHeader>

				<div className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-surface p-3">
					<Folder
						className="size-5 shrink-0 text-muted-foreground"
						aria-hidden="true"
					/>

					<p className="min-w-0 wrap-break-word text-sm font-medium">
						{project.name}
					</p>
				</div>

				{error && (
					<div
						role="alert"
						className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
					>
						<AlertCircle
							className="mt-0.5 size-4 shrink-0"
							aria-hidden="true"
						/>

						<p className="min-w-0 wrap-break-word">{error}</p>
					</div>
				)}

				<AlertDialogFooter className="border-t border-border pt-4">
					<AlertDialogCancel disabled={isBusy} autoFocus>
						Cancel
					</AlertDialogCancel>

					<AlertDialogAction
						type="button"
						variant="destructive"
						disabled={isBusy}
						onClick={() => void handleDelete()}
					>
						{isBusy && (
							<LoaderCircle className="size-4 motion-safe:animate-spin" />
						)}

						{isBusy ? 'Deleting...' : 'Delete project'}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
