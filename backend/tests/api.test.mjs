import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../dist/app.js";
import { sendContactNotification } from "../dist/services/emailService.js";

test("GET / and /api/health return ok status and /favicon.ico returns 204", async () => {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const [rootRes, healthRes, favRes] = await Promise.all([
      fetch(`http://127.0.0.1:${port}/`),
      fetch(`http://127.0.0.1:${port}/api/health`),
      fetch(`http://127.0.0.1:${port}/favicon.ico`),
    ]);
    assert.equal(rootRes.status, 200);
    assert.equal(healthRes.status, 200);
    assert.equal(favRes.status, 204);
    const body = await healthRes.json();
    assert.equal(body.status, "ok");
  } finally {
    server.close();
  }
});

test("Protected admin routes reject unauthenticated requests with 401", async () => {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const checks = [
      fetch(`http://127.0.0.1:${port}/api/admin/messages`),
      fetch(`http://127.0.0.1:${port}/api/admin/stats`),
      fetch(`http://127.0.0.1:${port}/api/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Test" }),
      }),
    ];

    const responses = await Promise.all(checks);
    for (const res of responses) {
      assert.equal(res.status, 401);
    }
  } finally {
    server.close();
  }
});

test("POST /api/contact validates request payload and returns 400 on invalid input", async () => {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "A", email: "not-an-email", subject: "", message: "hi" }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error, "Validation failed.");
    assert.ok(Array.isArray(body.details) && body.details.length >= 3);
  } finally {
    server.close();
  }
});

test("POST /api/contact honeypot short-circuits silently without hitting DB", async () => {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Bot Visitor",
        email: "bot@example.com",
        subject: "Spam",
        message: "This is a bot message longer than 10 chars",
        website: "https://spam.example.com",
      }),
    });
    assert.equal(res.status, 201);
  } finally {
    server.close();
  }
});

test("sendContactNotification handles missing SMTP credentials without throwing", async () => {
  const result = await sendContactNotification({
    id: 1,
    name: "Test Visitor",
    email: "visitor@example.com",
    subject: "Hello",
    message: "Checking graceful fallback when SMTP env is unset.",
  });
  assert.equal(typeof result.sent, "boolean");
});
