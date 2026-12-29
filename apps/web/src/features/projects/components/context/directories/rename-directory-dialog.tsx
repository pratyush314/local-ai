'use client';

import { useId, useRef, useState, type FormEvent } from 'react';

import type { Dialog as DialogPrimitive } from '@base-ui/react/dialog';

import type { WorkspaceDirectory } from '@local-ai/contracts/workspace';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';

import { WORKSPACE_DIRECTORY_NAME_MAX_LENGTH } from '@/features/projects/lib/workspace-directory-validation';

interface RenameDirectoryDialogProps {
	directory: WorkspaceDirectory;

	finalFocus?: DialogPrimitive.Popup.Props['finalFocus'];

	onClose: () => void;

	onRename: (name: string) => Promise<void>;
}

export function RenameDirectoryDialog({
	directory,
	finalFocus,
	onClose,
	onRename,
}: RenameDirectoryDialogProps) {
	const inputId = useId();
	const errorId = useId();

	const inputRef = useRef<HTMLInputElement>(null);
	const submissionLockRef = useRef(false);

	const [name, setName] = useState(directory.name);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const normalizedName = name.trim();

	const canSubmit =
		normalizedName.length > 0 &&
		normalizedName.length <= WORKSPACE_DIRECTORY_NAME_MAX_LENGTH &&
		normalizedName !== directory.name &&
		!isSubmitting;

	function handleCancel() {
		if (submissionLockRef.current) {
			return;
		}

		onClose();
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!canSubmit || submissionLockRef.current) {
			return;
		}

		submissionLockRef.current = true;

		setIsSubmitting(true);
		setError(null);

		try {
			await onRename(normalizedName);

			onClose();
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: 'Unable to rename the workspace folder.',
			);
		} finally {
			submissionLockRef.current = false;
			setIsSubmitting(false);
		}
	}

	return (
		<Dialog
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
			<DialogContent
				initialFocus={inputRef}
				finalFocus={finalFocus}
				showCloseButton={!isSubmitting}
			>
				<DialogHeader>
					<DialogTitle>Rename workspace folder</DialogTitle>

					<DialogDescription>
						Change the display name without modifying the original folder or its
						path.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="min-w-0 space-y-4">
					<div className="space-y-2">
						<label htmlFor={inputId} className="text-sm font-medium">
							Folder name
						</label>

						<Input
							ref={inputRef}
							id={inputId}
							value={name}
							maxLength={WORKSPACE_DIRECTORY_NAME_MAX_LENGTH}
							required
							disabled={isSubmitting}
							aria-invalid={Boolean(error)}
							aria-describedby={error ? errorId : undefined}
							onChange={(event) => {
								setName(event.target.value);
								setError(null);
							}}
						/>

						<p className="text-right text-xs tabular-nums text-muted-foreground">
							{name.length}/{WORKSPACE_DIRECTORY_NAME_MAX_LENGTH}
						</p>
					</div>

					<div className="min-w-0 rounded-lg border border-border bg-background p-3">
						<p className="mb-1 text-xs font-medium">Local folder path</p>

						<p className="wrap-anywhere font-mono text-xs text-muted-foreground">
							{directory.path}
						</p>
					</div>

					{error && (
						<p
							id={errorId}
							role="alert"
							className="wrap-anywhere text-sm text-destructive"
						>
							{error}
						</p>
					)}

					{isSubmitting && (
						<p role="status" className="text-xs text-muted-foreground">
							Saving folder name...
						</p>
					)}

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={isSubmitting}
							onClick={handleCancel}
						>
							Cancel
						</Button>

						<Button type="submit" disabled={!canSubmit}>
							{isSubmitting ? 'Saving...' : 'Save changes'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
