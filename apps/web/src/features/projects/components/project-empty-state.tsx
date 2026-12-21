'use client';

import { FolderPlus, Plus, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ProjectEmptyStateProps {
	variant: 'empty' | 'search';
	onCreate: () => void;
	onClearSearch: () => void;
	disabled?: boolean;
}

export function ProjectEmptyState({
	variant,
	onCreate,
	onClearSearch,
	disabled = false,
}: ProjectEmptyStateProps) {
	const isSearch = variant === 'search';
	const Icon = isSearch ? Search : FolderPlus;

	return (
		<div
			className="
				flex min-h-72 flex-col items-center
				justify-center rounded-xl border
				border-dashed border-border
				px-6 py-12 text-center
			"
		>
			<div
				className={cn(
					'mb-5 flex size-14 items-center',
					'justify-center rounded-xl',
					isSearch
						? 'bg-surface text-muted-foreground'
						: 'bg-brand/10 text-brand',
				)}
			>
				<Icon className="size-6" aria-hidden="true" />
			</div>

			<h2 className="text-lg font-semibold">
				{isSearch ? 'No matching projects' : 'Create your first project'}
			</h2>

			<p className="mt-2 max-w-sm text-sm text-muted-foreground">
				{isSearch
					? 'Try a different search term to find your project.'
					: 'Keep your conversations and local workspace files organized in one place.'}
			</p>

			<Button
				type="button"
				variant={isSearch ? 'outline' : 'default'}
				disabled={!isSearch && disabled}
				onClick={isSearch ? onClearSearch : onCreate}
				className="mt-5"
			>
				{!isSearch && <Plus className="size-4" />}

				{isSearch ? 'Clear search' : 'New project'}
			</Button>
		</div>
	);
}
