import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { APIClient } from "./api-client.mjs";

test("public API, contact persistence, and protected-route rejection", async (t) => {
  const anonymous = new APIClient();
  for (const path of [
    "/api/status",
    "/actuator/health",
    "/api/public/profile",
    "/api/public/projects",
    "/api/public/projects/featured",
    "/api/public/technologies",
    "/api/public/services",
    "/api/public/experiences",
  ]) {
    const response = await anonymous.request(path);
    assert.equal(response.status, 200, `${path} should return HTTP 200`);
  }

  const forbiddenDashboard = await anonymous.request("/api/admin/dashboard");
  assert.equal(forbiddenDashboard.status, 401);

  const id = randomUUID();
  const subject = `phase10-contact-${id}`;
  const publicClient = new APIClient();
  await publicClient.fetchCSRF();
  const created = await publicClient.request("/api/public/contacts", {
    method: "POST",
    csrf: true,
    body: {
      name: `Phase10 ${id.slice(0, 8)}`,
      email: "phase10@example.com",
      subject,
      message: "Mensagem temporaria para validar persistencia.",
    },
  });
  assert.equal(created.status, 201);

  const admin = new APIClient();
  await admin.loginAsAdmin();
  const contacts = await admin.request("/api/admin/contacts?page=0&size=100");
  assert.equal(contacts.status, 200);
  const persisted = contacts.body.content.find((contact) => contact.subject === subject);
  assert.ok(persisted, "contact should be persisted and visible to administrators");

  t.after(async () => {
    const csrf = await admin.fetchCSRF();
    assert.ok(csrf);
    const removed = await admin.request(`/api/admin/contacts/${persisted.id}`, {
      method: "DELETE",
      csrf: true,
    });
    assert.equal(removed.status, 204);
  });

  const marked = await admin.request(`/api/admin/contacts/${persisted.id}/read`, {
    method: "PUT",
    csrf: true,
  });
  assert.equal(marked.status, 200);
  assert.equal(marked.body.read, true);
});
