# Visão técnica

## Objetivo

BeBitter é o portfólio público de Bernardo Gomes. O mesmo código entrega:

- apresentação profissional, serviços e página "Now"
- vitrine de projetos com dados puxados da API do GitHub
- blog técnico bilíngue (títulos e resumos em PT-BR e EN)

## Stack

| Camada | Ferramentas |
| --- | --- |
| App shell | React 19, React DOM 19, React Router 7 |
| Linguagem | TypeScript 6 (strict) |
| Estado e dados | TanStack Query 5, React Context |
| UI | Tailwind CSS 4.3, Radix UI, shadcn/ui, Framer Motion, Lucide |
| Formulários | React Hook Form, Zod |
| Testes | Vitest 5, Testing Library, jsdom |
| Build | Vite 8 (Rolldown), `@vitejs/plugin-react`, plugin próprio de CSS crítico, `vite-plugin-compression` (gzip + Brotli) |
| Qualidade | ESLint 10 (flat config, `jsx-a11y`), Playwright (Chromium), orçamento gzip |
| Runtime | Node 24 (`.node-version`), pnpm 12 (`packageManager`) |
| Deploy | GitHub Actions + SSH/rsync para Hostinger |

## Rotas públicas

Definidas em [src/App.tsx](../src/App.tsx), todas carregadas com `React.lazy()`:

- `/`
- `/now`
- `/services`
- `/projects`
- `/projects/:slug`
- `/blog`
- `/blog/:slug`
- `*` (404)

Detalhes de sitemap e pré-render em [routes-and-sitemap.md](routes-and-sitemap.md).

## Estrutura do código

```text
src/
├── components/      # layout, SEO, analytics, capa de posts e UI compartilhada (ui/ = shadcn)
├── constants/       # config, traduções, posts do blog e rótulos de tags
├── contexts/        # idioma e catálogo de projetos
├── hooks/           # API do GitHub, idioma, animações e utilitários
├── lib/             # helpers compartilhados
├── pages/           # páginas e seções (Index, Projects, Services, Blog, Now)
├── test/            # setup do Vitest
├── utils/           # segurança, busca do blog, OG, performance
├── entry-server.tsx # entrada SSR usada só pelo pré-render
└── main.tsx         # entrada do cliente (hidratação)
scripts/             # geradores de build, pré-render, deploy e orçamento de bundles
```

## Fontes únicas de dados

- `FEATURED_REPOSITORIES` em [src/constants/config.ts](../src/constants/config.ts): curadoria e ordem dos projetos (os 4 primeiros vão para a home). O conjunto de páginas de projeto vem do snapshot gerado por `scripts/fetch-github-data.ts`.
- Posts em [src/constants/blog-posts.ts](../src/constants/blog-posts.ts) e [blog-posts-2026.ts](../src/constants/blog-posts-2026.ts).
- Tags dos posts ficam em português nos dados; [blog-tags.ts](../src/constants/blog-tags.ts) traduz o rótulo exibido em inglês e alimenta a busca nos dois idiomas.
- Textos de interface em [src/constants/translations.ts](../src/constants/translations.ts).

## Integrações

- GitHub REST API para listar repositórios e montar páginas de projeto (cache de 5 min via TanStack Query)
- Google Analytics via componente dedicado
- Service worker próprio para cache offline (somente produção)
- Cal.com para agendamento e WhatsApp como contato principal

## Build e entrega

`pnpm build` encadeia três etapas:

1. **prebuild**: `data:gen` (snapshot dos repositórios e READMEs do GitHub), `sitemap:gen`, `feed:gen` (RSS) e `og:gen` (imagens Open Graph 1200×630 por rota)
2. **vite build**: bundle com chunks manuais (vendor, ui, router, query, motion, icons), CSS crítico inline e assets gzip + Brotli
3. **postbuild**: `route-html:gen` (HTML com metadados corretos por rota), `build:ssr` e `prerender` (injeta o HTML renderizado no `#root` de cada rota)

Toda rota legítima sai pré-renderizada (páginas, posts e uma página por repositório público), mais `404.html`, que o Apache serve com status 404 para qualquer outra URL.

O [workflow de produção](../.github/workflows/deploy.yml) valida cada revisão
da `main`, publica o tarball testado na Hostinger e verifica o site antes de
anexar o mesmo artefato à release do GitHub.

## Qualidade e segurança

- `pnpm ci:check` roda lint, typecheck, testes e build
- [ci.yml](../.github/workflows/ci.yml) executa o mesmo fluxo na versão de Node em `.node-version`
- [CI](../.github/workflows/ci.yml) testa navegação, idioma e menu móvel no Chromium e mede os bundles compactados (`pnpm test:site`).
- CodeQL e Dependency Review em PRs; Dependabot agrupa atualizações de npm e GitHub Actions por ecossistema
- Overrides de segurança e exceções de `minimumReleaseAge` (pnpm 12 segura versões recém-publicadas) ficam em [pnpm-workspace.yaml](../pnpm-workspace.yaml)
- HTML de README vindo do GitHub é sanitizado com DOMPurify em [src/utils/security.ts](../src/utils/security.ts)
- HSTS com preload e headers de segurança em [public/.htaccess](../public/.htaccess)

### Entrega e diagnóstico

Os PRs precisam dos checks de CI, CodeQL e Dependency Review. A regra também vale para administradores.
O CI publica HTML, JSON e LCOV por 14 dias e registra o resumo no GitHub Actions.
Para reproduzir, rode `pnpm install --frozen-lockfile`, `pnpm audit`, `pnpm test:coverage`,
`bash scripts/test-automation.sh`, `pnpm build` e `pnpm test:site` com Chromium instalado.
A suíte de automação usa Bash, Git, rsync, jq, zip e unzip em um diretório temporário.
A cobertura inclui os arquivos TypeScript de `src` mesmo quando nenhum teste os importa.
Em 20/12/2026 medimos 10,48% de linhas, 10,59% de instruções, 9,07% de funções e 9,25% de ramos.
Eleve os pisos de `vitest.config.ts` quando a cobertura aumentar. A auditoria também roda às terças, 05:17 UTC.

Na `main`, Production delivery chama CI e CodeQL em paralelo com o build de produção.
O CI reutilizado pula o build de prévia. O upload para a Hostinger depende dos três resultados.
Em uma reentrega, o workflow verifica o SHA-256 e a revisão do pacote já publicado.
O ambiente `production` aceita somente a branch `main` e contém os seis secrets `DEPLOY_*`.
Use `dry_run=true` para validar o acesso sem escrever no site. Falhas transitórias de rede
admitem novas tentativas. Uma falha após o upload aciona a restauração e impede a release.
A fila do Dependabot reage às verificações dos seus PRs e às entregas, com reconciliação a cada 12 horas.

Production health roda a cada seis horas. Após falha, outro runner repete a sondagem.
Consulte os tempos de DNS, TCP, TLS e primeiro byte, o IP e os testes IPv4/IPv6 no log.
Uma segunda falha abre ou atualiza o incidente. Falhas de rede por si só não comprovam
uma queda global. Uma sondagem saudável encerra o incidente. O certificado precisa de 14 dias de validade.

## Variáveis de ambiente

Aplicação local:

```bash
cp .env.example .env.local
```

Variáveis `VITE_*` são embutidas no bundle do cliente: nunca coloque segredos nelas.

Deploy:

```bash
cp .env.deploy.example .env.deploy
```

As variáveis e secrets de deploy estão descritos em [DEPLOY-CHECKLIST.md](../DEPLOY-CHECKLIST.md) e em [scripts/deploy.ts](../scripts/deploy.ts).

### Descoberta dos artigos

A lista do blog, o RSS e o catálogo de artigos em `/llms.txt` ordenam as
publicações da mais recente para a mais antiga. Uma revisão editorial conserva
a data de publicação e informa a data da mudança em `BlogPosting` e no sitemap.
O build gera o catálogo a partir dos mesmos slugs, títulos e resumos que o blog
usa no HTML pré-renderizado. As referências e leituras relacionadas viram
links HTML mesmo com JavaScript desativado.

O Search Console permite inspecionar o estado de indexação e o canonical
escolhido pelo Google. AI Overviews e AI Mode seguem as regras de elegibilidade
da busca. `llms.txt` é um catálogo opcional para consumidores que o consultam.
[Google Search Central](https://developers.google.com/search/docs/appearance/ai-features) · [Proposta llms.txt](https://llmstxt.org/)
