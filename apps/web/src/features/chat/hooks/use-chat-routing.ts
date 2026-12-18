'use client';

import { useCallback } from 'react';

import { routes } from '@/lib/navigation/routes';
import {
	getActiveConversationId,
	isChatRoute,
} from '@/lib/navigation/route-matchers';
import { useWorkspaceNavigation } from '@/lib/navigation/use-workspace-navigation';

export function useChatRouting() {
	const { activeConversationId: conversationId } = useWorkspaceNavigation();

	const handleConversationChange = useCallback((nextConversationId: string) => {
		const pathname = window.location.pathname;

		if (!isChatRoute(pathname)) {
			return;
		}

		if (getActiveConversationId(pathname) === nextConversationId) {
			return;
		}

		window.history.replaceState(
			null,
			'',
			routes.chat.conversation(nextConversationId),
		);
	}, []);

	return {
		conversationId,
		handleConversationChange,
	};
}
