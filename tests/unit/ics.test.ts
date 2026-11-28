import { describe, expect, it } from "vitest";
import { buildIcs } from "@/lib/ics";

describe("buildIcs", () => {
  const ics = buildIcs({
    uid: "abc",
    date: new Date(Date.UTC(2026, 11, 28)),
    title: "MyNextBirth check-in",
    description: "How did your 30 days go? Tap the link, it takes a minute.",
    url: "https://mynextbirth.org/checkin/abcdefgh12",
    now: new Date(Date.UTC(2026, 10, 28, 10, 0, 0)),
  });

  it("is an all-day event on the given date", () => {
    expect(ics).toContain("DTSTART;VALUE=DATE:20261228");
    expect(ics).toContain("DTEND;VALUE=DATE:20261229");
    expect(ics).toContain("DTSTAMP:20261128T100000Z");
  });

  it("escapes commas and uses CRLF", () => {
    expect(ics).toContain("How did your 30 days go? Tap the link\\, it takes a minute.");
    expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
  });

  it("folds long lines", () => {
    for (const line of ics.split("\r\n")) expect(line.length).toBeLessThanOrEqual(75);
  });
});
