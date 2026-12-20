'use client';

import { useCallback, useState } from 'react';
import { Cpu, Menu } from 'lucide-react';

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
import { cn } from '@/lib/utils';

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
				className={cn(
					'flex h-full max-w-full flex-col gap-0 overflow-hidden p-0',
					'data-[side=left]:w-72',
					'border-sidebar-border bg-sidebar text-sidebar-foreground',
				)}
			>
				<SheetHeader className="flex h-14 shrink-0 flex-row items-center gap-2.5 border-b border-sidebar-border px-4 py-0 pr-14">
					<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-brand">
						<Cpu className="size-4" aria-hidden="true" />
					</div>

					<SheetTitle className="text-left text-sm font-semibold">
						Local AI
					</SheetTitle>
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

					<div className="shrink-0 border-t p-3 border-sidebar-border">
						<SidebarFooter />
					</div>
				</div>
			</SheetContent>
		</Sheet>
	);
}
