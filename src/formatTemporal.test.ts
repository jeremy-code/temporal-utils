import { enUS } from "date-fns/locale";
import { Temporal } from "temporal-polyfill";
import { describe, expect, test } from "vitest";

import { formatTemporal } from "./formatTemporal.ts";

describe("formatTemporal()", () => {
  describe("formats current time", () => {
    test.for([
      ["Instant", Temporal.Now.instant(), "yyyy-MM-dd'T'HH:mm:ss.SSSXXX"],
      [
        "PlainDateTime",
        Temporal.Now.plainDateTimeISO(),
        "yyyy-MM-dd'T'HH:mm:ss.SSS",
      ],
      ["PlainDate", Temporal.Now.plainDateISO(), "yyyy-MM-dd"],
      [
        "PlainYearMonth",
        Temporal.Now.plainDateISO().toPlainYearMonth(),
        "yyyy-MM",
      ],
      ["PlainMonthDay", Temporal.Now.plainDateISO().toPlainMonthDay(), "MM-dd"],
      ["PlainTime", Temporal.Now.plainTimeISO(), "HH:mm:ss.SSS"],
    ] as const)("formats %s (%s) correctly", ([, input, format]) => {
      expect(formatTemporal(input, format)).toBe(
        input.toString({ timeZone: Temporal.Now.timeZoneId() }),
      );
    });

    test.for([
      [Temporal.Now.zonedDateTimeISO(), "yyyy-MM-dd'T'HH:mm:ss.SSSXXX"],
      [
        Temporal.Now.zonedDateTimeISO().withTimeZone("Europe/London"),
        "yyyy-MM-dd'T'HH:mm:ss.SSSXXX",
      ],
      [
        Temporal.ZonedDateTime.from({
          year: 1918,
          day: 11,
          month: 11,
          hour: 11,
          minute: 0,
          second: 0,
          timeZone: "+00:00",
        }),
        "yyyy-MM-dd'T'HH:mm:ssxxx",
      ],
    ] as const)("formats ZonedDateTime (%s) correctly", ([input, format]) => {
      expect(formatTemporal(input, format)).toBe(
        // Ignore named timezone in output
        input.toString().split("[")[0],
      );
    });
  });

  describe("deterministic formatting", () => {
    test("formats Instant with UTC offset", () => {
      const instant = Temporal.Instant.from("2024-03-15T10:20:30.456Z");

      expect(formatTemporal(instant, "yyyy-MM-dd'T'HH:mm:ss.SSSXXX")).toBe(
        // remove named timezone
        instant
          .toZonedDateTimeISO(Temporal.Now.timeZoneId())
          .toString()
          .split("[")[0],
      );
    });

    test.for([
      [
        Temporal.PlainDateTime.from("2024-03-15T10:20:30.456"),
        "yyyy-MM-dd'T'HH:mm:ss.SSS",
        "2024-03-15T10:20:30.456",
      ],
      [Temporal.PlainDate.from("2024-02-29"), "yyyy-MM-dd", "2024-02-29"],
      [Temporal.PlainYearMonth.from("2024-02"), "yyyy-MM", "2024-02"],
      [Temporal.PlainMonthDay.from("12-25"), "MM-dd", "12-25"],
      [Temporal.PlainTime.from("23:59:58.123"), "HH:mm:ss.SSS", "23:59:58.123"],
    ] as const)("formats %s (%s) correctly", ([input, format, expected]) => {
      expect(formatTemporal(input, format)).toBe(expected);
    });
  });

  describe("ZonedDateTime handling", () => {
    test("formats ZonedDateTime with named timezone", () => {
      const input = Temporal.ZonedDateTime.from(
        "2024-06-15T12:34:56.789-07:00[America/Los_Angeles]",
      );

      expect(formatTemporal(input, "yyyy-MM-dd'T'HH:mm:ss.SSSXXX")).toBe(
        "2024-06-15T12:34:56.789-07:00",
      );
    });

    test("preserves timezone offset during DST transition", () => {
      const input = Temporal.ZonedDateTime.from(
        "2024-07-01T12:00:00-07:00[America/Los_Angeles]",
      );

      expect(formatTemporal(input, "XXX")).toBe("-07:00");
    });

    test("formats historical UTC offset correctly", () => {
      const input = Temporal.ZonedDateTime.from({
        year: 1918,
        month: 11,
        day: 11,
        hour: 11,
        minute: 0,
        second: 0,
        timeZone: "+00:00",
      });

      expect(formatTemporal(input, "yyyy-MM-dd'T'HH:mm:ssxxx")).toBe(
        "1918-11-11T11:00:00+00:00",
      );
    });
  });

  describe("format options", () => {
    test("passes format options through to date-fns", () => {
      const input = Temporal.PlainDate.from("2024-03-15");

      expect(
        formatTemporal(input, "MMMM", {
          locale: enUS,
        }),
      ).toBe("March");
    });
  });

  describe("edge cases", () => {
    test("preserves millisecond precision", () => {
      const input = Temporal.PlainTime.from("01:02:03.004");

      expect(formatTemporal(input, "HH:mm:ss.SSS")).toBe("01:02:03.004");
    });

    test("supports alternative format strings", () => {
      const input = Temporal.PlainDate.from("2024-03-15");

      expect(formatTemporal(input, "EEEE, MMMM do yyyy")).toBe(
        "Friday, March 15th 2024",
      );
    });

    test("handles PlainMonthDay leap day", () => {
      const input = Temporal.PlainMonthDay.from({
        month: 2,
        day: 29,
      });

      expect(() => formatTemporal(input, "MM-dd")).toThrow(RangeError);
    });

    test("formats midnight correctly", () => {
      const input = Temporal.PlainTime.from("00:00:00.000");

      expect(formatTemporal(input, "HH:mm:ss.SSS")).toBe("00:00:00.000");
    });
  });
});
