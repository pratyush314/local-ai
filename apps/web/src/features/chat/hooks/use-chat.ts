'use client';

import { useCallback, useMemo, useRef, useState } from 'react';

import {
	getChatSubmissionError,
	rejectChatSubmission,
} from '../lib/chat-submission';

import type { ChatStreamProcessorHandlers } from '../lib/chat-stream';

import type {
	ChatSubmissionRejectionReason,
	ChatSubmissionResult,
} from '../types/chat-submission.types';

import { useChatActions } from './use-chat-actions';
import { useChatConversation } from './use-chat-conversation';
import { useChatState } from './use-chat-state';
import { useChatStream } from './use-chat-stream';
import {
	getActiveConversationId,
	getActiveProjectConversationId,
	getActiveProjectId,
	isChatRoute,
} from '@/lib/navigation/route-matchers';
import { migrateChatDraft } from '../stores/chat-draft.store';

export interface UseChatOptions {
	conversationId: string | null;

	onConversationChange: (conversationId: string) => void;

	onConversationUpdated: () => void;

	projectId?: string | null;
}

export function useChat({
	conversationId,
	onConversationChange,
	onConversationUpdated,
	projectId,
}: UseChatOptions) {
	const chatState = useChatState();

	const [streamError, setStreamError] = useState<{
		conversationId: string | null;
		message: string;
	} | null>(null);

	const skipNextLoadRef = useRef<string | null>(null);

	const setSkipNextLoad = useCallback((id: string) => {
		skipNextLoadRef.current = id;
	}, []);

	const handleStreamConversationChange = useCallback(
		(nextConversationId: string) => {
			const pathname = window.location.pathname;

			const scopeProjectId = projectId ?? null;

			const isCurrentNewChat =
				scopeProjectId === null
					? isChatRoute(pathname) && getActiveConversationId(pathname) === null
					: getActiveProjectId(pathname) === scopeProjectId &&
						getActiveProjectConversationId(pathname) === null;

			if (conversationId === null && isCurrentNewChat) {
				migrateChatDraft(
					{
						projectId: scopeProjectId,
						conversationId: null,
					},
					{
						projectId: scopeProjectId,
						conversationId: nextConversationId,
					},
				);
			}

			if (conversationId === null && !isCurrentNewChat) {
				return;
			}

			onConversationChange(nextConversationId);
		},
		[conversationId, projectId, onConversationChange],
	);

	const streamHandlers = useMemo<ChatStreamProcessorHandlers>(
		() => ({
			setConversation: chatState.setConversation,

			setTitle: chatState.setTitle,

			setGenerating: chatState.setGenerating,

			addMessage: chatState.addMessage,

			replaceMessageId: chatState.replaceMessageId,

			appendToken: chatState.appendToken,

			setMessageStatus: chatState.setMessageStatus,

			failStreamingMessages: chatState.failStreamingMessages,

			cancelStreamingMessages: chatState.cancelStreamingMessages,

			setLoadError: setStreamError,

			onConversationChange: handleStreamConversationChange,

			onConversationUpdated,

			setSkipNextLoad,
		}),
		[
			chatState.setConversation,
			chatState.setTitle,
			chatState.setGenerating,
			chatState.addMessage,
			chatState.replaceMessageId,
			chatState.appendToken,
			chatState.setMessageStatus,
			chatState.failStreamingMessages,
			chatState.cancelStreamingMessages,
			handleStreamConversationChange,
			onConversationUpdated,
			setSkipNextLoad,
		],
	);

	const chatStream = useChatStream({
		handlers: streamHandlers,
	});

	const conversation = useChatConversation({
		conversationId,

		projectId: projectId ?? null,

		setConversationData: chatState.setConversationData,

		reset: chatState.reset,

		abortGeneration: chatStream.abortGeneration,

		skipNextLoadRef,
	});

	const stateActions = useMemo(
		() => ({
			addOptimisticUserMessage: chatState.addOptimisticUserMessage,

			truncateMessages: chatState.truncateMessages,

			editMessageLocally: chatState.editMessageLocally,
		}),
		[
			chatState.addOptimisticUserMessage,
			chatState.truncateMessages,
			chatState.editMessageLocally,
		],
	);

	const streamActions = useMemo(
		() => ({
			startStream: chatStream.startStream,

			stopGeneration: chatStream.stopGeneration,

			isGenerationLocked: chatStream.isGenerationLocked,
		}),
		[
			chatStream.startStream,
			chatStream.stopGeneration,
			chatStream.isGenerationLocked,
		],
	);

	const {
		sendMessage: executeSendMessage,
		editMessage: executeEditMessage,
		regenerateMessage: executeRegenerateMessage,
		stopGeneration,
	} = useChatActions({
		state: chatState.state,
		stateActions,
		streamActions,
		projectId,
	});

	const doesConversationMatch =
		chatState.state.conversationId === conversationId;

	const isCreatingConversation =
		conversationId === null &&
		chatState.state.conversationId !== null &&
		chatState.state.isGenerating &&
		conversation.isConversationReady;

	const isConversationReady =
		conversation.isConversationReady && doesConversationMatch;

	const getActionRejectionReason =
		useCallback((): ChatSubmissionRejectionReason | null => {
			if (chatState.state.isGenerating || chatStream.isGenerationLocked()) {
				return 'generation-in-progress';
			}

			if (conversation.isLoadingConversation) {
				return 'conversation-loading';
			}

			if (!isConversationReady) {
				return 'conversation-unavailable';
			}

			return null;
		}, [
			chatState.state.isGenerating,
			chatStream,
			conversation.isLoadingConversation,
			isConversationReady,
		]);

	const notifyMessageSubmitted = chatState.notifyMessageSubmitted;

	const sendMessage = useCallback(
		(content: string): ChatSubmissionResult => {
			const reason = getActionRejectionReason();

			if (reason) {
				return rejectChatSubmission(reason);
			}

			const result = executeSendMessage(content);

			if (result.accepted) {
				notifyMessageSubmitted();
			}

			return result;
		},
		[executeSendMessage, getActionRejectionReason, notifyMessageSubmitted],
	);

	const editMessage = useCallback(
		async (messageId: string, content: string): Promise<void> => {
			const reason = getActionRejectionReason();

			if (reason) {
				throw new Error(getChatSubmissionError(reason));
			}

			await executeEditMessage(messageId, content);
		},
		[executeEditMessage, getActionRejectionReason],
	);

	const regenerateMessage = useCallback(
		async (messageId: string): Promise<void> => {
			const reason = getActionRejectionReason();

			if (reason) {
				throw new Error(getChatSubmissionError(reason));
			}

			await executeRegenerateMessage(messageId);
		},
		[executeRegenerateMessage, getActionRejectionReason],
	);

	const visibleState =
		doesConversationMatch || isCreatingConversation
			? chatState.state
			: {
					...chatState.state,
					conversationId,
					messages: [],
					title: 'New conversation',
					isGenerating: false,
				};

	const visibleStreamError =
		streamError?.conversationId === conversationId ? streamError : null;

	const loadError = conversation.loadError ?? visibleStreamError;

	const clearLoadError = useCallback(() => {
		conversation.clearLoadError();

		setStreamError(null);
	}, [conversation]);

	return {
		conversationId: visibleState.conversationId,

		messages: visibleState.messages,

		title: visibleState.title,

		isGenerating: visibleState.isGenerating,

		messageListVersion: chatState.state.messageListVersion,

		submissionVersion: chatState.state.submissionVersion,

		isGenerationLocked: chatStream.isGenerationLocked,

		isLoadingConversation: conversation.isLoadingConversation,

		isConversationReady,

		loadError,

		clearLoadError,

		sendMessage,

		editMessage,

		regenerateMessage,

		stopGeneration,
	};
}
