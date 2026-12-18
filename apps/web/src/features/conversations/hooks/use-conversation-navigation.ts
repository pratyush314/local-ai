'use client';

import { useCallback } from 'react';

import { useAppShell } from '@/components/layout/app-shell-context';
import { useRouter, usePathname } from 'next/navigation';
import { routes } from '@/lib/navigation/routes';

import { isChatRoute } from '@/lib/navigation/route-matchers';

export function useConversationNavigation(onClose?: () => void) {
	const router = useRouter();
	const { activeConversationId, startNewChat } = useAppShell();
	const pathname = usePathname();

	const isChatPage = isChatRoute(pathname);

	const handleSelectConversation = useCallback(() => {
		// The Link changes the URL.
		// useChatRouting synchronizes the active conversation from that URL.
		onClose?.();
	}, [onClose]);

	const handleStartNewChat = useCallback(() => {
		startNewChat();
		router.push(routes.chat.root);
		onClose?.();
	}, [startNewChat, router, onClose]);

	const handleConversationDeleted = useCallback(
		(conversationId: string) => {
			if (isChatPage && activeConversationId === conversationId) {
				startNewChat();
				router.replace(routes.chat.root);
			}

			onClose?.();
		},
		[isChatPage, activeConversationId, startNewChat, router, onClose],
	);

	return {
		activeConversationId: isChatPage ? activeConversationId : null,
		handleSelectConversation,
		handleStartNewChat,
		handleConversationDeleted,
	};
}
