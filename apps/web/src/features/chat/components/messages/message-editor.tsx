'use client';

import { useState, type KeyboardEvent } from 'react';
import { Check } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface MessageEditorProps {
	content: string;
	disabled?: boolean;
	onCancel: () => void;
	onSave: (content: string) => void | Promise<void>;
}

export function MessageEditor({
	content,
	disabled = false,
	onCancel,
	onSave,
}: MessageEditorProps) {
	const [value, setValue] = useState(content);
	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const isBusy = disabled || isSaving;

	const canSave =
		!isBusy && value.trim().length > 0 && value.trim() !== content.trim();

	const handleSave = async () => {
		if (!canSave) {
			return;
		}

		setIsSaving(true);
		setError(null);

		try {
			await onSave(value.trim());
		} catch (error) {
			setError(
				error instanceof Error ? error.message : 'Unable to edit message.',
			);
		} finally {
			setIsSaving(false);
		}
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
		if (event.nativeEvent.isComposing || event.keyCode === 229) {
			return;
		}

		if (event.key === 'Escape' && !isSaving) {
			event.preventDefault();
			onCancel();
			return;
		}

		if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
			event.preventDefault();

			if (!event.repeat) {
				void handleSave();
			}
		}
	};

	return (
		<div className="w-full space-y-3 rounded-xl border border-border bg-surface p-3 sm:p-4">
			<Textarea
				value={value}
				onChange={(event) => setValue(event.target.value)}
				onKeyDown={handleKeyDown}
				disabled={isBusy}
				autoFocus
				aria-label="Edit your message"
				aria-invalid={Boolean(error)}
				className="min-h-28 max-h-80 resize-y bg-background text-base leading-6 md:text-sm"
			/>

			{error && (
				<p role="alert" className="text-sm text-destructive">
					{error}
				</p>
			)}

			<div className="flex flex-wrap items-center justify-end gap-2">
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={onCancel}
					disabled={isSaving}
				>
					Cancel
				</Button>

				<Button
					type="button"
					variant="default"
					size="sm"
					onClick={() => void handleSave()}
					disabled={!canSave}
					aria-busy={isSaving}
				>
					<Check className="size-3.5" aria-hidden="true" />

					{isSaving ? 'Submitting...' : 'Save and submit'}
				</Button>
			</div>

			<p className="hidden text-right text-xs text-muted-foreground sm:block">
				Ctrl/⌘ + Enter to submit · Esc to cancel
			</p>
		</div>
	);
}
