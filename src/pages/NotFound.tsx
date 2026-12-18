import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { CONFIG } from "@/constants/config";
import { useLanguage } from "@/hooks/useLanguage";
import { ArrowLeft, BookOpen, FolderGit2, Home, Mail } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

/**
 * Página 404. O Apache a serve pré-renderizada (dist/404.html) com status 404,
 * então o conteúdo aparece sem esperar o JavaScript: nada de animação que
 * começa com opacity 0. Sem canonical: apontar para a home fazia o buscador
 * tratar a URL inexistente como cópia da home.
 */
const NotFound = () => {
  const location = useLocation();
  const { language } = useLanguage();
  const en = language === "en";

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  const shortcuts = [
    { to: "/", icon: Home, label: en ? "Home" : "Início" },
    { to: "/projects", icon: FolderGit2, label: en ? "Projects" : "Projetos" },
    { to: "/blog", icon: BookOpen, label: "Blog" },
  ];

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <SEOHead
        title={en ? "Page not found | Bernardo Gomes" : "Página não encontrada | Bernardo Gomes"}
        description={en ? "This address does not exist on this site." : "O endereço acessado não existe neste site."}
        robots="noindex, follow"
        publisher="Bernardo Gomes"
      />

      <div className="w-full max-w-md text-center">
        <p className="mb-3 text-6xl font-bold gradient-text md:text-7xl" aria-hidden="true">
          404
        </p>
        <h1 className="mb-3 text-2xl font-semibold">
          {en ? "Page not found" : "Página não encontrada"}
        </h1>
        <p className="mb-8 text-muted-foreground">
          {en
            ? "This address does not exist, or the page moved. One of these may be what you were looking for:"
            : "Este endereço não existe ou a página mudou de lugar. Talvez você procure uma destas:"}
        </p>

        <nav className="mb-6 grid grid-cols-3 gap-3" aria-label={en ? "Shortcuts" : "Atalhos"}>
          {shortcuts.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center gap-2 rounded-xl border bg-card px-2 py-4 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary"
            >
              <Icon className="h-5 w-5 text-primary" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>

        <Button variant="ghost" className="mb-10 h-11" onClick={() => window.history.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {en ? "Go back" : "Voltar à página anterior"}
        </Button>

        <p className="text-sm text-muted-foreground">
          {en ? "If this looks like a broken link, let me know:" : "Se parece um link quebrado, me avise:"}
          <a
            href={`mailto:${CONFIG.EMAIL}`}
            className="mt-2 flex items-center justify-center gap-2 break-all text-primary hover:underline"
          >
            <Mail className="h-4 w-4 shrink-0" aria-hidden />
            {CONFIG.EMAIL}
          </a>
        </p>
      </div>
    </div>
  );
};

export default NotFound;
