import * as React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';

import { cn } from '@/lib/utils';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
	return (
		<InputPrimitive
			type={type}
			data-slot="input"
			className={cn(
				'h-10 w-full min-w-0 rounded-lg',
				'border border-input bg-surface',
				'px-3 py-2 text-base text-foreground md:text-sm',
				'placeholder:text-muted-foreground',
				'outline-none transition-[border-color,box-shadow]',
				'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
				'disabled:cursor-not-allowed disabled:opacity-50',
				'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
				'file:inline-flex file:border-0 file:bg-transparent',
				'file:text-sm file:font-medium file:text-foreground',
				className,
			)}
			{...props}
		/>
	);
}

export { Input };
