'use client';

import { AlertCircle, LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { MessageList } from '../messages/message-list';
import { ChatEmptyState } from './chat-empty-state';
import { ChatInput } from './chat-input';
import { SubmitChatMessage } from '../../types/chat-submission.types';
import { ChatDraftIdentity } from '../../types/chat-draft.types';

interface ChatContentProps {
	conversationId: string | null;

	draftIdentity: ChatDraftIdentity;

	variant?: 'global' | 'project';

	messageListVersion: number;

	submissionVersion: number;

	messages: Parameters<typeof MessageList>[0]['messages'];

	isGenerating: boolean;
	isLoadingConversation: boolean;
	isInteractionDisabled?: boolean;

	loadError: { message: string } | null;

	clearLoadError: () => void;
	sendMessage: SubmitChatMessage;
	stopGeneration: () => void;

	editMessage: Parameters<typeof MessageList>[0]['onEditMessage'];
	regenerateMessage: Parameters<typeof MessageList>[0]['onRegenerateMessage'];
}

export function ChatContent({
	conversationId,
	draftIdentity,
	variant = 'global',
	messageListVersion,
	submissionVersion,
	messages,
	isGenerating,
	isLoadingConversation,
	isInteractionDisabled = false,
	loadError,
	clearLoadError,
	sendMessage,
	stopGeneration,
	editMessage,
	regenerateMessage,
}: ChatContentProps) {
	const areInteractionsDisabled =
		isLoadingConversation || Boolean(loadError) || isInteractionDisabled;

	return (
		<div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
			{isLoadingConversation ? (
				<div
					role="status"
					className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4"
				>
					<LoaderCircle
						className="size-5 animate-spin text-brand motion-reduce:animate-none"
						aria-hidden="true"
					/>

					<p className="text-sm text-muted-foreground">
						Loading conversation...
					</p>
				</div>
			) : loadError && messages.length === 0 ? (
				<div
					role="alert"
					className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center"
				>
					<div className="flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
						<AlertCircle className="size-6" aria-hidden="true" />
					</div>

					<h2 className="text-base font-medium">Unable to load conversation</h2>

					<p className="max-w-sm text-sm leading-6 text-muted-foreground">
						{loadError.message}
					</p>

					<p className="max-w-sm text-xs text-muted-foreground">
						Select another conversation or start a new chat.
					</p>
				</div>
			) : messages.length === 0 ? (
				<ChatEmptyState variant={variant} />
			) : (
				<MessageList
					key={messageListVersion}
					messages={messages}
					isGenerating={isGenerating}
					isInteractionDisabled={isInteractionDisabled}
					submissionVersion={submissionVersion}
					onEditMessage={editMessage}
					onRegenerateMessage={regenerateMessage}
				/>
			)}

			{loadError && messages.length > 0 && (
				<div
					role="alert"
					className="mx-4 mb-3 flex shrink-0 items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2"
				>
					<AlertCircle
						className="size-4 shrink-0 text-destructive"
						aria-hidden="true"
					/>

					<p className="min-w-0 flex-1 text-sm text-destructive">
						{loadError.message}
					</p>

					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={clearLoadError}
					>
						Dismiss
					</Button>
				</div>
			)}

			{isInteractionDisabled && !isLoadingConversation && !loadError && (
				<p
					role="status"
					className="shrink-0 px-4 pb-2 text-center text-xs text-muted-foreground"
				>
					Chat is temporarily unavailable while a workspace operation is in
					progress.
				</p>
			)}

			<ChatInput
				draftIdentity={draftIdentity}
				onSend={sendMessage}
				onStop={stopGeneration}
				isGenerating={isGenerating}
				disabled={areInteractionsDisabled}
				placeholder={
					variant === 'project'
						? 'Ask about your project...'
						: 'Message Local AI...'
				}
			/>
		</div>
	);
}
