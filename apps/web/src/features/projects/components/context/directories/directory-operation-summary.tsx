import type { DirectoryOperationResults } from '@/features/projects/types/workspace-directory-operation.types';

interface DirectoryOperationSummaryProps {
	results: DirectoryOperationResults;
}

interface MetricProps {
	label: string;

	value: number;
}

const numberFormatter = new Intl.NumberFormat();

function Metric({ label, value }: MetricProps) {
	return (
		<div className="min-w-0 rounded-md bg-background p-2.5">
			<p className="text-base font-semibold tabular-nums text-foreground">
				{numberFormatter.format(value)}
			</p>

			<p className="mt-0.5 text-xs leading-4 text-muted-foreground">{label}</p>
		</div>
	);
}

export function DirectoryOperationSummary({
	results,
}: DirectoryOperationSummaryProps) {
	const { scan, indexing } = results;

	if (!scan && !indexing) {
		return null;
	}

	return (
		<div className="space-y-4">
			{scan && (
				<div className="space-y-2">
					<h5 className="text-xs font-medium text-foreground">Scan result</h5>

					<div className="grid grid-cols-2 gap-1.5">
						<Metric label="Discovered" value={scan.discovered} />

						<Metric label="Skipped" value={scan.skipped} />

						<Metric label="Added" value={scan.added} />

						<Metric label="Changed" value={scan.changed} />

						<Metric label="Unchanged" value={scan.unchanged} />

						<Metric label="Removed" value={scan.removed} />
					</div>
				</div>
			)}

			{indexing && (
				<div className="space-y-2">
					<h5 className="text-xs font-medium text-foreground">
						Indexing result
					</h5>

					<div className="grid grid-cols-2 gap-1.5">
						<Metric label="Pending (reported)" value={indexing.pending} />

						<Metric label="Indexed" value={indexing.indexed} />

						<Metric label="Failed" value={indexing.failed} />
					</div>

					{indexing.failed > 0 && (
						<p className="rounded-md border border-warning/30 bg-warning/5 p-2 text-xs leading-5 text-warning">
							Some files could not be indexed. The reported results include file
							failures.
						</p>
					)}
				</div>
			)}

			<p className="text-xs leading-5 text-muted-foreground">
				Results from this operation, not total workspace statistics.
			</p>
		</div>
	);
}
