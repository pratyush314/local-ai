'use client';

import { AlertCircle, ArrowLeft, LoaderCircle, RefreshCw } from 'lucide-react';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { MobileSidebar } from '@/components/layout/mobile-sidebar';

import { routes } from '@/lib/navigation/routes';

interface ProjectWorkspaceErrorProps {
	message: string;
	isRetrying?: boolean;
	onRetry: () => void;
}

export function ProjectWorkspaceError({
	message,
	isRetrying = false,
	onRetry,
}: ProjectWorkspaceErrorProps) {
	const RetryIcon = isRetrying ? LoaderCircle : RefreshCw;

	return (
		<div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
			<header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-3 sm:px-4">
				<div className="shrink-0 md:hidden">
					<MobileSidebar />
				</div>

				<Link
					href={routes.projects.root}
					className="
						inline-flex items-center gap-2
						rounded-md text-sm
						text-muted-foreground
						hover:text-foreground
						focus-visible:outline-none
						focus-visible:ring-2
						focus-visible:ring-ring
					"
				>
					<ArrowLeft className="size-4" aria-hidden="true" />
					Projects
				</Link>
			</header>

			<div className="min-h-0 flex-1 overflow-y-auto">
				<div className="flex min-h-full flex-col items-center justify-center p-6">
					<div
						role="alert"
						className="flex w-full max-w-md flex-col items-center text-center"
					>
						<div className="mb-5 flex size-14 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
							<AlertCircle className="size-6" aria-hidden="true" />
						</div>

						<h1 className="text-lg font-semibold">Unable to load project</h1>

						<p className="mt-2 text-sm leading-6 text-muted-foreground">
							The project may be unavailable, or the local backend could not be
							reached.
						</p>

						<p className="mt-3 w-full wrap-anywhere text-xs text-muted-foreground">
							{message}
						</p>
					</div>

					<div className="mt-6 flex flex-wrap justify-center gap-3">
						<Button
							type="button"
							variant="outline"
							nativeButton={false}
							render={<Link href={routes.projects.root} />}
						>
							<ArrowLeft className="size-4" aria-hidden="true" />
							Back to projects
						</Button>

						<Button type="button" disabled={isRetrying} onClick={onRetry}>
							<RetryIcon
								className={
									isRetrying
										? 'size-4 animate-spin motion-reduce:animate-none'
										: 'size-4'
								}
								aria-hidden="true"
							/>

							{isRetrying ? 'Retrying...' : 'Try again'}
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
