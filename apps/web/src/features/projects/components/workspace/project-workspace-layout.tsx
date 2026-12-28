'use client';

import type { ReactNode } from 'react';

import { ProjectContextPanel } from './project-context-panel';
import { ProjectContextSheet } from './project-context-sheet';

interface ProjectWorkspaceLayoutProps {
	header: ReactNode;
	chat: ReactNode;
	context: ReactNode;

	contextId: string;

	isDesktop: boolean;
	isDesktopContextOpen: boolean;
	isMobileContextOpen: boolean;

	onCloseDesktopContext: () => void;
	onMobileContextOpenChange: (open: boolean) => void;
}

export function ProjectWorkspaceLayout({
	header,
	chat,
	context,
	contextId,
	isDesktop,
	isDesktopContextOpen,
	isMobileContextOpen,
	onCloseDesktopContext,
	onMobileContextOpenChange,
}: ProjectWorkspaceLayoutProps) {
	return (
		<div
			className="
				@container/workspace
				flex min-h-0 min-w-0 flex-1
				flex-col overflow-hidden
			"
		>
			<div className="min-w-0 shrink-0">{header}</div>

			<div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
				<section
					aria-label="Project chat"
					className="
						@container/chat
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
					open={isMobileContextOpen}
					onOpenChange={onMobileContextOpenChange}
				>
					{context}
				</ProjectContextSheet>
			)}
		</div>
	);
}
