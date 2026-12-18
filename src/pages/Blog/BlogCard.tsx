import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { BlogCover } from "@/components/BlogCover";
import type { BlogPost } from "@/constants/blog-posts";
import { blogTagLabel } from "@/constants/blog-tags";
import { useLanguage } from "@/hooks/useLanguage";
import { m as motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { Link } from "react-router-dom";

interface BlogCardProps {
  post: BlogPost;
  index?: number;
}

export function BlogCard({ post, index = 0 }: BlogCardProps) {
  const { t, language } = useLanguage();

  const title = language === "en" && post.titleEn ? post.titleEn : post.title;
  const excerpt =
    language === "en" && post.excerptEn ? post.excerptEn : post.excerpt;

  // Meio-dia UTC: "2026-12-18" sozinho é meia-noite UTC, que no Brasil ainda é dia 17.
  const formattedDate = new Date(`${post.date}T12:00:00Z`).toLocaleDateString(
    language === "en" ? "en-US" : "pt-BR",
    { year: "numeric", month: "long", day: "numeric" },
  );

  return (
    <motion.div
      className="group h-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Card className="card-enhanced card-glow h-full flex flex-col overflow-hidden rounded-xl">
        <Link to={`/blog/${post.slug}/`} className="block" aria-label={title}>
          <BlogCover
            slug={post.slug}
            tags={post.tags}
            primaryTag={post.tags[0] && blogTagLabel(post.tags[0], language)}
            className="aspect-[5/2] sm:aspect-[16/9] w-full transition-transform duration-500 group-hover:scale-[1.03]"
            iconClassName="h-28 w-28 sm:h-40 sm:w-40"
          />
        </Link>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between mb-2">
            <time className="text-xs text-muted-foreground" dateTime={post.date}>
              {formattedDate}
            </time>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                {post.readingTime} {t("blog.readingTime")}
              </span>
            </div>
          </div>
          {post.featured && (
            <Badge
              variant="default"
              className="w-fit gradient-primary text-white border-0 text-xs mb-2"
            >
              {t("blog.featured")}
            </Badge>
          )}
          <h3 className="font-semibold text-lg leading-snug line-clamp-3 group-hover:text-primary transition-colors">
            {title}
          </h3>
        </CardHeader>

        <CardContent className="flex-1 pb-2">
          <p className="text-sm text-muted-foreground line-clamp-3">{excerpt}</p>
        </CardContent>

        <CardFooter className="flex flex-col items-start gap-3 pt-0">
          <div className="hidden sm:flex flex-wrap gap-1">
            {post.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {blogTagLabel(tag, language)}
              </Badge>
            ))}
          </div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="group p-0 h-auto text-primary"
          >
            <Link to={`/blog/${post.slug}/`}>
              {t("blog.readMore")}
              <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
