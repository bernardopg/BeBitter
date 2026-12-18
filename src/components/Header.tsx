import { Link, NavLink, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Menu, MessageCircle } from "lucide-react";
import { CONFIG } from "@/constants/config";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "@/hooks/useLanguage";
import Image from "./ui/image";

const Header = () => {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

  const navLinks = [
    { to: "/", label: t("header.home") },
    { to: "/projects", label: t("header.projects") },
    { to: "/services", label: t("header.services") },
    { to: "/blog", label: t("header.blog") },
    { to: "/now", label: t("header.now") },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex">
          <Link to="/" className="mr-6 flex items-center space-x-2">
            <Image imageKey="BEBITTER_LOGO_ALT" alt="BeBitter Logo" className="h-6 w-auto" />
            <span className="hidden font-bold sm:inline-block">
              {t("hero.title")}
            </span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Mobile Menu */}
        <div className="flex items-center gap-1 md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetClose asChild>
                <Link to="/" className="mb-8 flex items-center gap-2">
                  <Image imageKey="BEBITTER_LOGO_ALT" alt="BeBitter Logo" className="h-7 w-auto" />
                  <span className="font-bold">{t("hero.title")}</span>
                </Link>
              </SheetClose>
              <nav className="flex flex-col gap-1" aria-label="Menu">
                {navLinks.map((link) => (
                  <SheetClose asChild key={link.to}>
                    {/* Link com className em string: o Slot do SheetClose converteria a
                        função de className do NavLink em texto, e o estado ativo sumia. */}
                    <Link
                      to={link.to}
                      aria-current={isActive(link.to) ? "page" : undefined}
                      className={`flex h-12 items-center rounded-lg px-3 text-base font-medium transition-colors ${
                        isActive(link.to)
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-8 border-t pt-6">
                <Button asChild variant="gradient" className="h-12 w-full">
                  <a href={CONFIG.WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    {t("nav.contactCta")}
                  </a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
          <Link to="/" className="flex h-10 items-center gap-2" aria-label={t("header.home")}>
            <Image imageKey="BEBITTER_LOGO_ALT" alt="" className="h-6 w-auto" />
            <span className="text-sm font-bold">{t("hero.title")}</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;
