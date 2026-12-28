'use client';

import type { ReactNode, RefObject } from 'react';

import { ProjectContextPanel } from './project-context-panel';
import { ProjectContextSheet } from './project-context-sheet';

interface ProjectWorkspaceLayoutProps {
	header: ReactNode;
	chat: ReactNode;
	context: ReactNode;

	contextId: string;

	contextToggleRef: RefObject<HTMLButtonElement | null>;

	isDesktop: boolean;
	isDesktopContextOpen: boolean;
	isMobileContextOpen: boolean;

	isWorkspaceDialogOpen: boolean;

	onCloseDesktopContext: () => void;
	onMobileContextOpenChange: (open: boolean) => void;
}

export function ProjectWorkspaceLayout({
	header,
	chat,
	context,
	contextId,
	contextToggleRef,
	isDesktop,
	isDesktopContextOpen,
	isMobileContextOpen,
	isWorkspaceDialogOpen,
	onCloseDesktopContext,
	onMobileContextOpenChange,
}: ProjectWorkspaceLayoutProps) {
	const isContextSheetVisible = isMobileContextOpen && !isWorkspaceDialogOpen;

	return (
		<div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
			<div className="shrink-0">{header}</div>

			<div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
				<section
					aria-label="Project chat"
					className="
						flex min-h-0 min-w-0 flex-1
						flex-col overflow-hidden
					"
				>
					{chat}
				</section>

				{isDesktop && (
					<ProjectContextPanel
						id={contextId}
						isOpen={isDesktopContextOpen}
						onClose={onCloseDesktopContext}
					>
						{context}
					</ProjectContextPanel>
				)}
			</div>

			{!isDesktop && (
				<ProjectContextSheet
					id={contextId}
					open={isContextSheetVisible}
					restoreFocus={!isWorkspaceDialogOpen}
					contextToggleRef={contextToggleRef}
					onOpenChange={(open) => {
						if (isWorkspaceDialogOpen) {
							return;
						}

						onMobileContextOpenChange(open);
					}}
				>
					{context}
				</ProjectContextSheet>
			)}
		</div>
	);
}
