import assert from "node:assert/strict";
import test from "node:test";

// Env is read at call time, so set it before invoking the auth functions.
process.env.SESSION_SECRET = "test-secret";
process.env.ADMIN_PASSWORD = "correct-horse-battery-staple";

const { verifyPassword, createSession, verifySession, authorize } =
  await import("../src/lib/auth.ts");
const login = await import("../src/pages/api/login.ts");

test("verifyPassword accepts the right password and rejects wrong ones", () => {
  assert.equal(verifyPassword("correct-horse-battery-staple"), true);
  assert.equal(verifyPassword("nope"), false);
  assert.equal(verifyPassword(""), false);
});

test("a session token round-trips; tampering and garbage fail", () => {
  const token = createSession();
  assert.equal(verifySession(token), true);
  assert.equal(verifySession(token.slice(0, -1) + "x"), false); // tampered
  assert.equal(verifySession("admin.123.sig"), false); // bogus signature
  assert.equal(verifySession("garbage"), false);
});

test("a token signed with a different secret is rejected", () => {
  const token = createSession();
  process.env.SESSION_SECRET = "a-different-secret";
  assert.equal(verifySession(token), false);
  process.env.SESSION_SECRET = "test-secret";
  assert.equal(verifySession(token), true); // back to the signing secret
});

test("authorize allows public routes and gates protected ones", () => {
  // public
  assert.equal(authorize("/"), "allow");
  assert.equal(authorize("/blog"), "allow");
  assert.equal(authorize("/blog/hello-world"), "allow");
  assert.equal(authorize("/admin/login"), "allow");
  assert.equal(authorize("/api/login"), "allow");
  // protected, no cookie
  assert.equal(authorize("/admin"), "redirect");
  assert.equal(authorize("/admin/post/abc"), "redirect");
  assert.equal(authorize("/api/drafts"), "unauthorized");
  assert.equal(authorize("/api/save"), "unauthorized");
  // protected, valid cookie
  const token = createSession();
  assert.equal(authorize("/admin", token), "allow");
  assert.equal(authorize("/api/drafts", token), "allow");
  // protected, bogus cookie
  assert.equal(authorize("/admin", "bad"), "redirect");
});

const formRequest = (password) =>
  new Request("http://localhost/api/login", {
    method: "POST",
    body: new URLSearchParams({ password }),
  });

test("POST /api/login sets a session cookie on success, bounces on failure", async () => {
  const ok = await login.POST({
    request: formRequest("correct-horse-battery-staple"),
  });
  assert.equal(ok.status, 303);
  assert.equal(ok.headers.get("location"), "/admin");
  assert.match(ok.headers.get("set-cookie") ?? "", /^session=admin\./);

  const bad = await login.POST({ request: formRequest("wrong") });
  assert.equal(bad.status, 303);
  assert.equal(bad.headers.get("location"), "/admin/login?error=1");
  assert.equal(bad.headers.get("set-cookie"), null);
});
