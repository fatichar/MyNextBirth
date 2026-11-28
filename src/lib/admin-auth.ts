import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { getServerEnv } from "./env";

const COOKIE_NAME = "mnb_admin_session";
const MAX_AGE_SEC = 60 * 60 * 12; // 12 hours

function getSecret(): string {
  const env = getServerEnv();
  return (
    env.ADMIN_SESSION_SECRET ||
    env.ADMIN_PASSWORD ||
    "dev-only-insecure-secret"
  );
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function createAdminSessionToken(username: string): string {
  const exp = Date.now() + MAX_AGE_SEC * 1000;
  const payload = `${username}:${exp}`;
  return `${payload}:${sign(payload)}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(":");
  if (parts.length !== 3) return false;
  const [username, expStr, sig] = parts;
  if (!username || !expStr || !sig) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;

  const env = getServerEnv();
  if (username !== env.ADMIN_USERNAME) return false;

  const payload = `${username}:${expStr}`;
  const expected = sign(payload);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function verifyAdminCredentials(
  username: string,
  password: string
): boolean {
  const env = getServerEnv();
  if (!env.ADMIN_PASSWORD) {
    // In development without password, allow a known default only in non-production
    if (env.NODE_ENV !== "production" && username === "admin" && password === "admin") {
      return true;
    }
    return false;
  }
  if (username !== env.ADMIN_USERNAME) return false;
  try {
    const a = Buffer.from(password);
    const b = Buffer.from(env.ADMIN_PASSWORD);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export { COOKIE_NAME, MAX_AGE_SEC };
