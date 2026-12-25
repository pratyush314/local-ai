'use client';

import {
	AlertCircle,
	AlertTriangle,
	MessageSquare,
	Plus,
	RefreshCw,
	Search,
	X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

import { Input } from '@/components/ui/input';

import { ConversationGroup } from '@/features/conversations/components/conversations-group';

import { useConversationSearch } from '@/features/conversations/hooks/use-conversation-search';

import type { Conversation } from '@/features/conversations/types/conversation.types';

import { cn } from '@/lib/utils';

import { ProjectConversationsSkeleton } from './project-conversations-skeleton';

interface ProjectConversationsProps {
	conversations: Conversation[];

	activeConversationId: string | null;

	search: string;

	hasData: boolean;

	isPending: boolean;

	isFetching: boolean;

	isPaused: boolean;

	isInitialError: boolean;

	isRefreshError: boolean;

	error: string | null;

	disabled: boolean;

	onSearchChange: (search: string) => void;

	onNewChat: () => void;

	onSelectConversation: (conversationId: string) => void;

	onDeleteConversation: (conversationId: string) => Promise<void>;

	onRefresh: () => void;
}

export function ProjectConversations({
	conversations,
	activeConversationId,
	search,
	hasData,
	isPending,
	isFetching,
	isPaused,
	isInitialError,
	isRefreshError,
	error,
	disabled,
	onSearchChange,
	onNewChat,
	onSelectConversation,
	onDeleteConversation,
	onRefresh,
}: ProjectConversationsProps) {
	const { groups, hasSearch, totalCount, filteredCount } =
		useConversationSearch(conversations, search);

	return (
		<section
			aria-label="Project conversations"
			className="min-w-0 space-y-3 p-4"
		>
			<div className="flex items-center justify-between gap-2">
				<div className="flex min-w-0 items-center gap-2">
					<MessageSquare
						className="size-4 shrink-0 text-brand"
						aria-hidden="true"
					/>

					<h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						Conversations
					</h3>

					{hasData && (
						<span className="rounded-md bg-elevated px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground">
							{totalCount}
						</span>
					)}
				</div>

				<div className="flex shrink-0 items-center gap-0.5">
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						disabled={isFetching}
						onClick={onRefresh}
						aria-label="Refresh project conversations"
						title="Refresh conversations"
					>
						<RefreshCw
							aria-hidden="true"
							className={cn(
								'size-3.5',
								isFetching && 'animate-spin motion-reduce:animate-none',
							)}
						/>
					</Button>

					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						disabled={disabled}
						onClick={onNewChat}
						aria-label="New project conversation"
						title="New project conversation"
					>
						<Plus className="size-4" aria-hidden="true" />
					</Button>
				</div>
			</div>

			{hasData && totalCount > 0 && (
				<div className="space-y-2">
					<div className="relative">
						<Search
							className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
							aria-hidden="true"
						/>

						<Input
							type="text"
							value={search}
							onChange={(event) => onSearchChange(event.target.value)}
							placeholder="Search conversations..."
							aria-label="Search project conversations"
							className="h-9 pl-9 pr-9 text-sm"
						/>

						{search.length > 0 && (
							<Button
								type="button"
								variant="ghost"
								size="icon-xs"
								onClick={() => onSearchChange('')}
								aria-label="Clear conversation search"
								className="absolute right-1.5 top-1/2 -translate-y-1/2"
							>
								<X className="size-3.5" aria-hidden="true" />
							</Button>
						)}
					</div>

					{hasSearch && (
						<p role="status" className="px-1 text-xs text-muted-foreground">
							{filteredCount} of {totalCount} conversations
						</p>
					)}
				</div>
			)}

			{isPaused && (
				<p
					role="status"
					className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-muted-foreground"
				>
					Waiting for a connection to the local backend.
				</p>
			)}

			{isRefreshError && (
				<div
					role="alert"
					className="space-y-2 rounded-lg border border-warning/30 bg-warning/5 p-3"
				>
					<div className="flex items-start gap-2">
						<AlertTriangle
							className="mt-0.5 size-4 shrink-0 text-warning"
							aria-hidden="true"
						/>

						<div className="min-w-0 space-y-1">
							<p className="text-xs font-medium text-warning">
								Couldn&apos;t refresh history
							</p>

							<p className="text-xs leading-5 text-muted-foreground">
								Showing previously loaded conversations.
							</p>

							{error && (
								<p className="wrap-anywhere text-xs text-muted-foreground">
									{error}
								</p>
							)}
						</div>
					</div>

					<Button
						type="button"
						variant="outline"
						size="xs"
						disabled={isFetching}
						onClick={onRefresh}
					>
						Retry
					</Button>
				</div>
			)}

			{isInitialError ? (
				<div
					role="alert"
					className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3"
				>
					<AlertCircle className="size-5 text-destructive" aria-hidden="true" />

					<p className="text-sm font-medium">Unable to load conversations</p>

					<p className="wrap-anywhere text-xs leading-5 text-muted-foreground">
						{error ?? 'Check your local backend and try again.'}
					</p>

					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={isFetching}
						onClick={onRefresh}
					>
						{isFetching ? 'Retrying...' : 'Try again'}
					</Button>
				</div>
			) : isPending && !hasData ? (
				<ProjectConversationsSkeleton />
			) : hasData && totalCount === 0 ? (
				<div className="rounded-lg border border-dashed border-border p-4">
					<div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
						<MessageSquare className="size-4" aria-hidden="true" />
					</div>

					<p className="text-sm font-medium">No conversations yet</p>

					<p className="mt-1 text-xs leading-5 text-muted-foreground">
						Start a conversation to explore your project and workspace files.
					</p>

					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={disabled}
						onClick={onNewChat}
						className="mt-3 w-full"
					>
						<Plus className="size-3.5" aria-hidden="true" />
						New chat
					</Button>
				</div>
			) : hasData && filteredCount === 0 ? (
				<div className="rounded-lg border border-dashed border-border px-3 py-6 text-center">
					<Search
						className="mx-auto mb-3 size-5 text-muted-foreground"
						aria-hidden="true"
					/>

					<p className="text-sm font-medium">No matching conversations</p>

					<p className="mt-1 text-xs text-muted-foreground">
						Try a different search term.
					</p>

					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => onSearchChange('')}
						className="mt-3"
					>
						Clear search
					</Button>
				</div>
			) : (
				<div aria-label="Conversation history" className="min-w-0">
					{groups.map((group) => (
						<ConversationGroup
							key={group.title}
							title={group.title}
							conversations={group.conversations}
							activeConversationId={activeConversationId}
							variant="project"
							navigationMode="button"
							showTimestamp
							disabled={disabled}
							onSelect={onSelectConversation}
							handleDeleteConversation={onDeleteConversation}
						/>
					))}
				</div>
			)}
		</section>
	);
}
