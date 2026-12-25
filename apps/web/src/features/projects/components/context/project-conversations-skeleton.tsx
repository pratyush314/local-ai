export function ProjectConversationsSkeleton() {
	return (
		<div
			role="status"
			aria-label="Loading project conversations"
			className="space-y-4 py-2"
		>
			<span className="sr-only">Loading project conversations...</span>

			<div aria-hidden="true" className="space-y-4 motion-safe:animate-pulse">
				{Array.from({ length: 2 }, (_, groupIndex) => (
					<div key={groupIndex} className="space-y-2">
						<div className="ml-2 h-3 w-16 rounded bg-elevated" />

						{Array.from({ length: 3 }, (_, index) => (
							<div
								key={index}
								className="flex items-center gap-3 rounded-lg px-2 py-2"
							>
								<div className="size-4 shrink-0 rounded bg-elevated" />

								<div className="min-w-0 flex-1 space-y-2">
									<div className="h-3 w-4/5 rounded bg-elevated" />

									<div className="h-2.5 w-2/5 rounded bg-elevated" />
								</div>
							</div>
						))}
					</div>
				))}
			</div>
		</div>
	);
}
