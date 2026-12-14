import { queryOptions } from '@tanstack/react-query';

import {
	getConversation,
	getConversationMessages,
	getScopedConversations,
} from '../lib/conversation-api';

import type { ConversationScope } from '../types/conversation.types';

import { conversationKeys } from './conversation.keys';

export const conversationQueries = {
	list: (scope: ConversationScope) =>
		queryOptions({
			queryKey: conversationKeys.list(scope),
			queryFn: () => getScopedConversations(scope),
		}),

	detail: (conversationId: string) =>
		queryOptions({
			queryKey: conversationKeys.detail(conversationId),
			queryFn: () => getConversation(conversationId),
		}),

	messages: (conversationId: string) =>
		queryOptions({
			queryKey: conversationKeys.messages(conversationId),
			queryFn: () => getConversationMessages(conversationId),
		}),
};
