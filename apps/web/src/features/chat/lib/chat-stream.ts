import { MESSAGE_STATUS } from '@local-ai/constants/chat';

import type { ChatStreamEvent } from '@local-ai/contracts/chat';

import type { ChatMessage } from '../types/chat.types';
import type { ChatStreamOutcome } from '../types/chat-stream.types';

export interface ChatStreamProcessorHandlers {
	setConversation: (conversationId: string) => void;
	setTitle: (title: string) => void;
	setGenerating: (isGenerating: boolean) => void;

	addMessage: (message: ChatMessage) => void;

	replaceMessageId: (currentMessageId: string, nextMessageId: string) => void;

	appendToken: (messageId: string, content: string) => void;

	setMessageStatus: (messageId: string, status: ChatMessage['status']) => void;

	failStreamingMessages: () => void;
	cancelStreamingMessages: () => void;

	setLoadError: (
		error: {
			conversationId: string | null;
			message: string;
		} | null,
	) => void;

	onConversationChange: (conversationId: string) => void;
	onConversationUpdated: () => void;

	setSkipNextLoad: (conversationId: string) => void;
}

export interface ProcessChatStreamOptions {
	stream: AsyncGenerator<ChatStreamEvent>;

	controller: AbortController;

	runId: number;

	activeConversationId: string | null;

	currentRunId: () => number;

	handlers: ChatStreamProcessorHandlers;

	pendingUserMessageId?: string;
}

export async function processChatStream({
	stream,
	controller,
	runId,
	activeConversationId,
	currentRunId,
	handlers,
	pendingUserMessageId,
}: ProcessChatStreamOptions): Promise<ChatStreamOutcome> {
	let currentConversationId = activeConversationId;

	let outcome: ChatStreamOutcome = 'interrupted';

	let optimisticUserMessageId = pendingUserMessageId;

	const isCurrentRun = () =>
		!controller.signal.aborted && runId === currentRunId();

	for await (const event of stream) {
		if (!isCurrentRun()) {
			return 'cancelled';
		}

		// Allow conversation metadata updates after a terminal event,
		// but do not continue modifying message content.
		if (outcome !== 'interrupted' && event.type !== 'conversation_updated') {
			continue;
		}

		switch (event.type) {
			case 'conversation': {
				currentConversationId = event.conversationId;

				handlers.setSkipNextLoad(event.conversationId);

				handlers.setConversation(event.conversationId);

				handlers.onConversationChange(event.conversationId);

				handlers.onConversationUpdated();

				break;
			}

			case 'message': {
				if (event.role === 'user') {
					if (optimisticUserMessageId) {
						handlers.replaceMessageId(optimisticUserMessageId, event.messageId);

						optimisticUserMessageId = undefined;
					}

					break;
				}

				handlers.addMessage({
					id: event.messageId,
					role: 'assistant',
					content: '',
					status: MESSAGE_STATUS.STREAMING,
				});

				break;
			}

			case 'token': {
				handlers.appendToken(event.messageId, event.content);

				break;
			}

			case 'done': {
				handlers.setMessageStatus(event.messageId, MESSAGE_STATUS.COMPLETED);

				outcome = 'completed';

				handlers.onConversationUpdated();

				break;
			}

			case 'conversation_updated': {
				handlers.setTitle(event.title);

				handlers.onConversationUpdated();

				break;
			}

			case 'cancelled': {
				handlers.setMessageStatus(event.messageId, MESSAGE_STATUS.CANCELLED);

				outcome = 'cancelled';

				break;
			}

			case 'error': {
				handlers.setLoadError({
					conversationId: currentConversationId,
					message: event.message,
				});

				handlers.failStreamingMessages();

				outcome = 'failed';

				break;
			}
		}
	}

	if (!isCurrentRun()) {
		return 'cancelled';
	}

	if (outcome === 'interrupted') {
		handlers.failStreamingMessages();

		handlers.setLoadError({
			conversationId: currentConversationId,
			message: 'The response stream ended unexpectedly. Please try again.',
		});
	}

	return outcome;
}
