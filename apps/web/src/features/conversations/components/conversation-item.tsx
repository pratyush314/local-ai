'use client';

import { useRef, useState } from 'react';

import { MessageSquare, MoreHorizontal, Trash2 } from 'lucide-react';

import Link from 'next/link';

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { Button } from '@/components/ui/button';
import { routes } from '@/lib/navigation/routes';
import { cn } from '@/lib/utils';

import type { Conversation } from '../types/conversation.types';

interface ConversationItemProps {
	conversation: Conversation;

	active?: boolean;

	variant?: 'sidebar' | 'project';

	navigationMode?: 'link' | 'button';

	disabled?: boolean;

	showTimestamp?: boolean;

	onClick?: () => void;

	onDelete?: () => void | Promise<void>;

	href?: string;
}

export function ConversationItem({
	conversation,
	active = false,
	variant = 'sidebar',
	navigationMode = 'link',
	disabled = false,
	showTimestamp = false,
	onClick,
	onDelete,
	href,
}: ConversationItemProps) {
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

	const [isDeleting, setIsDeleting] = useState(false);

	const [deleteError, setDeleteError] = useState<string | null>(null);

	const deletionLockRef = useRef(false);

	const title = conversation.title.trim() || 'New conversation';

	const isDisabled = disabled || isDeleting;

	const handleDelete = async () => {
		if (!onDelete || disabled || deletionLockRef.current) {
			return;
		}

		deletionLockRef.current = true;

		setDeleteError(null);
		setIsDeleting(true);

		try {
			await onDelete();

			setIsDeleteDialogOpen(false);
		} catch (error) {
			setDeleteError(
				error instanceof Error
					? error.message
					: 'Unable to delete conversation. Please try again.',
			);
		} finally {
			deletionLockRef.current = false;

			setIsDeleting(false);
		}
	};

	const navigationClassName = cn(
		'flex min-w-0 flex-1 items-center gap-2.5',
		'rounded-md px-1.5 py-2 text-left',
		'outline-none focus-visible:ring-2 focus-visible:ring-ring',
		'disabled:cursor-not-allowed disabled:opacity-50',
		active && 'font-medium',
	);

	const navigationContent = (
		<>
			<MessageSquare
				aria-hidden="true"
				className={cn(
					'size-4 shrink-0',
					active ? 'text-brand' : 'text-muted-foreground',
				)}
			/>

			<span className="min-w-0 flex-1">
				<span className="block truncate">{title}</span>

				{showTimestamp && (
					<time
						dateTime={conversation.updatedAt}
						className="mt-0.5 block truncate text-xs font-normal text-muted-foreground"
					>
						{new Date(conversation.updatedAt).toLocaleDateString(undefined, {
							month: 'short',
							day: 'numeric',
							year: 'numeric',
						})}
					</time>
				)}
			</span>
		</>
	);

	return (
		<>
			<div
				className={cn(
					'group flex min-h-9 w-full min-w-0 items-center gap-1',
					'rounded-lg px-1 text-sm transition-colors',

					variant === 'sidebar' && [
						'text-sidebar-foreground',
						'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
						active && 'bg-sidebar-accent text-sidebar-accent-foreground',
					],

					variant === 'project' && [
						'text-foreground',
						'hover:bg-accent',
						active && 'bg-brand/10 text-brand',
					],
				)}
			>
				{navigationMode === 'button' ? (
					<button
						type="button"
						disabled={isDisabled}
						aria-current={active ? 'page' : undefined}
						title={title}
						onClick={onClick}
						className={navigationClassName}
					>
						{navigationContent}
					</button>
				) : (
					<Link
						href={href ?? routes.chat.conversation(conversation.id)}
						aria-current={active ? 'page' : undefined}
						aria-disabled={isDisabled || undefined}
						tabIndex={isDisabled ? -1 : undefined}
						title={title}
						onClick={(event) => {
							if (isDisabled) {
								event.preventDefault();

								return;
							}

							onClick?.();
						}}
						className={cn(
							navigationClassName,
							isDisabled && 'cursor-not-allowed opacity-50',
						)}
					>
						{navigationContent}
					</Link>
				)}

				{onDelete && (
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button
									type="button"
									variant="ghost"
									size="icon"
									disabled={isDisabled}
									aria-label={`Actions for ${title}`}
									className={cn(
										'size-8 shrink-0 text-muted-foreground',
										'opacity-100 transition-opacity',
										'[@media(hover:hover)_and_(pointer:fine)]:opacity-0',
										'group-hover:opacity-100',
										'group-focus-within:opacity-100',
										'aria-expanded:opacity-100',
										active && 'opacity-100',
									)}
								>
									<MoreHorizontal className="size-4" aria-hidden="true" />
								</Button>
							}
						/>

						<DropdownMenuContent align="end" className="w-44">
							<DropdownMenuItem
								variant="destructive"
								disabled={isDisabled}
								onClick={() => {
									if (isDisabled) {
										return;
									}

									setDeleteError(null);

									setIsDeleteDialogOpen(true);
								}}
							>
								<Trash2 className="size-4" aria-hidden="true" />
								Delete conversation
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				)}
			</div>

			<AlertDialog
				open={isDeleteDialogOpen}
				onOpenChange={(open) => {
					if (!deletionLockRef.current) {
						setIsDeleteDialogOpen(open);

						if (!open) {
							setDeleteError(null);
						}
					}
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete conversation?</AlertDialogTitle>

						<AlertDialogDescription>
							This will permanently delete{' '}
							<span className="font-medium text-foreground">
								&quot;{title}&quot;
							</span>{' '}
							and all of its messages. This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>

					{disabled && !isDeleting && (
						<p role="status" className="text-sm text-muted-foreground">
							Wait for the current operation to finish before deleting this
							conversation.
						</p>
					)}

					{deleteError && (
						<p
							role="alert"
							className="wrap-anywhere rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
						>
							{deleteError}
						</p>
					)}

					<AlertDialogFooter>
						<AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>

						<AlertDialogAction
							variant="destructive"
							disabled={isDisabled}
							onClick={(event) => {
								event.preventDefault();

								void handleDelete();
							}}
						>
							{isDeleting ? 'Deleting...' : 'Delete'}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
