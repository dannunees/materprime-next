# Mater Prime — Next.js + WordPress headless

Este projeto é o tema **WSI Template Novo 2026** (`novo_tema_materprime`) convertido para **Next.js 16**, usando o WordPress apenas como CMS (painel, conteúdo, ACF, Yoast, Redux, n8n).

- Mesmo layout, mesma marcação HTML, mesmo CSS e mesmo JavaScript do tema: todos os templates PHP foram portados 1:1 para TypeScript (`templates/`).
- As páginas são geradas no servidor e ficam em **cache (ISR)**: o visitante recebe o HTML pronto do cache/CDN, sem consultar o WordPress a cada visita.
- Quando algo é salvo no painel, o plugin avisa o Next.js e as páginas são regeneradas automaticamente.
- Nenhum JavaScript de framework é enviado ao navegador: só o Bootstrap e o `site.min.js` (o antigo `custom.js`), exatamente como no tema.

---

## Como funciona

```
Visitante ──► materprime.com.br (Next.js, cache/CDN)
                 │  páginas: HTML gerado a partir dos templates portados
                 │  /wp-content/*, /wp-json/*, formulários, sitemaps ──► repassados ao WordPress
                 ▼
             cms.materprime.com.br (WordPress: painel + plugin "Mater Prime Headless")
```

| Pasta | O que é |
|---|---|
| `app/[[...slug]]/route.ts` | Rota única que atende todas as URLs do site (com cache ISR) |
| `app/api/revalidate` | Chamado pelo WordPress para limpar o cache quando algo muda |
| `app/api/cms-proxy` | Sitemaps e feeds do Yoast com os links trocados para o domínio público |
| `proxy.ts` | Busca (`?s=`), sitemaps e arquivos do WordPress (uploads, REST API, envio de formulários) |
| `templates/` | Todos os templates do tema portados (header, footer, home, páginas, posts, regiões, linktrees…) |
| `styles/` | CSS do tema (os antigos `assets/css/style-*.php`), inline no `<head>` como antes |
| `public/assets/` | Fontes, imagens, Bootstrap e `site.js` do tema |
| `wp-plugin/materprime-headless/` | Plugin do WordPress que entrega os dados ao Next.js |

### Correspondência dos templates

| Tema (PHP) | Next.js |
|---|---|
| `header.php`, `footer.php`, `template-parts/header/*` | `templates/chrome.ts` |
| `front-page.php` | `templates/front-page.ts` |
| `page.php`, `single.php`, `index.php`, `search.php`, `404.php`, `page-politica-de-privacidade.php` | `templates/basic.ts` |
| `template-parts/componentes/*`, `template-parts/banner/*`, `sidebar*.php` | `templates/parts.ts`, `templates/parts-reviews.ts` |
| `page-tratamentos.php`, `page-telemedicina.php`, `page-sobre.php` | `templates/pages-a.ts` |
| `page-unidades.php` | `templates/pages-b.ts` |
| `pagina-medicos.php` | `templates/pagina-medicos.ts` |
| `page-imprensa.php` | `templates/page-imprensa.ts` |
| `page-fertilizando-sonhos.php` | `templates/page-fertilizando.ts` |
| `page-calendario.php` (calculadora) | `templates/page-calendario.ts` |
| `page-linktree*.php` | `templates/linktree.ts` |
| `page-sitemap.php` | `templates/page-sitemap.ts` |
| `page-materiais-gratuitos.php` | `templates/page-materiais.ts` |
| `page-agendar-primeira-consulta.php` | `templates/page-agendar.ts` |
| `pagina-mater-preserva.php` | `templates/pagina-mater-preserva.ts` |
| `single-regiao.php` | `templates/single-regiao.ts` |
| `template-regionais-v2.php` | `templates/template-regionais-v2.ts` |

O template usado em cada URL é escolhido **pelo próprio WordPress** (mesma hierarquia de templates de antes), então nada muda para quem edita o conteúdo.

---

## Passo a passo para colocar no ar

### 1. WordPress (CMS)

1. Mova o WordPress para um subdomínio, por exemplo **`cms.materprime.com.br`** (em *Configurações → Geral*, ajuste “Endereço do WordPress” e “Endereço do site” para esse subdomínio).
2. **Mantenha o tema `novo_tema_materprime` ativo**: ele registra os CPTs, os campos do ACF, as opções do Redux, os filtros de schema do Yoast e os endpoints do n8n.
3. Instale o plugin **`wp-plugin/materprime-headless`** (envie a pasta para `wp-content/plugins/` ou o arquivo `materprime-headless.zip` em *Plugins → Adicionar novo → Enviar*) e ative.
4. Em **Configurações → Mater Prime Headless** preencha:
   - **URL do front-end**: `https://materprime.com.br`
   - **Segredo de revalidação**: um texto longo e aleatório (o mesmo do `REVALIDATE_SECRET` do Next.js)
   - (opcional) **Chave da API** para proteger o endpoint de dados
   - (opcional, depois que tudo estiver validado) **Redirecionar visitantes** do subdomínio do CMS para o site novo.
5. Plugins de cache de página (LiteSpeed Cache etc.) deixam de ser necessários para o front. Se continuarem ativos no CMS, exclua `/wp-json/` do cache.

### 2. Next.js

Requisitos: Node.js 20.9 ou mais novo.

```bash
cp .env.example .env.local    # e preencha as variáveis
npm install
npm run build
npm start                      # ou faça o deploy na Vercel
```

Variáveis (`.env.local` ou no painel da hospedagem):

| Variável | Exemplo | Para quê |
|---|---|---|
| `WP_URL` | `https://cms.materprime.com.br` | Endereço do WordPress |
| `SITE_URL` | `https://materprime.com.br` | Domínio público |
| `REVALIDATE_SECRET` | (texto longo) | Mesmo valor configurado no plugin |
| `WP_API_KEY` | (opcional) | Mesmo valor da “Chave da API” do plugin |
| `REVALIDATE_SECONDS` | `3600` | Tempo máximo de cache de cada página |
| `PREBUILD` | `all` (opcional) | Gera todas as páginas já no build |
| `NEXT_PUBLIC_GTM_ID` | `GTM-NZHBKVB` | Google Tag Manager |

**Deploy recomendado: Vercel** (importar o repositório, configurar as variáveis e apontar o domínio `materprime.com.br`). Também funciona em qualquer servidor Node (`npm start` atrás de Nginx) ou em Docker.

### 3. DNS / CDN

- `materprime.com.br` → Next.js
- `cms.materprime.com.br` → servidor atual do WordPress
- Se usar Cloudflare na frente do domínio: deixe ativo o cache de `/wp-content/uploads/*` (o Next.js já envia `Cache-Control` longo para essas mídias).

---

## O dia a dia

- **Editar conteúdo**: continua igual, no painel do WordPress (`cms.materprime.com.br/wp-admin`). Ao salvar, o site é atualizado sozinho em poucos segundos.
- **Forçar atualização**: na barra do painel existe o botão **“Atualizar site (Next.js)”**.
- **Avaliações do Google, Instagram, “mais lidos” do GA4 (n8n)**: quando o n8n grava novos dados, o plugin detecta e limpa o cache.
- **Mexer no layout**: edite o template correspondente em `templates/` e o CSS em `styles/`. O `npm run build` regenera o CSS e o JS minificados.

## Formulários, calculadora e integrações

- Os formulários continuam enviando para `template-parts/envio_form/form.php` do tema (repassado ao CMS pelo `proxy.ts`), com o mesmo redirecionamento para o WhatsApp.
- A calculadora do período fértil continua usando `/?rest_route=/materprime/v1/calcular-periodo`.
- O motor de atribuição do Link Mágico do WhatsApp e o GTM (carregado na primeira interação) foram mantidos.
- Os endpoints usados pelo n8n continuam no WordPress (`/wp-json/materprime/v1/...`), acessíveis também pelo domínio público.

## Checklist de validação antes de virar o DNS

1. Com o Next.js apontando para o CMS (por exemplo numa URL temporária da Vercel), abra lado a lado com o site atual: Home, uma página de tratamento, um post, uma página de médico, uma unidade, uma região (V1 e V2), um linktree, a calculadora, a página de agendamento, a busca e uma URL inexistente (404).
2. Envie um formulário de teste e confira se chega ao WhatsApp/CRM.
3. Confira o `<head>` (título, description, canonical, schema) de algumas páginas.
4. Rode o PageSpeed na URL temporária.
5. Vire o DNS e, depois de validado, ative “Redirecionar visitantes” no plugin.
