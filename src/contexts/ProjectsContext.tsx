import { FEATURED_REPOSITORIES } from "@/constants/config";
import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useCallback, useState } from "react";
import {
  Project,
  ProjectsContext,
  type ProjectsContextType,
} from "@/contexts/projects-context";

interface GitHubRepository {
  fork: boolean;
  name: string;
  description: string | null;
  topics?: string[];
  html_url: string;
  stargazers_count: number;
}

const GITHUB_USERNAME = "bernardopg";
const FEATURED_ORDER = new Map(
  FEATURED_REPOSITORIES.map((repo, index) => [repo, index])
);

const GITHUB_TOKEN = import.meta.env.VITE_GITHUB_TOKEN as string | undefined;

const fetchRepos = async (): Promise<Project[]> => {
  const response = await fetch(
    `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`,
    {
      headers: {
        Accept: "application/vnd.github.v3+json",
        ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(10_000),
    }
  );

  if (!response.ok) {
    throw new Error(`GitHub API retornou status ${response.status}`);
  }

  const data: GitHubRepository[] = await response.json();

  const mapped: Project[] = data
    .filter((repo) => !repo.fork)
    .filter((repo) => repo.name !== GITHUB_USERNAME)
    .map((repo) => ({
      title: repo.name,
      description: repo.description,
      technologies: repo.topics ?? [],
      githubUrl: repo.html_url,
      featured:
        (repo.topics?.includes("featured") ?? false) ||
        FEATURED_REPOSITORIES.includes(
          repo.name as (typeof FEATURED_REPOSITORIES)[number]
        ),
      stars: repo.stargazers_count,
    }));

  return mapped.sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;

    const aOrder = FEATURED_ORDER.get(
      a.title as (typeof FEATURED_REPOSITORIES)[number]
    );
    const bOrder = FEATURED_ORDER.get(
      b.title as (typeof FEATURED_REPOSITORIES)[number]
    );

    if (aOrder !== undefined && bOrder !== undefined) return aOrder - bOrder;
    if (aOrder !== undefined) return -1;
    if (bOrder !== undefined) return 1;

    return b.stars - a.stars;
  });
};

export const ProjectsProvider = ({ children }: { children: ReactNode }) => {
  const [requested, setRequested] = useState(false);
  const requestProjects = useCallback(() => setRequested(true), []);
  const {
    data: projects = [],
    isPending: projectsLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["github-projects", GITHUB_USERNAME],
    queryFn: fetchRepos,
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
    retry: 0,
    enabled: requested,
  });

  const projectsError = isError
    ? error instanceof Error
      ? error.message
      : "Não foi possível carregar os projetos."
    : null;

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
    requestProjects,
  };

  return (
    <ProjectsContext.Provider value={value}>
      {children}
    </ProjectsContext.Provider>
  );
};
