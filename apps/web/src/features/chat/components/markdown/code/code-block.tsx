'use client';

import { AlertCircle, Check, Copy, FileCode2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { CodeHighlight } from './code-highlight';
import { getLanguageLabel, normalizeLanguage } from './code-language';
import { useCopyToClipboard } from '@/features/chat/hooks/use-copy-to-clipboard';

interface CodeBlockProps {
	code: string;
	language?: string;
	isStreaming?: boolean;
}

export function CodeBlock({
	code,
	language,
	isStreaming = false,
}: CodeBlockProps) {
	const { copy, isCopied, hasError } = useCopyToClipboard();

	const normalizedLanguage = normalizeLanguage(language);
	const languageLabel = getLanguageLabel(language);

	return (
		<div className="my-4 min-w-0 max-w-full overflow-hidden rounded-xl border border-border bg-(--code-background) text-(--code-foreground)">
			<div className="flex min-h-10 items-center justify-between gap-3 border-b border-border bg-surface px-3 py-1">
				<div className="flex min-w-0 items-center gap-2 text-muted-foreground">
					<FileCode2 className="size-3.5 shrink-0" aria-hidden="true" />

					<span className="truncate text-xs font-medium">{languageLabel}</span>
				</div>

				<Button
					type="button"
					variant="ghost"
					size="sm"
					className={cn(
						'h-7 shrink-0 gap-1.5 px-2 text-xs',
						'text-muted-foreground hover:text-foreground',
						isCopied && 'text-brand',
						hasError && 'text-destructive',
					)}
					onClick={() => void copy(code)}
					disabled={!code.length}
					aria-label={isCopied ? 'Code copied' : 'Copy code'}
				>
					{hasError ? (
						<AlertCircle className="size-3.5" aria-hidden="true" />
					) : isCopied ? (
						<Check className="size-3.5" aria-hidden="true" />
					) : (
						<Copy className="size-3.5" aria-hidden="true" />
					)}

					{hasError ? 'Copy failed' : isCopied ? 'Copied' : 'Copy'}
				</Button>
			</div>

			<div
				role="region"
				aria-label={`${languageLabel} code`}
				tabIndex={0}
				className="markdown-code-content min-w-0 overflow-x-auto p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
			>
				<CodeHighlight
					code={code}
					language={normalizedLanguage}
					isStreaming={isStreaming}
				/>
			</div>

			<span role="status" className="sr-only">
				{isCopied
					? 'Code copied to clipboard.'
					: hasError
						? 'Unable to copy code.'
						: ''}
			</span>
		</div>
	);
}
