# Portfólio Ultra Dark

Site estático, responsivo e orientado a dados. O conteúdo profissional fica centralizado em `data/content.json`.

## Como editar o site

- Edite textos, links, competências, experiências e projetos em `data/content.json`.
- Para adicionar um projeto, inclua um novo objeto em `projects` e salve a imagem em `assets/img/`.
- A galeria da seção "Sobre" vem de `person.gallery` no JSON (array de `{ src, alt }`). As fotos ficam em `assets/img/galeria-*.webp`, em 4:5 (1200×1500, WebP q86). Para acrescentar uma, salve o arquivo e adicione um objeto ao array — o carrossel se ajusta sozinho.
- O campo `person.resumeUrl` permanece vazio até a definição do PDF oficial. Ao publicar um currículo, coloque o PDF em `assets/` e informe o caminho relativo no JSON.
- Atualize `meta.url`, `robots.txt` e `sitemap.xml` caso o nome do repositório seja diferente de `portfolio-ultra-dark`.

## Executar localmente

O carregamento do JSON exige um servidor HTTP local:

```powershell
python -m http.server 8000 --directory portfolio-ultra-dark
```

Abra `http://localhost:8000`. Ao abrir `index.html` diretamente, o site exibe um aviso discreto porque navegadores bloqueiam `fetch()` em `file://`.

## Publicar no GitHub Pages

Execute os comandos dentro desta pasta apenas quando ela estiver em um repositório próprio:

```powershell
git init
git add .
git commit -m "Create portfolio site"
git branch -M main
git remote add origin URL_DO_REPOSITORIO
git push -u origin main
```

No GitHub, acesse **Settings → Pages → Deploy from a branch → main / (root)**.
