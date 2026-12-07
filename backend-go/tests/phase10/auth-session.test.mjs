import assert from "node:assert/strict";
import test from "node:test";
import { APIClient } from "./api-client.mjs";

test("CSRF, failed login, session refresh, logout, and persisted administrator", async () => {
  const email = process.env.PHASE10_ADMIN_EMAIL;
  const password = process.env.PHASE10_ADMIN_PASSWORD;
  assert.ok(email && password, "test administrator credentials must be configured");

  const client = new APIClient();
  await client.fetchCSRF();
  const invalid = await client.request("/api/auth/login", {
    method: "POST",
    csrf: true,
    body: { email, password: `${password}-invalid` },
  });
  assert.equal(invalid.status, 401);

  const authenticated = await client.login(email, password);
  assert.equal(authenticated.status, 200);
  assert.equal(client.cookies.has("BT_SESSION"), true);
  const sessionCookie = authenticated.headers.getSetCookie().find((cookie) => cookie.startsWith("BT_SESSION="));
  assert.ok(sessionCookie, "login should issue the session cookie");
  assert.match(sessionCookie, /HttpOnly/i);
  assert.match(sessionCookie, /Path=\/api/i);
  assert.match(sessionCookie, /SameSite=Strict/i);

  const me = await client.request("/api/auth/me");
  assert.equal(me.status, 200);
  assert.equal(me.body.email, email);
  assert.equal(me.body.role, "ADMIN");

  const refreshed = await client.request("/api/auth/refresh", {
    method: "POST",
    csrf: true,
  });
  assert.equal(refreshed.status, 200);
  assert.equal((await client.request("/api/auth/me")).status, 200);

  const logout = await client.request("/api/auth/logout", {
    method: "POST",
    csrf: true,
  });
  assert.equal(logout.status, 204);
  assert.equal(client.cookies.has("BT_SESSION"), false);
  assert.equal((await client.request("/api/auth/me")).status, 401);
});
