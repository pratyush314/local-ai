'use client';

import { useRef, useState, type KeyboardEvent } from 'react';

import { ArrowUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

import { useMediaQuery } from '@/hooks/use-media-query';

import { MEDIA_QUERIES } from '@/lib/layout/breakpoints';

import { cn } from '@/lib/utils';

import { CHAT_LAYOUT } from '../../constants/chat-layout';

import { useAutosizeTextarea } from '../../hooks/use-autosize-textarea';

import { useComposerMaxHeight } from '../../hooks/use-composer-max-height';

import { resolveChatComposerKeyboardAction } from '../../lib/chat-composer-keyboard';

import { getChatSubmissionError } from '../../lib/chat-submission';

import type { SubmitChatMessage } from '../../types/chat-submission.types';

import { StopGenerationButton } from '../buttons/stop-generation-button';

interface ChatInputProps {
	onSend?: SubmitChatMessage;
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

	const [submissionError, setSubmissionError] = useState<string | null>(null);

	const textareaRef = useRef<HTMLTextAreaElement>(null);

	const isComposingRef = useRef(false);

	const isCoarsePointer = useMediaQuery(MEDIA_QUERIES.coarsePointer);

	const maxHeight = useComposerMaxHeight();

	useAutosizeTextarea({ ref: textareaRef, value, maxHeight });

	const normalizedContent = value.trim();

	const canSend =
		Boolean(onSend) && Boolean(normalizedContent) && !disabled && !isGenerating;

	const submit = () => {
		if (!canSend || !onSend || isComposingRef.current) {
			return;
		}

		setSubmissionError(null);

		try {
			const result = onSend(normalizedContent);

			if (!result.accepted) {
				setSubmissionError(getChatSubmissionError(result.reason));

				return;
			}

			setValue('');
		} catch {
			setSubmissionError(getChatSubmissionError('submission-failed'));
		}
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
		if (event.defaultPrevented) {
			return;
		}

		const action = resolveChatComposerKeyboardAction(
			{
				key: event.key,

				shiftKey: event.shiftKey,
				ctrlKey: event.ctrlKey,
				metaKey: event.metaKey,
				altKey: event.altKey,

				repeat: event.repeat,

				isComposing:
					isComposingRef.current ||
					event.nativeEvent.isComposing ||
					event.keyCode === 229,
			},
			{
				isCoarsePointer,
				canSubmit: canSend,
			},
		);

		if (action === 'native') {
			return;
		}

		event.preventDefault();

		if (action === 'submit') {
			submit();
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
					'min-w-0 rounded-2xl border',
					'border-border-strong bg-surface',
					'transition-[border-color,box-shadow]',
					'focus-within:border-ring',
					'focus-within:ring-2',
					'focus-within:ring-ring/20',
					'motion-reduce:transition-none',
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
						rows={1}
						disabled={disabled}
						placeholder={placeholder}
						aria-label="Message"
						enterKeyHint={isCoarsePointer || isGenerating ? 'enter' : 'send'}
						onChange={(event) => {
							setValue(event.target.value);

							setSubmissionError(null);
						}}
						onKeyDown={handleKeyDown}
						onCompositionStart={() => {
							isComposingRef.current = true;
						}}
						onCompositionEnd={() => {
							isComposingRef.current = false;
						}}
						onBlur={() => {
							isComposingRef.current = false;
						}}
						className="
							block box-border
							min-h-12 min-w-0 w-full
							resize-none
							overflow-y-auto
							overscroll-contain
							rounded-none border-0
							bg-transparent px-1 py-2
							text-base leading-6
							shadow-none
							placeholder:text-muted-foreground
							focus-visible:border-transparent
							focus-visible:ring-0
							disabled:opacity-100
							md:text-sm
						"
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
									flex min-w-0
									items-center gap-2
									text-xs
									text-muted-foreground
								"
							>
								<span
									aria-hidden="true"
									className="
										size-1.5 shrink-0
										rounded-full bg-brand
										motion-safe:animate-pulse
									"
								/>

								<span className="truncate">Generating response...</span>
							</div>
						) : (
							<span
								className="
									hidden truncate
									text-xs
									text-muted-foreground
									@min-[400px]/composer:block
									pointer-coarse:hidden
								"
							>
								Enter to send · Shift + Enter for a new line
							</span>
						)}
					</div>

					<div className="shrink-0">
						{isGenerating && onStop ? (
							<StopGenerationButton onStop={onStop} />
						) : (
							<Button
								type="button"
								variant="default"
								size="icon"
								disabled={!canSend}
								onClick={submit}
								aria-label="Send message"
								title="Send message"
								className="
									size-9 shrink-0
									rounded-lg
									pointer-coarse:size-11
									motion-reduce:transition-none
								"
							>
								<ArrowUp className="size-4" aria-hidden="true" />
							</Button>
						)}
					</div>
				</div>
			</div>

			{submissionError && (
				<p
					role="alert"
					className="
						mt-2 wrap-anywhere
						text-xs text-destructive
					"
				>
					{submissionError}
				</p>
			)}

			<p
				className="
					mt-2 text-center
					text-xs leading-4
					text-muted-foreground
					@min-[480px]/composer:leading-5
				"
			>
				Local AI can make mistakes. Verify important information.
			</p>
		</div>
	);
}
