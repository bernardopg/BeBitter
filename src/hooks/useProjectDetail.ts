import { findRepo, type RepoSnapshot } from "@/data/github-repos";
import { sanitizeReadmeHtml } from "@/utils/security";
import { useQuery } from "@tanstack/react-query";

/**
 * Metadados vêm do snapshot do build (síncronos, iguais no pré-render e na
 * hidratação). O README é um arquivo estático gerado no mesmo build e só é
 * buscado no browser: no pré-render e no primeiro render do cliente a seção
 * mostra o mesmo placeholder, então a hidratação não diverge.
 */
const fetchReadme = async (name: string): Promise<string> => {
  const response = await fetch(`/data/readme/${encodeURIComponent(name)}.html`, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`README indisponível (${response.status})`);
  return sanitizeReadmeHtml(await response.text());
};

export const useProjectDetail = (slug: string | undefined) => {
  const project: RepoSnapshot | undefined = findRepo(slug);
  const readme = useQuery({
    queryKey: ["project-readme", project?.name],
    queryFn: () => fetchReadme(project!.name),
    enabled: Boolean(project?.hasReadme),
    staleTime: Infinity,
    retry: 1,
  });
  return { project, readme };
};
