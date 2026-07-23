import { createHmac, timingSafeEqual } from "node:crypto";
//#region src/lib/auth.ts
function getSecret() {
	const secret = process.env.SESSION_SECRET;
	if (!secret) throw new Error("SESSION_SECRET is not set");
	return secret;
}
/** Constant-time password check against ADMIN_PASSWORD. */
function verifyPassword(password) {
	const expected = process.env.ADMIN_PASSWORD;
	if (!expected) throw new Error("ADMIN_PASSWORD is not set");
	const a = Buffer.from(password);
	const b = Buffer.from(expected);
	if (a.length !== b.length) return false;
	return timingSafeEqual(a, b);
}
function sign(payload) {
	return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}
/** A new signed session token: "admin.<timestamp>.<signature>". */
function createSession() {
	const payload = `admin.${Date.now()}`;
	return `${payload}.${sign(payload)}`;
}
/** True only for a token signed by this server's secret. */
function verifySession(token) {
	const parts = token.split(".");
	if (parts.length !== 3 || parts[0] !== "admin") return false;
	const candidate = `${parts[0]}.${parts[1]}.${sign(`${parts[0]}.${parts[1]}`)}`;
	const a = Buffer.from(token);
	const b = Buffer.from(candidate);
	if (a.length !== b.length) return false;
	return timingSafeEqual(a, b);
}
/**
* Middleware gating logic — pure, so it can be tested without Astro's runtime.
* Pages under /admin redirect to the login page; API routes return unauthorized.
*/
function authorize(pathname, cookie) {
	if (pathname === "/admin/login" || pathname === "/api/login") return "allow";
	if (!(pathname.startsWith("/admin") || pathname.startsWith("/api"))) return "allow";
	if (cookie && verifySession(cookie)) return "allow";
	return pathname.startsWith("/api") ? "unauthorized" : "redirect";
}
/** Set-Cookie value for a fresh session (30 days). */
function sessionCookie(token) {
	return `session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`;
}
var CLEAR_SESSION_COOKIE = "session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0";
//#endregion
export { verifyPassword as a, sessionCookie as i, authorize as n, createSession as r, CLEAR_SESSION_COOKIE as t };
