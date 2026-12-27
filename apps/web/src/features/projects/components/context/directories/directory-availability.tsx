import {
	AlertCircle,
	AlertTriangle,
	CheckCircle2,
	CircleHelp,
	LoaderCircle,
} from 'lucide-react';

interface DirectoryAvailabilityProps {
	available: boolean | null;
	checkedAt: string | null;
	isChecking: boolean;
	isError: boolean;
	isPaused: boolean;
	error: string | null;
}

export function DirectoryAvailability({
	available,
	checkedAt,
	isChecking,
	isError,
	isPaused,
	error,
}: DirectoryAvailabilityProps) {
	if (isPaused) {
		return (
			<p role="status" className="text-xs text-muted-foreground">
				Waiting for the local backend.
			</p>
		);
	}

	if (isChecking) {
		return (
			<div
				role="status"
				className="flex items-center gap-2 text-xs text-muted-foreground"
			>
				<LoaderCircle
					className="size-3.5 animate-spin motion-reduce:animate-none"
					aria-hidden="true"
				/>
				Checking availability...
			</div>
		);
	}

	if (isError) {
		return (
			<div role="alert" className="space-y-1">
				<div className="flex items-center gap-2 text-xs text-destructive">
					<AlertCircle className="size-3.5" aria-hidden="true" />
					Availability check failed
				</div>

				{error && (
					<p className="wrap-anywhere text-xs text-muted-foreground">{error}</p>
				)}
			</div>
		);
	}

	if (available === null) {
		return (
			<div className="flex items-center gap-2 text-xs text-muted-foreground">
				<CircleHelp className="size-3.5" aria-hidden="true" />
				Availability not checked
			</div>
		);
	}

	return (
		<div role="status" className="space-y-1">
			{available ? (
				<div className="flex items-center gap-2 text-xs text-success">
					<CheckCircle2 className="size-3.5" aria-hidden="true" />
					Available at last check
				</div>
			) : (
				<div className="flex items-center gap-2 text-xs text-warning">
					<AlertTriangle className="size-3.5" aria-hidden="true" />
					Unavailable at last check
				</div>
			)}

			{!available && (
				<p className="text-xs leading-5 text-muted-foreground">
					Verify that the original folder still exists and can be accessed.
				</p>
			)}

			{checkedAt && (
				<p className="text-xs text-muted-foreground">
					Checked:{' '}
					<time dateTime={checkedAt}>
						{new Date(checkedAt).toLocaleString()}
					</time>
				</p>
			)}
		</div>
	);
}
