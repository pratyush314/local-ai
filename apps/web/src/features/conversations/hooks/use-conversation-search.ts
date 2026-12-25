'use client';

import { useMemo } from 'react';

import type { Conversation } from '../types/conversation.types';

import { groupConversations } from '../utils/conversation-grouping';

export function useConversationSearch(
	conversations: Conversation[],
	search: string,
) {
	const normalizedSearch = search.trim().toLocaleLowerCase();

	const hasSearch = normalizedSearch.length > 0;

	const filteredConversations = useMemo(() => {
		if (!normalizedSearch) {
			return conversations;
		}

		return conversations.filter((conversation) => {
			const title = conversation.title.trim() || 'New conversation';

			return title.toLocaleLowerCase().includes(normalizedSearch);
		});
	}, [conversations, normalizedSearch]);

	const groups = useMemo(
		() => groupConversations(filteredConversations),
		[filteredConversations],
	);

	return {
		hasSearch,

		filteredConversations,

		groups,

		totalCount: conversations.length,

		filteredCount: filteredConversations.length,
	};
}
