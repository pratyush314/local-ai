'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

import { routes } from '@/lib/navigation/routes';
import { getActiveConversationId } from '@/lib/navigation/route-matchers';
import { useWorkspaceNavigation } from '@/lib/navigation/use-workspace-navigation';

export function useConversationNavigation(onClose?: () => void) {
	const router = useRouter();

	const { activeConversationId } = useWorkspaceNavigation();

	const handleSelectConversation = useCallback(
		(_conversationId: string) => {
			// ConversationItem's Link performs navigation.
			onClose?.();
		},
		[onClose],
	);

	const handleStartNewChat = useCallback(() => {
		router.push(routes.chat.root);

		onClose?.();
	}, [router, onClose]);

	const handleConversationDeleted = useCallback(
		(conversationId: string) => {
			const currentConversationId = getActiveConversationId(
				window.location.pathname,
			);

			if (currentConversationId === conversationId) {
				router.replace(routes.chat.root);
			}

			onClose?.();
		},
		[router, onClose],
	);

	return {
		activeConversationId,
		handleSelectConversation,
		handleStartNewChat,
		handleConversationDeleted,
	};
}
