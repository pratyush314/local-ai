'use client';

import { memo, useState } from 'react';
import { AlertCircle, Square } from 'lucide-react';

import { cn } from '@/lib/utils';

import { CHAT_LAYOUT } from '../../constants/chat-layout';
import type { ChatMessage } from '../../types/chat.types';

import { AssistantIdentity } from './assistant-identity';
import { MessageActions } from './message-actions';
import { MessageContent } from './message-content';
import { MessageEditor } from './message-editor';
import { TypingIndicator } from './typing-indicator';

interface MessageItemProps {
	message: ChatMessage;
	isGenerating: boolean;
	isInteractionDisabled?: boolean;
	onEditMessage: (messageId: string, content: string) => void | Promise<void>;
	onRegenerateMessage: (messageId: string) => void | Promise<void>;
}

export const MessageItem = memo(function MessageItem({
	message,
	isGenerating,
	isInteractionDisabled = false,
	onEditMessage,
	onRegenerateMessage,
}: MessageItemProps) {
	const [isEditing, setIsEditing] = useState(false);
	const [isRegenerating, setIsRegenerating] = useState(false);
	const [actionError, setActionError] = useState<string | null>(null);

	const isUser = message.role === 'user';

	const isStreaming = message.status === 'streaming';
	const isCompleted = message.status === 'completed';
	const isFailed = message.status === 'failed';
	const isCancelled = message.status === 'cancelled';

	const actionsDisabled =
		isGenerating || isRegenerating || isInteractionDisabled;

	const handleEdit = () => {
		if (actionsDisabled) {
			return;
		}

		setActionError(null);
		setIsEditing(true);
	};

	const handleSaveEdit = async (content: string) => {
		await onEditMessage(message.id, content);
		setIsEditing(false);
	};

	const handleRegenerate = async () => {
		if (actionsDisabled) {
			return;
		}

		setActionError(null);
		setIsRegenerating(true);

		try {
			await onRegenerateMessage(message.id);
		} catch (error) {
			setActionError(
				error instanceof Error
					? error.message
					: 'Unable to regenerate response.',
			);
		} finally {
			setIsRegenerating(false);
		}
	};

	if (isUser) {
		return (
			<article aria-label="Your message" className="group w-full min-w-0 py-3">
				<div
					className={cn(
						'mx-auto flex w-full min-w-0 justify-end',
						CHAT_LAYOUT.contentWidth,
						CHAT_LAYOUT.contentPadding,
					)}
				>
					{isEditing ? (
						<MessageEditor
							content={message.content}
							disabled={actionsDisabled}
							onCancel={() => setIsEditing(false)}
							onSave={handleSaveEdit}
						/>
					) : (
						<div className="flex min-w-0 max-w-[90%] flex-col items-end sm:max-w-[85%]">
							<div
								className={cn(
									'max-w-full rounded-2xl rounded-br-md',
									'bg-user-message px-4 py-3',
									'text-[15px] leading-7 text-foreground',
									'whitespace-pre-wrap wrap-anywhere',
								)}
							>
								{message.content}
							</div>

							{isCompleted && (
								<MessageActions
									content={message.content}
									onEdit={handleEdit}
									disabled={actionsDisabled}
									className="mt-1"
								/>
							)}
						</div>
					)}
				</div>
			</article>
		);
	}

	return (
		<article
			aria-label="Local AI response"
			className="group w-full min-w-0 py-5"
		>
			<div
				className={cn(
					'mx-auto w-full min-w-0',
					CHAT_LAYOUT.contentWidth,
					CHAT_LAYOUT.contentPadding,
				)}
			>
				<div className="mb-4">
					<AssistantIdentity />
				</div>

				<div className="min-w-0">
					{message.content ? (
						<MessageContent
							content={message.content}
							isStreaming={isStreaming}
						/>
					) : isStreaming ? (
						<TypingIndicator />
					) : null}

					{isFailed && (
						<div
							role="alert"
							className="mt-3 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
						>
							<AlertCircle
								className="mt-0.5 size-4 shrink-0"
								aria-hidden="true"
							/>

							<p>Failed to generate a response.</p>
						</div>
					)}

					{isCancelled && (
						<div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
							<Square className="size-3 fill-current" aria-hidden="true" />

							<span>Generation stopped.</span>
						</div>
					)}

					{actionError && (
						<p role="alert" className="mt-3 text-sm text-destructive">
							{actionError}
						</p>
					)}

					{(isCompleted || isFailed || isCancelled) && (
						<MessageActions
							content={message.content}
							onRegenerate={() => void handleRegenerate()}
							disabled={actionsDisabled}
							className={cn(
								'mt-3',
								(isFailed || isCancelled) &&
									'opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-100',
							)}
						/>
					)}
				</div>
			</div>
		</article>
	);
});
