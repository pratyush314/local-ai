'use client';

import type { Ref } from 'react';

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

	isNewChatDisabled: boolean;

	isDesktop: boolean;
	isContextOpen: boolean;
	contextControlsId: string;

	contextToggleRef?: Ref<HTMLButtonElement>;

	onNewChat: () => void;
	onToggleContext: () => void;
}

export function ProjectWorkspaceHeader({
	projectName,
	conversationTitle,
	isNewChatDisabled,
	isDesktop,
	isContextOpen,
	contextControlsId,
	contextToggleRef,
	onNewChat,
	onToggleContext,
}: ProjectWorkspaceHeaderProps) {
	const displayTitle = conversationTitle?.trim() || 'New project conversation';

	const contextLabel = isContextOpen
		? 'Hide project context'
		: 'Show project context';

	return (
		<header
			className="
				flex h-14 min-w-0 shrink-0
				items-center gap-1.5
				border-b border-border
				bg-background px-2
				@min-[480px]/workspace:gap-2
				@min-[480px]/workspace:px-3
				@min-[640px]/workspace:gap-3
				@min-[640px]/workspace:px-4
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
					rounded-lg bg-brand/10 text-brand
					@min-[640px]/workspace:flex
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

			<div
				className="
					flex shrink-0 items-center gap-1
					@min-[640px]/workspace:gap-2
				"
			>
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={isNewChatDisabled}
					onClick={onNewChat}
					aria-label="New project conversation"
					title={
						isNewChatDisabled
							? 'Unavailable during the current operation'
							: 'New project conversation'
					}
					className="
						size-8 shrink-0 gap-1.5 px-0
						@min-[480px]/workspace:w-auto
						@min-[480px]/workspace:px-3
					"
				>
					<Plus className="size-4" aria-hidden="true" />

					<span className="hidden @min-[480px]/workspace:inline">New chat</span>
				</Button>

				<Button
					ref={contextToggleRef}
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label={contextLabel}
					title={contextLabel}
					aria-expanded={isContextOpen}
					aria-controls={
						isDesktop || isContextOpen ? contextControlsId : undefined
					}
					aria-haspopup={isDesktop ? undefined : 'dialog'}
					onClick={onToggleContext}
					className={cn(
						'shrink-0 text-muted-foreground',
						isContextOpen && 'bg-accent text-brand',
					)}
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
