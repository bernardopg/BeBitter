import {
  BadgeDollarSign,
  BookOpen,
  MonitorPlay,
} from "lucide-react";
import {
  GitHubIcon,
  GitLabIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/icons/social-icons";
import { CONFIG } from "@/constants/config";
import { Button } from "./ui/button";
import { useLanguage } from "@/hooks/useLanguage";

const Footer = () => {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();
  const socialLinks = [
    { href: CONFIG.GITHUB_URL, label: "GitHub", icon: GitHubIcon },
    { href: CONFIG.GITLAB_URL, label: "GitLab", icon: GitLabIcon },
    { href: CONFIG.LINKEDIN_URL, label: "LinkedIn", icon: LinkedInIcon },
    { href: CONFIG.INSTAGRAM_URL, label: "Instagram", icon: InstagramIcon },
    { href: CONFIG.X_URL, label: "X", icon: XIcon },
    { href: CONFIG.TIKTOK_URL, label: "TikTok", icon: MonitorPlay },
    { href: CONFIG.WORDPRESS_URL, label: "WordPress", icon: BookOpen },
    { href: CONFIG.SPONSOR_URL, label: "Sponsor", icon: BadgeDollarSign },
  ] as const;

  return (
    <footer className="border-t bg-background">
      <div className="container flex flex-col-reverse items-center justify-between gap-6 py-8 md:min-h-24 md:flex-row md:py-4">
        <p className="text-center text-sm text-muted-foreground md:text-left">
          © {currentYear} {t("hero.title")}. {t("footer.rights")}
        </p>
        {/* No mobile, grade de 4 colunas: os 8 links ficam em duas linhas alinhadas. */}
        <nav aria-label="Redes" className="grid w-full max-w-sm grid-cols-4 gap-1 md:flex md:w-auto md:max-w-none md:flex-wrap md:items-center md:justify-end">
          {socialLinks.map(({ href, label, icon: Icon }) => (
            <Button key={label} asChild variant="ghost" size="sm" className="h-auto flex-col gap-1 px-1 py-2 text-xs md:h-9 md:flex-row md:gap-2 md:px-3 md:text-sm">
              <a href={href} target="_blank" rel="noopener noreferrer">
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </a>
            </Button>
          ))}
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
