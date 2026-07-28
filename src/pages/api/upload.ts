import type { APIRoute } from "astro";
import { GitHubTransport, uploadImage } from "../../lib/github";

export const prerender = false;

// Gated by middleware: 401 without a valid Admin cookie.
export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return new Response(JSON.stringify({ error: "no file" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }
  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const { url } = await uploadImage(
    file.name || "image",
    base64,
    new GitHubTransport(),
  );
  return new Response(JSON.stringify({ url }), {
    headers: { "content-type": "application/json" },
  });
};
