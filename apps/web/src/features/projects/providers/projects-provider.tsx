'use client';

import { createContext, useContext, type ReactNode } from 'react';

import { useProjects } from '../hooks/use-projects';
import { useProjectActions } from '../hooks/use-project-actions';

type ProjectsContextValue = ReturnType<typeof useProjects> &
	ReturnType<typeof useProjectActions>;

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

interface ProjectsProviderProps {
	children: ReactNode;
}

export function ProjectsProvider({ children }: ProjectsProviderProps) {
	const projects = useProjects();
	const actions = useProjectActions();

	return (
		<ProjectsContext.Provider
			value={{
				...projects,
				...actions,
			}}
		>
			{children}
		</ProjectsContext.Provider>
	);
}

export function useProjectsContext() {
	const context = useContext(ProjectsContext);

	if (!context) {
		throw new Error('useProjectsContext must be used within ProjectsProvider');
	}

	return context;
}
