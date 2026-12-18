import { FEATURED_REPOSITORIES } from "@/constants/config";
import type { Project } from "@/contexts/projects-context";
import type { RepoSnapshot } from "@/data/github-repos";

const GITHUB_USERNAME = "bernardopg";
const FEATURED_ORDER = new Map(
  FEATURED_REPOSITORIES.map((repo, index) => [repo, index])
);

/** Ordena destaques primeiro (na ordem da curadoria), depois por estrelas. */
export const buildProjects = (repos: RepoSnapshot[]): Project[] => {
  const mapped: Project[] = repos
    .filter((repo) => repo.name !== GITHUB_USERNAME)
    .map((repo) => ({
      title: repo.name,
      description: repo.description,
      technologies: repo.topics,
      githubUrl: repo.htmlUrl,
      featured:
        repo.topics.includes("featured") ||
        FEATURED_REPOSITORIES.includes(
          repo.name as (typeof FEATURED_REPOSITORIES)[number]
        ),
      stars: repo.stars,
      language: repo.language,
      archived: repo.archived,
    }));

  return mapped.sort((a, b) => {
    // Arquivados por último: continuam acessíveis, mas não competem com o que está ativo.
    if (a.archived !== b.archived) return a.archived ? 1 : -1;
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
