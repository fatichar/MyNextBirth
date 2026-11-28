import { describe, expect, it, beforeEach } from "vitest";
import { rateLimit, _resetRateLimitStore } from "@/lib/rate-limit";

describe("rateLimit", () => {
  beforeEach(() => {
    _resetRateLimitStore();
  });

  it("allows requests under the max", () => {
    for (let i = 0; i < 5; i++) {
      const r = rateLimit("k1", { windowMs: 60_000, max: 5 });
      expect(r.allowed).toBe(true);
    }
  });

  it("blocks when max exceeded", () => {
    for (let i = 0; i < 3; i++) {
      rateLimit("k2", { windowMs: 60_000, max: 3 });
    }
    const blocked = rateLimit("k2", { windowMs: 60_000, max: 3 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("isolates keys", () => {
    rateLimit("a", { max: 1, windowMs: 60_000 });
    expect(rateLimit("a", { max: 1, windowMs: 60_000 }).allowed).toBe(false);
    expect(rateLimit("b", { max: 1, windowMs: 60_000 }).allowed).toBe(true);
  });
});
