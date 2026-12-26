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
import { useWorkspaceDirectoryActions } from '../../hooks/use-workspace-directory-actions';
import { ProjectDirectories } from '../context/project-directories';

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

		hasData: hasDirectoriesData,

		isPending: isDirectoriesPending,

		isFetching: isDirectoriesFetching,

		isPaused: isDirectoriesPaused,

		isInitialError: isDirectoriesInitialError,

		isRefreshError: isDirectoriesRefreshError,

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

	const directoryActions = useWorkspaceDirectoryActions({
		projectId,

		directories,

		disabled: isGenerating || isDeletingConversation || isLoadingConversation,
	});

	const areConversationActionsDisabled =
		isGenerating ||
		isDeletingConversation ||
		directoryActions.isOperationRunning;

	const isChatInteractionDisabled =
		isDeletingConversation || directoryActions.isOperationRunning;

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
		if (
			isGenerating ||
			conversationDeletionLockRef.current ||
			directoryActions.isOperationLocked()
		) {
			return;
		}

		startNewChat();

		closeMobileContext();
	}, [isGenerating, directoryActions, startNewChat, closeMobileContext]);

	const handleSelectConversation = useCallback(
		(conversationId: string) => {
			if (
				isGenerating ||
				conversationDeletionLockRef.current ||
				directoryActions.isOperationLocked()
			) {
				return;
			}

			if (conversationId !== activeConversationId) {
				selectConversation(conversationId);
			}

			closeMobileContext();
		},
		[
			isGenerating,
			directoryActions,
			activeConversationId,
			closeMobileContext,
			selectConversation,
		],
	);

	const handleDeleteConversation = useCallback(
		async (conversationId: string) => {
			if (directoryActions.isOperationLocked()) {
				throw new Error('Wait for the workspace operation to finish.');
			}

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
			directoryActions,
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
			<ProjectDirectories
				directories={directories}
				operations={directoryActions.operations}
				hasData={hasDirectoriesData}
				isPending={isDirectoriesPending}
				isFetching={isDirectoriesFetching}
				isPaused={isDirectoriesPaused}
				isInitialError={isDirectoriesInitialError}
				isRefreshError={isDirectoriesRefreshError}
				error={directoriesError}
				disabled={
					isGenerating ||
					isDeletingConversation ||
					isLoadingConversation ||
					directoryActions.isOperationRunning
				}
				onRefresh={() => void refreshDirectories()}
				onScan={(directoryId) => {
					if (!conversationDeletionLockRef.current) {
						void directoryActions.scan(directoryId);
					}
				}}
				onIndex={(directoryId) => {
					if (!conversationDeletionLockRef.current) {
						void directoryActions.index(directoryId);
					}
				}}
				onSync={(directoryId) => {
					if (!conversationDeletionLockRef.current) {
						void directoryActions.sync(directoryId);
					}
				}}
				onRetry={(directoryId) => {
					if (!conversationDeletionLockRef.current) {
						void directoryActions.retry(directoryId);
					}
				}}
				onClearOperation={directoryActions.clearOperation}
			/>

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
						if (
							!conversationDeletionLockRef.current &&
							!directoryActions.isOperationLocked()
						) {
							void sendMessage(content);
						}
					}}
					stopGeneration={stopGeneration}
					editMessage={async (...args) => {
						if (
							conversationDeletionLockRef.current ||
							directoryActions.isOperationLocked()
						) {
							throw new Error('A workspace operation is in progress.');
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
