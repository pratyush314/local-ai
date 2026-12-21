'use client';

import { useMemo, useState } from 'react';

import type { Project } from '@local-ai/contracts/project';

export type ProjectSortMode = 'recent' | 'oldest' | 'name-asc' | 'name-desc';

export function useProjectFilters(projects: Project[]) {
	const [search, setSearch] = useState('');

	const [sortBy, setSortBy] = useState<ProjectSortMode>('recent');

	const filteredProjects = useMemo(() => {
		const normalizedSearch = search.trim().toLocaleLowerCase();

		const result = projects.filter((project) =>
			project.name.toLocaleLowerCase().includes(normalizedSearch),
		);

		result.sort((first, second) => {
			switch (sortBy) {
				case 'name-asc':
					return first.name.localeCompare(second.name);

				case 'name-desc':
					return second.name.localeCompare(first.name);

				case 'oldest':
					return (
						new Date(first.createdAt).getTime() -
						new Date(second.createdAt).getTime()
					);

				case 'recent':
				default:
					return (
						new Date(second.updatedAt).getTime() -
						new Date(first.updatedAt).getTime()
					);
			}
		});

		return result;
	}, [projects, search, sortBy]);

	const clearSearch = () => setSearch('');

	return {
		search,
		setSearch,
		sortBy,
		setSortBy,
		filteredProjects,
		clearSearch,
		hasSearch: search.trim().length > 0,
	};
}
