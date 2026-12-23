import { LoaderCircle } from 'lucide-react';

interface ProjectRefreshStatusProps {
	isRefreshing: boolean;
}

export function ProjectRefreshStatus({
	isRefreshing,
}: ProjectRefreshStatusProps) {
	return (
		<div
			role="status"
			aria-live="polite"
			className="flex min-h-5 items-center gap-2"
		>
			{isRefreshing && (
				<>
					<LoaderCircle
						className="
							size-3.5 animate-spin text-brand
							motion-reduce:animate-none
						"
						aria-hidden="true"
					/>

					<span className="text-xs text-muted-foreground">
						Refreshing projects...
					</span>
				</>
			)}
		</div>
	);
}
