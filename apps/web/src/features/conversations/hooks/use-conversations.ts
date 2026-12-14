'use client';

import { useCallback, useEffect, useState } from 'react';

import {
	deleteConversation,
	getScopedConversations,
} from '../lib/conversation-api';

import type {
	Conversation,
	ConversationScope,
} from '../types/conversation.types';

interface UseConversationsOptions {
	scope: ConversationScope;
	refreshVersion?: number;
}

export function useConversations({
	scope,
	refreshVersion = 0,
}: UseConversationsOptions) {
	const [conversations, setConversations] = useState<Conversation[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isDeleting, setIsDeleting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const scopeType = scope.type;

	const projectId = scope.type === 'project' ? scope.projectId : null;

	const loadConversations = useCallback(async () => {
		try {
			setError(null);

			const conversationScope: ConversationScope =
				scopeType === 'project' && projectId !== null
					? { type: 'project', projectId }
					: { type: 'global' };

			const data = await getScopedConversations(conversationScope);

			setConversations(data);
		} catch (err) {
			console.error('Failed to load conversations:', err);

			setError(
				err instanceof Error ? err.message : 'Failed to load conversations',
			);
		} finally {
			setIsLoading(false);
		}
	}, [scopeType, projectId]);

	const removeConversation = useCallback(async (conversationId: string) => {
		try {
			setIsDeleting(true);
			setError(null);

			await deleteConversation(conversationId);

			setConversations((current) =>
				current.filter((conversation) => conversation.id !== conversationId),
			);
		} catch (err) {
			console.error('Failed to delete conversation:', err);

			setError(
				err instanceof Error ? err.message : 'Failed to delete conversation',
			);

			throw err;
		} finally {
			setIsDeleting(false);
		}
	}, []);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		void loadConversations();
	}, [loadConversations, refreshVersion]);

	return {
		conversations,
		isLoading,
		isDeleting,
		error,
		refresh: loadConversations,
		removeConversation,
	};
}
