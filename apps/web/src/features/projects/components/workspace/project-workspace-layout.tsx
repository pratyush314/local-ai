import type { ReactNode } from 'react';

interface ProjectWorkspaceLayoutProps {
	header: ReactNode;
	chat: ReactNode;
	context: ReactNode;
}

export function ProjectWorkspaceLayout({
	header,
	chat,
	context,
}: ProjectWorkspaceLayoutProps) {
	return (
		<div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
			<div className="shrink-0">{header}</div>

			<div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
				<section
					aria-label="Project chat"
					className="
						flex min-h-0 min-w-0 flex-1
						flex-col overflow-hidden
					"
				>
					{chat}
				</section>

				<aside
					aria-label="Project context"
					className="
						hidden min-h-0 w-80 shrink-0
						flex-col overflow-hidden
						border-l border-border
						bg-surface xl:flex
					"
				>
					<div className="flex h-12 shrink-0 items-center border-b border-border px-4">
						<h2 className="text-sm font-semibold">Project context</h2>
					</div>

					<div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
						{context}
					</div>
				</aside>
			</div>
		</div>
	);
}
