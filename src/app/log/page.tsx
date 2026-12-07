import Link from "next/link";
import { Suspense } from "react";
import { Card } from "@/components/Card";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { getSleepLogs, getTodaySummary } from "@/lib/api/client";
import { addDays, formatDuration, formatShortDate, isIsoDate, startOfWeek } from "@/lib/format";
import { DayPanel } from "./DayPanel";
import { JumpToDate } from "./JumpToDate";
import { WeekStrip } from "./WeekStrip";

/**
 * The sleep diary: pick a night from the week strip (or the arrows, or the date picker),
 * then add, edit or delete that night. The selected night lives in the URL (?date=2026-11-25),
 * so the back button, refresh and shared links all land on the same day.
 */
export default function SleepLogPage({ searchParams }: PageProps<"/log">) {
  return (
    <main className="flex flex-1 flex-col gap-3 px-4 pb-6 pt-6">
      <Suspense fallback={<div className="flex-1 animate-pulse rounded-card bg-dusk" aria-busy="true" />}>
        <SleepLog searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SleepLog({ searchParams }: { searchParams: PageProps<"/log">["searchParams"] }) {
  const [{ date }, summary] = await Promise.all([searchParams, getTodaySummary()]);

  // The latest night you can log is the one that most recently ended; later dates fall back to it.
  const latest = summary.nightToLog;
  const selected = isIsoDate(date) && date <= latest ? date : latest;
  const weekStart = startOfWeek(selected);
  const logs = await getSleepLogs(weekStart, addDays(weekStart, 6));
  const log = logs.find((l) => l.nightOf === selected) ?? null;

  const average = logs.length ? Math.round(logs.reduce((sum, l) => sum + l.durationMinutes, 0) / logs.length) : null;
  const goalsMet = logs.filter((l) => l.hoursGoalMet).length;

  return (
    <>
      <header className="flex items-center justify-between">
        <Link href="/" aria-label="Back to Home"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-dusk text-moonlight hover:bg-dusk-raised">
          <ChevronLeftIcon className="h-5 w-5" />
        </Link>
        <h1 className="font-semibold">Sleep log</h1>
        <JumpToDate value={selected} max={latest} />
      </header>

      <div className="mt-2 flex items-center justify-between">
        <Link href={`/log?date=${addDays(selected, -1)}`} aria-label="Previous night"
          className="flex h-9 w-9 items-center justify-center rounded-full text-haze hover:bg-dusk hover:text-moonlight">
          <ChevronLeftIcon className="h-5 w-5" />
        </Link>
        <div className="text-center">
          <p className="text-lg font-semibold">{selected === latest ? "Last night" : `${formatShortDate(selected)} night`}</p>
          <p className="text-[11px] text-haze">
            {formatShortDate(selected)} → {formatShortDate(addDays(selected, 1))} morning
          </p>
        </div>
        {selected < latest ? (
          <Link href={`/log?date=${addDays(selected, 1)}`} aria-label="Next night"
            className="flex h-9 w-9 items-center justify-center rounded-full text-haze hover:bg-dusk hover:text-moonlight">
            <ChevronRightIcon className="h-5 w-5" />
          </Link>
        ) : (
          <span className="h-9 w-9" />
        )}
      </div>

      <WeekStrip weekStart={weekStart} selected={selected} latest={latest} logs={logs} />

      <Card className="flex justify-around py-3 text-center">
        <Stat label="Nights logged" value={`${logs.length} / 7`} />
        <Stat label="Avg sleep" value={average === null ? "–" : formatDuration(average)} />
        <Stat label="Goal hit" value={`${goalsMet}`} />
      </Card>

      {/* key: a different night starts fresh (closes any open form). */}
      <DayPanel key={selected} nightOf={selected} log={log} goal={summary.goal} canLog={selected <= latest} />

      {selected !== latest && (
        <Link href="/log" className="mt-auto text-center text-sm font-semibold text-sun hover:underline">
          Jump to last night
        </Link>
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="tabular text-base font-bold">{value}</p>
      <p className="text-[10px] text-haze">{label}</p>
    </div>
  );
}
