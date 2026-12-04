# Portfólio Ultra Dark

Site estático, responsivo e orientado a dados. O conteúdo profissional fica centralizado em `data/content.json`.

## Publicação

| Repositório | URL | Papel |
| --- | --- | --- |
| `yuriiSw/portifoliov1` | https://yuriisw.github.io/portifoliov1/ | **site em produção** — é para cá que os links e metadados apontam |

GitHub Pages com **Deploy from a branch → `main` / (root)**.

O `canonical`, o `og:url`, o `sitemap.xml` e o `robots.txt` apontam todos para essa URL. O `portifoliov1` é o repositório principal do projeto.

Para publicar:

```powershell
git push origin main
```

### Se renomear o repositório

A URL do Pages acompanha o nome (`/portifoliov1/` → `/novonome/`). Nesse caso atualize a URL em cinco lugares: `index.html` (canonical, `og:url`, `og:image`, `twitter:image`), `data/content.json` (`meta.url`), `sitemap.xml`, `robots.txt` e `404.html`.

## Como editar o site

- Edite textos, links, competências, experiências e projetos em `data/content.json`.
- Para adicionar um projeto, inclua um novo objeto em `projects` e salve a imagem em `assets/img/`.
- A galeria da seção "Sobre" vem de `person.gallery` no JSON (array de `{ src, alt }`). As fotos ficam em `assets/img/galeria-*.webp`, em 4:5 (1200×1500, WebP q86). Para acrescentar uma, salve o arquivo e adicione um objeto ao array — o carrossel se ajusta sozinho.
- O campo `person.resumeUrl` permanece vazio até a definição do PDF oficial. Ao publicar um currículo, coloque o PDF em `assets/` e informe o caminho relativo no JSON — o botão "Currículo" aparece sozinho na navbar.
- Os metadados sociais (`og:*`, `twitter:*`) e o `<title>` também ficam fixos em `index.html`, porque redes sociais não executam JavaScript. Ao mudar nome, cargo ou imagem de compartilhamento, atualize **os dois lugares**: `index.html` e `data/content.json`.
- `robots.txt`, `sitemap.xml` e os metadados de `index.html` apontam para `https://yuriisw.github.io/portifoliov1/`.

### Campos do JSON que alimentam a página

| Campo | Efeito |
| --- | --- |
| `person.availability` | Selo verde "Disponível para oportunidades" no topo do hero |
| `hero.highlights` | Linha de números (`value` / `label`) abaixo dos botões; omita para remover |
| `projects[].kind` | Etiqueta do card (`TCC`, `Acadêmico`, `Pessoal`…) |
| `projects[].role` | Sua participação no projeto; aparece ao lado da etiqueta |
| `projects[].featured` | Só um projeto deve ficar `true`: ele ocupa a largura toda e os demais vão para o grid de duas colunas |
| `projects[].image*` | `image` (WebP grande), `imageSmall` (WebP 800 px, usado em telas pequenas), `imageWidth` / `imageHeight` (evitam salto de layout) |
| `about.lead` | Parágrafos sempre visíveis |
| `about.details` + `about.detailsLabel` | Parágrafos escondidos atrás de "Ler a história completa" |
| `about.closing` | Parágrafos finais, destacados |

### Imagens

- As artes dos projetos estão em **WebP** (`assets/img/*.webp`) com uma variante de 800 px (`*-800.webp`). O total caiu de ~4,4 MB (PNG) para ~200 KB.
- Os `.png` originais continuam na pasta como fonte, mas não são mais referenciados pela página. Se for editar uma arte, salve o PNG, gere novamente o WebP e mantenha as duas variantes.
- `assets/img/og-image.png` é a imagem de compartilhamento (1200×630). Ela precisa continuar existindo nesse caminho.

### Visual

- A fonte **Archivo** é servida pelo próprio repositório (`assets/fonts/`, licença OFL), sem chamada a serviços externos.
- O gráfico do topo (`assets/js/hero-viz.js`) é ilustrativo. As alturas das colunas ficam na constante `COLUMNS`. Com “reduzir movimento” ativado no sistema, ele aparece já organizado.

## Currículo em PDF a partir da página

O site tem folha de estilo de impressão: **Ctrl+P → Salvar como PDF** gera um currículo limpo, sem menu, sem imagens e com a história completa já aberta. Serve como solução provisória enquanto o PDF oficial não existe.

## Executar localmente

O carregamento do JSON exige um servidor HTTP local:

```powershell
python -m http.server 8000 --directory portifoliov1
```

Abra `http://localhost:8000`. Ao abrir `index.html` diretamente, o navegador bloqueia `fetch()` em `file://`; nesse caso o site mostra um bloco de conteúdo essencial em vez de uma página vazia.

## Deploy do zero

Ao criar um repositório novo e publicar o site nele:

```powershell
git init
git add .
git commit -m "Create portfolio site"
git branch -M main
git remote add origin URL_DO_REPOSITORIO
git push -u origin main
```

No GitHub, acesse **Settings → Pages → Deploy from a branch → main / (root)**. O build leva cerca de um minuto; confira pelo título da aba que a versão publicada é a atual.
