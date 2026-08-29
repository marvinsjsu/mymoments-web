import request from "supertest";
import { app } from "../server";
import { makeAuthCookie } from "./helpers/auth";

jest.mock("@contentpi/lib", () => ({
  getBase64: (encoded: string) => JSON.parse(Buffer.from(encoded, "base64").toString("utf8")),
}));

describe("GET /logout", () => {
  it("clears the auth cookie and redirects to /", async () => {
    const res = await request(app).get("/logout");
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("/");
    const setCookie = res.headers["set-cookie"] as string[] | undefined;
    const cleared = setCookie?.some((c: string) => c.startsWith("at=;"));
    expect(cleared).toBe(true);
  });
});

describe("GET /login", () => {
  it("allows access when not authenticated", async () => {
    const res = await request(app).get("/login");
    // Catch-all serves dist HTML (200) or 404 when dist is absent in test env.
    // Either is acceptable — a redirect would mean the middleware blocked access.
    expect([200, 404]).toContain(res.status);
  });
});

describe("GET /dashboard", () => {
  it("redirects to /login when no auth cookie is present", async () => {
    const res = await request(app).get("/dashboard");
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("/login");
  });

  it("allows a god-privilege user through", async () => {
    const cookie = makeAuthCookie({ id: "1", privilege: "god", email: "god@example.com" });
    const res = await request(app).get("/dashboard").set("Cookie", cookie);
    expect([200, 404]).toContain(res.status);
  });

  it("allows an admin-privilege user through", async () => {
    const cookie = makeAuthCookie({ id: "2", privilege: "admin", email: "admin@example.com" });
    const res = await request(app).get("/dashboard").set("Cookie", cookie);
    // NOTE: this test will FAIL until the middleware admin branch is fixed.
    // The isConnected middleware currently redirects admin users instead of calling next().
    expect([200, 404]).toContain(res.status);
  });

  it("redirects an unprivileged user to /login", async () => {
    const cookie = makeAuthCookie({ id: "3", privilege: "user", email: "user@example.com" });
    const res = await request(app).get("/dashboard").set("Cookie", cookie);
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("/login");
  });
});
