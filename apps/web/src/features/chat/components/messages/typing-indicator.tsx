export function TypingIndicator() {
	return (
		<div role="status" className="flex items-center gap-2.5 py-2">
			<div className="flex items-center gap-1" aria-hidden="true">
				<span className="size-1.5 animate-pulse rounded-full bg-brand motion-reduce:animate-none" />

				<span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:150ms] motion-reduce:animate-none" />

				<span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:300ms] motion-reduce:animate-none" />
			</div>

			<span className="text-xs text-muted-foreground">
				Generating response...
			</span>
		</div>
	);
}
