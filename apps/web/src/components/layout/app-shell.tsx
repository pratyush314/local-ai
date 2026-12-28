'use client';

import type { ReactNode } from 'react';

import { Cpu } from 'lucide-react';

import { ConversationSidebar } from '@/features/conversations/components/conversation-sidebar';
import { useConversationNavigation } from '@/features/conversations/hooks/use-conversation-navigation';
import { useWorkspaceNavigation } from '@/lib/navigation/use-workspace-navigation';

import { MobileSidebar } from './mobile-sidebar';
import { SidebarFooter } from './sidebar-footer';

interface AppShellProps {
	children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
	const { isFullHeightPage } = useWorkspaceNavigation();

	const {
		activeConversationId,
		handleSelectConversation,
		handleNewChat,
		handleConversationDeleted,
	} = useConversationNavigation();

	return (
		<div
			className="
				flex h-dvh min-h-0 min-w-0 w-full
				overflow-hidden bg-background text-foreground
			"
		>
			<aside
				aria-label="Application sidebar"
				className="
					hidden h-full min-h-0 w-56 shrink-0
					flex-col overflow-hidden
					border-r border-sidebar-border
					bg-sidebar text-sidebar-foreground
					md:flex 2xl:w-64
				"
			>
				<div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-sidebar-border px-4">
					<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-brand">
						<Cpu className="size-4" aria-hidden="true" />
					</div>

					<span className="truncate text-sm font-semibold tracking-tight text-foreground">
						Local AI
					</span>
				</div>

				<div className="min-h-0 min-w-0 flex-1 overflow-hidden">
					<ConversationSidebar
						activeConversationId={activeConversationId}
						onSelectConversation={handleSelectConversation}
						onNewChat={handleNewChat}
						onDeleteConversation={handleConversationDeleted}
					/>
				</div>

				<div className="shrink-0 border-t border-sidebar-border p-3">
					<SidebarFooter />
				</div>
			</aside>

			<main
				id="main-content"
				className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
			>
				{!isFullHeightPage && (
					<header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 md:hidden">
						<MobileSidebar />

						<span className="text-sm font-medium">Local AI</span>
					</header>
				)}

				<div
					className={
						isFullHeightPage
							? 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'
							: 'min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain'
					}
				>
					{children}
				</div>
			</main>
		</div>
	);
}
