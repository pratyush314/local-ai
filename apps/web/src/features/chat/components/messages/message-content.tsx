'use client';

import { memo } from 'react';

import { MarkdownRenderer } from '../markdown/markdown-renderer';

interface MessageContentProps {
	content: string;
	isStreaming?: boolean;
}

export const MessageContent = memo(function MessageContent({
	content,
	isStreaming = false,
}: MessageContentProps) {
	return (
		<div className="min-w-0">
			<MarkdownRenderer content={content} isStreaming={isStreaming} />

			{isStreaming && (
				<div className="mt-2 flex items-center" aria-hidden="true">
					<span className="inline-block h-4 w-1.5 animate-pulse rounded-sm bg-brand motion-reduce:animate-none" />
				</div>
			)}
		</div>
	);
});
