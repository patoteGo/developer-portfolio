import type { APIRoute } from "astro";
import {
  deletePost,
  GitHubTransport,
  savePost,
  type PostInput,
} from "../../lib/github";

export const prerender = false;

const str = (form: FormData, key: string, fallback = ""): string => {
  const value = form.get(key);
  return value == null ? fallback : String(value);
};

// Gated by middleware: 401 without a valid Admin cookie.
export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const transport = new GitHubTransport();
  const redirectTo = (path: string) =>
    Response.redirect(new URL(path, request.url), 303);

  if (str(form, "action") === "delete") {
    await deletePost(str(form, "slug"), transport);
    return redirectTo("/admin/posts");
  }

  const input: PostInput = {
    slug: str(form, "slug"),
    title: str(form, "title"),
    status: form.get("status") === "published" ? "published" : "draft",
    date: str(form, "date", new Date().toISOString().slice(0, 10)),
    summary: str(form, "summary"),
    category: str(form, "category", "Uncategorized"),
    tags: str(form, "tags")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    body: str(form, "body"),
  };
  const existingSlug = form.get("existingSlug")
    ? str(form, "existingSlug")
    : undefined;
  const { slug } = await savePost(input, transport, existingSlug);
  return redirectTo(`/admin/post/${slug}`);
};
