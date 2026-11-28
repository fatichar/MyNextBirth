import { describe, expect, it } from "vitest";
import {
  animalsAffected,
  formatAnimals,
  iconCount,
  iconScale,
  normaliseConsumption,
  reductions,
  remainingYears,
  summariseImpact,
  totalAnimals,
} from "@/lib/impact";
import { PRODUCTS } from "@/content/products";

describe("remainingYears", () => {
  it("uses the bracket midpoint against life expectancy", () => {
    expect(remainingYears("25-34")).toBe(48);
    expect(remainingYears("under18")).toBe(63);
  });
  it("never drops below the floor", () => {
    expect(remainingYears("65plus")).toBe(8);
  });
  it("defaults to 25–34 when unknown", () => {
    expect(remainingYears(null)).toBe(48);
  });
});

describe("animalsAffected", () => {
  it("is zero for a vegan diet", () => {
    expect(totalAnimals(animalsAffected({}, 50))).toBe(0);
  });

  it("scales linearly with servings and years", () => {
    const a = totalAnimals(animalsAffected({ chicken: 2 }, 10));
    const b = totalAnimals(animalsAffected({ chicken: 4 }, 20));
    expect(b).toBeCloseTo(a * 4, 6);
  });

  it("gives plausible lifetime numbers for a typical omnivore", () => {
    const c = animalsAffected(
      { chicken: 5, eggs: 7, dairy: 14, fish: 2, pork: 2, beef: 2 },
      48
    );
    // ~1,100 broilers, a handful of cattle, under one dairy cow
    expect(c.broiler).toBeGreaterThan(900);
    expect(c.broiler).toBeLessThan(1300);
    expect(c.beefCattle).toBeGreaterThan(1);
    expect(c.beefCattle).toBeLessThan(4);
    expect(c.dairyCow).toBeLessThan(1);
    expect(c.calf).toBeCloseTo(c.dairyCow * 4, 6);
    expect(c.hen).toBeCloseTo(c.maleChick, 6);
  });

  it("ignores negative and non-numeric input", () => {
    expect(normaliseConsumption({ chicken: -3, beef: Number.NaN }).chicken).toBe(0);
    expect(normaliseConsumption({ chicken: -3, beef: Number.NaN }).beef).toBe(0);
  });

  it("every product yields at least one animal kind", () => {
    for (const p of PRODUCTS) expect(p.yields.length).toBeGreaterThan(0);
  });
});

describe("summariseImpact", () => {
  it("reports released animals when consumption drops", () => {
    const s = summariseImpact({ chicken: 7 }, { chicken: 3 }, "25-34");
    expect(s.released).toBeGreaterThan(0);
    expect(s.totalBefore - s.totalAfter).toBeCloseTo(s.released, 9);
  });
  it("reports a negative release when consumption rises", () => {
    expect(summariseImpact({ pork: 1 }, { pork: 2 }, "25-34").released).toBeLessThan(0);
  });
});

describe("icon scaling", () => {
  it("uses one icon per animal for small groups", () => {
    expect(iconScale(80)).toBe(1);
  });
  it("picks a nice scale for large groups", () => {
    expect(iconScale(1000)).toBe(10);
    expect(iconScale(19_500)).toBe(200);
  });
  it("shows at least one icon for fractional animals", () => {
    expect(iconCount(0.4, 1)).toBe(1);
    expect(iconCount(0, 1)).toBe(0);
    expect(iconCount(1000, 10)).toBe(100);
    expect(iconCount(1001, 10)).toBe(101);
  });
});

describe("formatAnimals / reductions", () => {
  it("formats by magnitude", () => {
    expect(formatAnimals(1234.4)).toBe("1,234");
    expect(formatAnimals(2.34)).toBe("2.3");
    expect(formatAnimals(0.04)).toBe("<0.1");
    expect(formatAnimals(0)).toBe("0");
  });
  it("lists reduced products only", () => {
    expect(reductions({ chicken: 5, beef: 2 }, { chicken: 3, beef: 3 })).toEqual([
      { product: "chicken", from: 5, to: 3 },
    ]);
  });
});
