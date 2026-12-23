'use client';

import { useRef, useState, type FormEvent } from 'react';

import {
	AlertCircle,
	FolderCheck,
	FolderOpen,
	FolderPlus,
	LoaderCircle,
	X,
} from 'lucide-react';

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

import { selectWorkspaceFolder } from '../lib/folder-picker-api';

import {
	normalizeProjectName,
	PROJECT_NAME_MAX_LENGTH,
	validateProjectName,
} from '../lib/project-validation';

interface CreateProjectDialogProps {
	open: boolean;
	isCreating: boolean;
	isProcessing: boolean;
	processingLabel: string;
	onClose: () => void;

	onCreate: (name: string, folderPath: string | null) => Promise<void>;
}

export function CreateProjectDialog({
	open,
	isCreating,
	isProcessing,
	processingLabel,
	onClose,
	onCreate,
}: CreateProjectDialogProps) {
	const [name, setName] = useState('');

	const [folderPath, setFolderPath] = useState<string | null>(null);

	const [isPickingFolder, setIsPickingFolder] = useState(false);

	const [isSubmitting, setIsSubmitting] = useState(false);

	const [error, setError] = useState<string | null>(null);

	const nameInputRef = useRef<HTMLInputElement>(null);

	const operationRef = useRef(false);

	const isBusy = isCreating || isProcessing || isPickingFolder || isSubmitting;

	function resetForm() {
		setName('');
		setFolderPath(null);
		setError(null);
	}

	function handleClose() {
		if (isBusy || operationRef.current) {
			return;
		}

		resetForm();
		onClose();
	}

	async function handleChooseFolder() {
		if (isBusy || operationRef.current) {
			return;
		}

		operationRef.current = true;

		setIsPickingFolder(true);
		setError(null);

		try {
			const selectedPath = await selectWorkspaceFolder();

			if (selectedPath !== null) {
				setFolderPath(selectedPath);
			}
		} catch (error) {
			setError(
				error instanceof Error ? error.message : 'Unable to select a folder.',
			);
		} finally {
			operationRef.current = false;
			setIsPickingFolder(false);
		}
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (isBusy || operationRef.current) {
			return;
		}

		const validationError = validateProjectName(name);

		if (validationError) {
			setError(validationError);
			nameInputRef.current?.focus();
			return;
		}

		operationRef.current = true;

		setIsSubmitting(true);
		setError(null);

		try {
			await onCreate(normalizeProjectName(name), folderPath);

			resetForm();
			onClose();
		} catch (error) {
			setError(
				error instanceof Error ? error.message : 'Unable to create project.',
			);
		} finally {
			operationRef.current = false;
			setIsSubmitting(false);
		}
	}

	const submitLabel = isProcessing
		? processingLabel || 'Setting up workspace...'
		: isCreating || isSubmitting
			? 'Creating project...'
			: 'Create project';

	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					handleClose();
				}
			}}
		>
			<DialogContent
				className="max-w-lg"
				showCloseButton={!isBusy}
				initialFocus={nameInputRef}
			>
				<DialogHeader className="mb-6 pr-6">
					<div className="mb-2 flex size-11 items-center justify-center rounded-lg bg-brand/10 text-brand">
						<FolderPlus className="size-5" aria-hidden="true" />
					</div>

					<DialogTitle>Create project</DialogTitle>

					<DialogDescription>
						Create a dedicated space for your conversations and local workspace
						files.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5" aria-busy={isBusy}>
					<div className="space-y-2">
						<label
							htmlFor="create-project-name"
							className="block text-sm font-medium"
						>
							Project name
						</label>

						<Input
							ref={nameInputRef}
							id="create-project-name"
							value={name}
							maxLength={PROJECT_NAME_MAX_LENGTH}
							placeholder="e.g. Local AI"
							disabled={isBusy}
							onChange={(event) => {
								setName(event.target.value);
								setError(null);
							}}
							aria-describedby="create-project-name-length"
						/>

						<p
							id="create-project-name-length"
							className="text-right text-xs tabular-nums text-muted-foreground"
						>
							{name.length}/{PROJECT_NAME_MAX_LENGTH}
						</p>
					</div>

					<fieldset disabled={isBusy} className="min-w-0 space-y-2">
						<legend className="mb-2 text-sm font-medium">
							Workspace folder
							<span className="ml-2 font-normal text-muted-foreground">
								Optional
							</span>
						</legend>

						{folderPath ? (
							<div className="space-y-3 rounded-xl border border-border bg-surface p-4">
								<div className="flex items-start gap-3">
									<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
										<FolderCheck className="size-5" aria-hidden="true" />
									</div>

									<div className="min-w-0 flex-1">
										<p className="text-sm font-medium">
											Workspace folder selected
										</p>

										<p
											title={folderPath}
											className="mt-1 break-all font-mono text-xs text-muted-foreground"
										>
											{folderPath}
										</p>
									</div>

									<Button
										type="button"
										variant="ghost"
										size="icon"
										disabled={isBusy}
										aria-label="Remove selected folder"
										onClick={() => setFolderPath(null)}
										className="size-8 shrink-0"
									>
										<X className="size-4" />
									</Button>
								</div>

								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={isBusy}
									onClick={() => void handleChooseFolder()}
								>
									Change folder
								</Button>
							</div>
						) : (
							<div className="flex flex-col items-center rounded-xl border border-dashed border-border px-4 py-6 text-center">
								<FolderOpen
									className="mb-3 size-8 text-muted-foreground"
									aria-hidden="true"
								/>

								<p className="text-sm font-medium">Choose a local folder</p>

								<p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
									Register and index workspace files for your project context.
								</p>

								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={isBusy}
									onClick={() => void handleChooseFolder()}
									className="mt-4"
								>
									{isPickingFolder ? (
										<LoaderCircle className="size-4 motion-safe:animate-spin" />
									) : (
										<FolderOpen className="size-4" />
									)}

									{isPickingFolder ? 'Opening...' : 'Browse folders'}
								</Button>
							</div>
						)}
					</fieldset>

					{isProcessing && (
						<div
							role="status"
							className="rounded-lg border border-border bg-surface p-3"
						>
							<div className="flex items-center gap-2">
								<LoaderCircle
									className="size-4 shrink-0 text-brand motion-safe:animate-spin"
									aria-hidden="true"
								/>

								<p className="text-sm font-medium">{processingLabel}</p>
							</div>

							<p className="mt-2 text-xs text-muted-foreground">
								This may take a while for larger workspaces.
							</p>
						</div>
					)}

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

					<DialogFooter className="border-t border-border pt-5">
						<Button
							type="button"
							variant="outline"
							disabled={isBusy}
							onClick={handleClose}
						>
							Cancel
						</Button>

						<Button type="submit" disabled={isBusy || !name.trim()}>
							{(isCreating || isSubmitting || isProcessing) && (
								<LoaderCircle className="size-4 motion-safe:animate-spin" />
							)}

							{submitLabel}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
