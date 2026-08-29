import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../server";

const SECRET = "mymomentsofclarity";

jest.mock("@contentpi/lib", () => ({
  getBase64: (encoded: string) => JSON.parse(Buffer.from(encoded, "base64").toString("utf8")),
}));

function makeAuthCookie(payload: object): string {
  const token = jwt.sign(
    { data: Buffer.from(JSON.stringify(payload)).toString("base64") },
    SECRET,
    { expiresIn: "1h" }
  );
  return `at=${token}`;
}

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
    // The catch-all serves the built dist HTML; a 404 here means dist is absent,
    // which is expected in a test environment — anything other than a redirect is acceptable
    const res = await request(app).get("/login");
    expect(res.status).not.toBe(302);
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
    // passes the middleware; catch-all then serves dist (may 404 in test env)
    expect(res.status).not.toBe(302);
  });

  it("redirects an unprivileged user to /login", async () => {
    const cookie = makeAuthCookie({ id: "2", privilege: "user", email: "user@example.com" });
    const res = await request(app).get("/dashboard").set("Cookie", cookie);
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe("/login");
  });
});
