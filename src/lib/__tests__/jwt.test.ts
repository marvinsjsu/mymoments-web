import jwt from "jsonwebtoken";
import { jwtVerify, getUserData } from "../jwt";

// Mirror the secret used in config/common.json
// TODO: move to an env variable — the secret should never live in a committed config file
const SECRET = "mymomentsofclarity";

function signToken(payload: object, options?: jwt.SignOptions): string {
  return jwt.sign({ data: Buffer.from(JSON.stringify(payload)).toString("base64") }, SECRET, options);
}

// getBase64 in @contentpi/lib decodes a base64 string; mock it to return the decoded object
jest.mock("@contentpi/lib", () => ({
  getBase64: (encoded: string) => JSON.parse(Buffer.from(encoded, "base64").toString("utf8")),
}));

describe("jwtVerify", () => {
  it("calls the callback with decoded user data for a valid token", (done) => {
    const user = { id: "1", email: "test@example.com", privilege: "user" };
    const token = signToken(user);

    jwtVerify(token, (result: any) => {
      expect(result).not.toBe(false);
      expect(result.id).toBe("1");
      expect(result.email).toBe("test@example.com");
      done();
    });
  });

  it("calls the callback with false for an invalid token", (done) => {
    jwtVerify("not-a-valid-token", (result: any) => {
      expect(result).toBe(false);
      done();
    });
  });

  it("calls the callback with false for an expired token", (done) => {
    const user = { id: "2", email: "old@example.com", privilege: "user" };
    const token = signToken(user, { expiresIn: -1 });

    jwtVerify(token, (result: any) => {
      expect(result).toBe(false);
      done();
    });
  });

  it("calls the callback with false when token has no data field", (done) => {
    const token = jwt.sign({ notData: "oops" }, SECRET);

    jwtVerify(token, (result: any) => {
      expect(result).toBe(false);
      done();
    });
  });
});

describe("getUserData", () => {
  it("resolves with decoded user data for a valid token", async () => {
    const user = { id: "3", email: "async@example.com", privilege: "admin" };
    const token = signToken(user);

    const result = await getUserData(token);
    expect(result).not.toBe(false);
    expect(result.privilege).toBe("admin");
  });

  it("resolves with false for an invalid token", async () => {
    const result = await getUserData("garbage");
    expect(result).toBe(false);
  });
});
