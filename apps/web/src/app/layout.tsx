import type { Metadata, Viewport } from 'next';

import { Inter, JetBrains_Mono, Source_Serif_4 } from 'next/font/google';

import '@/app/globals.css';

import { AppProviders } from '@/providers/app-providers';

const uiFont = Inter({
	variable: '--font-ui',
	subsets: ['latin'],
	display: 'swap',
});

const editorialFont = Source_Serif_4({
	variable: '--font-editorial',
	subsets: ['latin'],
	display: 'swap',
	weight: ['400', '500', '600'],
	preload: false,
});

const codeFont = JetBrains_Mono({
	variable: '--font-code',
	subsets: ['latin'],
	display: 'swap',
});

export const metadata: Metadata = {
	title: 'Local AI',
	description: 'A private, local-first AI assistant.',
};

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	viewportFit: 'cover',
	interactiveWidget: 'resizes-content',
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang="en"
			suppressHydrationWarning
			className={`${uiFont.variable} ${editorialFont.variable} ${codeFont.variable}`}
		>
			<body className="min-h-svh bg-background font-sans text-foreground antialiased">
				<AppProviders>{children}</AppProviders>
			</body>
		</html>
	);
}
