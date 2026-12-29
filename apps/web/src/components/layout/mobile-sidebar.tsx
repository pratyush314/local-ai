'use client';

import { useCallback, useEffect, useState } from 'react';

import { usePathname } from 'next/navigation';

import { Cpu, Menu } from 'lucide-react';

import { ConversationSidebar } from '@/features/conversations/components/conversation-sidebar';

import { useConversationNavigation } from '@/features/conversations/hooks/use-conversation-navigation';

import { Button } from '@/components/ui/button';

import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from '@/components/ui/sheet';

import { useMediaQuery } from '@/hooks/use-media-query';

import { MEDIA_QUERIES } from '@/lib/layout/breakpoints';

import { cn } from '@/lib/utils';

import { SidebarFooter } from './sidebar-footer';

export function MobileSidebar() {
	const pathname = usePathname();

	const isDesktop = useMediaQuery(MEDIA_QUERIES.applicationSidebar);

	// Associate the open sheet with the route
	// on which it was opened.
	const [openedOnPath, setOpenedOnPath] = useState<string | null>(null);

	const open = !isDesktop && openedOnPath !== null && openedOnPath === pathname;

	const handleClose = useCallback(() => {
		setOpenedOnPath(null);
	}, []);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen || isDesktop) {
				setOpenedOnPath(null);

				return;
			}

			setOpenedOnPath(pathname);
		},
		[isDesktop, pathname],
	);

	useEffect(() => {
		const mediaQuery = window.matchMedia(MEDIA_QUERIES.applicationSidebar);

		function handleBreakpointChange(event: MediaQueryListEvent) {
			if (event.matches) {
				handleClose();
			}
		}

		mediaQuery.addEventListener('change', handleBreakpointChange);

		return () => {
			mediaQuery.removeEventListener('change', handleBreakpointChange);
		};
	}, [handleClose]);

	useEffect(() => {
		if (openedOnPath === null || openedOnPath === pathname) {
			return;
		}

		// Clear stale open intent after navigation.
		// The derived `open` value has already closed
		// the sheet during rendering.
		const frame = window.requestAnimationFrame(handleClose);

		return () => {
			window.cancelAnimationFrame(frame);
		};
	}, [pathname, openedOnPath, handleClose]);

	const {
		activeConversationId,
		handleSelectConversation,
		handleNewChat,
		handleConversationDeleted,
	} = useConversationNavigation({
		onClose: handleClose,
	});

	return (
		<Sheet open={open} onOpenChange={handleOpenChange}>
			<SheetTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon"
						aria-label="Open application sidebar"
						title="Open sidebar"
						className="size-10 shrink-0"
					/>
				}
			>
				<Menu className="size-5" aria-hidden="true" />
			</SheetTrigger>

			<SheetContent
				side="left"
				className={cn(
					'flex min-h-0 max-w-full flex-col',
					'gap-0 overflow-hidden p-0',

					'data-[side=left]:w-72',

					'border-sidebar-border',
					'bg-sidebar text-sidebar-foreground',
				)}
			>
				<SheetHeader
					className="
						flex h-14 shrink-0 flex-row
						items-center gap-2.5
						border-b border-sidebar-border
						px-4 py-0 pr-14
					"
				>
					<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-brand">
						<Cpu className="size-4" aria-hidden="true" />
					</div>

					<SheetTitle className="text-left text-sm font-semibold">
						Local AI
					</SheetTitle>

					<SheetDescription className="sr-only">
						Navigate projects and recent conversations.
					</SheetDescription>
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

					<div
						className="
							shrink-0 border-t
							border-sidebar-border p-3
							pb-[max(0.75rem,env(safe-area-inset-bottom))]
						"
					>
						<SidebarFooter />
					</div>
				</div>
			</SheetContent>
		</Sheet>
	);
}
