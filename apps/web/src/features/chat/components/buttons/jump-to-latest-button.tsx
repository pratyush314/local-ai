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
			className="
				pointer-events-auto
				h-9 gap-2 rounded-full
				border-border bg-surface
				px-3.5 text-xs font-medium
				text-foreground shadow-lg
				hover:bg-accent
				hover:text-accent-foreground
			"
		>
			<ArrowDown className="size-3.5" aria-hidden="true" />

			<span>Jump to latest</span>
		</Button>
	);
}
