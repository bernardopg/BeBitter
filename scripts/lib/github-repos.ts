import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { RepoSnapshot } from "../../src/data/github-repos";

const DATA_FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../src/generated/github-repos.json",
);

/** Snapshot gerado por fetch-github-data.ts; os scripts rodam fora do Vite. */
export function loadGithubRepos(): RepoSnapshot[] {
  if (!existsSync(DATA_FILE)) {
    throw new Error("src/generated/github-repos.json ausente: rode `pnpm data:gen` antes");
  }
  return JSON.parse(readFileSync(DATA_FILE, "utf-8")) as RepoSnapshot[];
}
