'use client';

import { useRef, useState } from 'react';

import {
	Folder,
	FolderOpen,
	FolderPlus,
	Info,
	LoaderCircle,
	X,
} from 'lucide-react';

import type {
	CreateWorkspaceDirectoryInput,
	WorkspaceDirectory,
} from '@local-ai/contracts/workspace';

import { Button } from '@/components/ui/button';

import { Input } from '@/components/ui/input';

import type { Dialog as DialogPrimitive } from '@base-ui/react/dialog';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';

import { selectWorkspaceFolder } from '@/features/projects/lib/folder-picker-api';

import {
	getWorkspaceDirectoryName,
	isSameWorkspaceDirectoryPath,
	validateWorkspaceDirectory,
	WORKSPACE_DIRECTORY_NAME_MAX_LENGTH,
} from '@/features/projects/lib/workspace-directory-validation';

interface AddWorkspaceDirectoryDialogProps {
	directories: WorkspaceDirectory[];

	isRegistering: boolean;

	finalFocus?: DialogPrimitive.Popup.Props['finalFocus'];

	onClose: () => void;

	onRegister: (
		input: CreateWorkspaceDirectoryInput,
		autoIndex: boolean,
	) => Promise<void>;
}

export function AddWorkspaceDirectoryDialog({
	directories,
	isRegistering,
	onClose,
	onRegister,
	finalFocus,
}: AddWorkspaceDirectoryDialogProps) {
	const [name, setName] = useState('');

	const [folderPath, setFolderPath] = useState<string | null>(null);

	const [autoIndex, setAutoIndex] = useState(true);

	const [isPickingFolder, setIsPickingFolder] = useState(false);

	const [isSubmitting, setIsSubmitting] = useState(false);

	const [error, setError] = useState<string | null>(null);

	const nameInputRef = useRef<HTMLInputElement>(null);

	const operationRef = useRef(false);

	const isBusy = isPickingFolder || isSubmitting || isRegistering;

	const isDuplicate = Boolean(
		folderPath &&
		directories.some((directory) =>
			isSameWorkspaceDirectoryPath(directory.path, folderPath),
		),
	);

	const canSubmit =
		!isBusy && Boolean(name.trim()) && Boolean(folderPath) && !isDuplicate;

	async function handleSelectFolder() {
		if (operationRef.current || isBusy) {
			return;
		}

		operationRef.current = true;

		setIsPickingFolder(true);

		setError(null);

		try {
			const selectedPath = await selectWorkspaceFolder();

			if (!selectedPath) {
				return;
			}

			setFolderPath(selectedPath);

			setName((currentName) => {
				const previousDefaultName = folderPath
					? getWorkspaceDirectoryName(folderPath)
					: '';

				if (!currentName.trim() || currentName === previousDefaultName) {
					return getWorkspaceDirectoryName(selectedPath);
				}

				return currentName;
			});
			nameInputRef.current?.focus({
				preventScroll: true,
			});
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: 'Unable to select a local folder.',
			);
		} finally {
			operationRef.current = false;

			setIsPickingFolder(false);
		}
	}

	function handleRemoveFolder() {
		if (operationRef.current || isBusy) {
			return;
		}

		setFolderPath(null);

		setError(null);
	}

	async function handleSubmit() {
		if (operationRef.current || !canSubmit || !folderPath) {
			return;
		}

		const validationError = validateWorkspaceDirectory(name, folderPath);

		if (validationError) {
			setError(validationError);

			return;
		}

		operationRef.current = true;

		setIsSubmitting(true);

		setError(null);

		try {
			await onRegister(
				{
					name: name.trim(),

					path: folderPath,
				},
				autoIndex,
			);

			onClose();
		} catch (error) {
			setError(
				error instanceof Error
					? error.message
					: 'Unable to register workspace directory.',
			);
		} finally {
			operationRef.current = false;

			setIsSubmitting(false);
		}
	}

	function handleCancel() {
		if (operationRef.current || isBusy) {
			return;
		}

		onClose();
	}

	return (
		<Dialog
			open
			onOpenChange={(open, eventDetails) => {
				if (open) {
					return;
				}

				if (operationRef.current || isBusy) {
					eventDetails.cancel();
					return;
				}

				onClose();
			}}
		>
			<DialogContent
				initialFocus={nameInputRef}
				finalFocus={finalFocus}
				showCloseButton={!isBusy}
			>
				<DialogHeader>
					<div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
						<FolderPlus className="size-5" aria-hidden="true" />
					</div>

					<DialogTitle>Add workspace folder</DialogTitle>

					<DialogDescription>
						Connect another local directory to this project.
					</DialogDescription>
				</DialogHeader>

				<form
					className="space-y-5"
					onSubmit={(event) => {
						event.preventDefault();

						void handleSubmit();
					}}
				>
					<div className="space-y-2">
						<label
							htmlFor="workspace-directory-name"
							className="text-sm font-medium"
						>
							Directory name
						</label>

						<Input
							ref={nameInputRef}
							id="workspace-directory-name"
							value={name}
							maxLength={WORKSPACE_DIRECTORY_NAME_MAX_LENGTH}
							disabled={isBusy}
							placeholder="My workspace"
							onChange={(event) => {
								setName(event.target.value);

								setError(null);
							}}
						/>

						<p className="text-right text-xs tabular-nums text-muted-foreground">
							{name.length}/{WORKSPACE_DIRECTORY_NAME_MAX_LENGTH}
						</p>
					</div>

					<fieldset className="min-w-0 space-y-2">
						<legend className="mb-2 text-sm font-medium">Local folder</legend>

						{folderPath ? (
							<div className="space-y-3 rounded-xl border border-border bg-background p-3">
								<div className="flex min-w-0 items-start gap-2">
									<Folder
										className="mt-0.5 size-4 shrink-0 text-brand"
										aria-hidden="true"
									/>

									<p className="min-w-0 flex-1 wrap-anywhere font-mono text-xs leading-5 text-muted-foreground">
										{folderPath}
									</p>
								</div>

								<div className="flex flex-wrap gap-2">
									<Button
										type="button"
										variant="outline"
										size="sm"
										disabled={isBusy}
										onClick={() => void handleSelectFolder()}
									>
										{isPickingFolder ? (
											<LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
										) : (
											<FolderOpen className="size-4" />
										)}
										Change folder
									</Button>

									<Button
										type="button"
										variant="ghost"
										size="sm"
										disabled={isBusy}
										onClick={handleRemoveFolder}
									>
										<X className="size-4" />
										Remove
									</Button>
								</div>
							</div>
						) : (
							<Button
								type="button"
								variant="outline"
								className="h-auto min-h-16 w-full justify-start gap-3 border-dashed p-3"
								disabled={isBusy}
								onClick={() => void handleSelectFolder()}
							>
								{isPickingFolder ? (
									<LoaderCircle className="size-5 animate-spin text-brand motion-reduce:animate-none" />
								) : (
									<FolderOpen className="size-5 text-brand" />
								)}

								<span className="text-left">
									{isPickingFolder
										? 'Opening folder picker...'
										: 'Browse local folders'}
								</span>
							</Button>
						)}

						{isDuplicate && (
							<p role="alert" className="text-xs text-destructive">
								This folder is already registered with the project.
							</p>
						)}
					</fieldset>

					<label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3">
						<input
							type="checkbox"
							checked={autoIndex}
							disabled={isBusy}
							onChange={(event) => setAutoIndex(event.target.checked)}
							className="mt-1 size-4 shrink-0 accent-primary"
						/>

						<span className="min-w-0 space-y-1">
							<span className="block text-sm font-medium">
								Scan and index after registration
							</span>

							<span className="block text-xs leading-5 text-muted-foreground">
								Prepare eligible workspace files for project retrieval.
							</span>
						</span>
					</label>

					<div className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
						<Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />

						<p>
							This registers a reference to your local folder. No file upload is
							required.
						</p>
					</div>

					{error && (
						<p
							role="alert"
							className="wrap-anywhere rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
						>
							{error}
						</p>
					)}

					{(isRegistering || isSubmitting) && (
						<div
							role="status"
							className="flex items-center gap-2 text-sm text-brand"
						>
							<LoaderCircle
								className="size-4 animate-spin motion-reduce:animate-none"
								aria-hidden="true"
							/>
							Registering workspace directory...
						</div>
					)}

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={isBusy}
							onClick={handleCancel}
						>
							Cancel
						</Button>

						<Button type="submit" disabled={!canSubmit}>
							{isRegistering || isSubmitting ? (
								<LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
							) : (
								<FolderPlus className="size-4" />
							)}

							{isRegistering || isSubmitting
								? 'Adding folder...'
								: 'Add folder'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
