'use client';

import { useRef, useState, type FormEvent } from 'react';

import type { Project } from '@local-ai/contracts/project';

import { AlertCircle, Info, LoaderCircle, Pencil } from 'lucide-react';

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

import {
	normalizeProjectName,
	PROJECT_NAME_MAX_LENGTH,
	validateProjectName,
} from '../lib/project-validation';

interface RenameProjectDialogProps {
	project: Project;
	isUpdating: boolean;
	onClose: () => void;

	onRename: (projectId: string, name: string) => Promise<void>;
}

export function RenameProjectDialog({
	project,
	isUpdating,
	onClose,
	onRename,
}: RenameProjectDialogProps) {
	const [name, setName] = useState(project.name);

	const [error, setError] = useState<string | null>(null);

	const [isSubmitting, setIsSubmitting] = useState(false);

	const inputRef = useRef<HTMLInputElement>(null);
	const submittingRef = useRef(false);

	const isBusy = isUpdating || isSubmitting;

	const normalizedName = normalizeProjectName(name);

	const hasChanged = normalizedName !== project.name;

	function handleClose() {
		if (isBusy || submittingRef.current) {
			return;
		}

		onClose();
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (isBusy || submittingRef.current || !hasChanged) {
			return;
		}

		const validationError = validateProjectName(name);

		if (validationError) {
			setError(validationError);
			inputRef.current?.focus();
			return;
		}

		submittingRef.current = true;

		setIsSubmitting(true);
		setError(null);

		try {
			await onRename(project.id, normalizedName);

			onClose();
		} catch (error) {
			setError(
				error instanceof Error ? error.message : 'Unable to rename project.',
			);
		} finally {
			submittingRef.current = false;
			setIsSubmitting(false);
		}
	}

	return (
		<Dialog
			open
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					handleClose();
				}
			}}
		>
			<DialogContent initialFocus={inputRef} showCloseButton={!isBusy}>
				<DialogHeader className="mb-6 pr-6">
					<div className="mb-2 flex size-11 items-center justify-center rounded-lg bg-brand/10 text-brand">
						<Pencil className="size-5" aria-hidden="true" />
					</div>

					<DialogTitle>Rename project</DialogTitle>

					<DialogDescription>
						Choose a new name for your project.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5" aria-busy={isBusy}>
					<div className="space-y-2">
						<label
							htmlFor="rename-project-name"
							className="block text-sm font-medium"
						>
							Project name
						</label>

						<Input
							ref={inputRef}
							id="rename-project-name"
							value={name}
							maxLength={PROJECT_NAME_MAX_LENGTH}
							disabled={isBusy}
							onChange={(event) => {
								setName(event.target.value);
								setError(null);
							}}
							aria-describedby="rename-project-name-length"
						/>

						<p
							id="rename-project-name-length"
							className="text-right text-xs tabular-nums text-muted-foreground"
						>
							{name.length}/{PROJECT_NAME_MAX_LENGTH}
						</p>
					</div>

					<div className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
						<Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />

						<p>
							Renaming changes the project name, not its registered folder path.
						</p>
					</div>

					{error && (
						<div
							role="alert"
							className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
						>
							<AlertCircle className="mt-0.5 size-4 shrink-0" />

							<p className="min-w-0 wrap-break-word">{error}</p>
						</div>
					)}

					<DialogFooter className="border-t border-border pt-5">
						<Button
							type="button"
							variant="outline"
							disabled={isBusy}
							onClick={handleClose}
						>
							Cancel
						</Button>

						<Button
							type="submit"
							disabled={isBusy || !normalizedName || !hasChanged}
						>
							{isBusy && (
								<LoaderCircle className="size-4 motion-safe:animate-spin" />
							)}

							{isBusy ? 'Saving...' : 'Save changes'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
