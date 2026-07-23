import type { APIRoute } from "astro";
import { CLEAR_SESSION_COOKIE } from "../../lib/auth";

export const prerender = false;

export const POST: APIRoute = async () => {
  return new Response(null, {
    status: 303,
    headers: { location: "/admin/login", "set-cookie": CLEAR_SESSION_COOKIE },
  });
};
