#!/usr/bin/env tsx
/**
 * Snapshot dos repositórios públicos do GitHub, gerado antes de cada build.
 *
 * As páginas /projects/<repo> eram resolvidas em runtime pela API do GitHub:
 * só os 8 destaques viravam HTML, o resto caía num app-shell que respondia 200
 * para qualquer URL (soft 404), e cada visita gastava a cota anônima de 60
 * requisições/h por IP. Com o snapshot, toda página de projeto é pré-renderizada
 * no build, URL desconhecida vira 404 de verdade e o browser não chama a API.
 *
 * Saídas (ambas fora do git):
 *   src/generated/github-repos.json   metadados, entram no bundle
 *   public/data/readme/<repo>.html    README renderizado pelo GitHub, carregado
 *                                     sob demanda na página do projeto
 *
 * Sem rede ou com a API limitando, mantém o snapshot anterior se existir. No
 * CI, sem snapshot nenhum, falha: publicar o site sem projetos seria pior.
 * Defina GITHUB_TOKEN (o CI passa o token do workflow) para não depender da
 * cota anônima.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { CONFIG } from "../src/constants/config";
import type { RepoSnapshot } from "../src/data/github-repos";
import { resolveReadmeUrls } from "../src/utils/readme-urls";
import { sanitizeExternalUrl } from "../src/utils/security";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "src/generated/github-repos.json");
const README_DIR = path.join(ROOT, "public/data/readme");
const USER = CONFIG.GITHUB_USERNAME;
const API = "https://api.github.com";
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

interface GitHubRepo {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  topics?: string[];
  created_at: string;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  license: { name: string } | null;
  fork: boolean;
  private: boolean;
  archived: boolean;
}

function headers(accept = "application/vnd.github+json"): HeadersInit {
  return {
    Accept: accept,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "bebitter-build",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function get(url: string, accept?: string): Promise<Response> {
  const response = await fetch(url, { headers: headers(accept), signal: AbortSignal.timeout(20_000) });
  if (response.status === 403 || response.status === 429) {
    throw new Error(`GitHub API limit (${response.status}) em ${url}`);
  }
  return response;
}

async function fetchRepos(): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  for (let page = 1; ; page++) {
    const response = await get(`${API}/users/${USER}/repos?type=owner&sort=updated&per_page=100&page=${page}`);
    if (!response.ok) throw new Error(`GitHub API ${response.status} ao listar repositórios`);
    const batch = (await response.json()) as GitHubRepo[];
    repos.push(...batch);
    if (batch.length < 100) return repos;
  }
}

async function fetchReadme(repo: GitHubRepo): Promise<string | null> {
  const response = await get(`${API}/repos/${repo.full_name}/readme`, "application/vnd.github.html");
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub API ${response.status} no README de ${repo.name}`);
  return resolveReadmeUrls(await response.text(), USER, repo.name, repo.default_branch);
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await fn(items[index]);
      }
    }),
  );
  return results;
}

async function main() {
  const repos = (await fetchRepos()).filter((r) => !r.fork && !r.private && r.name !== USER);
  const readmes = await mapLimit(repos, 6, fetchReadme);

  const snapshot: RepoSnapshot[] = repos.map((repo, i) => ({
    name: repo.name,
    description: repo.description,
    htmlUrl: sanitizeExternalUrl(repo.html_url, `https://github.com/${repo.full_name}`)!,
    homepage: sanitizeExternalUrl(repo.homepage),
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    openIssues: repo.open_issues_count,
    language: repo.language,
    topics: repo.topics ?? [],
    createdAt: repo.created_at,
    updatedAt: repo.updated_at,
    pushedAt: repo.pushed_at,
    license: repo.license?.name ?? null,
    archived: repo.archived,
    hasReadme: readmes[i] !== null,
  }));

  rmSync(README_DIR, { recursive: true, force: true });
  mkdirSync(README_DIR, { recursive: true });
  repos.forEach((repo, i) => {
    const html = readmes[i];
    if (html !== null) writeFileSync(path.join(README_DIR, `${repo.name}.html`), html);
  });
  mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  writeFileSync(DATA_FILE, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`✅ ${snapshot.length} repositórios, ${readmes.filter(Boolean).length} READMEs`);
}

main().catch((error) => {
  const hasSnapshot =
    existsSync(DATA_FILE) && existsSync(README_DIR) && readdirSync(README_DIR).length > 0;
  if (hasSnapshot && !process.env.CI) {
    console.warn(`⚠ ${error instanceof Error ? error.message : error}. Mantendo o snapshot anterior.`);
    return;
  }
  console.error("❌", error);
  process.exit(1);
});
