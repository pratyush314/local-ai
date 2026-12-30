'use client';

import { ArrowDown } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface JumpToLatestButtonProps {
	onClick: () => void;
}

export function JumpToLatestButton({ onClick }: JumpToLatestButtonProps) {
	return (
		<Button
			type="button"
			variant="outline"
			size="sm"
			onClick={onClick}
			aria-label="Jump to latest message"
			title="Jump to latest message"
			className="
				pointer-events-auto
				h-9 gap-2 rounded-full
				border-border-strong bg-surface
				px-3.5 text-xs font-medium
				text-foreground shadow-lg
				hover:bg-accent
				hover:text-accent-foreground
				pointer-coarse:h-11
				pointer-coarse:px-4
				motion-reduce:transition-none
			"
		>
			<ArrowDown className="size-3.5 shrink-0" aria-hidden="true" />

			<span>Jump to latest</span>
		</Button>
	);
}
