import { createHash } from "crypto";
import { getServerEnv } from "./env";

/**
 * Privacy-preserving request key.
 * We never store raw IPs. For abuse prevention we may hash:
 *   truncated IP (if available) + salt + user-agent class
 */
export function hashRequestKey(parts: {
  ip?: string | null;
  userAgent?: string | null;
}): { requestKeyHash: string | null; userAgentHash: string | null } {
  const env = getServerEnv();
  const salt = env.IP_HASH_SALT;

  let requestKeyHash: string | null = null;
  if (parts.ip) {
    // Truncate IPv4 to /24, IPv6 to /48-ish (first 3 hextets)
    const truncated = truncateIp(parts.ip);
    requestKeyHash = createHash("sha256")
      .update(`${salt}|${truncated}`)
      .digest("hex")
      .slice(0, 32);
  }

  let userAgentHash: string | null = null;
  if (parts.userAgent) {
    userAgentHash = createHash("sha256")
      .update(`${salt}|ua|${parts.userAgent.slice(0, 200)}`)
      .digest("hex")
      .slice(0, 16);
  }

  return { requestKeyHash, userAgentHash };
}

export function truncateIp(ip: string): string {
  const cleaned = ip.replace("::ffff:", "").trim();
  if (cleaned.includes(".")) {
    const octets = cleaned.split(".");
    if (octets.length === 4) {
      return `${octets[0]}.${octets[1]}.${octets[2]}.0`;
    }
  }
  if (cleaned.includes(":")) {
    const hextets = cleaned.split(":");
    return hextets.slice(0, 3).join(":") + "::";
  }
  return "unknown";
}

export function getClientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? null;
  }
  return headers.get("x-real-ip");
}
