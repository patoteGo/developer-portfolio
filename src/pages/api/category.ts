import type { APIRoute } from "astro";
import { GitHubTransport, renameCategory } from "../../lib/github";

export const prerender = false;

// Gated by middleware: 401 without a valid Admin cookie.
export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const from = String(form.get("from") ?? "");
  const to = String(form.get("to") ?? "").trim();
  if (from && to && from !== to) {
    await renameCategory(from, to, new GitHubTransport());
  }
  return Response.redirect(new URL("/admin/categories", request.url), 303);
};
