# Rotas e sitemap

## Como o sitemap é gerado

O sitemap é gerado por [scripts/generate-sitemap.ts](../scripts/generate-sitemap.ts) no `prebuild` e gravado em `public/sitemap.xml` (gitignored; o Vite copia para o `dist`).

As listas vêm das fontes únicas do projeto:

- páginas de projeto: `FEATURED_REPOSITORIES` em [src/constants/config.ts](../src/constants/config.ts)
- posts: `blogPosts` em [src/constants/blog-posts.ts](../src/constants/blog-posts.ts)

Toda URL sai com barra final (`/projects/`, `/blog/<slug>/`), igual ao que o Apache serve para os diretórios pré-renderizados.

## Estado atual

O build atual gera 40 URLs: 4 páginas principais, `/blog`, 8 projetos e 27 posts.

```bash
pnpm sitemap:gen
grep -c '<url>' public/sitemap.xml
```

## Rotas principais

| Rota | Tipo | Changefreq | Prioridade |
| --- | --- | --- | --- |
| `/` | landing page | `weekly` | `1.0` |
| `/projects` | catálogo de projetos | `weekly` | `0.9` |
| `/services` | serviços | `monthly` | `0.9` |
| `/now` | atualizações pessoais | `weekly` | `0.8` |
| `/blog` | índice do blog | `weekly` | `0.8` |

## Páginas de projeto

Todo repositório público (sem forks) de `bernardopg` vira `/projects/<repo>/`. A lista vem do snapshot que `scripts/fetch-github-data.ts` (`pnpm data:gen`, primeiro passo do `prebuild`) grava em `src/generated/github-repos.json`, com o README de cada um em `public/data/readme/<repo>.html`. Os dois ficam fora do git e são refeitos a cada build; sem rede, o build local reaproveita o snapshot anterior, e o CI falha.

No sitemap, os repositórios de `FEATURED_REPOSITORIES` vêm primeiro, na ordem da curadoria, e o `lastmod` é a data do último push. O browser não chama a API do GitHub: metadados entram no bundle e o README é buscado como arquivo estático.

Um repositório novo só ganha página no próximo deploy.

## Posts

Cada post vira `/blog/<slug>` com `priority=0.7`. O `lastmod` usa `updatedAt` (ou `date`) do post, em vez do horário do build.

## Pré-render

Depois do `vite build`, `route-html:gen` cria `dist/<rota>/index.html` com `<title>`, description, canonical e `og:*` corretos, e `prerender` injeta o HTML renderizado pelo build SSR dentro do `#root`. Qualquer outra URL recebe 404 do Apache (`ErrorDocument 404 /404.html`), com a página NotFound pré-renderizada e `noindex`.

## Redirecionamentos

| De | Para | Motivo |
| --- | --- | --- |
| `/projects/AutoJoin-for-SteamGifts` | `/projects/GiftPilot/` (301) | repositório renomeado no GitHub |

Ao renomear um repositório da curadoria, atualize `FEATURED_REPOSITORIES` e adicione o 301 em [public/.htaccess](../public/.htaccess), antes do `ErrorDocument`.

## Validação rápida

```bash
pnpm build
curl -fsSL https://bebitterbebetter.com.br/sitemap.xml | grep -c '<url>'
curl -fsSL https://bebitterbebetter.com.br/robots.txt
```
