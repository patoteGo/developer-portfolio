import type { APIRoute } from "astro";
import { GitHubTransport, readDrafts } from "../../lib/github";

export const prerender = false;

// Gated by middleware: 401 without a valid Admin cookie.
export const GET: APIRoute = async () => {
  const drafts = await readDrafts(new GitHubTransport());
  return new Response(JSON.stringify(drafts), {
    headers: { "content-type": "application/json" },
  });
};
