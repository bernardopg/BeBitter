import { GitHubIcon } from "@/components/icons/social-icons";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/contexts/projects-context";
import { LANG_COLOR } from "@/constants/language-colors";
import { useLanguage } from "@/hooks/useLanguage";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";

interface ProjectCardProps {
  project: Project;
  /** Na home todos os cards são destaques; o selo só informa algo em /projects. */
  showFeaturedBadge?: boolean;
}

/**
 * O card inteiro é a área de toque (link esticado no título), o que no mobile
 * dispensa um botão "Ver projeto" de 36 px por card. O ícone do GitHub fica
 * acima do link esticado e leva direto ao repositório.
 */
const ProjectCard = ({ project, showFeaturedBadge = false }: ProjectCardProps) => {
  const { t } = useLanguage();
  const tags = project.technologies.filter((tag) => tag !== "featured");

  return (
    <article
      className={`card-enhanced card-glow group relative flex h-full flex-col gap-3 rounded-xl border bg-card p-4 md:p-5 transition-colors hover:border-primary/40 focus-within:border-primary/60 ${
        project.archived ? "opacity-75" : ""
      } ${
        project.featured && showFeaturedBadge ? "border-primary/30" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-base font-semibold leading-snug">
          <Link
            to={`/projects/${project.title}`}
            className="break-words group-hover:text-primary transition-colors after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none"
          >
            {project.title}
          </Link>
        </h3>
        <div className="relative z-10 flex shrink-0 items-center gap-1">
          {project.stars > 0 && (
            <span className="flex items-center gap-1 px-1 text-xs font-semibold text-amber-500" aria-label={`${project.stars} stars`}>
              <Star className="h-3.5 w-3.5 fill-amber-500/20" aria-hidden />
              {project.stars}
            </span>
          )}
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.title} no GitHub`}
            className="-m-1 flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
        {project.description ?? t("projects.empty.description")}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
        {showFeaturedBadge && project.featured && (
          <Badge className="gradient-primary border-0 text-[10px] uppercase tracking-wide text-white">
            {t("projects.featured")}
          </Badge>
        )}
        {project.archived && (
          <Badge variant="outline" className="text-[10px] uppercase tracking-wide text-muted-foreground">
            {t("projects.detail.archived")}
          </Badge>
        )}
        {project.language && (
          <span className="mr-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${LANG_COLOR[project.language] ?? "bg-muted-foreground"}`} aria-hidden />
            {project.language}
          </span>
        )}
        {tags.slice(0, 3).map((tech) => (
          <Badge key={tech} variant="secondary" className="bg-muted/60 text-[10px] font-medium text-muted-foreground">
            {tech}
          </Badge>
        ))}
        {tags.length > 3 && (
          <span className="text-[10px] text-muted-foreground">+{tags.length - 3}</span>
        )}
      </div>
    </article>
  );
};

export default ProjectCard;
