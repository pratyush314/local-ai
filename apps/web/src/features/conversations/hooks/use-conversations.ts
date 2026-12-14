'use client';

import { useCallback, useEffect, useRef } from 'react';

import { useQuery } from '@tanstack/react-query';

import { useDeleteConversationMutation } from '../queries/conversation.mutations';

import { conversationQueries } from '../queries/conversation.queries';

import type {
	Conversation,
	ConversationScope,
} from '../types/conversation.types';

interface UseConversationsOptions {
	scope: ConversationScope;
	refreshVersion?: number;
}

const EMPTY_CONVERSATIONS: Conversation[] = [];

export function useConversations({
	scope,
	refreshVersion = 0,
}: UseConversationsOptions) {
	const {
		data,
		isLoading,
		isFetching,
		error: queryError,
		refetch,
	} = useQuery(conversationQueries.list(scope));

	const {
		mutateAsync: deleteConversation,
		isPending: isDeleting,
		error: mutationError,
	} = useDeleteConversationMutation();

	const previousRefreshVersion = useRef(refreshVersion);

	const refresh = useCallback(async () => {
		await refetch();
	}, [refetch]);

	const removeConversation = useCallback(
		async (conversationId: string) => {
			await deleteConversation(conversationId);
		},
		[deleteConversation],
	);

	useEffect(() => {
		if (previousRefreshVersion.current === refreshVersion) {
			return;
		}

		previousRefreshVersion.current = refreshVersion;

		void refresh();
	}, [refreshVersion, refresh]);

	return {
		conversations: data ?? EMPTY_CONVERSATIONS,
		isLoading,
		isFetching,
		isDeleting,

		error: queryError?.message ?? null,
		deleteError: mutationError?.message ?? null,

		refresh,
		removeConversation,
	};
}
