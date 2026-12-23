'use client';

import {
	ArrowLeft,
	Folder,
	PanelRightClose,
	PanelRightOpen,
	Plus,
} from 'lucide-react';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { MobileSidebar } from '@/components/layout/mobile-sidebar';

import { routes } from '@/lib/navigation/routes';
import { cn } from '@/lib/utils';

interface ProjectWorkspaceHeaderProps {
	projectName: string;
	conversationTitle: string | null;

	isGenerating: boolean;

	isContextOpen: boolean;
	contextControlsId: string;

	onNewChat: () => void;
	onToggleContext: () => void;
}

export function ProjectWorkspaceHeader({
	projectName,
	conversationTitle,
	isGenerating,
	isContextOpen,
	contextControlsId,
	onNewChat,
	onToggleContext,
}: ProjectWorkspaceHeaderProps) {
	const displayTitle = conversationTitle?.trim() || 'New project conversation';

	return (
		<header
			className="
				flex h-14 min-w-0 shrink-0
				items-center gap-2
				border-b border-border
				bg-background px-3
				sm:gap-3 sm:px-4
			"
		>
			<div className="shrink-0 md:hidden">
				<MobileSidebar />
			</div>

			<Link
				href={routes.projects.root}
				aria-label="Back to projects"
				title="Back to projects"
				className="
					inline-flex size-8 shrink-0
					items-center justify-center
					rounded-lg text-muted-foreground
					transition-colors
					hover:bg-accent hover:text-foreground
					focus-visible:outline-none
					focus-visible:ring-2
					focus-visible:ring-ring
				"
			>
				<ArrowLeft className="size-4" aria-hidden="true" />
			</Link>

			<div
				className="
					hidden size-9 shrink-0
					items-center justify-center
					rounded-lg bg-brand/10
					text-brand sm:flex
				"
			>
				<Folder className="size-4" aria-hidden="true" />
			</div>

			<div className="min-w-0 flex-1">
				<h1
					className="
						truncate text-sm font-semibold
						leading-5 text-foreground-strong
					"
					title={projectName}
				>
					{projectName}
				</h1>

				<p
					className="
						truncate text-xs leading-4
						text-muted-foreground
					"
					title={displayTitle}
				>
					{displayTitle}
				</p>
			</div>

			<div className="flex shrink-0 items-center gap-1 sm:gap-2">
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={isGenerating}
					onClick={onNewChat}
					aria-label="New project conversation"
					title={
						isGenerating
							? 'Stop generation before starting a new chat'
							: 'New project conversation'
					}
					className="size-8 gap-1.5 px-0 sm:w-auto sm:px-3"
				>
					<Plus className="size-4" aria-hidden="true" />

					<span className="hidden sm:inline">New chat</span>
				</Button>

				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label={
						isContextOpen ? 'Hide project context' : 'Show project context'
					}
					title={
						isContextOpen ? 'Hide project context' : 'Show project context'
					}
					aria-expanded={isContextOpen}
					aria-controls={contextControlsId}
					onClick={onToggleContext}
					className={cn('xl:hidden', isContextOpen && 'bg-accent text-brand')}
				>
					{isContextOpen ? (
						<PanelRightClose className="size-4" aria-hidden="true" />
					) : (
						<PanelRightOpen className="size-4" aria-hidden="true" />
					)}
				</Button>
			</div>
		</header>
	);
}
