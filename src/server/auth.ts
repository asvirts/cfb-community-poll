import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

import * as schema from "@schema";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { env } from "cloudflare:workers";

import { db } from "@/server/db";

// Passwords are `salt:key` with scrypt N=16384, r=16, p=1 and a 64-byte key: the format the
// accounts were created with, so existing voters sign in with the passwords they already have.
const SCRYPT_OPTIONS = { N: 16384, r: 16, p: 1, maxmem: 64 * 1024 * 1024 };
const KEY_LENGTH = 64;

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, KEY_LENGTH, SCRYPT_OPTIONS, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

const password = {
  async hash(plain: string) {
    const salt = randomBytes(16).toString("hex");
    return `${salt}:${(await deriveKey(plain, salt)).toString("hex")}`;
  },
  async verify({ hash, password: plain }: { hash: string; password: string }) {
    const [salt, key, ...extra] = hash.split(":");
    if (!salt || !key || extra.length > 0 || key.length !== KEY_LENGTH * 2) return false;
    return timingSafeEqual(await deriveKey(plain, salt), Buffer.from(key, "hex"));
  },
};

function secret(url: URL) {
  if (env.BETTER_AUTH_SECRET) return env.BETTER_AUTH_SECRET;
  // `vp dev` and `vp preview` run on localhost without the production secret.
  if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
    return "local-dev-better-auth-secret-0123456789";
  }
  throw new Error("Set the BETTER_AUTH_SECRET secret on the Worker.");
}

/** Better Auth for one request. The base URL follows the host the request came in on. */
export function createAuth(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const onCloudflareEdge = request.headers.has("cf-connecting-ip") && !import.meta.env.DEV;
  return betterAuth({
    baseURL: origin,
    basePath: "/api/auth",
    secret: secret(url),
    trustedOrigins: [origin],
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    emailAndPassword: { enabled: true, password },
    rateLimit: { enabled: onCloudflareEdge },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
  });
}

export type SessionUser = { id: string; name: string };

export async function getSessionUser(request: Request): Promise<SessionUser | null> {
  // Signed-out visitors carry no session cookie, so skip the auth lookup for them.
  if (!request.headers.get("cookie")?.includes("session_token")) return null;
  const session = await createAuth(request).api.getSession({ headers: request.headers });
  if (!session) return null;
  return { id: session.user.id, name: session.user.name };
}
