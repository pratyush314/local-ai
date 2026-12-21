import { Cpu } from 'lucide-react';

export function AssistantIdentity() {
	return (
		<div className="flex items-center gap-2.5">
			<div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-brand">
				<Cpu className="size-4" aria-hidden="true" />
			</div>

			<span className="text-sm font-semibold text-foreground">Local AI</span>
		</div>
	);
}
