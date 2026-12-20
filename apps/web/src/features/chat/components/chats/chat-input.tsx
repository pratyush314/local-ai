'use client';

import { useRef, useState, type KeyboardEvent } from 'react';

import { ArrowUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import { CHAT_LAYOUT } from '../../constants/chat-layout';
import { useAutosizeTextarea } from '../../hooks/use-autosize-textarea';
import { StopGenerationButton } from '../buttons/stop-generation-button';

interface ChatInputProps {
	onSend?: (content: string) => void;
	onStop?: () => void;
	isGenerating?: boolean;
	disabled?: boolean;
	placeholder?: string;
}

export function ChatInput({
	onSend,
	onStop,
	isGenerating = false,
	disabled = false,
	placeholder = 'Message Local AI...',
}: ChatInputProps) {
	const [value, setValue] = useState('');

	const textareaRef = useRef<HTMLTextAreaElement>(null);

	useAutosizeTextarea({
		ref: textareaRef,
		value,
		maxHeight: CHAT_LAYOUT.composerMaxHeight,
	});

	const canSend =
		Boolean(onSend) && value.trim().length > 0 && !disabled && !isGenerating;

	const submit = () => {
		const content = value.trim();

		if (!canSend || !content || !onSend) {
			return;
		}

		onSend(content);
		setValue('');
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
		if (event.nativeEvent.isComposing || event.keyCode === 229) {
			return;
		}

		if (event.key === 'Enter' && !event.shiftKey) {
			event.preventDefault();

			if (!event.repeat) {
				submit();
			}
		}
	};

	return (
		<div
			className={cn(
				'mx-auto w-full shrink-0 pb-3 sm:pb-4',
				CHAT_LAYOUT.contentWidth,
				CHAT_LAYOUT.contentPadding,
			)}
		>
			<div
				className={cn(
					'rounded-2xl border border-border bg-surface',
					'transition-colors duration-150',
					'focus-within:border-ring',
					disabled && 'opacity-60',
				)}
			>
				<div className="px-3 pt-2">
					<Textarea
						ref={textareaRef}
						value={value}
						onChange={(event) => setValue(event.target.value)}
						onKeyDown={handleKeyDown}
						disabled={disabled}
						rows={1}
						placeholder={placeholder}
						aria-label={placeholder}
						className={cn(
							'min-h-12 max-h-50 w-full resize-none',
							'border-0 bg-transparent px-1 py-2',
							'text-base leading-6 md:text-sm',
							'outline-none ring-0 shadow-none',
							'focus:border-0 focus:outline-none',
							'focus-visible:border-0',
							'focus-visible:ring-0',
							'placeholder:text-muted-foreground',
						)}
					/>
				</div>

				<div className="flex min-h-12 items-center justify-between gap-3 px-3 pb-3">
					<div className="min-w-0 flex-1">
						{isGenerating ? (
							<div
								role="status"
								className="flex items-center gap-2 text-xs text-muted-foreground"
							>
								<span
									className="size-1.5 shrink-0 animate-pulse rounded-full bg-brand motion-reduce:animate-none"
									aria-hidden="true"
								/>

								<span>Generating response...</span>
							</div>
						) : (
							<p className="hidden text-xs text-muted-foreground md:block">
								Shift + Enter for a new line
							</p>
						)}
					</div>

					{isGenerating ? (
						<StopGenerationButton onStop={() => onStop?.()} />
					) : (
						<Button
							type="button"
							variant="default"
							size="icon"
							className="size-9 rounded-lg"
							disabled={!canSend}
							onClick={submit}
							aria-label="Send message"
						>
							<ArrowUp className="size-4" aria-hidden="true" />
						</Button>
					)}
				</div>
			</div>

			<p className="mt-2 text-center text-xs leading-5 text-muted-foreground">
				Local AI can make mistakes. Check important information.
			</p>
		</div>
	);
}
