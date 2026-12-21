'use client';

import { LayoutGrid, List, Search, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import type { ProjectSortMode } from '../hooks/use-project-filters';
import type { ProjectViewMode } from './project-card';

interface ProjectToolbarProps {
	search: string;
	onSearchChange: (value: string) => void;

	sortBy: ProjectSortMode;
	onSortChange: (value: ProjectSortMode) => void;

	view: ProjectViewMode;
	onViewChange: (value: ProjectViewMode) => void;

	totalCount: number;
	filteredCount: number;
}

const SORT_OPTIONS: {
	value: ProjectSortMode;
	label: string;
}[] = [
	{ value: 'recent', label: 'Recently updated' },
	{ value: 'oldest', label: 'Oldest created' },
	{ value: 'name-asc', label: 'Name A-Z' },
	{ value: 'name-desc', label: 'Name Z-A' },
];

export function ProjectToolbar({
	search,
	onSearchChange,
	sortBy,
	onSortChange,
	view,
	onViewChange,
	totalCount,
	filteredCount,
}: ProjectToolbarProps) {
	return (
		<div className="space-y-3">
			<div className="flex flex-col gap-3 sm:flex-row">
				<div className="relative min-w-0 flex-1">
					<Search
						className="
							pointer-events-none absolute
							left-3 top-1/2 size-4
							-translate-y-1/2
							text-muted-foreground
						"
						aria-hidden="true"
					/>

					<Input
						type="search"
						value={search}
						onChange={(event) => onSearchChange(event.target.value)}
						placeholder="Search projects..."
						aria-label="Search projects"
						className="
							h-10 pl-9 pr-10
							[&::-webkit-search-cancel-button]:hidden
						"
					/>

					{search && (
						<Button
							type="button"
							variant="ghost"
							size="icon"
							onClick={() => onSearchChange('')}
							aria-label="Clear project search"
							className="
								absolute right-1 top-1/2
								size-8 -translate-y-1/2
								text-muted-foreground
							"
						>
							<X className="size-4" />
						</Button>
					)}
				</div>

				<div className="flex items-center gap-2">
					<select
						value={sortBy}
						aria-label="Sort projects"
						onChange={(event) => {
							const option = SORT_OPTIONS.find(
								(item) => item.value === event.target.value,
							);

							if (option) {
								onSortChange(option.value);
							}
						}}
						className="
							h-10 min-w-0 flex-1 rounded-lg
							border border-input bg-background
							px-3 text-sm text-foreground
							outline-none
							focus-visible:ring-2
							focus-visible:ring-ring
							sm:flex-none
						"
					>
						{SORT_OPTIONS.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>

					<div
						role="group"
						aria-label="Project view"
						className="
							flex shrink-0 items-center gap-0.5
							rounded-lg border border-border
							bg-surface p-0.5
						"
					>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							aria-label="Grid view"
							aria-pressed={view === 'grid'}
							onClick={() => onViewChange('grid')}
							className={cn(
								'size-8 text-muted-foreground',
								view === 'grid' && 'bg-accent text-brand',
							)}
						>
							<LayoutGrid className="size-4" />
						</Button>

						<Button
							type="button"
							variant="ghost"
							size="icon"
							aria-label="List view"
							aria-pressed={view === 'list'}
							onClick={() => onViewChange('list')}
							className={cn(
								'size-8 text-muted-foreground',
								view === 'list' && 'bg-accent text-brand',
							)}
						>
							<List className="size-4" />
						</Button>
					</div>
				</div>
			</div>

			<p className="text-xs text-muted-foreground" aria-live="polite">
				{filteredCount === totalCount
					? `${totalCount} ${totalCount === 1 ? 'project' : 'projects'}`
					: `${filteredCount} of ${totalCount} projects`}
			</p>
		</div>
	);
}
