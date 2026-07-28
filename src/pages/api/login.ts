import type { APIRoute } from "astro";
import { createSession, sessionCookie, verifyPassword } from "../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  if (!verifyPassword(password)) {
    return new Response(null, {
      status: 303,
      headers: { location: "/admin/login?error=1" },
    });
  }
  return new Response(null, {
    status: 303,
    headers: {
      location: "/admin",
      "set-cookie": sessionCookie(createSession()),
    },
  });
};
