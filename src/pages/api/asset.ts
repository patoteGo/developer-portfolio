import type { APIRoute } from "astro";
import { GitHubTransport, uploadImage } from "../../lib/github";

export const prerender = false;

// Gated by middleware: 401 without a valid Admin cookie.
// Handles both media uploads (form redirect) and deletions. The editor's
// drag/paste uploads still go to /api/upload, which returns JSON.
export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const transport = new GitHubTransport();
  const back = () =>
    Response.redirect(new URL("/admin/assets", request.url), 303);

  if (String(form.get("action") ?? "") === "delete") {
    const filename = String(form.get("filename") ?? "");
    const sha = String(form.get("sha") ?? "");
    if (filename && sha) await transport.deleteAsset(filename, sha);
    return back();
  }

  const file = form.get("file");
  if (file instanceof File && file.size > 0) {
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    await uploadImage(file.name || "image", base64, transport);
  }
  return back();
};
