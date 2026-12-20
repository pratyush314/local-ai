'use client';

import { HardDrive } from 'lucide-react';

import { MobileSidebar } from '@/components/layout/mobile-sidebar';

interface ChatHeaderProps {
	title: string;
}

export function ChatHeader({ title }: ChatHeaderProps) {
	const displayTitle = title.trim() || 'New conversation';

	return (
		<header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-3 sm:px-4">
			<div className="flex min-w-0 items-center gap-2">
				<div className="shrink-0 md:hidden">
					<MobileSidebar />
				</div>

				<h1
					className="truncate text-sm font-medium text-foreground"
					title={displayTitle}
				>
					{displayTitle}
				</h1>
			</div>

			<div className="hidden shrink-0 items-center gap-1.5 text-xs text-muted-foreground sm:flex">
				<HardDrive className="size-3.5" aria-hidden="true" />
				<span>Local workspace</span>
			</div>
		</header>
	);
}
