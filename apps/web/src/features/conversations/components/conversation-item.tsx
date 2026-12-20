'use client';

import { useState } from 'react';
import { MessageSquare, MoreHorizontal, Trash2 } from 'lucide-react';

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
import { cn } from '@/lib/utils';

import type { Conversation } from '../types/conversation.types';
import Link from 'next/link';
import { routes } from '@/lib/navigation/routes';

interface ConversationItemProps {
	conversation: Conversation;
	active?: boolean;
	onClick?: () => void;
	onDelete?: () => void | Promise<void>;
	href?: string;
}

export function ConversationItem({
	conversation,
	active = false,
	onClick,
	onDelete,
	href,
}: ConversationItemProps) {
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [deleteError, setDeleteError] = useState<string | null>(null);

	const handleDelete = async () => {
		if (!onDelete || isDeleting) {
			return;
		}

		setDeleteError(null);
		setIsDeleting(true);

		try {
			await onDelete();
			setIsDeleteDialogOpen(false);
		} catch {
			setDeleteError('Unable to delete conversation. Please try again.');
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<>
			<div
				className={cn(
					'group flex min-h-9 w-full items-center gap-1',
					'rounded-lg px-1 text-sm transition-colors',
					'text-sidebar-foreground',
					'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
					active && 'bg-sidebar-accent text-sidebar-accent-foreground',
				)}
			>
				<Link
					href={href ?? routes.chat.conversation(conversation.id)}
					onClick={onClick}
					aria-current={active ? 'page' : undefined}
					title={conversation.title}
					className={cn(
						'flex min-w-0 flex-1 items-center gap-2',
						'rounded-md px-1.5 py-2 text-left',
						'outline-none focus-visible:ring-2 focus-visible:ring-ring',
						active && 'font-medium',
					)}
				>
					<MessageSquare
						aria-hidden="true"
						className={cn(
							'size-4 shrink-0',
							active ? 'text-brand' : 'text-muted-foreground',
						)}
					/>

					<span className="min-w-0 flex-1 truncate">{conversation.title}</span>
				</Link>

				{onDelete && (
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button
									type="button"
									variant="ghost"
									size="icon"
									className={cn(
										'size-8 shrink-0 text-muted-foreground',
										'opacity-100 transition-opacity',
										'md:opacity-0',
										'md:group-hover:opacity-100',
										'md:group-focus-within:opacity-100',
										'aria-expanded:opacity-100',
										active && 'md:opacity-100',
									)}
									aria-label={`Actions for ${conversation.title}`}
								>
									<MoreHorizontal className="size-4" />
								</Button>
							}
						/>

						<DropdownMenuContent align="end" className="w-40">
							<DropdownMenuItem
								variant="destructive"
								onClick={() => {
									setDeleteError(null);
									setIsDeleteDialogOpen(true);
								}}
							>
								<Trash2 className="size-4" />
								Delete
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				)}
			</div>

			<AlertDialog
				open={isDeleteDialogOpen}
				onOpenChange={(open) => {
					if (!isDeleting) {
						setIsDeleteDialogOpen(open);
					}
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete conversation?</AlertDialogTitle>

						<AlertDialogDescription>
							This will permanently delete{' '}
							<span className="font-medium text-foreground">
								&quot;{conversation.title}&quot;
							</span>{' '}
							and all of its messages. This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>

					{deleteError && (
						<p
							role="alert"
							className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
						>
							{deleteError}
						</p>
					)}

					<AlertDialogFooter>
						<AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>

						<AlertDialogAction
							variant="destructive"
							disabled={isDeleting}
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
