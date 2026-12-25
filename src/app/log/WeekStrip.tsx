import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import type { SleepLog } from "@/lib/api/client";
import { addDays, dayParts } from "@/lib/format";

type Props = {
  weekStart: string;
  selected: string;
  latest: string;
  logs: SleepLog[];
};

/**
 * Seven days, Monday to Sunday, each a link to that night. The selected night is purple. A yellow dot means the hours goal was met,
 * a grey ring means logged but short, nothing means not logged.
 */
export function WeekStrip({ weekStart, selected, latest, logs }: Props) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const byNight = new Map(logs.map((l) => [l.nightOf, l]));
  const nextWeek = addDays(weekStart, 7);

  return (
    <nav aria-label="Week" className="flex items-center gap-1">
      <Link href={`/log?date=${addDays(selected, -7)}`} aria-label="Previous week"
        className="flex h-8 w-6 items-center justify-center text-haze hover:text-moonlight">
        <ChevronLeftIcon className="h-4 w-4" />
      </Link>

      <ol className="grid flex-1 grid-cols-7 gap-1">
        {days.map((day) => {
          const { weekday, day: n } = dayParts(day);
          const log = byNight.get(day);
          const isSelected = day === selected;
          const future = day > latest;
          const cell = (
            <>
              <span className="text-[10px] uppercase tracking-wide">{weekday.slice(0, 2)}</span>
              <span className="tabular text-base font-semibold">{n}</span>
              <span
                aria-hidden
                className={`h-1.5 w-1.5 rounded-full ${log ? (log.hoursGoalMet ? "bg-sun" : "border border-haze") : ""}`}
              />
            </>
          );
          const label = `${weekday} ${n}${log ? (log.hoursGoalMet ? ", goal met" : ", logged") : ""}`;
          const style = `flex flex-col items-center gap-1 rounded-2xl py-2 ${
            isSelected ? "bg-lavender/15 text-lavender ring-1 ring-lavender/60" : future ? "text-line" : "text-haze hover:bg-dusk"
          }`;

          return (
            <li key={day}>
              {future ? (
                <span className={style} aria-label={`${label}, not yet`}>{cell}</span>
              ) : (
                <Link href={`/log?date=${day}`} aria-label={label} aria-current={isSelected ? "date" : undefined} className={style}>
                  {cell}
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      {nextWeek <= latest ? (
        <Link href={`/log?date=${addDays(selected, 7) > latest ? latest : addDays(selected, 7)}`} aria-label="Next week"
          className="flex h-8 w-6 items-center justify-center text-haze hover:text-moonlight">
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      ) : (
        <span className="w-6" />
      )}
    </nav>
  );
}
