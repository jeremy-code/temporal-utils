import { parse, type ParseOptions } from "date-fns/parse";
import { Temporal } from "temporal-polyfill";

import type { Output } from "./interfaces.ts";
import { TZDate } from "@date-fns/tz/date";

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "instant",
  options?: ParseOptions<TZDate>,
): Temporal.Instant;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "zonedDateTime",
  options?: ParseOptions<TZDate>,
): Temporal.ZonedDateTime;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainDateTime",
  options?: ParseOptions<TZDate>,
): Temporal.PlainDateTime;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainDate",
  options?: ParseOptions<TZDate>,
): Temporal.PlainDate;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainYearMonth",
  options?: ParseOptions<TZDate>,
): Temporal.PlainYearMonth;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainMonthDay",
  options?: ParseOptions<TZDate>,
): Temporal.PlainMonthDay;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainTime",
  options?: ParseOptions<TZDate>,
): Temporal.PlainTime;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: keyof Output,
  options?: ParseOptions<TZDate>,
): Output[keyof Output] {
  const date = parse(
    dateStr,
    formatStr,
    new TZDate(new Date(), "UTC"),
    options,
  );

  const instant = Temporal.Instant.fromEpochMilliseconds(date.getTime());

  if (output === "instant") {
    return instant;
  }

  const zonedDateTime = instant.toZonedDateTimeISO(date.timeZone ?? "UTC");
  if (output === "zonedDateTime") {
    return zonedDateTime;
  } else if (output === "plainDateTime") {
    return zonedDateTime.toPlainDateTime();
  } else if (output === "plainTime") {
    return zonedDateTime.toPlainTime();
  }

  const plainDate = zonedDateTime.toPlainDate();
  if (output === "plainDate") {
    return plainDate;
  } else if (output === "plainYearMonth") {
    return plainDate.toPlainYearMonth();
  } else if (output === "plainMonthDay") {
    return plainDate.toPlainMonthDay();
  }
  throw new Error(`parseTemporal: unexpected output, ${output}`);
}

export { parseTemporal };
