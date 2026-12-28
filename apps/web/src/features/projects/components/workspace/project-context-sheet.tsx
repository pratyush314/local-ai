'use client';

import type { ReactNode } from 'react';

import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet';

interface ProjectContextSheetProps {
	id: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: ReactNode;
}

export function ProjectContextSheet({
	id,
	open,
	onOpenChange,
	children,
}: ProjectContextSheetProps) {
	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent
				id={id}
				side="right"
				className="
					flex h-dvh max-h-dvh
					min-h-0 min-w-0 flex-col
					gap-0 overflow-hidden
					border-l border-border
					bg-surface p-0
					data-[side=right]:w-[min(100%,360px)]
					data-[side=right]:max-w-none
				"
			>
				<SheetHeader
					className="
						min-w-0 shrink-0 gap-1
						border-b border-border
						px-4 py-4 pr-12
						text-left
					"
				>
					<SheetTitle className="text-base font-semibold">
						Project context
					</SheetTitle>

					<SheetDescription className="text-xs leading-5">
						Workspace folders and project conversations.
					</SheetDescription>
				</SheetHeader>

				<div
					className="
						min-h-0 min-w-0 flex-1
						overflow-y-auto overflow-x-hidden
						overscroll-contain
						scrollbar-gutter-stable
					"
				>
					{children}
				</div>
			</SheetContent>
		</Sheet>
	);
}
