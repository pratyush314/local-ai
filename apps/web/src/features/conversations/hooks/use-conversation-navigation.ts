'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

import { routes } from '@/lib/navigation/routes';
import { getActiveConversationId } from '@/lib/navigation/route-matchers';
import { useWorkspaceNavigation } from '@/lib/navigation/use-workspace-navigation';

interface UseConversationNavigationOptions {
	onClose?: () => void;
}

export function useConversationNavigation({
	onClose,
}: UseConversationNavigationOptions = {}) {
	const router = useRouter();

	const { activeConversationId } = useWorkspaceNavigation();

	const handleNewChat = useCallback(() => {
		router.push(routes.chat.root);
		onClose?.();
	}, [router, onClose]);

	const handleSelectConversation = useCallback(
		(_conversationId: string) => {
			onClose?.();
		},
		[onClose],
	);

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
		handleNewChat,
		handleSelectConversation,
		handleConversationDeleted,
	};
}
