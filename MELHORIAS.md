# Auditoria do portfólio — o que eu melhoraria

Base analisada: `index.html`, `assets/css/styles.css` (1753 linhas), `assets/js/main.js`,
`assets/js/render.js`, `data/content.json`, `404.html`, `robots.txt`, `sitemap.xml` e `assets/img/`.

O projeto está **acima da média**: sistema de tokens consistente, CSS bem organizado por seções,
zero dependências, acessibilidade pensada (skip link, focus trap no menu, `prefers-reduced-motion`,
`aria-current` na navegação), conteúdo centralizado em JSON e bom gosto visual.
Os problemas abaixo não são de "design" — são de **conversão, performance e robustez**.

## Status da aplicação

Aplicado nesta rodada (itens 1 a 11 e 14): metadados estáticos, fallback sem JavaScript,
WebP + `srcset`, correção do `404.html`, "Sobre" com `<details>`, um projeto em destaque,
metadados reais por projeto, métricas no hero, selo de disponibilidade, ajustes de ARIA/cache/
pintura e folha de impressão para gerar currículo em PDF.

Bônus encontrado durante a revisão visual: em telas menores que 760 px o cargo na navbar
empurrava o botão do menu para fora da tela (navegação mobile inacessível). Corrigido.

Pendente por depender de conteúdo que só você tem:

- **Currículo em PDF** (`person.resumeUrl`): sem o arquivo, o botão não aparece.
- **Item 12 (script de build)** e **item 13 (CI)**: são evolução estrutural, não correção.

## Diagnóstico rápido

| Área | Nota | Maior problema |
| --- | --- | --- |
| Visual / identidade | 9/10 | 3 cards "featured" empilhados em largura total |
| Performance | 5/10 | 4,4 MB de PNGs de projeto para imagens decorativas |
| SEO / compartilhamento | 3/10 | `<title>`, description, OG e canonical **vazios** no HTML |
| Acessibilidade | 8/10 | detalhes de ARIA e foco; nada grave |
| Conteúdo / conversão | 6/10 | 424 palavras na seção "Sobre", sem currículo em PDF |
| Robustez | 5/10 | sem JS o site fica **em branco**; `404.html` pode entrar em loop |

---

## P0 — Bloqueadores (resolva antes de divulgar o link)

### 1. O site é invisível para quem lê antes do JavaScript

`index.html:7-19` tem `description`, `og:*`, `twitter:*` e `canonical` **vazios**. Eles só são
preenchidos por `renderMeta()` em `render.js:95`, depois de um `fetch()` do JSON.

Consequência: ao colar o link no LinkedIn, WhatsApp, Discord ou Slack, o preview aparece **sem
título, sem descrição e sem imagem**. O LinkedIn não executa JavaScript. O Bing também não.

```html
<!-- index.html — hoje -->
<meta name="description" content="">
<meta property="og:title" content="">
<meta property="og:image" content="">
<link rel="canonical" href="">
<title>Portfólio</title>
```

Correção mínima (5 minutos, ganho imediato): escreva os valores estáticos no HTML. O JS pode
continuar sobrescrevendo depois.

```html
<title>Yuri Woycick — Analista de Suporte Júnior</title>
<meta name="description" content="Suporte N1, infraestrutura e automação de dados. Bacharel em Sistemas de Informação pela FMU, com passagens por Procon-SP e Mercado Livre.">
<link rel="canonical" href="https://yuriisw.github.io/portfolio-ultra-dark/">
<meta property="og:title" content="Yuri Woycick — Analista de Suporte Júnior">
<meta property="og:description" content="Suporte que resolve. Dados que organizam.">
<meta property="og:image" content="https://yuriisw.github.io/portfolio-ultra-dark/assets/img/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Portfólio de Yuri Woycick">
<meta property="og:site_name" content="Yuri Woycick">
<meta name="twitter:card" content="summary_large_image">
```

Solução definitiva (recomendada, ver item 12): um script de build injeta esses valores a partir do
`content.json`, mantendo a fonte única de verdade.

### 2. Sem JavaScript, a página fica em branco

Todas as seções nascem com `hidden` (`index.html:48, 58, 62, 72, 79, 89, 99, 104`). Se o `fetch`
falhar — `file://`, rede ruim, adblock, erro de sintaxe — o visitante vê **tela preta com um aviso
no canto**. Hoje o site só se sustenta em cima de um único ponto de falha.

Não precisa de SSR. Duas saídas:

- **Curto prazo:** `renderHero()` já está pronto — coloque o hero e o contato como HTML estático e
  deixe o JS só *melhorar*. Se o JSON falhar, a página ainda comunica nome, cargo, e-mail e links.
- **Longo prazo:** build que gera o HTML final (item 12). É o que resolve 1 e 2 de uma vez.

### 3. 4,4 MB de PNG para imagens que são fundo decorativo

```
alerta-med.png         1422 KB   1586×992
sistema-locadora.png   1466 KB   1586×992
base-rh.png            1471 KB   1586×992
og-image.png            300 KB   1200×630
```

São ilustrações escuras com gradiente — o pior caso possível para PNG e o melhor para WebP.
Converter para WebP q82 deve levar cada uma para **80–150 KB** (~90% de queda), e o total de
4,4 MB para algo perto de **400 KB**. Em 4G isso é a diferença entre ~11 s e ~1,5 s de download.

```powershell
# com cwebp (ou qualquer conversor); depois atualize os caminhos no content.json
cwebp -q 82 assets/img/alerta-med.png -o assets/img/alerta-med.webp
```

Junto disso, três ajustes de imagem:

- `render.js:292` fixa `width="1586" height="992"` para **todos** os projetos. Hoje está correto
  por coincidência; se um projeto novo tiver outra proporção, o layout salta. Leia as dimensões do
  JSON (`imageWidth`/`imageHeight`) ou omita-as e reserve a proporção via CSS.
- Gerar uma variante ~800 px (`srcset`) para celular. O card em mobile tem ~350 px de largura; hoje
  baixa 1586 px.
- `og-image.png` pode ir para ~120 KB em WebP/JPEG sem perda visível. Alguns scrapers ainda
  preferem PNG/JPEG — mantenha o nome, só reduza.

### 4. O `404.html` pode entrar em loop

```js
// 404.html:11
const base = new URL('.', window.location.href);
window.location.replace(base.href);
```

Se a URL for `/portfolio-ultra-dark/qualquer/coisa`, `new URL('.')` resolve para
`/portfolio-ultra-dark/qualquer/`, que também não existe → 404 → redireciona para o mesmo lugar.
Melhor apontar explicitamente para a raiz do site:

```html
<script>
  window.location.replace(new URL('/portfolio-ultra-dark/', window.location.origin).href);
</script>
```

### 5. Não existe currículo, e o site é sobre conseguir emprego

`person.resumeUrl` está vazio (`content.json:34`). O `render.js` já sabe renderizar o botão
"Currículo" na navbar (`render.js:206`) — é só preencher. Um recrutador que gosta do site não tem
para onde ir. **Esse é o item de maior retorno por minuto de trabalho.**

---

## P1 — Experiência de leitura

### 6. A seção "Sobre" tem 424 palavras em 10 parágrafos

`data/content.json:100-111`. O texto é bom, mas ninguém lê 424 palavras num portfólio — e ele
empurra a parte que importa (competências) para fora da tela. Sintoma clássico: o visitante vai
direto de "Projetos" para "Contato".

Proposta: manter os 2 primeiros parágrafos ("chave de fenda") e o último, como 3 blocos curtos;
mover os demais para um `<details>` com "Ler a história completa". Mantém 100% do conteúdo,
reduz a altura da seção em ~70%.

### 7. Os três projetos são "featured" — os três ocupam a largura toda

`content.json` marca `featured: true` nos 3, e `renderProjects` (`render.js:326`) ordena por
`featured`. Resultado: três cards gigantes empilhados, cada um com título em ~3,5 rem. O efeito
"destaque" desaparece quando tudo é destaque.

Sugestão: deixe **um** em destaque (Alerta Med, o mais rico) e os outros dois em grid 2 colunas —
o CSS `.projects__grid` já está pronto para isso.

### 8. Todo card de projeto diz a mesma coisa

`render.js:300` hardcoda `'Projeto acadêmico'` e `year` é `null` nos três. Portanto o metadado de
todos os cards é idêntico e não informa nada. Troque por informação que diferencia: ano, tipo
(`TCC`, `Acadêmico`, `Pessoal`), e o **seu papel** ("Back-end, banco e testes"). Esses campos já
cabem no JSON.

### 9. Falta provar impacto com número

Os textos têm os números certos escondidos ("cerca de 500 kits", "mais de 50 mil registros",
"equipe de sete pessoas"), mas eles ficam no meio de parágrafos. Vale expor 3 métricas em
destaque no hero ou logo abaixo: `500+ kits`, `50 mil+ registros`, `3 sistemas entregues`.
É o que faz o recrutador parar de rolar.

### 10. Falta sinal de disponibilidade

O site está em português, é claro sobre o objetivo, mas nunca diz "aberto a oportunidades" de forma
visível no topo. Um selo discreto no hero ("Disponível para oportunidades · São Bernardo do Campo")
— puxando de `person.location`, que hoje só aparece no JSON-LD — resolve.

---

## P2 — Acessibilidade e polimento

### 11. Ajustes pontuais

| Onde | Problema | Correção |
| --- | --- | --- |
| `render.js:149` | `aria-current="true"` na nav | `aria-current="location"` (o valor correto para seção da mesma página) |
| `render.js:273` | `aria-label` sempre diz "(abre em nova aba)" | só quando `isExternalUrl(url)` |
| `index.html:2,23` | classe `no-js` é adicionada e removida, mas o CSS nunca a usa | remover, ou usar de verdade |
| `render.js:510` | `fetch(..., { cache: 'no-store' })` revalida o JSON em toda visita | remover; o GitHub Pages já manda ETag |
| `styles.css:637-650` | halo de 1180 px com `filter: blur(90px)` | em mobile, reduzir para `blur(48px)` ou desligar |
| `styles.css:76-84` | grão fixo em tela cheia com `feTurbulence`, opacidade 0.028 | custo de pintura alto para um efeito quase invisível; desligar em mobile |
| `styles.css:1609` | header com `backdrop-filter: blur(24px) saturate(180%)` | reduzir o saturate; é o efeito mais caro da página em aparelho fraco |

Sobre contraste: os tokens estão bons (`#a1a1a6` sobre preto ≈ 8:1). Não mexi nisso.

### 12. Build de 30 linhas resolve os itens 1, 2 e 7 de uma vez

O ponto fraco arquitetural é que o `content.json` é a fonte única — ótimo — mas o HTML precisa de
metadados estáticos. Um script `build.py` (ou `build.mjs`) que lê o JSON e injeta `<title>`, meta
tags, JSON-LD e o HTML das seções num template resolve tudo, sem framework e sem dependência:

```
data/content.json  ──▶  build.py  ──▶  dist/index.html (estático, indexável, com JS de melhoria)
```

Isso também permite `srcset` automático e hash de cache nos assets. Roda em pre-commit ou no
GitHub Actions. É o único item "estrutural" que eu colocaria no roadmap.

### 13. Verificação contínua

Não há nada que impeça uma imagem de 5 MB de entrar no repositório. Um `lighthouserc` simples ou
um passo de CI com `lychee` (links) + Lighthouse em 90/90/90/90 já pega 80% das regressões. Se
quiser algo ainda mais leve: `npx lighthouse <url> --only-categories=performance,accessibility`.

---

## Roadmap sugerido

**1 hora — maior retorno**
1. Metadados estáticos no `index.html` (item 1)
2. Corrigir o loop do `404.html` (item 4)
3. Converter os 3 PNGs de projeto para WebP (item 3)
4. Preencher `resumeUrl` com o PDF (item 5)

**Meio dia — conversão**
5. Enxugar a seção "Sobre" com `<details>` (item 6)
6. Um destaque + dois cards (item 7)
7. Metadados reais por projeto e faixa de métricas (itens 8 e 9)
8. Selo de disponibilidade no hero (item 10)

**1 dia — robustez**
9. `build.py` gerando HTML estático (itens 1, 2 e 12)
10. `srcset` + dimensões por projeto
11. CI com Lighthouse

## Como medir depois

- `npx lighthouse https://yuriisw.github.io/portfolio-ultra-dark/` — antes e depois (LCP deve sair
  de ~4 s para menos de 2 s só com as imagens).
- Colar o link no LinkedIn Post Inspector para confirmar o preview.
- Abrir com JS desativado: hoje tela preta, depois do item 2 deve ler o essencial.
- Lighthouse mobile com throttling 4G.
