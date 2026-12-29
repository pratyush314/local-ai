'use client';

import { Square } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface StopGenerationButtonProps {
	onStop: () => void;
}

export function StopGenerationButton({ onStop }: StopGenerationButtonProps) {
	return (
		<Button
			type="button"
			variant="outline"
			size="icon"
			className="
				size-9 shrink-0 rounded-lg
				pointer-coarse:size-11
				motion-reduce:transition-none
			"
			onClick={onStop}
			aria-label="Stop generation"
			title="Stop generation"
		>
			<Square className="size-3.5 fill-current" aria-hidden="true" />
		</Button>
	);
}
