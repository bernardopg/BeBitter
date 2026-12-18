import { createContext, useContext, useEffect } from "react";

export interface Project {
  title: string;
  description: string | null;
  technologies: string[];
  githubUrl: string;
  featured: boolean;
  stars: number;
}

export interface ProjectsContextType {
  projects: Project[];
  featuredProjects: Project[];
  totalStars: number;
  projectsLoading: boolean;
  projectsError: string | null;
  techStack: string[];
  /** Liga a busca na API do GitHub; só quem exibe projetos chama. */
  requestProjects: () => void;
}

export const ProjectsContext = createContext<ProjectsContextType | undefined>(
  undefined,
);

export function useProjects() {
  const context = useContext(ProjectsContext);
  const requestProjects = context?.requestProjects;

  // A API pública do GitHub limita 60 requisições/h por IP sem token. Buscar
  // em toda página (blog incluído) esgotava a cota e a seção de projetos
  // passava a mostrar erro 403 para quem navegava pelo site.
  useEffect(() => {
    requestProjects?.();
  }, [requestProjects]);

  if (context === undefined) {
    throw new Error("useProjects must be used within a ProjectsProvider");
  }

  return context;
}
