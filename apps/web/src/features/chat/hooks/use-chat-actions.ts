'use client';

import { useCallback } from 'react';

import {
	continueChat,
	editMessage as editChatMessage,
	regenerateMessage as regenerateChatMessage,
	startChat,
} from '../lib/chat-api';

import {
	acceptChatSubmission,
	rejectChatSubmission,
} from '../lib/chat-submission';

import type { ChatSubmissionResult } from '../types/chat-submission.types';

import type { StartChatStreamOptions } from '../types/chat-stream.types';

import type { ChatMessage, ChatState } from '../types/chat.types';

interface ChatStateActions {
	addOptimisticUserMessage: (content: string) => ChatMessage;

	truncateMessages: (messageCount: number) => void;

	editMessageLocally: (messageId: string, content: string) => void;
}

interface ChatStreamActions {
	startStream: (options: StartChatStreamOptions) => boolean;

	stopGeneration: () => void;

	isGenerationLocked: () => boolean;
}

interface UseChatActionsOptions {
	state: ChatState;

	stateActions: ChatStateActions;

	streamActions: ChatStreamActions;

	projectId?: string | null;
}

export function useChatActions({
	state,
	stateActions,
	streamActions,
	projectId,
}: UseChatActionsOptions) {
	const sendMessage = useCallback(
		(content: string): ChatSubmissionResult => {
			const normalizedContent = content.trim();

			if (!normalizedContent) {
				return rejectChatSubmission('empty-content');
			}

			if (state.isGenerating || streamActions.isGenerationLocked()) {
				return rejectChatSubmission('generation-in-progress');
			}

			const conversationId = state.conversationId;

			const accepted = streamActions.startStream({
				activeConversationId: conversationId,

				createStream: (signal) =>
					conversationId
						? continueChat(
								conversationId,
								{
									content: normalizedContent,
								},
								signal,
							)
						: startChat(
								{
									content: normalizedContent,

									...(projectId ? { projectId } : {}),
								},
								signal,
							),

				prepare: () => {
					const optimisticMessage =
						stateActions.addOptimisticUserMessage(normalizedContent);

					return {
						pendingUserMessageId: optimisticMessage.id,
					};
				},
			});

			return accepted
				? acceptChatSubmission()
				: rejectChatSubmission('submission-failed');
		},
		[
			state.conversationId,
			state.isGenerating,
			stateActions,
			streamActions,
			projectId,
		],
	);

	const regenerateMessage = useCallback(
		async (messageId: string): Promise<void> => {
			if (state.isGenerating || streamActions.isGenerationLocked()) {
				throw new Error('Another response is already being generated.');
			}

			const conversationId = state.conversationId;

			if (!conversationId) {
				throw new Error('The conversation is unavailable.');
			}

			const messageIndex = state.messages.findIndex(
				(message) => message.id === messageId,
			);

			if (messageIndex < 1) {
				throw new Error('The selected response cannot be regenerated.');
			}

			const message = state.messages[messageIndex];

			const precedingMessage = state.messages[messageIndex - 1];

			if (message.role !== 'assistant' || precedingMessage.role !== 'user') {
				throw new Error('The selected response cannot be regenerated.');
			}

			const accepted = streamActions.startStream({
				activeConversationId: conversationId,

				createStream: (signal) =>
					regenerateChatMessage(conversationId, messageId, signal),

				prepare: () => {
					stateActions.truncateMessages(messageIndex);
				},
			});

			if (!accepted) {
				throw new Error('Unable to start response regeneration.');
			}
		},
		[
			state.conversationId,
			state.isGenerating,
			state.messages,
			stateActions,
			streamActions,
		],
	);

	const editMessage = useCallback(
		async (messageId: string, content: string): Promise<void> => {
			const normalizedContent = content.trim();

			if (!normalizedContent) {
				throw new Error('Message content cannot be empty.');
			}

			if (state.isGenerating || streamActions.isGenerationLocked()) {
				throw new Error('Another response is already being generated.');
			}

			const conversationId = state.conversationId;

			if (!conversationId) {
				throw new Error('The conversation is unavailable.');
			}

			const message = state.messages.find((item) => item.id === messageId);

			if (!message || message.role !== 'user') {
				throw new Error('The selected message cannot be edited.');
			}

			const accepted = streamActions.startStream({
				activeConversationId: conversationId,

				createStream: (signal) =>
					editChatMessage(
						conversationId,
						messageId,
						{
							content: normalizedContent,
						},
						signal,
					),

				prepare: () => {
					stateActions.editMessageLocally(messageId, normalizedContent);
				},
			});

			if (!accepted) {
				throw new Error('Unable to submit the edited message.');
			}
		},
		[
			state.conversationId,
			state.isGenerating,
			state.messages,
			stateActions,
			streamActions,
		],
	);

	return {
		sendMessage,

		regenerateMessage,

		editMessage,

		stopGeneration: streamActions.stopGeneration,
	};
}
