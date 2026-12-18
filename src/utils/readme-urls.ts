/**
 * O GitHub HTML renderer devolve URLs **relativas** para imagens e links
 * quando o README usa caminhos locais (ex: `./public/img.png`).
 * Quando o HTML é embutido em `/projects/BeBitter`, o browser resolveria esses
 * caminhos relativamente à nossa URL, não ao repo do GitHub.
 *
 * Converte todos os src/href relativos para URLs absolutas:
 *   - Imagens → raw.githubusercontent.com/{user}/{repo}/{branch}/path
 *   - Links   → github.com/{user}/{repo}/blob/{branch}/path
 *
 * Roda no build (scripts/fetch-github-data.ts); a sanitização acontece no
 * browser, que tem DOM para o DOMPurify.
 */
export const resolveReadmeUrls = (
  html: string,
  username: string,
  repo: string,
  branch: string
): string => {
  const rawBase = `https://raw.githubusercontent.com/${username}/${repo}/${branch}/`;
  const blobBase = `https://github.com/${username}/${repo}/blob/${branch}/`;

  const withImages = html.replace(
    /(<img\b[^>]*?\bsrc=)(["'])(?!https?:\/\/|\/\/|data:|#)([^"']*)\2/gi,
    (_match, tag, q, src) =>
      `${tag}${q}${rawBase}${src.replace(/^\.\//, "")}${q}`
  );

  return withImages.replace(
    /(<a\b[^>]*?\bhref=)(["'])(?!https?:\/\/|\/\/|#|mailto:)([^"']*)\2/gi,
    (_match, tag, q, href) =>
      `${tag}${q}${blobBase}${href.replace(/^\.\//, "")}${q}`
  );
};
