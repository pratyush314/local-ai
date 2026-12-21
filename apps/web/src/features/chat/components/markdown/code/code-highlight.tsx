'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';

import { normalizeLanguage } from './code-language';

interface CodeHighlightProps {
	code: string;
	language: string;
	isStreaming?: boolean;
}

interface HighlightResult {
	code: string;
	language: string;
	theme: string;
	html: string | null;
}

const MAX_HIGHLIGHT_LENGTH = 30_000;

export function CodeHighlight({
	code,
	language,
	isStreaming = false,
}: CodeHighlightProps) {
	const { resolvedTheme } = useTheme();

	const normalizedLanguage = normalizeLanguage(language);

	const theme = resolvedTheme === 'dark' ? 'github-dark' : 'github-light';

	const [result, setResult] = useState<HighlightResult | null>(null);

	const shouldHighlight =
		!isStreaming &&
		Boolean(resolvedTheme) &&
		normalizedLanguage !== 'text' &&
		code.length > 0 &&
		code.length <= MAX_HIGHLIGHT_LENGTH;

	useEffect(() => {
		if (!shouldHighlight) {
			return;
		}

		let cancelled = false;

		const highlight = async () => {
			let html: string | null = null;

			try {
				const { codeToHtml } = await import('shiki');

				if (cancelled) {
					return;
				}

				html = await codeToHtml(code, {
					lang: normalizedLanguage,
					theme,
				});
			} catch {
				// Unsupported languages and highlighting failures
				// fall back to readable plain code.
			}

			if (!cancelled) {
				setResult({
					code,
					language: normalizedLanguage,
					theme,
					html,
				});
			}
		};

		void highlight();

		return () => {
			cancelled = true;
		};
	}, [code, normalizedLanguage, theme, shouldHighlight]);

	const currentHtml =
		shouldHighlight &&
		result?.code === code &&
		result.language === normalizedLanguage &&
		result.theme === theme
			? result.html
			: null;

	if (!currentHtml) {
		return (
			<pre className="min-w-max">
				<code>{code}</code>
			</pre>
		);
	}

	return (
		<div
			className="min-w-max"
			dangerouslySetInnerHTML={{
				__html: currentHtml,
			}}
		/>
	);
}
