'use client';

import { useCallback } from 'react';

import { useQueryClient } from '@tanstack/react-query';

import { conversationKeys } from '../queries/conversation.keys';

import type { ConversationScope } from '../types/conversation.types';

export function useInvalidateConversations(scope: ConversationScope) {
	const queryClient = useQueryClient();

	const projectId = scope.type === 'project' ? scope.projectId : null;

	return useCallback(() => {
		const queryKey =
			projectId === null
				? conversationKeys.global()
				: conversationKeys.project(projectId);

		return queryClient.invalidateQueries({
			queryKey,
			exact: true,
		});
	}, [queryClient, projectId]);
}
