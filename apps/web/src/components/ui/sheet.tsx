'use client';

import * as React from 'react';

import { Dialog as SheetPrimitive } from '@base-ui/react/dialog';

import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function Sheet(props: SheetPrimitive.Root.Props) {
	return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger(props: SheetPrimitive.Trigger.Props) {
	return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose(props: SheetPrimitive.Close.Props) {
	return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

function SheetPortal(props: SheetPrimitive.Portal.Props) {
	return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
	return (
		<SheetPrimitive.Backdrop
			data-slot="sheet-overlay"
			className={cn(
				'fixed inset-0 z-50 bg-black/60',
				'supports-backdrop-filter:backdrop-blur-sm',

				'motion-safe:transition-opacity',
				'motion-safe:duration-150',

				'data-starting-style:opacity-0',
				'data-ending-style:opacity-0',

				className,
			)}
			{...props}
		/>
	);
}

interface SheetContentProps extends SheetPrimitive.Popup.Props {
	side?: 'top' | 'right' | 'bottom' | 'left';

	showCloseButton?: boolean;
}

function SheetContent({
	className,
	children,
	side = 'right',
	showCloseButton = true,
	...props
}: SheetContentProps) {
	return (
		<SheetPortal>
			<SheetOverlay />

			<SheetPrimitive.Popup
				data-slot="sheet-content"
				data-side={side}
				className={cn(
					'fixed z-50 flex min-h-0 min-w-0 flex-col',

					'max-h-dvh max-w-full',

					'overflow-hidden overscroll-contain',

					'bg-popover bg-clip-padding',
					'text-sm text-popover-foreground',
					'shadow-xl outline-none',

					'motion-safe:transition',
					'motion-safe:duration-200',
					'motion-safe:ease-in-out',

					'data-starting-style:opacity-0',
					'data-ending-style:opacity-0',

					// Left sheet
					'data-[side=left]:inset-y-0',
					'data-[side=left]:left-0',
					'data-[side=left]:h-dvh',
					'data-[side=left]:w-3/4',
					'data-[side=left]:border-r',
					'data-[side=left]:sm:max-w-sm',

					'motion-safe:data-[side=left]:data-starting-style:-translate-x-10',
					'motion-safe:data-[side=left]:data-ending-style:-translate-x-10',

					// Right sheet
					'data-[side=right]:inset-y-0',
					'data-[side=right]:right-0',
					'data-[side=right]:h-dvh',
					'data-[side=right]:w-3/4',
					'data-[side=right]:border-l',
					'data-[side=right]:sm:max-w-sm',

					'motion-safe:data-[side=right]:data-starting-style:translate-x-10',
					'motion-safe:data-[side=right]:data-ending-style:translate-x-10',

					// Top sheet
					'data-[side=top]:inset-x-0',
					'data-[side=top]:top-0',
					'data-[side=top]:h-auto',
					'data-[side=top]:border-b',

					'motion-safe:data-[side=top]:data-starting-style:-translate-y-10',
					'motion-safe:data-[side=top]:data-ending-style:-translate-y-10',

					// Bottom sheet
					'data-[side=bottom]:inset-x-0',
					'data-[side=bottom]:bottom-0',
					'data-[side=bottom]:h-auto',
					'data-[side=bottom]:border-t',

					'motion-safe:data-[side=bottom]:data-starting-style:translate-y-10',
					'motion-safe:data-[side=bottom]:data-ending-style:translate-y-10',

					className,
				)}
				{...props}
			>
				{children}

				{showCloseButton && (
					<SheetPrimitive.Close
						data-slot="sheet-close"
						render={
							<Button
								type="button"
								variant="ghost"
								size="icon"
								aria-label="Close panel"
								className="
									absolute right-2 top-2
									size-10 text-muted-foreground
									md:size-8
								"
							/>
						}
					>
						<X className="size-4" aria-hidden="true" />
					</SheetPrimitive.Close>
				)}
			</SheetPrimitive.Popup>
		</SheetPortal>
	);
}

function SheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="sheet-header"
			className={cn('flex shrink-0 flex-col gap-1.5 p-6', className)}
			{...props}
		/>
	);
}

function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="sheet-footer"
			className={cn(
				'mt-auto flex shrink-0 flex-col gap-2 p-6',
				'pb-[max(1.5rem,env(safe-area-inset-bottom))]',
				className,
			)}
			{...props}
		/>
	);
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
	return (
		<SheetPrimitive.Title
			data-slot="sheet-title"
			className={cn(
				'font-heading text-base font-medium text-foreground',
				className,
			)}
			{...props}
		/>
	);
}

function SheetDescription({
	className,
	...props
}: SheetPrimitive.Description.Props) {
	return (
		<SheetPrimitive.Description
			data-slot="sheet-description"
			className={cn('text-sm leading-relaxed text-muted-foreground', className)}
			{...props}
		/>
	);
}

export {
	Sheet,
	SheetTrigger,
	SheetClose,
	SheetContent,
	SheetHeader,
	SheetFooter,
	SheetTitle,
	SheetDescription,
};
