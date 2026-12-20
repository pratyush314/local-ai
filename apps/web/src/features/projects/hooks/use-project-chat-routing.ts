'use client';

import { useCallback } from 'react';
import { usePathname } from 'next/navigation';

import {
	getActiveProjectId,
	getActiveProjectConversationId,
} from '@/lib/navigation/route-matchers';
import { routes } from '@/lib/navigation/routes';

type HistoryMode = 'push' | 'replace';

export function useProjectChatRouting(projectId: string) {
	const pathname = usePathname();

	const conversationId =
		getActiveProjectId(pathname) === projectId
			? getActiveProjectConversationId(pathname)
			: null;

	const updateConversationUrl = useCallback(
		(nextConversationId: string | null, mode: HistoryMode) => {
			const currentPathname = window.location.pathname;

			if (getActiveProjectId(currentPathname) !== projectId) {
				return;
			}

			const currentConversationId =
				getActiveProjectConversationId(currentPathname);

			if (currentConversationId === nextConversationId) {
				return;
			}

			const href = nextConversationId
				? routes.projects.conversation(projectId, nextConversationId)
				: routes.projects.detail(projectId);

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
