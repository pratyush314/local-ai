'use client';

import type { ReactNode } from 'react';

import { ConversationSidebar } from '@/features/conversations/components/conversation-sidebar';
import { useConversationNavigation } from '@/features/conversations/hooks/use-conversation-navigation';
import { useWorkspaceNavigation } from '@/lib/navigation/use-workspace-navigation';

import { MobileSidebar } from './mobile-sidebar';
import { SidebarFooter } from './sidebar-footer';

interface AppShellProps {
	children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
	const { isChatPage } = useWorkspaceNavigation();

	const {
		activeConversationId,
		handleSelectConversation,
		handleNewChat,
		handleConversationDeleted,
	} = useConversationNavigation();

	return (
		<div className="flex h-svh min-h-0 w-full overflow-hidden bg-background text-foreground">
			<aside className="hidden h-full w-64 shrink-0 flex-col border-r bg-sidebar md:flex">
				<div className="flex h-14 shrink-0 items-center border-b px-4">
					<span className="font-semibold tracking-tight">Local AI</span>
				</div>

				<div className="min-h-0 flex-1 overflow-hidden">
					<ConversationSidebar
						activeConversationId={activeConversationId}
						onSelectConversation={handleSelectConversation}
						onNewChat={handleNewChat}
						onDeleteConversation={handleConversationDeleted}
					/>
				</div>

				<div className="shrink-0 border-t p-3">
					<SidebarFooter />
				</div>
			</aside>

			<main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
				{!isChatPage && (
					<header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 md:hidden">
						<MobileSidebar />

						<span className="text-sm font-medium">Local AI</span>
					</header>
				)}

				<div
					className={
						isChatPage
							? 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'
							: 'min-h-0 min-w-0 flex-1 overflow-y-auto'
					}
				>
					{children}
				</div>
			</main>
		</div>
	);
}
