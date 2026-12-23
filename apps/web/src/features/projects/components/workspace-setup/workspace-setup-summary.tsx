import {
	AlertTriangle,
	CheckCircle2,
	FileSearch,
	Database,
	FileX,
} from 'lucide-react';

import { cn } from '@/lib/utils';

import type { WorkspaceSetupResult } from '../../types/workspace-setup.types';

interface WorkspaceSetupSummaryProps {
	result: WorkspaceSetupResult;
}

const numberFormatter = new Intl.NumberFormat();

export function WorkspaceSetupSummary({ result }: WorkspaceSetupSummaryProps) {
	const { scan, indexing } = result;

	const metrics = [
		{
			label: 'Discovered',
			value: scan.discovered,
			icon: FileSearch,
			className: 'text-muted-foreground',
		},
		{
			label: 'Indexed',
			value: indexing.indexed,
			icon: Database,
			className: 'text-success',
		},
		{
			label: 'Skipped during scan',
			value: scan.skipped,
			icon: FileX,
			className: 'text-muted-foreground',
		},
		{
			label: 'Indexing failures',
			value: indexing.failed,
			icon: AlertTriangle,
			className:
				indexing.failed > 0 ? 'text-destructive' : 'text-muted-foreground',
		},
	];

	const changes = [
		{
			label: 'Added',
			value: scan.added,
		},
		{
			label: 'Changed',
			value: scan.changed,
		},
		{
			label: 'Unchanged',
			value: scan.unchanged,
		},
		{
			label: 'Removed',
			value: scan.removed,
		},
	];

	return (
		<div className="space-y-4">
			<dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				{metrics.map(({ label, value, icon: Icon, className }) => (
					<div
						key={label}
						className="min-w-0 rounded-xl border border-border bg-background p-3 sm:p-4"
					>
						<Icon className={cn('mb-3 size-4', className)} aria-hidden="true" />

						<dt className="text-xs text-muted-foreground">{label}</dt>

						<dd
							className={cn(
								'mt-1 text-2xl font-semibold',
								'tabular-nums wrap-anywhere',

								label === 'Indexing failures' && value > 0
									? 'text-destructive'
									: 'text-foreground',
							)}
						>
							{numberFormatter.format(value)}
						</dd>
					</div>
				))}
			</dl>

			<div className="rounded-xl border border-border bg-surface p-4">
				<h3 className="text-sm font-medium">Workspace changes</h3>

				<dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
					{changes.map(({ label, value }) => (
						<div key={label}>
							<dt className="text-xs text-muted-foreground">{label}</dt>

							<dd className="mt-1 text-sm font-medium tabular-nums">
								{numberFormatter.format(value)}
							</dd>
						</div>
					))}
				</dl>
			</div>

			{indexing.failed > 0 ? (
				<div
					role="status"
					className="flex items-start gap-3 rounded-lg border border-warning/20 bg-warning/5 p-3"
				>
					<AlertTriangle
						className="mt-0.5 size-4 shrink-0 text-warning"
						aria-hidden="true"
					/>

					<div className="min-w-0">
						<p className="text-sm font-medium text-warning">
							Some files could not be indexed
						</p>

						<p className="mt-1 text-xs leading-relaxed text-muted-foreground">
							Workspace setup finished, but
							{` ${numberFormatter.format(indexing.failed)} `}
							file indexing operations failed. Successfully indexed content
							remains available.
						</p>
					</div>
				</div>
			) : (
				<div className="flex items-center gap-2 text-sm text-success">
					<CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />

					<span>No indexing failures reported.</span>
				</div>
			)}
		</div>
	);
}
