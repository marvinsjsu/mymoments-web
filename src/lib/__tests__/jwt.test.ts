import jwt from "jsonwebtoken";
import { jwtVerify, getUserData } from "../jwt";
import { signTestToken } from "../../__tests__/helpers/auth";

jest.mock("@contentpi/lib", () => ({
  getBase64: (encoded: string) => JSON.parse(Buffer.from(encoded, "base64").toString("utf8")),
}));

describe("jwtVerify", () => {
  it("calls the callback with decoded user data for a valid token", (done) => {
    const user = { id: "1", email: "test@example.com", privilege: "user" };
    const token = signTestToken(user);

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
    const token = signTestToken(user, { expiresIn: -1 });

    jwtVerify(token, (result: any) => {
      expect(result).toBe(false);
      done();
    });
  });

  it("calls the callback with false when token has no data field", (done) => {
    const token = jwt.sign({ notData: "oops" }, "any-secret");

    jwtVerify(token, (result: any) => {
      expect(result).toBe(false);
      done();
    });
  });
});

describe("getUserData", () => {
  it("resolves with decoded user data for a valid token", async () => {
    const user = { id: "3", email: "async@example.com", privilege: "admin" };
    const token = signTestToken(user);

    const result = await getUserData(token);
    expect(result).not.toBe(false);
    expect(result.privilege).toBe("admin");
  });

  it("resolves with false for an invalid token", async () => {
    const result = await getUserData("garbage");
    expect(result).toBe(false);
  });
});
