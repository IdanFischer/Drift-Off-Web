"use server";

import { redirect } from "next/navigation";
import { api, problemMessage, redirectIfSignedOut } from "@/lib/api/client";

export type SaveSleepState = { error: string | null };

/**
 * Server Actions behind the sleep log. They run on the Next.js server and call the C# API,
 * then send the browser back to the same day so it re-renders with fresh data.
 */
export async function saveSleep(_prev: SaveSleepState, form: FormData): Promise<SaveSleepState> {
  const nightOf = String(form.get("nightOf") ?? "");
  const bedtime = String(form.get("bedtime") ?? "");
  const wakeTime = String(form.get("wakeTime") ?? "");

  // "add" creates a new night (POST); "edit" changes the one already there (PUT).
  const { error, response } =
    form.get("mode") === "edit"
      ? await api.PUT("/api/sleep-logs/{nightOf}", { params: { path: { nightOf } }, body: { bedtime, wakeTime } })
      : await api.POST("/api/sleep-logs", { body: { nightOf, bedtime, wakeTime } });

  redirectIfSignedOut(response);
  if (response.ok) redirect(`/log?date=${nightOf}`);
  if (response.status === 409) return { error: "That night is already logged. Edit it instead." };
  return { error: problemMessage(error) };
}

export async function deleteSleep(form: FormData): Promise<void> {
  const nightOf = String(form.get("nightOf") ?? "");
  const { response } = await api.DELETE("/api/sleep-logs/{nightOf}", { params: { path: { nightOf } } });

  redirectIfSignedOut(response);
  // 404 means it was already gone (say, deleted in another tab): the outcome the person wanted.
  if (!response.ok && response.status !== 404) throw new Error(`Could not delete the night of ${nightOf}.`);
  redirect(`/log?date=${nightOf}`);
}
