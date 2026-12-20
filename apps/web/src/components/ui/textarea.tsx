import * as React from 'react';

import { cn } from '@/lib/utils';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
	return (
		<textarea
			data-slot="textarea"
			className={cn(
				'flex min-h-24 w-full min-w-0 resize-y rounded-lg',
				'border border-input bg-surface',
				'px-3 py-2.5 text-base text-foreground md:text-sm',
				'placeholder:text-muted-foreground',
				'outline-none transition-[border-color,box-shadow]',
				'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
				'disabled:cursor-not-allowed disabled:opacity-50',
				'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
				className,
			)}
			{...props}
		/>
	);
}

export { Textarea };
