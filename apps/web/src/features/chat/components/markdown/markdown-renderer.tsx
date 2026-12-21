'use client';

import {
	createContext,
	isValidElement,
	memo,
	useContext,
	type ReactNode,
} from 'react';

import ReactMarkdown, { type Components } from 'react-markdown';

import remarkGfm from 'remark-gfm';

import { CodeBlock } from './code/code-block';

import './markdown.css';

interface MarkdownRendererProps {
	content: string;
	isStreaming?: boolean;
}

interface MarkdownCodeElementProps {
	className?: string;
	children?: ReactNode;
}

const MarkdownStreamingContext = createContext(false);

const REMARK_PLUGINS = [remarkGfm];

function getTextContent(children: ReactNode): string {
	if (typeof children === 'string' || typeof children === 'number') {
		return String(children);
	}

	if (Array.isArray(children)) {
		return children.map(getTextContent).join('');
	}

	if (
		isValidElement<{
			children?: ReactNode;
		}>(children)
	) {
		return getTextContent(children.props.children);
	}

	return '';
}

const MarkdownPre: NonNullable<Components['pre']> = ({ children }) => {
	const isStreaming = useContext(MarkdownStreamingContext);

	if (isValidElement<MarkdownCodeElementProps>(children)) {
		const language = children.props.className?.match(
			/(?:^|\s)language-([^\s]+)/,
		)?.[1];

		const code = getTextContent(children.props.children).replace(/\n$/, '');

		return (
			<CodeBlock code={code} language={language} isStreaming={isStreaming} />
		);
	}

	return (
		<CodeBlock
			code={getTextContent(children).replace(/\n$/, '')}
			isStreaming={isStreaming}
		/>
	);
};

const MARKDOWN_COMPONENTS: Components = {
	pre: MarkdownPre,

	code: ({ children }) => (
		<code className="markdown-inline-code">{children}</code>
	),

	table: ({ children }) => (
		<div
			role="region"
			aria-label="Scrollable table"
			tabIndex={0}
			className="markdown-table-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
		>
			<table>{children}</table>
		</div>
	),

	a: ({ href, children }) => {
		if (!href) {
			return <span>{children}</span>;
		}

		const isExternal = /^https?:\/\//i.test(href);

		return (
			<a
				href={href}
				target={isExternal ? '_blank' : undefined}
				rel={isExternal ? 'noopener noreferrer' : undefined}
			>
				{children}
			</a>
		);
	},

	img: ({ alt }) => (
		<span className="text-sm text-muted-foreground">
			[Image: {alt || 'Image omitted'}]
		</span>
	),
};

export const MarkdownRenderer = memo(function MarkdownRenderer({
	content,
	isStreaming = false,
}: MarkdownRendererProps) {
	return (
		<MarkdownStreamingContext.Provider value={isStreaming}>
			<div className="markdown-content">
				<ReactMarkdown
					remarkPlugins={REMARK_PLUGINS}
					components={MARKDOWN_COMPONENTS}
					skipHtml
				>
					{content}
				</ReactMarkdown>
			</div>
		</MarkdownStreamingContext.Provider>
	);
});
