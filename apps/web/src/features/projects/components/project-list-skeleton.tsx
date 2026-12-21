import { cn } from '@/lib/utils';

import type { ProjectViewMode } from './project-card';

interface ProjectListSkeletonProps {
	view: ProjectViewMode;
}

export function ProjectListSkeleton({ view }: ProjectListSkeletonProps) {
	const isList = view === 'list';

	return (
		<div role="status" aria-label="Loading projects">
			<span className="sr-only">Loading projects...</span>

			<div
				aria-hidden="true"
				className={cn(
					'grid gap-4',
					isList ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3',
				)}
			>
				{Array.from({ length: 6 }, (_, index) => (
					<div
						key={index}
						className={cn(
							'rounded-xl border border-border',
							'bg-card p-5',
							'motion-safe:animate-pulse',
							isList ? 'flex items-center gap-4' : 'space-y-4',
						)}
					>
						<div className="size-11 shrink-0 rounded-lg bg-elevated" />

						<div className="flex-1 space-y-2">
							<div className="h-4 w-2/3 rounded bg-elevated" />

							<div className="h-3 w-1/2 rounded bg-elevated" />
						</div>

						{!isList && (
							<div className="border-t border-border pt-3">
								<div className="h-3 w-1/3 rounded bg-elevated" />
							</div>
						)}
					</div>
				))}
			</div>
		</div>
	);
}
