'use client';

import Link from 'next/link';
import { useMemo } from 'react';

import { useProjects } from '@/features/projects/hooks/use-projects';
import { routes } from '@/lib/navigation/routes';
import { useWorkspaceNavigation } from '@/lib/navigation/use-workspace-navigation';
import { cn } from '@/lib/utils';
import { useConversations } from '../hooks/use-conversations';
import { groupConversations } from '../utils/conversation-grouping';
import { ConversationGroup } from './conversations-group';
import { NewChatButton } from './new-chat-button';
import { Folder, Folders } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConversationSidebarProps {
	activeConversationId?: string | null;

	onSelectConversation?: (conversationId: string) => void;

	onNewChat?: () => void;

	onDeleteConversation?: (conversationId: string) => void;

	onNavigate?: () => void;
}

export function ConversationSidebar({
	activeConversationId = null,
	onSelectConversation,
	onNewChat,
	onDeleteConversation,
	onNavigate,
}: ConversationSidebarProps) {
	const { pathname, activeProjectId } = useWorkspaceNavigation();

	const isProjectsDashboard = pathname === routes.projects.root;

	const {
		conversations,
		hasData,
		isPending,
		isFetching,
		isInitialError,
		isRefreshError,
		removeConversation,
		refresh,
	} = useConversations({
		scope: { type: 'global' },
	});

	const {
		projects,
		isLoading: isLoadingProjects,
		error: projectsError,
	} = useProjects();

	const groups = useMemo(
		() => groupConversations(conversations),
		[conversations],
	);

	const handleDeleteConversation = async (conversationId: string) => {
		await removeConversation(conversationId);
		onDeleteConversation?.(conversationId);
	};

	return (
		<div className="flex h-full min-h-0 flex-col">
			<div className="shrink-0 p-3">
				<NewChatButton onClick={onNewChat} />
			</div>

			<div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
				<div className="px-3 pb-3">
					<div className="mb-2 px-2 text-xs font-medium text-muted-foreground">
						Workspace
					</div>

					<Link
						href={routes.projects.root}
						className={cn(
							'flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
							isProjectsDashboard
								? 'bg-sidebar-accent text-sidebar-accent-foreground'
								: 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
						)}
						aria-current={isProjectsDashboard ? 'page' : undefined}
						onClick={onNavigate}
					>
						<Folders
							aria-hidden="true"
							className={cn(
								'size-4 shrink-0',
								isProjectsDashboard ? 'text-brand' : 'text-muted-foreground',
							)}
						/>
						<span>Projects</span>
					</Link>

					<div className="mt-2 space-y-1 pl-3">
						{isLoadingProjects && (
							<p className="px-2.5 py-1.5 text-xs text-muted-foreground">
								Loading projects...
							</p>
						)}

						{!isLoadingProjects && projectsError && (
							<p className="px-2.5 py-1.5 text-xs text-destructive">
								Unable to load projects.
							</p>
						)}

						{!isLoadingProjects &&
							!projectsError &&
							projects.map((project) => (
								<Link
									key={project.id}
									href={routes.projects.detail(project.id)}
									title={project.name}
									className={cn(
										'flex min-w-0 items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
										activeProjectId === project.id
											? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
											: 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
									)}
									aria-current={
										activeProjectId === project.id ? 'page' : undefined
									}
									onClick={onNavigate}
								>
									<Folder
										aria-hidden="true"
										className={cn(
											'size-4 shrink-0',
											activeProjectId === project.id
												? 'text-brand'
												: 'text-muted-foreground',
										)}
									/>
									<span className="truncate">{project.name}</span>
								</Link>
							))}

						{!isLoadingProjects && !projectsError && projects.length === 0 && (
							<p className="px-2.5 py-1.5 text-xs text-muted-foreground">
								No projects yet.
							</p>
						)}
					</div>
				</div>

				<div className="mx-3 border-t border-sidebar-border" />

				<div className="px-2 pb-3 pt-2">
					<div className="mb-2 px-2.5 text-xs font-medium text-muted-foreground">
						Recent conversations
					</div>

					{isRefreshError && (
						<div
							role="alert"
							className="mb-2 space-y-2 rounded-md border border-warning/30 bg-warning/5 px-2.5 py-2"
						>
							<p className="text-xs text-warning">
								Couldn&apos;t refresh conversations. Showing cached history.
							</p>

							<Button
								type="button"
								variant="ghost"
								size="xs"
								disabled={isFetching}
								onClick={() => void refresh()}
							>
								Retry
							</Button>
						</div>
					)}

					{isInitialError ? (
						<div role="alert" className="space-y-2 px-2.5 py-2">
							<p className="text-xs text-destructive">
								Failed to load conversations.
							</p>

							<Button
								type="button"
								variant="outline"
								size="xs"
								disabled={isFetching}
								onClick={() => void refresh()}
							>
								Retry
							</Button>
						</div>
					) : isPending && !hasData ? (
						<p
							role="status"
							className="px-2.5 py-2 text-xs text-muted-foreground"
						>
							Loading conversations...
						</p>
					) : hasData && conversations.length === 0 ? (
						<p className="px-2.5 py-2 text-xs text-muted-foreground">
							No conversations yet.
						</p>
					) : (
						groups.map((group) => (
							<ConversationGroup
								key={group.title}
								title={group.title}
								conversations={group.conversations}
								activeConversationId={activeConversationId}
								onSelect={onSelectConversation}
								handleDeleteConversation={handleDeleteConversation}
							/>
						))
					)}
				</div>
			</div>
		</div>
	);
}
