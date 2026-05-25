import { parse, type ParseOptions } from "date-fns/parse";
import { Temporal } from "temporal-polyfill";

import type { Output } from "./interfaces.ts";

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "instant",
  options?: ParseOptions,
): Temporal.Instant;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "zonedDateTime",
  options?: ParseOptions,
): Temporal.ZonedDateTime;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainDateTime",
  options?: ParseOptions,
): Temporal.PlainDateTime;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainDate",
  options?: ParseOptions,
): Temporal.PlainDate;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainYearMonth",
  options?: ParseOptions,
): Temporal.PlainYearMonth;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainMonthDay",
  options?: ParseOptions,
): Temporal.PlainMonthDay;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: "plainTime",
  options?: ParseOptions,
): Temporal.PlainTime;

function parseTemporal(
  dateStr: string,
  formatStr: string,
  output: keyof Output,
  options?: ParseOptions,
): Output[keyof Output] {
  const date = parse(dateStr, formatStr, new Date(), options);
  const instant = Temporal.Instant.fromEpochMilliseconds(date.getTime());

  if (output === "instant") {
    return instant;
  }

  const zonedDateTime = instant.toZonedDateTimeISO(Temporal.Now.timeZoneId());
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
