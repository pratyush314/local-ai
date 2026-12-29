'use client';

import type { ReactNode, RefObject } from 'react';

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

	restoreFocus: boolean;

	contextToggleRef: RefObject<HTMLButtonElement | null>;

	onOpenChange: (open: boolean) => void;

	children: ReactNode;
}

export function ProjectContextSheet({
	id,
	open,
	restoreFocus,
	contextToggleRef,
	onOpenChange,
	children,
}: ProjectContextSheetProps) {
	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent
				id={id}
				side="right"
				finalFocus={restoreFocus ? contextToggleRef : false}
				className="
					flex min-h-0 flex-col
					gap-0 overflow-hidden
					border-l border-border
					bg-surface p-0
					data-[side=right]:w-[min(100%,360px)]
					data-[side=right]:max-w-none
				"
			>
				<SheetHeader
					className="
						shrink-0 gap-1
						border-b border-border
						px-4 py-4 pr-14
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
						pb-[env(safe-area-inset-bottom)]
					"
				>
					{children}
				</div>
			</SheetContent>
		</Sheet>
	);
}
