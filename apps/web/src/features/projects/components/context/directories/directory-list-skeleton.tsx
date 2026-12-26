export function DirectoryListSkeleton() {
	return (
		<div
			role="status"
			aria-label="Loading workspace directories"
			className="space-y-3"
		>
			<span className="sr-only">Loading workspace directories...</span>

			<div aria-hidden="true" className="space-y-3 motion-safe:animate-pulse">
				{Array.from({ length: 2 }, (_, index) => (
					<div
						key={index}
						className="space-y-3 rounded-xl border border-border bg-card p-3"
					>
						<div className="flex items-center gap-3">
							<div className="size-9 shrink-0 rounded-lg bg-elevated" />

							<div className="min-w-0 flex-1 space-y-2">
								<div className="h-3 w-3/4 rounded bg-elevated" />

								<div className="h-2.5 w-1/2 rounded bg-elevated" />
							</div>
						</div>

						<div className="h-10 rounded-md bg-elevated" />

						<div className="h-3 w-2/3 rounded bg-elevated" />

						<div className="grid grid-cols-2 gap-2">
							<div className="h-8 rounded-md bg-elevated" />

							<div className="h-8 rounded-md bg-elevated" />
						</div>

						<div className="h-8 rounded-md bg-elevated" />
					</div>
				))}
			</div>
		</div>
	);
}
