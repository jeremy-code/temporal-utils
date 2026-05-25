import { TZDate } from "@date-fns/tz/date";
import { format, type FormatOptions } from "date-fns/format";
import { parse } from "date-fns/parse";
import { Temporal } from "temporal-polyfill";

import type { TemporalInstance } from "./interfaces.ts";

const formatTemporal = (
  temporalDate: TemporalInstance,
  formatStr: string,
  options?: FormatOptions,
) => {
  const date =
    temporalDate instanceof Temporal.Instant
      ? new Date(temporalDate.epochMilliseconds)
      : temporalDate instanceof Temporal.ZonedDateTime
        ? new TZDate(temporalDate.epochMilliseconds, temporalDate.timeZoneId)
        : temporalDate instanceof Temporal.PlainDateTime
          ? new Date(
              temporalDate.year,
              temporalDate.month - 1,
              temporalDate.day,
              temporalDate.hour,
              temporalDate.minute,
              temporalDate.second,
              temporalDate.millisecond,
            )
          : temporalDate instanceof Temporal.PlainDate
            ? new Date(
                temporalDate.year,
                temporalDate.month - 1,
                temporalDate.day,
              )
            : temporalDate instanceof Temporal.PlainYearMonth
              ? new Date(temporalDate.year, temporalDate.month - 1)
              : temporalDate instanceof Temporal.PlainMonthDay
                ? parse(
                    temporalDate.toString({ calendarName: "never" }),
                    "MM-dd",
                    new Date(),
                  )
                : parse(
                    temporalDate.toString({ fractionalSecondDigits: 3 }),
                    "HH:mm:ss.SSS",
                    new Date(),
                  );

  return format(date, formatStr, options);
};

export { formatTemporal, type FormatOptions, type TemporalInstance };
