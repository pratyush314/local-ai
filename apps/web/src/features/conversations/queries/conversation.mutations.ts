'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { clearConversationDrafts } from '@/features/chat/stores/chat-draft.store';

import { deleteConversation } from '../lib/conversation-api';

import type { Conversation } from '../types/conversation.types';

import { conversationKeys } from './conversation.keys';

export function useDeleteConversationMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: [...conversationKeys.all, 'delete'],

		mutationFn: (conversationId: string) => deleteConversation(conversationId),

		onSuccess: async (_, conversationId) => {
			// The backend has confirmed deletion.
			// Remove all drafts associated with this conversation.
			clearConversationDrafts(conversationId);

			await queryClient.cancelQueries({
				queryKey: conversationKeys.lists(),
			});

			queryClient.setQueriesData<Conversation[]>(
				{
					queryKey: conversationKeys.lists(),
				},
				(current) =>
					current?.filter((conversation) => conversation.id !== conversationId),
			);

			queryClient.removeQueries({
				queryKey: conversationKeys.detail(conversationId),
			});

			await queryClient.invalidateQueries({
				queryKey: conversationKeys.lists(),
			});
		},
	});
}
