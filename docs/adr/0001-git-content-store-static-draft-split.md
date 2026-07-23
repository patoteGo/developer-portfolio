# Git as the content store with a static/draft split (Model A)

The site is a personal portfolio + blog with a single Admin who needs to publish from any browser (including machines with no local git). We decided that **Git is the content store** — posts are markdown files in `src/content/blog/`, committed by the editor through a server-held GitHub token — and the **public site renders only `status: published` posts at build time**, while **Drafts are served only through an Admin-gated `/api/drafts` that reads them from git**. This avoids running a database while keeping the public site fast, SEO-perfect, zero-JS, and provably free of draft leakage.

## Considered options

- **Supabase (Postgres + Auth)** — rejected. Satisfies "edit from anywhere," but turns a deliberately static site into a full dynamic app (DB, migrations, RLS, reader-auth surface) for a single author. Overkill; the "edit from any browser" need is met by committing to git via a token.
- **Cloudflare D1** (was available on the original host) — rejected when we chose to migrate to Vercel; same overkill reasoning as Supabase.
- **Git-as-CMS + static/draft split** — chosen.

## Consequences

- A save is a commit to `main` + a Vercel rebuild, so there is ~1–2 min save-to-live latency (accepted).
- **Mandatory build invariant:** every static path generator and listing (`getStaticPaths` for `/blog/[slug]`, the `/blog` listing, the homepage teaser, any sitemap/RSS) must filter `status === 'published'`. Skipping this anywhere statically generates a Draft's page and makes it publicly reachable.
- Drafts are never in the public HTML bundle — they exist only in git and are returned by `/api/drafts` after the Admin cookie is validated server-side.
- Hard to reverse: the editor, the Content Collection schema, the `/api` surface, and the build's publish-filtering are all built around this.
