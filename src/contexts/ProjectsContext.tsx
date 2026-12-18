import { buildProjects } from "@/contexts/build-projects";
import { githubRepos } from "@/data/github-repos";
import { type ReactNode, useMemo } from "react";
import {
  ProjectsContext,
  type ProjectsContextType,
} from "@/contexts/projects-context";

// O snapshot é gerado no build (scripts/fetch-github-data.ts): o browser não
// chama a API do GitHub, e pré-render e hidratação veem os mesmos dados.
export const ProjectsProvider = ({ children }: { children: ReactNode }) => {
  const projects = useMemo(() => buildProjects(githubRepos), []);
  const projectsLoading = false;
  const projectsError =
    projects.length === 0 ? "Não foi possível carregar os projetos." : null;

  const featuredFromApi = projects.filter((p) => p.featured);
  const featuredProjects =
    featuredFromApi.length > 0 ? featuredFromApi : projects.slice(0, 6);

  const totalStars = projects.reduce((acc, p) => acc + p.stars, 0);

  const techStack = Array.from(
    new Set(projects.flatMap((p) => p.technologies))
  ).sort();

  const value: ProjectsContextType = {
    projects,
    featuredProjects,
    totalStars,
    projectsLoading,
    projectsError,
    techStack,
  };

  return (
    <ProjectsContext.Provider value={value}>
      {children}
    </ProjectsContext.Provider>
  );
};
