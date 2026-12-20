import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
	[
		'group/button inline-flex shrink-0 items-center justify-center',
		'rounded-lg border border-transparent',
		'text-sm font-medium whitespace-nowrap select-none',
		'cursor-pointer outline-none',
		'transition-colors duration-150',
		'focus-visible:ring-2 focus-visible:ring-ring',
		'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
		'disabled:pointer-events-none disabled:opacity-50',
		'aria-invalid:border-destructive',
		'aria-invalid:ring-2 aria-invalid:ring-destructive/30',
		'[&_svg]:pointer-events-none [&_svg]:shrink-0',
		"[&_svg:not([class*='size-'])]:size-4",
	],
	{
		variants: {
			variant: {
				default: 'bg-primary text-primary-foreground hover:bg-primary/90',

				outline:
					'border-border-strong bg-transparent text-foreground hover:bg-accent aria-expanded:bg-accent',

				secondary:
					'bg-secondary text-secondary-foreground hover:bg-accent aria-expanded:bg-accent',

				ghost:
					'text-foreground hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent',

				destructive:
					'bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive',

				link: 'text-brand underline-offset-4 hover:underline',
			},

			size: {
				default: 'h-9 gap-2 px-3',
				xs: "h-6 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
				sm: 'h-8 gap-1.5 px-3',
				lg: 'h-10 gap-2 px-4',

				icon: 'size-9',
				'icon-xs': "size-6 [&_svg:not([class*='size-'])]:size-3",
				'icon-sm': 'size-8',
				'icon-lg': 'size-10',
			},
		},

		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
);

function Button({
	className,
	variant = 'default',
	size = 'default',
	...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
	return (
		<ButtonPrimitive
			data-slot="button"
			className={cn(buttonVariants({ variant, size }), className)}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
