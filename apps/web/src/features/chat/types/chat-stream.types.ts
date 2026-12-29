import type { ChatStreamEvent } from '@local-ai/contracts/chat';

export type ChatStreamFactory = (
	signal: AbortSignal,
) => AsyncGenerator<ChatStreamEvent>;

export interface ChatStreamPreparation {
	pendingUserMessageId?: string;
}

export interface StartChatStreamOptions {
	createStream: ChatStreamFactory;

	activeConversationId: string | null;

	prepare?: () => ChatStreamPreparation | void;
}

export type ChatStreamOutcome =
	| 'completed'
	| 'cancelled'
	| 'failed'
	| 'interrupted';
