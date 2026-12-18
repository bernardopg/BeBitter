import SEOHead from "@/components/SEOHead";
import StructuredData from "@/components/StructuredData";
import { GitHubIcon } from "@/components/icons/social-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LANG_COLOR } from "@/constants/language-colors";
import { useProjects } from "@/contexts/projects-context";
import { useProjectDetail } from "@/hooks/useProjectDetail";
import { useLanguage } from "@/hooks/useLanguage";
import { m as motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  FolderOpen,
  GitFork,
  Star,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import NotFoundPage from "@/pages/NotFound";
import { useReveal } from "@/hooks/useReveal";

const formatDate = (iso: string, language: string) => {
  return new Date(iso).toLocaleDateString(language === "pt" ? "pt-BR" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Estilos aplicados ao HTML renderizado pelo GitHub API.
// O GitHub retorna HTML com URLs absolutas, emojis e imagens já resolvidos.
const README_PROSE_STYLES = [
  "text-sm leading-relaxed text-muted-foreground",
  // Headings
  "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-foreground [&_h1]:mt-6 [&_h1]:mb-3 [&_h1]:pb-2 [&_h1]:border-b",
  "[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:pb-1 [&_h2]:border-b",
  "[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:mt-4 [&_h3]:mb-2",
  "[&_h4]:font-semibold [&_h4]:text-foreground [&_h4]:mt-3 [&_h4]:mb-1",
  // Paragraphs
  "[&_p]:mb-3 [&_p]:leading-relaxed",
  // Lists
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ul]:space-y-1",
  "[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_ol]:space-y-1",
  "[&_li]:leading-relaxed",
  // Code
  "[&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_code]:font-mono [&_code]:text-foreground",
  "[&_pre]:bg-muted [&_pre]:p-4 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_pre]:mb-4 [&_pre]:text-xs",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-xs",
  // Links
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-primary/80",
  // Blockquote
  "[&_blockquote]:border-l-4 [&_blockquote]:border-primary/30 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_blockquote]:my-3",
  // Tables
  "[&_table]:w-full [&_table]:text-xs [&_table]:mb-4 [&_table]:border-collapse",
  "[&_th]:text-left [&_th]:font-semibold [&_th]:p-2 [&_th]:border [&_th]:border-muted [&_th]:bg-muted/30",
  "[&_td]:p-2 [&_td]:border [&_td]:border-muted",
  "[&_tr:nth-child(even)]:bg-muted/10",
  // Horizontal rule
  "[&_hr]:border-muted [&_hr]:my-6",
  // Images — absolutas graças ao GitHub HTML renderer
  // Inline para badges (shields) ficarem lado a lado; imagens grandes ocupam a linha.
  "[&_img]:inline-block [&_img]:max-w-full [&_img]:h-auto [&_img]:align-middle [&_img]:my-1",
  "[&_[align=center]]:text-center [&_p:has(>img:only-child)_img]:rounded-lg",
  // Details/summary
  "[&_details]:my-3 [&_summary]:cursor-pointer [&_summary]:font-medium",
  // Alerts (GitHub markdown alerts)
  "[&_.markdown-alert]:rounded-lg [&_.markdown-alert]:p-4 [&_.markdown-alert]:mb-4 [&_.markdown-alert]:border",
].join(" ");

const ProjectDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { t, language } = useLanguage();
  const { project, readme } = useProjectDetail(slug);
  const { projects } = useProjects();

  const [readmeExpanded, setReadmeExpanded] = useState(false);
  const [readmeRef, readmeInView] = useReveal();
  const [relatedRef, relatedInView] = useReveal();

  // Fora do snapshot do build não existe página: o servidor já responde 404
  // para essas URLs, e a navegação no cliente mostra a mesma página.
  if (!project) return <NotFoundPage />;

  // README longo (o do zshrc-config passa de 16.000 px no celular) começa
  // recolhido; o tamanho do HTML é um indicador bom o bastante.
  const longReadme = (readme.data?.length ?? 0) > 12_000;

  const related = projects
    .filter(
      (p) =>
        p.title !== project.name &&
        p.technologies.some((topic) => project.topics.includes(topic))
    )
    .slice(0, 3);

  const pageTitle = `${project.name} — Bernardo Gomes`;
  const canonical = `https://bebitterbebetter.com.br/projects/${project.name}/`;

  return (
    <>
      <SEOHead
        title={pageTitle}
        description={project.description ?? t("projects.page.description")}
        keywords={project.topics}
        canonical={canonical}
        type="article"
        robots="index, follow"
        publisher="Bernardo Gomes"
      />

      <StructuredData
          pageType="software"
          title={project.name}
          description={project.description ?? ""}
          url={canonical}
          software={{
            repoUrl: project.htmlUrl,
            language: project.language,
            license: project.license,
            stars: project.stars,
            topics: project.topics,
            dateCreated: project.createdAt,
            dateModified: project.updatedAt,
          }}
        />

      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
          <Link
            to="/projects"
            className="-ml-2 mb-6 inline-flex h-10 items-center gap-2 rounded-lg px-2 text-sm text-muted-foreground transition-colors hover:text-foreground md:mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("projects.detail.back")}
          </Link>

          <>
              {/* Sem animação de entrada: é o conteúdo pré-renderizado e o LCP. */}
              <div className="mb-10">
                <h1 className="mb-3 break-words text-3xl font-bold gradient-text md:text-4xl lg:text-5xl">
                  {project.name}
                </h1>

                {project.description && (
                  <p className="mb-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
                    {project.description}
                  </p>
                )}

                {/* Fatos do repositório numa linha: no mobile, três cards com "0 forks"
                    ocupavam meia tela sem dizer nada. */}
                <dl className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  {project.language && (
                    <div className="flex items-center gap-1.5">
                      <dt className="sr-only">{t("projects.detail.language")}</dt>
                      <span className={`h-2.5 w-2.5 rounded-full ${LANG_COLOR[project.language] ?? "bg-muted-foreground"}`} aria-hidden />
                      <dd className="font-medium text-foreground">{project.language}</dd>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <dt className="sr-only">{t("projects.detail.stars")}</dt>
                    <Star className="h-4 w-4 text-amber-500" aria-hidden />
                    <dd>{project.stars} {t("projects.detail.stars")}</dd>
                  </div>
                  {project.forks > 0 && (
                    <div className="flex items-center gap-1">
                      <dt className="sr-only">{t("projects.detail.forks")}</dt>
                      <GitFork className="h-4 w-4" aria-hidden />
                      <dd>{project.forks} {t("projects.detail.forks")}</dd>
                    </div>
                  )}
                  {project.openIssues > 0 && (
                    <div className="flex items-center gap-1">
                      <dt className="sr-only">{t("projects.detail.openIssues")}</dt>
                      <AlertCircle className="h-4 w-4" aria-hidden />
                      <dd>{project.openIssues} {t("projects.detail.openIssues")}</dd>
                    </div>
                  )}
                  {project.license && (
                    <div>
                      <dt className="inline">{t("projects.detail.license")}: </dt>
                      <dd className="inline">{project.license.replace(/ License$/, "")}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="inline">{t("projects.detail.updatedAt")}: </dt>
                    <dd className="inline">{formatDate(project.pushedAt, language)}</dd>
                  </div>
                  {project.archived && (
                    <Badge variant="outline">{t("projects.detail.archived")}</Badge>
                  )}
                </dl>

                {project.topics.length > 0 && (
                  <ul className="mb-6 flex flex-wrap gap-1.5" aria-label={t("projects.detail.technologies")}>
                    {project.topics.map((topic) => (
                      <li key={topic}>
                        <Badge variant="secondary" className="bg-muted/60 text-xs font-normal text-muted-foreground">
                          {topic}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button asChild variant="gradient" className="h-11 btn-enhanced">
                    <a href={project.htmlUrl} target="_blank" rel="noopener noreferrer">
                      <GitHubIcon className="mr-2 h-4 w-4" />
                      {t("projects.detail.viewOnGitHub")}
                    </a>
                  </Button>
                  {project.homepage && (
                    <Button asChild variant="outline" className="h-11 btn-enhanced">
                      <a href={project.homepage} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        {t("projects.live")}
                      </a>
                    </Button>
                  )}
                </div>
              </div>

              {/* README */}
              <motion.div
                ref={readmeRef}
                initial={{ opacity: 0, y: 20 }}
                animate={readmeInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mb-12"
              >
                <Card>
                  <CardHeader className="pb-3 flex flex-row items-center gap-2">
                    <FolderOpen className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">{t("projects.detail.readme")}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 sm:px-6">
                    {readme.data ? (
                      <div className="relative">
                        <div
                          id="project-readme"
                          className={`overflow-x-auto ${longReadme && !readmeExpanded ? "max-h-[48rem] overflow-y-hidden" : ""}`}
                        >
                          <div
                            className={README_PROSE_STYLES}
                            dangerouslySetInnerHTML={{
                              __html: readme.data,
                            }}
                          />
                        </div>
                        {longReadme && (
                          <div className={`flex justify-center ${readmeExpanded ? "pt-4" : "absolute inset-x-0 bottom-0 bg-gradient-to-t from-card via-card/90 to-transparent pt-24"}`}>
                            <Button
                              variant="outline"
                              aria-expanded={readmeExpanded}
                              aria-controls="project-readme"
                              onClick={() => setReadmeExpanded((open) => !open)}
                            >
                              {readmeExpanded ? t("projects.detail.readmeLess") : t("projects.detail.readmeMore")}
                            </Button>
                          </div>
                        )}
                      </div>
                    ) : project.hasReadme && !readme.isError ? (
                      <div className="animate-pulse space-y-3" aria-hidden="true">
                        <div className="h-4 bg-muted rounded w-3/4" />
                        <div className="h-4 bg-muted rounded w-full" />
                        <div className="h-4 bg-muted rounded w-5/6" />
                        <div className="h-40 bg-muted rounded-lg" />
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        {t("projects.detail.readmeEmpty")}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Related Projects */}
              {related.length > 0 && (
                <motion.div
                  ref={relatedRef}
                  initial={{ opacity: 0, y: 20 }}
                  animate={relatedInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.1 }}
                >
                  <h2 className="text-xl font-bold mb-4 md:mb-6">
                    {t("projects.detail.relatedProjects")}
                  </h2>
                  <div className="grid gap-4 md:grid-cols-3">
                    {related.map((p) => (
                      <ProjectCard key={p.title} project={p} />
                    ))}
                  </div>
                </motion.div>
              )}
          </>
        </div>
      </div>
    </>
  );
};

export default ProjectDetailPage;
