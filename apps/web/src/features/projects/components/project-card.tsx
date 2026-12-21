'use client';

import type { Project } from '@local-ai/contracts/project';

import {
	ArrowUpRight,
	Folder,
	MoreHorizontal,
	Pencil,
	Trash2,
} from 'lucide-react';

import Link from 'next/link';

import { Button } from '@/components/ui/button';

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { routes } from '@/lib/navigation/routes';
import { cn } from '@/lib/utils';

export type ProjectViewMode = 'grid' | 'list';

interface ProjectCardProps {
	project: Project;
	view?: ProjectViewMode;
	actionsDisabled?: boolean;
	onRename: (project: Project) => void;
	onDelete: (project: Project) => void;
}

export function ProjectCard({
	project,
	view = 'grid',
	actionsDisabled = false,
	onRename,
	onDelete,
}: ProjectCardProps) {
	const isList = view === 'list';

	return (
		<article
			className={cn(
				'group relative min-w-0 rounded-xl',
				'border border-border bg-card',
				'transition-colors duration-150',
				'hover:border-border-strong hover:bg-elevated',
				'focus-within:border-ring',
				isList ? 'p-3 sm:p-4' : 'p-4 sm:p-5',
			)}
		>
			<Link
				href={routes.projects.detail(project.id)}
				aria-label={`Open project ${project.name}`}
				className={cn(
					'absolute inset-0 z-10 rounded-xl',
					'focus-visible:outline-none',
					'focus-visible:ring-2',
					'focus-visible:ring-ring',
				)}
			/>

			<div
				className={cn(
					'flex min-w-0 gap-4',
					isList ? 'items-center pr-10 sm:pr-0' : 'flex-col',
				)}
			>
				<div
					className="
						flex size-11 shrink-0
						items-center justify-center
						rounded-lg bg-brand/10
						text-brand
					"
				>
					<Folder className="size-5" aria-hidden="true" />
				</div>

				<div className={cn('min-w-0 flex-1', !isList && 'pr-6')}>
					<h3 className="truncate text-base font-semibold" title={project.name}>
						{project.name}
					</h3>

					<p className="mt-1 text-xs text-muted-foreground">
						Updated{' '}
						<time dateTime={project.updatedAt}>
							{new Date(project.updatedAt).toLocaleDateString(undefined, {
								month: 'short',
								day: 'numeric',
								year: 'numeric',
							})}
						</time>
					</p>
				</div>

				{isList && (
					<ArrowUpRight
						className="
							mr-10 hidden size-4 shrink-0
							text-muted-foreground
							group-hover:text-brand sm:block
						"
						aria-hidden="true"
					/>
				)}
			</div>

			<div
				className={cn(
					'absolute right-3 z-20',
					isList ? 'top-1/2 -translate-y-1/2' : 'top-3',
				)}
			>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button
								type="button"
								variant="ghost"
								size="icon"
								disabled={actionsDisabled}
								className="size-8 text-muted-foreground"
								aria-label={`Actions for ${project.name}`}
							>
								<MoreHorizontal className="size-4" />
							</Button>
						}
					/>

					<DropdownMenuContent align="end" className="w-44">
						<DropdownMenuItem onClick={() => onRename(project)}>
							<Pencil className="size-4" />
							Rename
						</DropdownMenuItem>

						<DropdownMenuItem
							variant="destructive"
							onClick={() => onDelete(project)}
						>
							<Trash2 className="size-4" />
							Delete project
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{!isList && (
				<div
					className="
						mt-5 flex items-center justify-between
						border-t border-border pt-3
						text-xs font-medium text-muted-foreground
						transition-colors group-hover:text-brand
					"
				>
					<span>Open project</span>

					<ArrowUpRight className="size-4" aria-hidden="true" />
				</div>
			)}
		</article>
	);
}
