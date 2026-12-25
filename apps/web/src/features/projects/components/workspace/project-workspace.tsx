'use client';

import { Folder, MessageSquare, Plus, RefreshCw } from 'lucide-react';

import { useCallback, useEffect, useId, useRef } from 'react';

import { Button } from '@/components/ui/button';

import { ChatContent } from '@/features/chat/components/chats/chat-content';
import { useChat } from '@/features/chat/hooks/use-chat';

import { useConversations } from '@/features/conversations/hooks/use-conversations';
import { useInvalidateConversations } from '@/features/conversations/hooks/use-invalidate-conversations';

import { useProject } from '@/features/projects/hooks/use-project';
import { useProjectChatRouting } from '@/features/projects/hooks/use-project-chat-routing';
import { useWorkspaceDirectories } from '@/features/projects/hooks/use-workspace-directories';

import { cn } from '@/lib/utils';

import { useProjectContextPanel } from '../../hooks/use-project-context-panel';
import { ProjectWorkspaceError } from './project-workspace-error';
import { ProjectWorkspaceHeader } from './project-workspace-header';
import { ProjectWorkspaceLayout } from './project-workspace-layout';
import { ProjectWorkspaceSkeleton } from './project-workspace-skeleton';

interface ProjectWorkspaceProps {
	projectId: string;
}

export function ProjectWorkspace({ projectId }: ProjectWorkspaceProps) {
	const contextId = useId();

	const contextToggleRef = useRef<HTMLButtonElement>(null);

	const {
		isDesktop,
		isOpen: isContextOpen,
		isDesktopOpen,
		isMobileOpen,
		openContext,
		closeContext,
		toggleContext,
		closeMobileContext,
	} = useProjectContextPanel();

	const {
		project,
		isLoading: isProjectLoading,
		isFetching: isProjectFetching,
		error: projectError,
		refreshProject,
	} = useProject(projectId);

	const {
		directories,
		isLoading: isDirectoriesLoading,
		isFetching: isDirectoriesFetching,
		error: directoriesError,
		refreshDirectories,
	} = useWorkspaceDirectories(projectId);

	const {
		conversationId: activeConversationId,
		handleConversationChange: assignConversationId,
		selectConversation,
		startNewChat,
	} = useProjectChatRouting(projectId);

	const {
		conversations,
		isLoading: isConversationsLoading,
		isFetching: isConversationsFetching,
		error: conversationsError,
		refresh: refreshConversations,
	} = useConversations({
		scope: {
			type: 'project',
			projectId,
		},
	});

	const invalidateConversations = useInvalidateConversations({
		type: 'project',
		projectId,
	});

	const handleConversationChange = useCallback(
		(conversationId: string) => {
			assignConversationId(conversationId);
			void invalidateConversations();
		},
		[assignConversationId, invalidateConversations],
	);

	const handleConversationUpdated = useCallback(() => {
		void invalidateConversations();
	}, [invalidateConversations]);

	const {
		conversationId: visibleConversationId,
		messages,
		title,
		isGenerating,
		isLoadingConversation,
		loadError,
		clearLoadError,
		sendMessage,
		stopGeneration,
		editMessage,
		regenerateMessage,
	} = useChat({
		conversationId: activeConversationId,
		onConversationChange: handleConversationChange,
		onConversationUpdated: handleConversationUpdated,
		projectId,
	});

	const handleCloseDesktopContext = useCallback(() => {
		closeContext();

		contextToggleRef.current?.focus({
			preventScroll: true,
		});
	}, [closeContext]);

	const handleMobileContextOpenChange = useCallback(
		(open: boolean) => {
			if (open) {
				openContext();
			} else {
				closeMobileContext();
			}
		},
		[openContext, closeMobileContext],
	);

	const handleNewChat = useCallback(() => {
		if (isGenerating) {
			return;
		}

		startNewChat();

		closeMobileContext();
	}, [isGenerating, startNewChat, closeMobileContext]);

	const handleSelectConversation = useCallback(
		(conversationId: string) => {
			if (isGenerating) {
				return;
			}

			if (conversationId !== activeConversationId) {
				selectConversation(conversationId);
			}

			closeMobileContext();
		},
		[
			activeConversationId,
			isGenerating,
			selectConversation,
			closeMobileContext,
		],
	);

	useEffect(() => {
		const previousTitle = document.title;

		const projectName = project?.name?.trim();

		const conversationTitle = title?.trim();

		if (!projectName) {
			document.title = 'Project workspace | Local AI';
		} else if (conversationTitle) {
			document.title = `${conversationTitle} | ${projectName} | Local AI`;
		} else {
			document.title = `${projectName} | Local AI`;
		}

		return () => {
			document.title = previousTitle;
		};
	}, [project?.name, title]);

	if (isProjectLoading && !project) {
		return <ProjectWorkspaceSkeleton />;
	}

	if (!project) {
		return (
			<ProjectWorkspaceError
				message={projectError ?? 'Project not found.'}
				isRetrying={isProjectFetching}
				onRetry={() => void refreshProject()}
			/>
		);
	}

	const contextContent = (
		<div className="min-w-0 divide-y divide-border">
			<section className="space-y-3 p-4">
				<div className="flex items-center justify-between gap-2">
					<div className="flex min-w-0 items-center gap-2">
						<Folder className="size-4 shrink-0 text-brand" aria-hidden="true" />

						<h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
							Workspace
						</h3>
					</div>

					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label="Refresh workspace directories"
						title="Refresh directories"
						disabled={isDirectoriesFetching}
						onClick={() => void refreshDirectories()}
					>
						<RefreshCw
							aria-hidden="true"
							className={cn(
								'size-3.5',
								isDirectoriesFetching &&
									'animate-spin motion-reduce:animate-none',
							)}
						/>
					</Button>
				</div>

				{directoriesError && (
					<div
						role="alert"
						className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3"
					>
						<p className="wrap-anywhere text-xs text-destructive">
							{directoriesError}
						</p>

						<Button
							type="button"
							variant="outline"
							size="xs"
							disabled={isDirectoriesFetching}
							onClick={() => void refreshDirectories()}
						>
							Retry
						</Button>
					</div>
				)}

				{isDirectoriesLoading ? (
					<p role="status" className="py-3 text-xs text-muted-foreground">
						Loading directories...
					</p>
				) : directories.length === 0 ? (
					!directoriesError && (
						<div className="rounded-lg border border-dashed border-border p-3">
							<p className="text-sm font-medium">No workspace directories</p>

							<p className="mt-1 text-xs leading-5 text-muted-foreground">
								No local folders have been registered with this project.
							</p>
						</div>
					)
				) : (
					<div className="space-y-2">
						{directories.map((directory) => (
							<article
								key={directory.id}
								className="min-w-0 rounded-lg border border-border bg-card p-3"
							>
								<div className="flex min-w-0 items-center gap-2">
									<Folder
										className="size-4 shrink-0 text-brand"
										aria-hidden="true"
									/>

									<h4
										className="truncate text-sm font-medium"
										title={directory.name}
									>
										{directory.name}
									</h4>
								</div>

								<p
									className="mt-2 wrap-anywhere font-mono text-xs leading-5 text-muted-foreground"
									title={directory.path}
								>
									{directory.path}
								</p>
							</article>
						))}
					</div>
				)}
			</section>

			<section className="space-y-3 p-4">
				<div className="flex items-center justify-between gap-2">
					<div className="flex min-w-0 items-center gap-2">
						<MessageSquare
							className="size-4 shrink-0 text-brand"
							aria-hidden="true"
						/>

						<h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
							Conversations
						</h3>
					</div>

					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						disabled={isGenerating}
						onClick={handleNewChat}
						aria-label="New project conversation"
						title="New project conversation"
					>
						<Plus className="size-4" aria-hidden="true" />
					</Button>
				</div>

				{conversationsError && (
					<div
						role="alert"
						className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3"
					>
						<p className="wrap-anywhere text-xs text-destructive">
							{conversationsError}
						</p>

						<Button
							type="button"
							variant="outline"
							size="xs"
							disabled={isConversationsFetching}
							onClick={() => void refreshConversations()}
						>
							Retry
						</Button>
					</div>
				)}

				{isConversationsLoading ? (
					<p role="status" className="py-3 text-xs text-muted-foreground">
						Loading conversations...
					</p>
				) : conversations.length === 0 ? (
					!conversationsError && (
						<div className="rounded-lg border border-dashed border-border p-3">
							<p className="text-sm font-medium">No conversations yet</p>

							<p className="mt-1 text-xs leading-5 text-muted-foreground">
								Start a conversation to explore your project.
							</p>

							<Button
								type="button"
								variant="outline"
								size="sm"
								className="mt-3 w-full"
								disabled={isGenerating}
								onClick={handleNewChat}
							>
								<Plus className="size-3.5" aria-hidden="true" />
								New chat
							</Button>
						</div>
					)
				) : (
					<div className="space-y-1">
						{conversations.map((conversation) => {
							const isActive = activeConversationId === conversation.id;

							return (
								<button
									key={conversation.id}
									type="button"
									disabled={isGenerating}
									aria-pressed={isActive}
									onClick={() => handleSelectConversation(conversation.id)}
									className={cn(
										'block w-full min-w-0 rounded-lg px-3 py-2.5 text-left',
										'transition-colors hover:bg-accent',
										'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
										'disabled:cursor-not-allowed disabled:opacity-60',
										isActive && 'bg-accent text-brand',
									)}
								>
									<span className="block truncate text-sm font-medium">
										{conversation.title || 'New conversation'}
									</span>

									<time
										dateTime={conversation.updatedAt}
										className="mt-1 block text-xs text-muted-foreground"
									>
										{new Date(conversation.updatedAt).toLocaleDateString()}
									</time>
								</button>
							);
						})}
					</div>
				)}
			</section>
		</div>
	);

	return (
		<ProjectWorkspaceLayout
			contextId={contextId}
			isDesktop={isDesktop}
			isDesktopContextOpen={isDesktopOpen}
			isMobileContextOpen={isMobileOpen}
			onCloseDesktopContext={handleCloseDesktopContext}
			onMobileContextOpenChange={handleMobileContextOpenChange}
			header={
				<>
					<ProjectWorkspaceHeader
						projectName={project.name}
						conversationTitle={title || null}
						isGenerating={isGenerating}
						isDesktop={isDesktop}
						isContextOpen={isContextOpen}
						contextControlsId={contextId}
						contextToggleRef={contextToggleRef}
						onNewChat={handleNewChat}
						onToggleContext={toggleContext}
					/>

					{projectError && (
						<div
							role="alert"
							className="
							flex flex-wrap items-center
							gap-2 border-b border-warning/30
							bg-warning/5 px-4 py-2
						"
						>
							<p className="min-w-0 flex-1 wrap-anywhere text-xs text-warning">
								Couldn&apos;t refresh project details. Showing previously loaded
								information.
							</p>

							<Button
								type="button"
								variant="ghost"
								size="xs"
								disabled={isProjectFetching}
								onClick={() => void refreshProject()}
							>
								{isProjectFetching ? 'Retrying...' : 'Retry'}
							</Button>
						</div>
					)}
				</>
			}
			chat={
				<ChatContent
					conversationId={visibleConversationId}
					variant="project"
					messages={messages}
					isGenerating={isGenerating}
					isLoadingConversation={isLoadingConversation}
					loadError={loadError}
					clearLoadError={clearLoadError}
					sendMessage={sendMessage}
					stopGeneration={stopGeneration}
					editMessage={editMessage}
					regenerateMessage={regenerateMessage}
				/>
			}
			context={contextContent}
		/>
	);
}
