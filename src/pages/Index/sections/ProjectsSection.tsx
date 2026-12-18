import { useAnalytics } from "@/components/Analytics";
import ProjectCard from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import { useProjects } from "@/contexts/projects-context";
import { useLanguage } from "@/hooks/useLanguage";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { m as motion } from "framer-motion";
import { Code, Rocket } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export const ProjectsSection = () => {
  const { t } = useLanguage();
  const { trackProjectView } = useAnalytics();
  const { registerElement, isVisible, getAnimationProps, getStaggeredAnimationProps } = useScrollAnimation();

  const { featuredProjects, projectsLoading, projectsError } = useProjects();

  const projectsRef = useRef<HTMLElement>(null);

  const projectsInView = isVisible('projects');

  useEffect(() => {
    if (projectsRef.current) {
      registerElement(projectsRef.current, 'projects');
    }
  }, [registerElement]);

  // Homepage mostra no máximo 4 projetos em destaque; a página /projects tem todos
  const HOMEPAGE_MAX = 4;
  const displayProjects = featuredProjects.slice(0, HOMEPAGE_MAX);

  const handleProjectView = (projectName: string) => {
    trackProjectView(projectName, "projects_section");
  };

  if (projectsError) {
    return (
      <section ref={projectsRef} className="py-20" id="projects">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">{t("projects.title")}</h2>
            <p className="text-muted-foreground">
              {t("projects.error")}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={projectsRef} className="py-12 md:py-20 relative overflow-hidden" id="projects">
      {/* Background gradient */}
      <div className="absolute inset-0 gradient-secondary opacity-30" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <motion.div
            className="text-center space-y-3 mb-8 md:mb-16"
            {...getAnimationProps}
            animate={projectsInView ? getAnimationProps.animate : getAnimationProps.initial}
            transition={{
              ...getAnimationProps.transition,
              // Corrige o tipo de 'ease' para ser compatível com o tipo esperado pelo framer-motion
              ease: Array.isArray(getAnimationProps.transition?.ease)
                ? getAnimationProps.transition.ease
                : getAnimationProps.transition?.ease === undefined
                  ? undefined
                  : [getAnimationProps.transition.ease as Exclude<typeof getAnimationProps.transition.ease, unknown[]>],
            }}
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Rocket className="h-6 w-6 text-primary" />
              <span className="text-sm font-semibold text-primary uppercase tracking-wider">
                {t("projects.subtitle")}
              </span>
            </div>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold">
              {t("projects.title")}
            </h2>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {t("projects.description")}
            </p>
          </motion.div>

          {/* Loading State */}
          {projectsLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="shimmer rounded-xl border bg-card p-6 space-y-4"
                >
                  <div className="h-4 bg-muted/50 rounded w-3/4"></div>
                  <div className="h-3 bg-muted/50 rounded w-1/2"></div>
                  <div className="space-y-2">
                    <div className="h-2 bg-muted/50 rounded"></div>
                    <div className="h-2 bg-muted/50 rounded w-5/6"></div>
                  </div>
                  <div className="flex gap-2">
                    <div className="h-6 bg-muted/50 rounded w-16"></div>
                    <div className="h-6 bg-muted/50 rounded w-20"></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Projects Grid */}
          {!projectsLoading && displayProjects.length > 0 && (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12 items-stretch"
              initial={{ opacity: 0 }}
              animate={projectsInView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {displayProjects.map((project, index) => (
                <motion.div
                  key={project.title}
                  className="h-full"
                  {...getStaggeredAnimationProps(index)}
                  animate={projectsInView ?
                    getStaggeredAnimationProps(index).animate :
                    getStaggeredAnimationProps(index).initial
                  }
                  onViewportEnter={() => handleProjectView(project.title)}
                >
                  <ProjectCard project={project} />
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Empty State */}
          {!projectsLoading && displayProjects.length === 0 && (
            <div className="text-center py-12">
              <Code className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                {t("projects.empty.title")}
              </h3>
              <p className="text-muted-foreground">
                {t("projects.empty.description")}
              </p>
            </div>
          )}

          {/* View More/Less + View All Page */}
          {!projectsLoading && (
            <motion.div
              className="flex flex-col sm:flex-row gap-3 justify-center items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={
                projectsInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
              }
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Button asChild variant="gradient" size="lg" className="btn-enhanced">
                <Link to="/projects">
                  <Rocket className="mr-2 h-4 w-4" />
                  {t("projects.viewAll")}
                </Link>
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};
