'use client';

import { useCallback } from 'react';

import { useQuery } from '@tanstack/react-query';

import { useDeleteConversationMutation } from '../queries/conversation.mutations';

import { conversationQueries } from '../queries/conversation.queries';

import type {
	Conversation,
	ConversationScope,
} from '../types/conversation.types';

interface UseConversationsOptions {
	scope: ConversationScope;
}

const EMPTY_CONVERSATIONS: Conversation[] = [];

export function useConversations({ scope }: UseConversationsOptions) {
	const {
		data,
		isLoading,
		isPending,
		isFetching,
		isSuccess,
		isError,
		isPaused,
		error: queryError,
		refetch,
	} = useQuery(conversationQueries.list(scope));

	const {
		mutateAsync: deleteConversation,
		isPending: isDeleting,
		error: mutationError,
	} = useDeleteConversationMutation();

	const hasData = data !== undefined;

	const isInitialError = isError && !hasData;

	const isRefreshError = isError && hasData;

	const isRefreshing = isFetching && hasData;

	const refresh = useCallback(async () => {
		await refetch();
	}, [refetch]);

	const removeConversation = useCallback(
		async (conversationId: string) => {
			await deleteConversation(conversationId);
		},
		[deleteConversation],
	);

	return {
		conversations: data ?? EMPTY_CONVERSATIONS,

		hasData,

		isLoading,
		isPending,
		isFetching,
		isSuccess,
		isPaused,

		isInitialError,
		isRefreshError,
		isRefreshing,

		isDeleting,

		error: queryError?.message ?? null,

		deleteError: mutationError?.message ?? null,

		refresh,
		removeConversation,
	};
}
