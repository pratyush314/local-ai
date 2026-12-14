export type {
	Conversation,
	Conversations,
} from '@local-ai/contracts/conversation';

export type ConversationScope =
	| { type: 'global' }
	| { type: 'project'; projectId: string };
