'use client';

import { useCallback, useState } from 'react';
import { Menu } from 'lucide-react';

import { ConversationSidebar } from '@/features/conversations/components/conversation-sidebar';
import { useConversationNavigation } from '@/features/conversations/hooks/use-conversation-navigation';

import { Button } from '@/components/ui/button';
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from '@/components/ui/sheet';

import { SidebarFooter } from './sidebar-footer';

export function MobileSidebar() {
	const [open, setOpen] = useState(false);

	const handleClose = useCallback(() => {
		setOpen(false);
	}, []);

	const {
		activeConversationId,
		handleSelectConversation,
		handleNewChat,
		handleConversationDeleted,
	} = useConversationNavigation({
		onClose: handleClose,
	});

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger
				render={
					<Button variant="ghost" size="icon" aria-label="Open sidebar" />
				}
			>
				<Menu />
			</SheetTrigger>

			<SheetContent
				side="left"
				className="flex h-full w-72 max-w-full flex-col gap-0 overflow-hidden p-0"
			>
				<SheetHeader className="flex h-14 shrink-0 justify-center border-b px-4">
					<SheetTitle className="text-left">Local AI</SheetTitle>
				</SheetHeader>

				<div className="flex min-h-0 flex-1 flex-col overflow-hidden">
					<div className="min-h-0 flex-1 overflow-hidden">
						<ConversationSidebar
							activeConversationId={activeConversationId}
							onSelectConversation={handleSelectConversation}
							onNewChat={handleNewChat}
							onDeleteConversation={handleConversationDeleted}
							onNavigate={handleClose}
						/>
					</div>

					<div className="shrink-0 border-t p-3">
						<SidebarFooter />
					</div>
				</div>
			</SheetContent>
		</Sheet>
	);
}
