# Patricio Gonzalez — Developer Portfolio

A fast, responsive portfolio for showcasing selected engineering work, publishing field notes, and making it easy for hiring teams and collaborators to get in touch.

## What is included

- Editorial, mobile-first personal homepage
- Real project links and technology summaries
- Writing section ready for new posts
- About, capabilities, GitHub, LinkedIn, and contact sections
- Search and social-sharing metadata with a custom Open Graph image
- Zero-runtime-JavaScript static output
- Cloudflare Workers-compatible deployment wrapper

## Update the content

Most portfolio content lives in `src/pages/index.astro`:

- Add or reorder work in the `projects` array.
- Add new articles in the `posts` array.
- Update the About and Contact copy directly in the page component.

Global styling lives in `src/styles/global.css`. Site title, description, and social metadata live in `src/pages/index.astro`.

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL printed in the terminal.

## Validate a production build

```bash
npm run build
```

## Stack

Astro 7, Tailwind CSS 4, TypeScript 5, Vite 8, and Cloudflare Workers. The production page is pre-rendered HTML and CSS with no client-side JavaScript bundle.
