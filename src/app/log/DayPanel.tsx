"use client";

import { useState } from "react";
import { Card, Pill } from "@/components/Card";
import { CheckIcon, MoonIcon, PencilIcon, SunIcon, TrashIcon } from "@/components/icons";
import type { Goal, SleepLog } from "@/lib/api/client";
import { formatClock, formatDuration, formatOffset } from "@/lib/format";
import { deleteSleep } from "./actions";
import { LogSleepForm } from "./LogSleepForm";

type Props = {
  nightOf: string;
  log: SleepLog | null;
  goal: Goal;
  /** False for nights that haven't ended yet, which can't be logged. */
  canLog: boolean;
};

/**
 * The selected day, like a day in a food diary: shows the night if it's logged, with Edit and Delete,
 * or an empty state with Add. The form opens in place, so you never lose sight of which day you're on.
 */
export function DayPanel({ nightOf, log, goal, canLog }: Props) {
  const [mode, setMode] = useState<"view" | "add" | "edit">("view");
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (mode !== "view") {
    return (
      <LogSleepForm
        key={`${nightOf}-${mode}`}
        nightOf={nightOf}
        mode={mode}
        initialBedtime={mode === "edit" && log ? log.bedtime : goal.targetBedtime}
        initialWakeTime={mode === "edit" && log ? log.wakeTime : goal.targetWakeTime}
        targetBedtime={goal.targetBedtime}
        targetWakeTime={goal.targetWakeTime}
        targetHours={goal.targetHours}
        onCancel={() => setMode("view")}
      />
    );
  }

  if (!log) {
    return (
      <Card className="flex flex-col items-center gap-3 py-10 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lavender/15">
          <MoonIcon className="h-6 w-6 text-lavender" />
        </span>
        {canLog ? (
          <>
            <p className="text-sm text-haze">No sleep logged for this night yet.</p>
            <button
              type="button"
              onClick={() => setMode("add")}
              className="mt-1 rounded-full bg-sun px-6 py-3 font-semibold text-night transition hover:bg-sun-deep"
            >
              Add sleep
            </button>
          </>
        ) : (
          <p className="text-sm text-haze">This night hasn&apos;t happened yet. Come back in the morning.</p>
        )}
      </Card>
    );
  }

  const goalMinutes = Math.round(goal.targetHours * 60);

  return (
    <div className="flex flex-col gap-3">
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-haze">Total sleep</p>
            <p className="tabular mt-1 text-4xl font-bold text-sun">{formatDuration(log.durationMinutes)}</p>
          </div>
          {log.hoursGoalMet ? (
            <Pill><CheckIcon className="h-3 w-3" />{formatDuration(goalMinutes)} goal met</Pill>
          ) : (
            <Pill tone="muted">{formatDuration(goalMinutes - log.durationMinutes)} short</Pill>
          )}
        </div>

        <dl className="mt-4 divide-y divide-line border-t border-line">
          <TimeRow icon={<MoonIcon className="h-4 w-4 text-lavender" />} label="Went to bed" time={log.bedtime}
            note={formatOffset(log.bedtimeMinutesFromTarget)} good={log.bedtimeOnTarget} goodColor="text-lavender" />
          <TimeRow icon={<SunIcon className="h-4 w-4 text-sun" />} label="Woke up" time={log.wakeTime}
            note={formatOffset(log.wakeMinutesFromTarget)} good={Math.abs(log.wakeMinutesFromTarget) <= goal.bedtimeWindowMinutes} />
        </dl>
      </Card>

      {confirmingDelete ? (
        <Card className="flex items-center justify-between gap-3">
          <p className="text-sm">Delete this night?</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setConfirmingDelete(false)}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-dusk-raised">
              Keep it
            </button>
            <form action={deleteSleep}>
              <input type="hidden" name="nightOf" value={nightOf} />
              <button type="submit" className="rounded-full bg-red-400/90 px-4 py-2 text-sm font-semibold text-night hover:bg-red-400">
                Delete
              </button>
            </form>
          </div>
        </Card>
      ) : (
        <div className="flex gap-3">
          <button type="button" onClick={() => setMode("edit")}
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-line py-3 font-semibold transition hover:bg-dusk-raised">
            <PencilIcon className="h-4 w-4" /> Edit
          </button>
          <button type="button" onClick={() => setConfirmingDelete(true)}
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-line py-3 font-semibold text-haze transition hover:bg-dusk-raised hover:text-moonlight">
            <TrashIcon className="h-4 w-4" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

function TimeRow({ icon, label, time, note, good, goodColor = "text-sun" }: {
  icon: React.ReactNode;
  label: string;
  time: string;
  note: string;
  good: boolean;
  goodColor?: string;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <dt className="flex items-center gap-2 text-sm text-haze">{icon}{label}</dt>
      <dd className="text-right">
        <span className="tabular block font-semibold">{formatClock(time)}</span>
        <span className={`flex items-center justify-end gap-1 text-[11px] ${good ? goodColor : "text-haze"}`}>
          {good && <CheckIcon className="h-3 w-3" />}{note}
        </span>
      </dd>
    </div>
  );
}
