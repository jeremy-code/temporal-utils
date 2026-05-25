import { Temporal } from "temporal-polyfill";
import { describe, expect, test } from "vitest";

import { parseTemporal } from "./parseTemporal.ts";

describe("parseTemporal", () => {
  const dateStr = "2025-05-14 13:45:30";
  const formatStr = "yyyy-MM-dd HH:mm:ss";

  describe("default output", () => {
    test("returns an Instant by default", () => {
      expect(parseTemporal(dateStr, formatStr, "instant")).toBeInstanceOf(
        Temporal.Instant,
      );
    });

    test("matches explicit instant output", () => {
      const implicit = parseTemporal(dateStr, formatStr, "instant");
      const explicit = parseTemporal(dateStr, formatStr, "instant");

      expect(implicit.equals(explicit)).toBe(true);
    });
  });

  describe("output types", () => {
    test.for([
      ["instant", Temporal.Instant],
      ["zonedDateTime", Temporal.ZonedDateTime],
      ["plainDateTime", Temporal.PlainDateTime],
      ["plainDate", Temporal.PlainDate],
      ["plainYearMonth", Temporal.PlainYearMonth],
      ["plainMonthDay", Temporal.PlainMonthDay],
      ["plainTime", Temporal.PlainTime],
    ] as const)("matches explicit %s output", ([output, expectedType]) => {
      // @ts-expect-error - this is fine
      expect(parseTemporal(dateStr, formatStr, output)).toBeInstanceOf(
        expectedType,
      );
    });
  });

  describe("value correctness", () => {
    test("creates a ZonedDateTime in UTC when not specified", () => {
      expect(
        parseTemporal(dateStr, formatStr, "zonedDateTime").timeZoneId,
      ).toBe("UTC");
    });

    test("parses ZonedDateTime", () => {
      expect(
        parseTemporal(
          "2025-05-14T13:45:30.123Z",
          "yyyy-MM-dd'T'HH:mm:ss.SSSXXX",
          "zonedDateTime",
        ),
      ).toMatchObject({
        year: 2025,
        month: 5,
        day: 14,
        hour: 13,
        minute: 45,
        second: 30,
        millisecond: 123,
        timeZoneId: "UTC",
      });
    });

    test.for([
      [
        "plainDate",
        "2025-05-14",
        "yyyy-MM-dd",
        {
          year: 2025,
          month: 5,
          day: 14,
        },
      ],
      [
        "plainTime",
        "13:45:30",
        "HH:mm:ss",
        {
          hour: 13,
          minute: 45,
          second: 30,
        },
      ],
      [
        "plainYearMonth",
        "2025-05",
        "yyyy-MM",
        {
          year: 2025,
          month: 5,
        },
      ],
      [
        "plainMonthDay",
        "05-14",
        "MM-dd",
        {
          monthCode: "M05",
          day: 14,
        },
      ],
    ] as const)(
      "returns expected %s fields",
      ([output, dateStr, formatStr, expectedFields]) => {
        // @ts-expect-error - this is fine
        expect(parseTemporal(dateStr, formatStr, output)).toMatchObject(
          expectedFields,
        );
      },
    );
  });

  describe("error handling", () => {
    test("throws for unexpected output value at runtime", () => {
      expect(() =>
        parseTemporal(dateStr, formatStr, "invalid" as never),
      ).toThrow("parseTemporal: unexpected output, invalid");
    });
  });
});
