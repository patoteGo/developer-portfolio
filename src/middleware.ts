import { defineMiddleware } from "astro:middleware";
import { authorize } from "./lib/auth";

// Runs for every request. We avoid touching the request cookie except on
// protected prefixes, so prerendering public pages never reads request headers.
export const onRequest = defineMiddleware((context, next) => {
  const { pathname } = context.url;
  const isProtected =
    (pathname.startsWith("/admin") || pathname.startsWith("/api")) &&
    pathname !== "/admin/login" &&
    pathname !== "/api/login";
  if (!isProtected) return next();

  const decision = authorize(pathname, context.cookies.get("session")?.value);
  if (decision === "allow") return next();
  if (decision === "unauthorized") {
    return new Response(JSON.stringify({ error: "unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }
  return context.redirect("/admin/login");
});
