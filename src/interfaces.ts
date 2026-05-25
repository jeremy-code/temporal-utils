import type { Temporal } from "temporal-polyfill";

type TemporalInstance =
  | Temporal.Instant
  | Temporal.ZonedDateTime
  | Temporal.PlainDateTime
  | Temporal.PlainDate
  | Temporal.PlainYearMonth
  | Temporal.PlainMonthDay
  | Temporal.PlainTime;

type Output = {
  instant: Temporal.Instant;
  zonedDateTime: Temporal.ZonedDateTime;
  plainDateTime: Temporal.PlainDateTime;
  plainDate: Temporal.PlainDate;
  plainYearMonth: Temporal.PlainYearMonth;
  plainMonthDay: Temporal.PlainMonthDay;
  plainTime: Temporal.PlainTime;
};

export { TemporalInstance, Output };
