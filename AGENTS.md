<!-- headroom:memory-instructions -->
## Memory

Use the `headroom_memory` MCP server for persistent cross-session knowledge.

**Before** answering questions about prior decisions, conventions, project context,
architecture, user preferences, org info, codenames, debugging history, or anything
from past sessions — call `memory_search` first.

**After** making durable decisions, discovering conventions, or learning important
facts — call `memory_save` to persist them for future sessions.

Memory is your first source of truth for anything not visible in the current conversation.

## Redirecionamentos na Hostinger

Em 20/12/2026, os acessos por `/browser/` e `/streamworks/` retornavam HTML,
mas os pedidos de CSS e JavaScript iam para a raiz do BeBitter e falhavam.
O atalho `/brinco/` retornava 404. Preserve em `public/.htaccess` os 301 de
GET e HEAD do domínio principal e de `www` para os subdomínios de mesmo nome
em `bebitterbebetter.com.br`. Remova só o prefixo da pasta e mantenha o caminho
codificado e a consulta. Brinco tem raiz própria.

O servidor também lê `browser/.htaccess` e `streamworks/.htaccess`. Esses
arquivos pertencem aos projetos Bitter Browser e StreamWorks. Mantenha as
regras nos dois níveis e preserve as exclusões de `scripts/deploy.ts` no
upload e no rollback, inclusive para `doctoralia-scrapper`, `ioruba` e `idler`.

Após publicar, teste as URLs com e sem barra, uma rota interna com parâmetros
e os assets do destino. A Hostinger pode acrescentar a barra com um 301
antes de encaminhar ao subdomínio. Confirme que não há ciclo.
