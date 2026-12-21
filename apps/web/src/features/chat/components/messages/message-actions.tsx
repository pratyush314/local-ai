'use client';

import { AlertCircle, Check, Copy, Pencil, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useCopyToClipboard } from '../../hooks/use-copy-to-clipboard';

interface MessageActionsProps {
	content: string;
	onEdit?: () => void;
	onRegenerate?: () => void;
	disabled?: boolean;
	className?: string;
}

const actionClassName = 'size-8 text-muted-foreground hover:text-foreground';

export function MessageActions({
	content,
	onEdit,
	onRegenerate,
	disabled = false,
	className,
}: MessageActionsProps) {
	const { copy, isCopied, hasError } = useCopyToClipboard();

	return (
		<div
			role="group"
			aria-label="Message actions"
			className={cn(
				'flex min-h-8 items-center gap-0.5',
				'transition-opacity duration-150',
				'[@media(hover:hover)_and_(pointer:fine)]:opacity-0',
				'group-hover:opacity-100',
				'group-focus-within:opacity-100',
				className,
			)}
		>
			{content.length > 0 && (
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					className={cn(
						actionClassName,
						isCopied && 'text-brand',
						hasError && 'text-destructive',
					)}
					onClick={() => void copy(content)}
					aria-label={isCopied ? 'Message copied' : 'Copy message'}
					title={
						hasError
							? 'Unable to copy message'
							: isCopied
								? 'Copied'
								: 'Copy message'
					}
				>
					{hasError ? (
						<AlertCircle className="size-4" aria-hidden="true" />
					) : isCopied ? (
						<Check className="size-4" aria-hidden="true" />
					) : (
						<Copy className="size-4" aria-hidden="true" />
					)}
				</Button>
			)}

			{onEdit && (
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					className={actionClassName}
					onClick={onEdit}
					disabled={disabled}
					aria-label="Edit message"
					title="Edit message"
				>
					<Pencil className="size-4" aria-hidden="true" />
				</Button>
			)}

			{onRegenerate && (
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					className={actionClassName}
					onClick={onRegenerate}
					disabled={disabled}
					aria-label="Regenerate response"
					title="Regenerate response"
				>
					<RefreshCw className="size-4" aria-hidden="true" />
				</Button>
			)}

			<span role="status" className="sr-only">
				{isCopied
					? 'Message copied to clipboard.'
					: hasError
						? 'Unable to copy message.'
						: ''}
			</span>

			{hasError && (
				<span className="text-xs text-destructive">Copy failed</span>
			)}
		</div>
	);
}
