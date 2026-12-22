import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  clampDate,
  createISODate,
  endOfMonth,
  formatDate,
  fromISODate,
  getDatePlaceholder,
  getDaysBetween,
  getFirstDayOfWeek,
  getWeekNumber,
  getWeekday,
  isISODate,
  parseDate,
  startOfWeek,
  toISODate,
} from "./dates";

describe("dates", () => {
  it("knows real dates from others", () => {
    expect(isISODate("2028-02-29")).toBe(true);
    for (const bad of ["2026-02-29", "2026-02-30", "2026-13-01", "2026-1-1", "", null, "2026-12-22T10:00"])
      expect(isISODate(bad)).toBe(false);
    expect(createISODate(26, 1, 2)).toBe("0026-01-02");
    expect(createISODate(2026, 4, 31)).toBeNull();
  });

  it("converts from and to Date in the local time zone", () => {
    expect(toISODate(new Date(2026, 11, 22, 23, 59))).toBe("2026-12-22");
    expect(fromISODate("2026-12-22").getTime()).toBe(new Date(2026, 11, 22).getTime());
    expect(toISODate(fromISODate("0026-02-28"))).toBe("0026-02-28");
  });

  it("does sums, also over daylight saving time", () => {
    expect(addDays("2026-03-28", 2)).toBe("2026-03-30");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("9999-12-31", 1)).toBe("9999-12-31");
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2028-02-29", 12)).toBe("2029-02-28");
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
    expect(addMonths("0001-01-15", -1)).toBe("0001-01-01");
    expect(endOfMonth("2028-02-10")).toBe("2028-02-29");
    expect(getDaysBetween("2026-03-01", "2026-04-01")).toBe(31);
    expect(clampDate("2026-05-01", "2026-06-01")).toBe("2026-06-01");
    expect(clampDate("2026-05-01", null, "2026-04-01")).toBe("2026-04-01");
  });

  it("knows weeks", () => {
    expect(getWeekday("2026-12-22")).toBe(2);
    expect(startOfWeek("2026-12-22", 1)).toBe("2026-12-21");
    expect(startOfWeek("2026-12-22", 0)).toBe("2026-12-20");
    expect(getWeekNumber("2026-12-31")).toBe(53);
    expect(getWeekNumber("2027-01-03")).toBe(53);
    expect(getWeekNumber("2027-01-04")).toBe(1);
    expect(getFirstDayOfWeek("en-US")).toBe(0);
    expect(getFirstDayOfWeek("en-GB")).toBe(1);
    expect(getFirstDayOfWeek("not a locale")).toBe(1);
  });

  it("writes dates in the user's language", () => {
    expect(formatDate("2026-12-02", "en-US")).toBe("12/02/2026");
    expect(formatDate("2026-12-02", "nl-NL")).toBe("02-12-2026");
    expect(formatDate("2026-12-02", "en-GB", { dateStyle: "long" })).toBe("2 December 2026");
    // Thailand counts years differently; the calendar doesn't.
    expect(formatDate("2026-12-02", "th-TH")).toContain("2026");
    expect(getDatePlaceholder("en-US")).toBe("MM/DD/YYYY");
    expect(getDatePlaceholder("de-DE")).toBe("DD.MM.YYYY");
  });

  it("reads what people type", () => {
    const parse = (text: string, locale = "en-US") => parseDate(text, locale, "2026-06-15");
    const expected = "2026-12-02";
    for (const text of ["12/02/2026", "12-2-26", "12 2", "120226", "12022026", "2026-12-02"])
      expect(parse(text), text).toBe(expected);
    for (const text of ["Dec 2, 2026", "2 december 2026", "Wed, Dec 2nd", "2026 dec 2"])
      expect(parse(text), text).toBe(expected);
    expect(parse("2/12/2026", "en-GB")).toBe(expected);
    expect(parse("2.12.", "de-DE")).toBe(expected);
    expect(parse("mer. 2 déc. 2026", "fr-FR")).toBe(expected);
    expect(parse("mar. 1 déc. 2026", "fr-FR")).toBe("2026-12-01");
    expect(parse("2 dec 2026", "fr-FR")).toBe(expected);
    expect(parse("2026年12月2日", "ja-JP")).toBe(expected);
    expect(parse(formatDate(expected, "ar-EG"), "ar-EG")).toBe(expected);
    expect(parse("1/1/85")).toBe("1985-01-01");
    for (const text of ["", "hello", "12", "13/13/2026", "2/30/2026", "1/1/202", "1/2/3/4", "ju 2"])
      expect(parse(text), text).toBeNull();
  });

  it("reads back every format it writes", () => {
    for (const locale of ["en-US", "en-GB", "nl-NL", "de-DE", "fr-FR", "es-ES", "pl-PL", "sv-SE", "ko-KR"])
      for (const format of [undefined, { dateStyle: "medium" }, { dateStyle: "full" }] as const)
        for (const date of ["2026-03-10", "2026-05-01", "2026-07-31", "2026-12-22"])
          expect(parseDate(formatDate(date, locale, format), locale), `${locale} ${date}`).toBe(date);
  });
});
