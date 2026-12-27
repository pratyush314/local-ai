'use client';

import { useId, useRef, useState } from 'react';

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

interface RenameDirectoryDialogProps {
	directory: WorkspaceDirectory;
	onClose: () => void;
	onRename: (name: string) => Promise<void>;
}

export function RenameDirectoryDialog({
	directory,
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
		normalizedName.length <= 120 &&
		normalizedName !== directory.name &&
		!isSubmitting;

	async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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
			onOpenChange={(open) => {
				if (!open && !submissionLockRef.current) {
					onClose();
				}
			}}
		>
			<DialogContent initialFocus={inputRef} showCloseButton={!isSubmitting}>
				<DialogHeader>
					<DialogTitle>Rename workspace folder</DialogTitle>

					<DialogDescription>
						Change the display name without modifying the original folder or its
						path.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<label htmlFor={inputId} className="text-sm font-medium">
							Folder name
						</label>

						<Input
							ref={inputRef}
							id={inputId}
							value={name}
							maxLength={120}
							required
							disabled={isSubmitting}
							aria-invalid={Boolean(error)}
							aria-describedby={error ? errorId : undefined}
							onChange={(event) => {
								setName(event.target.value);
								setError(null);
							}}
						/>

						<p className="text-right text-xs text-muted-foreground">
							{name.length}/120
						</p>
					</div>

					<div className="rounded-lg border border-border bg-background p-3">
						<p className="mb-1 text-xs font-medium">Local folder path</p>

						<p className="wrap-anywhere font-mono text-xs text-muted-foreground">
							{directory.path}
						</p>
					</div>

					{error && (
						<p id={errorId} role="alert" className="text-sm text-destructive">
							{error}
						</p>
					)}

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={isSubmitting}
							onClick={onClose}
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
