import jwt, { SignOptions } from "jsonwebtoken";
import config from "../../config";

// Mirrors the payload shape in src/lib/jwt.ts — update both if the structure changes.
// Uses the same secret as production so tokens are verifiable by the real jwt module.
// When the secret moves to an env var, updating config/index.ts is the only required change.
export function signTestToken(payload: object, options?: SignOptions): string {
  return jwt.sign(
    { data: Buffer.from(JSON.stringify(payload)).toString("base64") },
    config.security.secretKey,
    options
  );
}

export function makeAuthCookie(payload: object, options?: SignOptions): string {
  return `at=${signTestToken(payload, { expiresIn: "1h", ...options })}`;
}
