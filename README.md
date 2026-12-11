# Defior Decor

Blog **Defior Decor** (*Seu blog de decoração!*) recriado em **Next.js (App Router)** com geração estática (SSG) e todos os conteúdos e imagens migrados do WordPress para total independência e alta performance na Vercel.

## O que foi migrado

- **220 artigos** completos com as mesmas URLs (`/[slug]/`) para preservação de SEO
- **28 categorias** (`/category/[slug]/`) + menu superior com as 22 categorias originais
- **3 páginas institucionais** (`/sobre-nos/`, `/contato/`, `/politica-de-privacidade/`)
- **3 arquivos de autor** (`/author/[slug]/`)
- **211 imagens** locais em `public/uploads/` (logo, ícones, imagens destacadas e imagens internas)
- **Busca integrada** (`/?s=...`) na barra lateral e listagem paginada (*More Posts*)
- **SEO automático** com `sitemap.xml` e `robots.txt`

## Desenvolvimento local

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
npm start
```
