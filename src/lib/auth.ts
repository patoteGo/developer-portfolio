import { createHmac, timingSafeEqual } from "node:crypto";

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return secret;
}

/** Constant-time password check against ADMIN_PASSWORD. */
export function verifyPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("ADMIN_PASSWORD is not set");
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

/** A new signed session token: "admin.<timestamp>.<signature>". */
export function createSession(): string {
  const payload = `admin.${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

/** True only for a token signed by this server's secret. */
export function verifySession(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "admin") return false;
  const candidate = `${parts[0]}.${parts[1]}.${sign(`${parts[0]}.${parts[1]}`)}`;
  const a = Buffer.from(token);
  const b = Buffer.from(candidate);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export type AuthDecision = "allow" | "redirect" | "unauthorized";

/**
 * Middleware gating logic — pure, so it can be tested without Astro's runtime.
 * Pages under /admin redirect to the login page; API routes return unauthorized.
 */
export function authorize(pathname: string, cookie?: string): AuthDecision {
  if (pathname === "/admin/login" || pathname === "/api/login") return "allow";
  const isProtected =
    pathname.startsWith("/admin") || pathname.startsWith("/api");
  if (!isProtected) return "allow";
  if (cookie && verifySession(cookie)) return "allow";
  return pathname.startsWith("/api") ? "unauthorized" : "redirect";
}

/** Set-Cookie value for a fresh session (30 days). */
export function sessionCookie(token: string): string {
  return `session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`;
}

// ponytail: no session expiry. Add a Max-Age re-issue if stale sessions matter.
export const CLEAR_SESSION_COOKIE =
  "session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0";
