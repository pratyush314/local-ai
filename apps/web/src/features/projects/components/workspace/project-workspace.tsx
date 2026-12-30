'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';

import type {
	CreateWorkspaceDirectoryInput,
	WorkspaceDirectory,
} from '@local-ai/contracts/workspace';

import { Button } from '@/components/ui/button';

import { ChatContent } from '@/features/chat/components/chats/chat-content';
import { useChat } from '@/features/chat/hooks/use-chat';

import { useConversations } from '@/features/conversations/hooks/use-conversations';
import { useInvalidateConversations } from '@/features/conversations/hooks/use-invalidate-conversations';

import { useProject } from '@/features/projects/hooks/use-project';
import { useProjectChatRouting } from '@/features/projects/hooks/use-project-chat-routing';
import { useWorkspaceDirectories } from '@/features/projects/hooks/use-workspace-directories';

import {
	getActiveProjectConversationId,
	getActiveProjectId,
} from '@/lib/navigation/route-matchers';

import { useProjectContextPanel } from '../../hooks/use-project-context-panel';
import { useWorkspaceDirectoryActions } from '../../hooks/use-workspace-directory-actions';
import { useRegisterWorkspaceDirectory } from '../../hooks/use-register-workspace-directory';

import { ProjectConversations } from '../context/project-conversations';
import { ProjectDirectories } from '../context/project-directories';
import { AddWorkspaceDirectoryDialog } from '../context/directories/add-workspace-directory-dialog';

import { ProjectWorkspaceError } from './project-workspace-error';
import { ProjectWorkspaceHeader } from './project-workspace-header';
import { ProjectWorkspaceLayout } from './project-workspace-layout';
import { ProjectWorkspaceSkeleton } from './project-workspace-skeleton';
import { useWorkspaceDirectoryManagement } from '../../hooks/use-workspace-directory-management';
import { RenameDirectoryDialog } from '../context/directories/rename-directory-dialog';
import { RemoveDirectoryDialog } from '../context/directories/remove-directory-dialog';
import { MEDIA_QUERIES } from '@/lib/layout/breakpoints';
import { ChatSubmissionResult } from '@/features/chat/types/chat-submission.types';
import { rejectChatSubmission } from '@/features/chat/lib/chat-submission';

interface ProjectWorkspaceProps {
	projectId: string;
}

type DirectoryManagementDialogState =
	| {
			type: 'closed';
	  }
	| {
			type: 'rename';
			directory: WorkspaceDirectory;
	  }
	| {
			type: 'remove';
			directory: WorkspaceDirectory;
	  };

export function ProjectWorkspace({ projectId }: ProjectWorkspaceProps) {
	const contextId = useId();

	const contextToggleRef = useRef<HTMLButtonElement>(null);

	const conversationDeletionLockRef = useRef(false);

	const [conversationSearch, setConversationSearch] = useState('');

	const [isDeletingConversation, setIsDeletingConversation] = useState(false);

	const [isAddDirectoryDialogOpen, setIsAddDirectoryDialogOpen] =
		useState(false);

	const [directoryManagementDialog, setDirectoryManagementDialog] =
		useState<DirectoryManagementDialogState>({
			type: 'closed',
		});

	const isDirectoryManagementDialogOpen =
		directoryManagementDialog.type !== 'closed';

	// ---------------------------------------------------------
	// Context panel
	// ---------------------------------------------------------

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

	// ---------------------------------------------------------
	// Project query
	// ---------------------------------------------------------

	const {
		project,
		isLoading: isProjectLoading,
		isFetching: isProjectFetching,
		error: projectError,
		refreshProject,
	} = useProject(projectId);

	// ---------------------------------------------------------
	// Workspace directories
	// ---------------------------------------------------------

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

	const { registerDirectory, isRegistering, isRegistrationLocked } =
		useRegisterWorkspaceDirectory({
			projectId,
			directories,
		});

	// ---------------------------------------------------------
	// Conversation routing
	// ---------------------------------------------------------

	const {
		conversationId: activeConversationId,
		handleConversationChange: assignConversationId,
		selectConversation,
		startNewChat,
	} = useProjectChatRouting(projectId);

	// ---------------------------------------------------------
	// Project conversations
	// ---------------------------------------------------------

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

	// ---------------------------------------------------------
	// Chat controller
	// ---------------------------------------------------------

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
		isConversationReady,
		isGenerationLocked,
		messageListVersion,
		submissionVersion,
	} = useChat({
		conversationId: activeConversationId,

		onConversationChange: handleConversationChange,

		onConversationUpdated: handleConversationUpdated,

		projectId,
	});

	// ---------------------------------------------------------
	// Directory operations
	// ---------------------------------------------------------

	const {
		operations,
		isOperationRunning,
		isOperationLocked,
		scan,
		index,
		sync,
		syncRegisteredDirectory,
		retry,
		clearOperation,
	} = useWorkspaceDirectoryActions({
		projectId,
		directories,

		disabled: isGenerating || isDeletingConversation || isLoadingConversation,
	});

	const {
		isManagingDirectory,
		isManagementLocked,
		renameDirectory,
		removeDirectory,
	} = useWorkspaceDirectoryManagement({
		projectId,
		directories,

		disabled:
			isGenerating ||
			isDeletingConversation ||
			isLoadingConversation ||
			isRegistering ||
			isOperationRunning,
	});

	// ---------------------------------------------------------
	// Interaction state
	// ---------------------------------------------------------

	const isWorkspaceBusy =
		isRegistering || isOperationRunning || isManagingDirectory;

	const isWorkspaceDialogOpen =
		isAddDirectoryDialogOpen || isDirectoryManagementDialogOpen;

	const areConversationActionsDisabled =
		isGenerating ||
		isDeletingConversation ||
		isWorkspaceBusy ||
		isWorkspaceDialogOpen;

	const areDirectoryActionsDisabled =
		isGenerating ||
		isDeletingConversation ||
		isLoadingConversation ||
		isWorkspaceBusy ||
		isWorkspaceDialogOpen;

	const isChatInteractionDisabled =
		!isConversationReady ||
		isDeletingConversation ||
		isWorkspaceBusy ||
		isWorkspaceDialogOpen;

	const canAddDirectory =
		hasDirectoriesData &&
		!isDirectoriesPaused &&
		!isDirectoriesRefreshError &&
		!isGenerating &&
		!isDeletingConversation &&
		!isLoadingConversation &&
		!isWorkspaceBusy &&
		!isDirectoryManagementDialogOpen;

	// ---------------------------------------------------------
	// Shared operation guards
	// ---------------------------------------------------------

	const isWorkspaceOperationLocked = useCallback(() => {
		return (
			isRegistrationLocked() || isOperationLocked() || isManagementLocked()
		);
	}, [isRegistrationLocked, isOperationLocked, isManagementLocked]);

	const isInteractionLocked = useCallback(() => {
		return (
			conversationDeletionLockRef.current ||
			isWorkspaceOperationLocked() ||
			isWorkspaceDialogOpen
		);
	}, [isWorkspaceOperationLocked, isWorkspaceDialogOpen]);

	// ---------------------------------------------------------
	// Context panel handlers
	// ---------------------------------------------------------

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

	const resolveDirectoryDialogFinalFocus = useCallback(() => {
		const isDesktopViewport = window.matchMedia(
			MEDIA_QUERIES.projectContext,
		).matches;

		if (!isDesktopViewport) {
			// The context sheet manages focus when it reopens.
			return false;
		}

		return contextToggleRef.current ?? false;
	}, []);

	// ---------------------------------------------------------
	// Conversation handlers
	// ---------------------------------------------------------

	const handleNewChat = useCallback(() => {
		if (isGenerating || isGenerationLocked() || isInteractionLocked()) {
			return;
		}

		startNewChat();

		closeMobileContext();
	}, [
		isGenerating,
		isGenerationLocked,
		isInteractionLocked,
		startNewChat,
		closeMobileContext,
	]);

	const handleSelectConversation = useCallback(
		(conversationId: string) => {
			if (isGenerating || isGenerationLocked() || isInteractionLocked()) {
				return;
			}

			if (conversationId !== activeConversationId) {
				selectConversation(conversationId);
			}

			closeMobileContext();
		},
		[
			isGenerating,
			isGenerationLocked,
			isInteractionLocked,
			activeConversationId,
			closeMobileContext,
			selectConversation,
		],
	);

	const handleDeleteConversation = useCallback(
		async (conversationId: string) => {
			if (
				isWorkspaceOperationLocked() ||
				isGenerationLocked() ||
				isWorkspaceDialogOpen
			) {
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
			isWorkspaceOperationLocked,
			isGenerationLocked,
			isWorkspaceDialogOpen,
			isGenerating,
			conversations,
			projectId,
			removeConversation,
			startNewChat,
			closeMobileContext,
		],
	);

	// ---------------------------------------------------------
	// Directory registration handlers
	// ---------------------------------------------------------

	const handleOpenAddDirectory = useCallback(() => {
		if (!canAddDirectory || isGenerationLocked() || isInteractionLocked()) {
			return;
		}

		setIsAddDirectoryDialogOpen(true);
	}, [canAddDirectory, isGenerationLocked, isInteractionLocked]);

	const handleCloseAddDirectory = useCallback(() => {
		if (isRegistrationLocked()) {
			return;
		}

		setIsAddDirectoryDialogOpen(false);
	}, [isRegistrationLocked]);

	const handleRegisterDirectory = useCallback(
		async (
			input: CreateWorkspaceDirectoryInput,
			autoIndex: boolean,
		): Promise<void> => {
			if (
				!canAddDirectory ||
				conversationDeletionLockRef.current ||
				isWorkspaceOperationLocked()
			) {
				throw new Error('Wait for the current workspace operation to finish.');
			}

			const directory = await registerDirectory(input);

			if (autoIndex) {
				void syncRegisteredDirectory(directory);
			}
		},
		[
			canAddDirectory,
			isWorkspaceOperationLocked,
			registerDirectory,
			syncRegisteredDirectory,
		],
	);

	const handleOpenRenameDirectory = useCallback(
		(directory: WorkspaceDirectory) => {
			if (
				areDirectoryActionsDisabled ||
				isInteractionLocked() ||
				directory.projectId !== projectId
			) {
				return;
			}

			setDirectoryManagementDialog({
				type: 'rename',
				directory,
			});
		},
		[areDirectoryActionsDisabled, isInteractionLocked, projectId],
	);

	const handleOpenRemoveDirectory = useCallback(
		(directory: WorkspaceDirectory) => {
			if (
				areDirectoryActionsDisabled ||
				isInteractionLocked() ||
				directory.projectId !== projectId
			) {
				return;
			}

			setDirectoryManagementDialog({
				type: 'remove',
				directory,
			});
		},
		[areDirectoryActionsDisabled, isInteractionLocked, projectId],
	);

	const handleCloseDirectoryManagementDialog = useCallback(() => {
		if (isManagementLocked()) {
			return;
		}

		setDirectoryManagementDialog({
			type: 'closed',
		});
	}, [isManagementLocked]);

	const handleRenameDirectory = useCallback(
		async (name: string): Promise<void> => {
			if (directoryManagementDialog.type !== 'rename') {
				throw new Error('No workspace folder selected.');
			}

			if (
				isGenerating ||
				isLoadingConversation ||
				conversationDeletionLockRef.current ||
				isWorkspaceOperationLocked()
			) {
				throw new Error('Another workspace operation is in progress.');
			}

			await renameDirectory(directoryManagementDialog.directory.id, name);
		},
		[
			directoryManagementDialog,
			isGenerating,
			isLoadingConversation,
			isWorkspaceOperationLocked,
			renameDirectory,
		],
	);

	const handleRemoveDirectory = useCallback(async (): Promise<void> => {
		if (directoryManagementDialog.type !== 'remove') {
			throw new Error('No workspace folder selected.');
		}

		if (
			isGenerating ||
			isLoadingConversation ||
			conversationDeletionLockRef.current ||
			isWorkspaceOperationLocked()
		) {
			throw new Error('Another workspace operation is in progress.');
		}

		const directoryId = directoryManagementDialog.directory.id;

		await removeDirectory(directoryId);

		clearOperation(directoryId);
	}, [
		directoryManagementDialog,
		isGenerating,
		isLoadingConversation,
		isWorkspaceOperationLocked,
		removeDirectory,
		clearOperation,
	]);

	// ---------------------------------------------------------
	// Manual directory operation handlers
	// ---------------------------------------------------------

	const handleScanDirectory = useCallback(
		(directoryId: string) => {
			if (areDirectoryActionsDisabled || isInteractionLocked()) {
				return;
			}

			void scan(directoryId);
		},
		[areDirectoryActionsDisabled, isInteractionLocked, scan],
	);

	const handleIndexDirectory = useCallback(
		(directoryId: string) => {
			if (areDirectoryActionsDisabled || isInteractionLocked()) {
				return;
			}

			void index(directoryId);
		},
		[areDirectoryActionsDisabled, isInteractionLocked, index],
	);

	const handleSyncDirectory = useCallback(
		(directoryId: string) => {
			if (areDirectoryActionsDisabled || isInteractionLocked()) {
				return;
			}

			void sync(directoryId);
		},
		[areDirectoryActionsDisabled, isInteractionLocked, sync],
	);

	const handleRetryDirectory = useCallback(
		(directoryId: string) => {
			if (areDirectoryActionsDisabled || isInteractionLocked()) {
				return;
			}

			void retry(directoryId);
		},
		[areDirectoryActionsDisabled, isInteractionLocked, retry],
	);

	// ---------------------------------------------------------
	// Chat interaction handlers
	// ---------------------------------------------------------

	const handleSendMessage = useCallback(
		(content: string): ChatSubmissionResult => {
			if (isInteractionLocked()) {
				return rejectChatSubmission('workspace-busy');
			}

			return sendMessage(content);
		},
		[isInteractionLocked, sendMessage],
	);

	const handleEditMessage = useCallback(
		async (...args: Parameters<typeof editMessage>) => {
			if (isInteractionLocked()) {
				throw new Error(
					'A workspace or conversation operation is in progress.',
				);
			}

			await editMessage(...args);
		},
		[isInteractionLocked, editMessage],
	);

	const handleRegenerateMessage = useCallback(
		async (...args: Parameters<typeof regenerateMessage>) => {
			if (isInteractionLocked()) {
				throw new Error(
					'A workspace or conversation operation is in progress.',
				);
			}

			await regenerateMessage(...args);
		},
		[isInteractionLocked, regenerateMessage],
	);

	// ---------------------------------------------------------
	// Document title
	// ---------------------------------------------------------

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

	// ---------------------------------------------------------
	// Initial loading and error states
	// ---------------------------------------------------------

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

	// ---------------------------------------------------------
	// Context panel content
	// ---------------------------------------------------------

	const contextContent = (
		<div className="min-w-0 divide-y divide-border">
			<ProjectDirectories
				directories={directories}
				operations={operations}
				hasData={hasDirectoriesData}
				isPending={isDirectoriesPending}
				isFetching={isDirectoriesFetching}
				isPaused={isDirectoriesPaused}
				isInitialError={isDirectoriesInitialError}
				isRefreshError={isDirectoriesRefreshError}
				error={directoriesError}
				disabled={areDirectoryActionsDisabled}
				canAddDirectory={canAddDirectory && !isAddDirectoryDialogOpen}
				onAddDirectory={handleOpenAddDirectory}
				onRefresh={() => void refreshDirectories()}
				onScan={handleScanDirectory}
				onIndex={handleIndexDirectory}
				onSync={handleSyncDirectory}
				onRetry={handleRetryDirectory}
				onClearOperation={clearOperation}
				onRenameDirectory={handleOpenRenameDirectory}
				onRemoveDirectory={handleOpenRemoveDirectory}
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

	// ---------------------------------------------------------
	// Workspace layout
	// ---------------------------------------------------------

	return (
		<>
			<ProjectWorkspaceLayout
				contextId={contextId}
				contextToggleRef={contextToggleRef}
				isDesktop={isDesktop}
				isDesktopContextOpen={isDesktopOpen}
				isMobileContextOpen={isMobileOpen}
				isWorkspaceDialogOpen={isWorkspaceDialogOpen}
				onCloseDesktopContext={handleCloseDesktopContext}
				onMobileContextOpenChange={handleMobileContextOpenChange}
				header={
					<>
						<ProjectWorkspaceHeader
							projectName={project.name}
							conversationTitle={title || null}
							isNewChatDisabled={areConversationActionsDisabled}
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
									Couldn&apos;t refresh project details. Showing previously
									loaded information.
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
						draftIdentity={{
							projectId,
							conversationId: activeConversationId,
						}}
						conversationId={visibleConversationId}
						messageListVersion={messageListVersion}
						submissionVersion={submissionVersion}
						variant="project"
						messages={messages}
						isGenerating={isGenerating}
						isLoadingConversation={isLoadingConversation}
						isInteractionDisabled={isChatInteractionDisabled}
						loadError={loadError}
						clearLoadError={clearLoadError}
						sendMessage={handleSendMessage}
						stopGeneration={stopGeneration}
						editMessage={handleEditMessage}
						regenerateMessage={handleRegenerateMessage}
					/>
				}
				context={contextContent}
			/>

			{isAddDirectoryDialogOpen && (
				<AddWorkspaceDirectoryDialog
					directories={directories}
					isRegistering={isRegistering}
					finalFocus={resolveDirectoryDialogFinalFocus}
					onClose={handleCloseAddDirectory}
					onRegister={handleRegisterDirectory}
				/>
			)}

			{directoryManagementDialog.type === 'rename' && (
				<RenameDirectoryDialog
					key={directoryManagementDialog.directory.id}
					directory={directoryManagementDialog.directory}
					finalFocus={resolveDirectoryDialogFinalFocus}
					onClose={handleCloseDirectoryManagementDialog}
					onRename={handleRenameDirectory}
				/>
			)}

			{directoryManagementDialog.type === 'remove' && (
				<RemoveDirectoryDialog
					key={directoryManagementDialog.directory.id}
					directory={directoryManagementDialog.directory}
					finalFocus={resolveDirectoryDialogFinalFocus}
					onClose={handleCloseDirectoryManagementDialog}
					onRemove={handleRemoveDirectory}
				/>
			)}
		</>
	);
}
