const LANGUAGE_ALIASES: Record<string, string> = {
	js: 'javascript',
	ts: 'typescript',
	py: 'python',
	rb: 'ruby',
	rs: 'rust',
	cs: 'csharp',
	'c#': 'csharp',
	'c++': 'cpp',
	sh: 'shellscript',
	bash: 'shellscript',
	zsh: 'shellscript',
	shell: 'shellscript',
	yml: 'yaml',
	md: 'markdown',
	txt: 'text',
	plaintext: 'text',
	plain: 'text',
	dockerfile: 'docker',
};

const LANGUAGE_LABELS: Record<string, string> = {
	text: 'Plain text',
	javascript: 'JavaScript',
	typescript: 'TypeScript',
	jsx: 'JSX',
	tsx: 'TSX',
	python: 'Python',
	ruby: 'Ruby',
	rust: 'Rust',
	go: 'Go',
	java: 'Java',
	c: 'C',
	cpp: 'C++',
	csharp: 'C#',
	html: 'HTML',
	css: 'CSS',
	scss: 'SCSS',
	json: 'JSON',
	jsonc: 'JSONC',
	yaml: 'YAML',
	sql: 'SQL',
	shellscript: 'Shell',
	markdown: 'Markdown',
	docker: 'Dockerfile',
	diff: 'Diff',
	xml: 'XML',
};

export function normalizeLanguage(language?: string): string {
	const normalized = language?.trim().toLowerCase() || 'text';

	return Object.hasOwn(LANGUAGE_ALIASES, normalized)
		? LANGUAGE_ALIASES[normalized]
		: normalized;
}

export function getLanguageLabel(language?: string): string {
	const normalized = normalizeLanguage(language);

	return Object.hasOwn(LANGUAGE_LABELS, normalized)
		? LANGUAGE_LABELS[normalized]
		: normalized;
}
