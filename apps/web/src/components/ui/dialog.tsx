'use client';

import * as React from 'react';

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';

import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function Dialog(props: DialogPrimitive.Root.Props) {
	return <DialogPrimitive.Root {...props} />;
}

function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
	return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
	return <DialogPrimitive.Portal {...props} />;
}

function DialogClose(props: DialogPrimitive.Close.Props) {
	return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({
	className,
	...props
}: DialogPrimitive.Backdrop.Props) {
	return (
		<DialogPrimitive.Backdrop
			data-slot="dialog-overlay"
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

interface DialogContentProps extends DialogPrimitive.Popup.Props {
	showCloseButton?: boolean;
}

function DialogContent({
	className,
	children,
	showCloseButton = true,
	...props
}: DialogContentProps) {
	return (
		<DialogPortal>
			<DialogOverlay />

			<DialogPrimitive.Popup
				data-slot="dialog-content"
				className={cn(
					'fixed left-1/2 top-1/2 z-50',

					'grid min-w-0 gap-5',

					'w-[calc(100%-1.5rem)] max-w-md',
					'sm:w-[calc(100%-2rem)]',

					'max-h-[calc(100dvh-1.5rem)]',
					'sm:max-h-[calc(100dvh-2rem)]',

					'-translate-x-1/2 -translate-y-1/2',

					'overflow-y-auto overflow-x-hidden',
					'overscroll-contain',

					'rounded-2xl border border-border',
					'bg-popover p-4 sm:p-6',
					'text-popover-foreground',

					'shadow-xl outline-none',

					'motion-safe:transition',
					'motion-safe:duration-150',

					'data-starting-style:opacity-0',
					'data-ending-style:opacity-0',

					'motion-safe:data-starting-style:scale-95',
					'motion-safe:data-ending-style:scale-95',

					className,
				)}
				{...props}
			>
				{children}

				{showCloseButton && (
					<DialogPrimitive.Close
						render={
							<Button
								type="button"
								variant="ghost"
								size="icon"
								aria-label="Close dialog"
								className="
									absolute right-2 top-2
									size-10 text-muted-foreground
									sm:right-3 sm:top-3 sm:size-8
								"
							/>
						}
					>
						<X className="size-4" aria-hidden="true" />
					</DialogPrimitive.Close>
				)}
			</DialogPrimitive.Popup>
		</DialogPortal>
	);
}

function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="dialog-header"
			className={cn('flex min-w-0 flex-col gap-2 pr-9', className)}
			{...props}
		/>
	);
}

function DialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="dialog-footer"
			className={cn(
				'flex flex-col-reverse gap-2',
				'sm:flex-row sm:justify-end',

				'[&>button]:min-h-11',
				'sm:[&>button]:min-h-9',

				className,
			)}
			{...props}
		/>
	);
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
	return (
		<DialogPrimitive.Title
			data-slot="dialog-title"
			className={cn(
				'wrap-anywhere text-lg font-semibold',
				'tracking-tight sm:text-xl',
				className,
			)}
			{...props}
		/>
	);
}

function DialogDescription({
	className,
	...props
}: DialogPrimitive.Description.Props) {
	return (
		<DialogPrimitive.Description
			data-slot="dialog-description"
			className={cn(
				'wrap-anywhere text-sm leading-relaxed',
				'text-muted-foreground',
				className,
			)}
			{...props}
		/>
	);
}

export {
	Dialog,
	DialogTrigger,
	DialogPortal,
	DialogClose,
	DialogOverlay,
	DialogContent,
	DialogHeader,
	DialogFooter,
	DialogTitle,
	DialogDescription,
};
