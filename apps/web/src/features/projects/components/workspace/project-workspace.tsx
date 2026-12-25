'use client';

import { Folder, RefreshCw } from 'lucide-react';

import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';

import { ChatContent } from '@/features/chat/components/chats/chat-content';
import { useChat } from '@/features/chat/hooks/use-chat';

import { useConversations } from '@/features/conversations/hooks/use-conversations';
import { useInvalidateConversations } from '@/features/conversations/hooks/use-invalidate-conversations';

import { useProject } from '@/features/projects/hooks/use-project';
import { useProjectChatRouting } from '@/features/projects/hooks/use-project-chat-routing';
import { useWorkspaceDirectories } from '@/features/projects/hooks/use-workspace-directories';

import { cn } from '@/lib/utils';

import {
	getActiveProjectConversationId,
	getActiveProjectId,
} from '@/lib/navigation/route-matchers';
import { useProjectContextPanel } from '../../hooks/use-project-context-panel';
import { ProjectConversations } from '../context/project-conversations';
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

	const [conversationSearch, setConversationSearch] = useState('');

	const [isDeletingConversation, setIsDeletingConversation] = useState(false);

	const conversationDeletionLockRef = useRef(false);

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

		hasData: hasConversationsData,

		isPending: isConversationsPending,

		isFetching: isConversationsFetching,

		isPaused: isConversationsPaused,

		isInitialError: isConversationsInitialError,

		isRefreshError: isConversationsRefreshError,

		error: conversationsError,

		refresh: refreshConversations,

		removeConversation,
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

	const areConversationActionsDisabled = isGenerating || isDeletingConversation;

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
		if (isGenerating || conversationDeletionLockRef.current) {
			return;
		}

		startNewChat();

		closeMobileContext();
	}, [isGenerating, startNewChat, closeMobileContext]);

	const handleSelectConversation = useCallback(
		(conversationId: string) => {
			if (isGenerating || conversationDeletionLockRef.current) {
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

	const handleDeleteConversation = useCallback(
		async (conversationId: string) => {
			if (isGenerating) {
				throw new Error('Stop generation before deleting a conversation.');
			}

			if (conversationDeletionLockRef.current) {
				throw new Error('Another conversation operation is in progress.');
			}

			const belongsToProject = conversations.some(
				(conversation) =>
					conversation.id === conversationId &&
					conversation.projectId === projectId,
			);

			if (!belongsToProject) {
				throw new Error(
					'This conversation does not belong to the current project.',
				);
			}

			conversationDeletionLockRef.current = true;

			setIsDeletingConversation(true);

			try {
				await removeConversation(conversationId);

				const currentPathname = window.location.pathname;

				const currentProjectId = getActiveProjectId(currentPathname);

				const currentConversationId =
					getActiveProjectConversationId(currentPathname);

				if (
					currentProjectId === projectId &&
					currentConversationId === conversationId
				) {
					startNewChat();

					closeMobileContext();
				}
			} finally {
				conversationDeletionLockRef.current = false;

				setIsDeletingConversation(false);
			}
		},
		[
			isGenerating,
			conversations,
			projectId,
			removeConversation,
			startNewChat,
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

			<ProjectConversations
				conversations={conversations}
				activeConversationId={activeConversationId}
				search={conversationSearch}
				hasData={hasConversationsData}
				isPending={isConversationsPending}
				isFetching={isConversationsFetching}
				isPaused={isConversationsPaused}
				isInitialError={isConversationsInitialError}
				isRefreshError={isConversationsRefreshError}
				error={conversationsError}
				disabled={areConversationActionsDisabled}
				onSearchChange={setConversationSearch}
				onNewChat={handleNewChat}
				onSelectConversation={handleSelectConversation}
				onDeleteConversation={handleDeleteConversation}
				onRefresh={() => void refreshConversations()}
			/>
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
						isGenerating={areConversationActionsDisabled}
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
					sendMessage={(content) => {
						if (!conversationDeletionLockRef.current) {
							void sendMessage(content);
						}
					}}
					stopGeneration={stopGeneration}
					editMessage={async (...args) => {
						if (conversationDeletionLockRef.current) {
							throw new Error('A conversation operation is in progress.');
						}

						await editMessage(...args);
					}}
					regenerateMessage={async (...args) => {
						if (conversationDeletionLockRef.current) {
							throw new Error('A conversation operation is in progress.');
						}

						await regenerateMessage(...args);
					}}
				/>
			}
			context={contextContent}
		/>
	);
}
