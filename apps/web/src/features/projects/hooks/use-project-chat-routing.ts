'use client';

import { useCallback } from 'react';
import { useSearchParams } from 'next/navigation';

import { getActiveProjectId } from '@/lib/navigation/route-matchers';

type HistoryMode = 'push' | 'replace';

export function useProjectChatRouting(projectId: string) {
	const searchParams = useSearchParams();

	const conversationId = searchParams.get('conversationId') || null;

	const updateConversationUrl = useCallback(
		(nextConversationId: string | null, mode: HistoryMode) => {
			const currentUrl = new URL(window.location.href);

			if (getActiveProjectId(currentUrl.pathname) !== projectId) {
				return;
			}

			const currentConversationId =
				currentUrl.searchParams.get('conversationId') || null;

			if (currentConversationId === nextConversationId) {
				return;
			}

			if (nextConversationId) {
				currentUrl.searchParams.set('conversationId', nextConversationId);
			} else {
				currentUrl.searchParams.delete('conversationId');
			}

			const href = currentUrl.pathname + currentUrl.search + currentUrl.hash;

			if (mode === 'replace') {
				window.history.replaceState(null, '', href);

				return;
			}

			window.history.pushState(null, '', href);
		},
		[projectId],
	);

	const handleConversationChange = useCallback(
		(nextConversationId: string) => {
			updateConversationUrl(nextConversationId, 'replace');
		},
		[updateConversationUrl],
	);

	const selectConversation = useCallback(
		(nextConversationId: string) => {
			updateConversationUrl(nextConversationId, 'push');
		},
		[updateConversationUrl],
	);

	const startNewChat = useCallback(() => {
		updateConversationUrl(null, 'push');
	}, [updateConversationUrl]);

	return {
		conversationId,
		handleConversationChange,
		selectConversation,
		startNewChat,
	};
}
