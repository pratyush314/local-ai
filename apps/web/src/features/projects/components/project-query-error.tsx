'use client';

import {
	AlertCircle,
	AlertTriangle,
	LoaderCircle,
	RefreshCw,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

interface ProjectQueryErrorProps {
	variant: 'initial' | 'refresh';
	message: string;
	isRetrying?: boolean;
	onRetry: () => void;
}

export function ProjectQueryError({
	variant,
	message,
	isRetrying = false,
	onRetry,
}: ProjectQueryErrorProps) {
	const isInitial = variant === 'initial';

	const RetryIcon = isRetrying ? LoaderCircle : RefreshCw;

	if (isInitial) {
		return (
			<div
				role="alert"
				className="
					flex min-h-72 flex-col items-center
					justify-center rounded-xl
					border border-border bg-card
					px-6 py-12 text-center
				"
			>
				<div
					className="
						mb-5 flex size-14 items-center
						justify-center rounded-xl
						bg-destructive/10 text-destructive
					"
				>
					<AlertCircle className="size-6" aria-hidden="true" />
				</div>

				<h2 className="text-lg font-semibold">Unable to load projects</h2>

				<p className="mt-2 max-w-md text-sm text-muted-foreground">
					Check that your local backend is running and try again.
				</p>

				<p className="mt-2 max-w-md wrap-anywhere text-xs text-muted-foreground">
					{message}
				</p>

				<Button
					type="button"
					variant="outline"
					onClick={onRetry}
					disabled={isRetrying}
					className="mt-5"
				>
					<RetryIcon
						aria-hidden="true"
						className={
							isRetrying
								? 'size-4 animate-spin motion-reduce:animate-none'
								: 'size-4'
						}
					/>

					{isRetrying ? 'Retrying...' : 'Try again'}
				</Button>
			</div>
		);
	}

	return (
		<div
			role="alert"
			className="
				flex flex-wrap items-start gap-3
				rounded-xl border border-warning/30
				bg-warning/5 p-4
			"
		>
			<AlertTriangle
				className="mt-0.5 size-5 shrink-0 text-warning"
				aria-hidden="true"
			/>

			<div className="min-w-0 flex-1">
				<p className="text-sm font-medium text-warning">
					Couldn&apos;t refresh projects
				</p>

				<p className="mt-1 text-sm text-muted-foreground">
					Showing previously loaded projects.
				</p>

				<p className="mt-1 wrap-anywhere text-xs text-muted-foreground">
					{message}
				</p>
			</div>

			<Button
				type="button"
				variant="outline"
				size="sm"
				onClick={onRetry}
				disabled={isRetrying}
				className="shrink-0"
			>
				<RetryIcon
					aria-hidden="true"
					className={
						isRetrying
							? 'size-3.5 animate-spin motion-reduce:animate-none'
							: 'size-3.5'
					}
				/>

				{isRetrying ? 'Retrying...' : 'Retry'}
			</Button>
		</div>
	);
}
