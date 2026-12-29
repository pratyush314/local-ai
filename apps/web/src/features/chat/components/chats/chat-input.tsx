'use client';

import { useRef, useState, type KeyboardEvent } from 'react';

import { ArrowUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import { CHAT_LAYOUT } from '../../constants/chat-layout';

import { useAutosizeTextarea } from '../../hooks/use-autosize-textarea';

import { useComposerMaxHeight } from '../../hooks/use-composer-max-height';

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

	const maxHeight = useComposerMaxHeight();

	useAutosizeTextarea({
		ref: textareaRef,
		value,
		maxHeight,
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
				'@container/composer',
				'mx-auto min-w-0 w-full shrink-0',
				'pb-[max(0.75rem,env(safe-area-inset-bottom))]',
				'sm:pb-[max(1rem,env(safe-area-inset-bottom))]',
				CHAT_LAYOUT.contentWidth,
				CHAT_LAYOUT.contentPadding,
			)}
		>
			<div
				className={cn(
					'min-w-0 rounded-2xl',
					'border border-border bg-surface',
					'transition-colors duration-150',
					'motion-reduce:transition-none',
					'focus-within:border-ring',
					disabled && 'opacity-60',
				)}
			>
				<div
					className="
						min-w-0 px-2.5 pt-2
						@min-[480px]/composer:px-3
					"
				>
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
							'block box-border',
							'min-h-12 min-w-0 w-full resize-none',
							'overflow-y-auto overscroll-contain',
							'border-0 bg-transparent px-1 py-2',
							'text-base leading-6 md:text-sm',
							'outline-none ring-0 shadow-none',
							'focus:border-0 focus:outline-none',
							'focus-visible:border-0',
							'focus-visible:ring-0',
							'placeholder:text-muted-foreground',
						)}
						style={{
							minHeight: CHAT_LAYOUT.composerMinHeight,
							maxHeight,
						}}
					/>
				</div>

				<div
					className="
						flex min-h-12 min-w-0
						items-center justify-between
						gap-2 px-2.5 pb-2.5
						@min-[480px]/composer:gap-3
						@min-[480px]/composer:px-3
						@min-[480px]/composer:pb-3
					"
				>
					<div className="min-w-0 flex-1">
						{isGenerating ? (
							<div
								role="status"
								className="
									flex min-w-0 items-center gap-2
									text-xs text-muted-foreground
								"
							>
								<span
									className="
										size-1.5 shrink-0
										animate-pulse rounded-full
										bg-brand
										motion-reduce:animate-none
									"
									aria-hidden="true"
								/>

								<span className="truncate">Generating response...</span>
							</div>
						) : (
							<p
								className="
									hidden text-xs
									text-muted-foreground
									@min-[400px]/composer:block
									pointer-coarse:hidden
								"
							>
								Shift + Enter for a new line
							</p>
						)}
					</div>

					{isGenerating ? (
						<div className="shrink-0">
							<StopGenerationButton onStop={() => onStop?.()} />
						</div>
					) : (
						<Button
							type="button"
							variant="default"
							size="icon"
							className="size-9 shrink-0 rounded-lg"
							disabled={!canSend}
							onClick={submit}
							aria-label="Send message"
						>
							<ArrowUp className="size-4" aria-hidden="true" />
						</Button>
					)}
				</div>
			</div>

			<p
				className="
					mt-2 text-center text-xs
					leading-4 text-muted-foreground
					@min-[480px]/composer:leading-5
				"
			>
				Local AI can make mistakes. Check important information.
			</p>
		</div>
	);
}
