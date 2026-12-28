'use client';

import * as React from 'react';

import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function AlertDialog(props: AlertDialogPrimitive.Root.Props) {
	return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />;
}

function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props) {
	return (
		<AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
	);
}

function AlertDialogPortal(props: AlertDialogPrimitive.Portal.Props) {
	return (
		<AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
	);
}

function AlertDialogOverlay({
	className,
	...props
}: AlertDialogPrimitive.Backdrop.Props) {
	return (
		<AlertDialogPrimitive.Backdrop
			data-slot="alert-dialog-overlay"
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

interface AlertDialogContentProps extends AlertDialogPrimitive.Popup.Props {
	size?: 'default' | 'sm';
}

function AlertDialogContent({
	className,
	size = 'default',
	...props
}: AlertDialogContentProps) {
	return (
		<AlertDialogPortal>
			<AlertDialogOverlay />

			<AlertDialogPrimitive.Popup
				data-slot="alert-dialog-content"
				data-size={size}
				className={cn(
					'group/alert-dialog-content',

					'fixed left-1/2 top-1/2 z-50',

					'grid min-w-0 gap-5',

					'w-[calc(100%-1.5rem)]',
					'sm:w-[calc(100%-2rem)]',

					'max-h-[calc(100dvh-1.5rem)]',
					'sm:max-h-[calc(100dvh-2rem)]',

					'data-[size=default]:max-w-md',
					'data-[size=sm]:max-w-xs',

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
			/>
		</AlertDialogPortal>
	);
}

function AlertDialogHeader({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="alert-dialog-header"
			className={cn(
				'flex min-w-0 flex-col items-start gap-2',
				'text-left',
				className,
			)}
			{...props}
		/>
	);
}

function AlertDialogFooter({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="alert-dialog-footer"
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

function AlertDialogMedia({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="alert-dialog-media"
			className={cn(
				'mb-1 inline-flex size-12 shrink-0',
				'items-center justify-center',
				'rounded-xl bg-muted',
				" *:[svg:not([class*='size-'])]:size-6",
				className,
			)}
			{...props}
		/>
	);
}

function AlertDialogTitle({
	className,
	...props
}: AlertDialogPrimitive.Title.Props) {
	return (
		<AlertDialogPrimitive.Title
			data-slot="alert-dialog-title"
			className={cn(
				'wrap-anywhere font-heading',
				'text-lg font-semibold tracking-tight',
				className,
			)}
			{...props}
		/>
	);
}

function AlertDialogDescription({
	className,
	...props
}: AlertDialogPrimitive.Description.Props) {
	return (
		<AlertDialogPrimitive.Description
			data-slot="alert-dialog-description"
			className={cn(
				'wrap-anywhere text-sm leading-relaxed',
				'text-muted-foreground',

				'*:[a]:underline',
				'*:[a]:underline-offset-3',
				'*:[a]:hover:text-foreground',

				className,
			)}
			{...props}
		/>
	);
}

function AlertDialogAction({
	className,
	...props
}: React.ComponentProps<typeof Button>) {
	return (
		<Button
			type="button"
			data-slot="alert-dialog-action"
			className={cn(className)}
			{...props}
		/>
	);
}

function AlertDialogCancel({
	className,
	variant = 'outline',
	size = 'default',
	...props
}: AlertDialogPrimitive.Close.Props &
	Pick<React.ComponentProps<typeof Button>, 'variant' | 'size'>) {
	return (
		<AlertDialogPrimitive.Close
			data-slot="alert-dialog-cancel"
			className={cn(className)}
			render={<Button type="button" variant={variant} size={size} />}
			{...props}
		/>
	);
}

export {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogMedia,
	AlertDialogOverlay,
	AlertDialogPortal,
	AlertDialogTitle,
	AlertDialogTrigger,
};
