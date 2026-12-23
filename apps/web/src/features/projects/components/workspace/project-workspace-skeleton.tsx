import { MobileSidebar } from '@/components/layout/mobile-sidebar';

export function ProjectWorkspaceSkeleton() {
	return (
		<div
			className="
				flex min-h-0 min-w-0 flex-1
				flex-col overflow-hidden
			"
		>
			<header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-3 sm:px-4">
				<div className="shrink-0 md:hidden">
					<MobileSidebar />
				</div>

				<div
					aria-hidden="true"
					className="size-9 shrink-0 rounded-lg bg-muted motion-safe:animate-pulse"
				/>

				<div
					aria-hidden="true"
					className="min-w-0 flex-1 space-y-2 motion-safe:animate-pulse"
				>
					<div className="h-3.5 w-32 max-w-full rounded bg-muted" />
					<div className="h-2.5 w-44 max-w-full rounded bg-muted" />
				</div>
			</header>

			<div
				role="status"
				aria-label="Loading project workspace"
				className="flex min-h-0 min-w-0 flex-1 overflow-hidden"
			>
				<span className="sr-only">Loading project workspace...</span>

				<div
					aria-hidden="true"
					className="flex min-h-0 min-w-0 flex-1 flex-col"
				>
					<div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-6 motion-safe:animate-pulse">
						<div className="size-14 rounded-2xl bg-muted" />

						<div className="h-5 w-52 max-w-full rounded bg-muted" />

						<div className="h-3 w-72 max-w-full rounded bg-muted" />

						<div className="h-3 w-48 max-w-full rounded bg-muted" />
					</div>

					<div className="mx-auto w-full max-w-200 shrink-0 px-4 pb-5 sm:px-6">
						<div className="h-28 rounded-2xl border border-border bg-surface motion-safe:animate-pulse" />

						<div className="mx-auto mt-3 h-2.5 w-40 rounded bg-muted" />
					</div>
				</div>

				<aside
					aria-hidden="true"
					className="
						hidden w-80 shrink-0
						flex-col border-l border-border
						bg-surface xl:flex
					"
				>
					<div className="flex h-12 shrink-0 items-center border-b border-border px-4">
						<div className="h-3.5 w-28 rounded bg-muted motion-safe:animate-pulse" />
					</div>

					<div className="space-y-4 p-4 motion-safe:animate-pulse">
						<div className="h-3 w-24 rounded bg-muted" />

						<div className="h-20 rounded-lg border border-border bg-muted" />

						<div className="my-4 border-t border-border" />

						<div className="h-3 w-28 rounded bg-muted" />

						{Array.from({ length: 4 }, (_, index) => (
							<div key={index} className="space-y-2 rounded-lg p-2">
								<div className="h-3 w-4/5 rounded bg-muted" />

								<div className="h-2.5 w-2/5 rounded bg-muted" />
							</div>
						))}
					</div>
				</aside>
			</div>
		</div>
	);
}
