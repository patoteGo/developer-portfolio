# Patricio Gonzalez — Developer Portfolio

A fast, responsive portfolio for showcasing selected engineering work, publishing field notes, and making it easy for hiring teams and collaborators to get in touch.

## What is included

- Editorial, mobile-first personal homepage
- Real project links and technology summaries
- Writing section ready for new posts
- About, capabilities, GitHub, LinkedIn, and contact sections
- Search and social-sharing metadata with a custom Open Graph image
- Cloudflare-compatible production build through vinext

## Update the content

Most portfolio content lives in `app/page.tsx`:

- Add or reorder work in the `projects` array.
- Add new articles in the `posts` array.
- Update the About and Contact copy directly in the page component.

Global styling lives in `app/globals.css`. Site title, description, and social metadata live in `app/layout.tsx`.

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

Next.js, React, TypeScript, vinext, Vite, and Cloudflare Workers.
