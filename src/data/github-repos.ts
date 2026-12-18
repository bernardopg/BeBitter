/**
 * Repositórios públicos do GitHub, congelados no build por
 * scripts/fetch-github-data.ts. Num checkout sem build (lint, typecheck,
 * testes) o arquivo não existe e a lista fica vazia.
 */
export interface RepoSnapshot {
  name: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  language: string | null;
  topics: string[];
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  license: string | null;
  archived: boolean;
  hasReadme: boolean;
}

const files = import.meta.glob<RepoSnapshot[]>("../generated/github-repos.json", {
  eager: true,
  import: "default",
});

export const githubRepos: RepoSnapshot[] = Object.values(files)[0] ?? [];

export const findRepo = (name: string | undefined): RepoSnapshot | undefined =>
  name ? githubRepos.find((repo) => repo.name === name) : undefined;
