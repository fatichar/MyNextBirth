import { describe, expect, it } from "vitest";
import { truncateIp } from "@/lib/request-meta";

describe("truncateIp", () => {
  it("truncates IPv4 to /24", () => {
    expect(truncateIp("203.0.113.45")).toBe("203.0.113.0");
  });

  it("handles IPv6-mapped IPv4", () => {
    expect(truncateIp("::ffff:192.168.1.50")).toBe("192.168.1.0");
  });

  it("truncates IPv6 prefix", () => {
    const t = truncateIp("2001:db8:85a3::8a2e:370:7334");
    expect(t.startsWith("2001:db8:85a3")).toBe(true);
  });
});
