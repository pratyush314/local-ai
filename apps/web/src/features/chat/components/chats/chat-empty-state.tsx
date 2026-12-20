import { Cpu } from 'lucide-react';

interface ChatEmptyStateProps {
	variant?: 'global' | 'project';
}

export function ChatEmptyState({ variant = 'global' }: ChatEmptyStateProps) {
	const isProject = variant === 'project';

	return (
		<div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-6 py-8">
			<div className="flex w-full max-w-lg flex-col items-center text-center">
				<div className="mb-6 flex size-14 items-center justify-center rounded-2xl border border-border bg-surface text-brand">
					<Cpu className="size-7" aria-hidden="true" />
				</div>

				<h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
					{isProject ? 'Explore your workspace' : 'What are we working on?'}
				</h2>

				<p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
					{isProject
						? 'Ask questions, explore ideas, and work within your project.'
						: 'Your personal AI workspace for thinking, learning, and building.'}
				</p>
			</div>
		</div>
	);
}
