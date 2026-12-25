import "server-only";
import { redirect } from "next/navigation";
import createClient from "openapi-fetch";
import { getSessionToken } from "@/lib/session";
import type { components, paths } from "./schema";

/**
 * Typed client for the Drift API. The types in ./schema.d.ts are generated from the API's
 * OpenAPI spec (`npm run gen:api`), so a renamed field in C# becomes a TypeScript error here.
 *
 * It is server-only: pages fetch on the server and forms post through Server Actions,
 * so the browser never needs the API's address and the API needs no public CORS rule.
 */
export const api = createClient<paths>({
  baseUrl: process.env.API_URL ?? "http://localhost:5080",
  // Every call goes out as the signed-in person: their session token, from the cookie, as a Bearer header.
  // (A custom fetch rather than openapi-fetch middleware, which stamps each request with Math.random()
  // before the cookie is read, and Next.js won't prerender around that.)
  fetch: async (request) => {
    const token = await getSessionToken();
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    return fetch(request);
  },
});

/**
 * A 401 means the session expired or was logged out elsewhere. Send the person to sign in again
 * (through /session-expired, which clears the dead cookie first; pages can't delete cookies themselves).
 */
export function redirectIfSignedOut(response: Response): void {
  if (response.status === 401) redirect("/session-expired");
}

export type Account = components["schemas"]["AccountResponse"];
export type SleepLog = components["schemas"]["SleepLogResponse"];
export type TodaySummary = components["schemas"]["TodaySummaryResponse"];
export type Goal = components["schemas"]["GoalResponse"];

export async function getTodaySummary(): Promise<TodaySummary> {
  const { data, error, response } = await api.GET("/api/summary/today");
  redirectIfSignedOut(response);
  if (!data) throw new Error(`Could not load today's summary: ${JSON.stringify(error)}`);
  return data;
}

/** Every logged night between two dates (inclusive). */
export async function getSleepLogs(from: string, to: string): Promise<SleepLog[]> {
  const { data, error, response } = await api.GET("/api/sleep-logs", { params: { query: { from, to } } });
  redirectIfSignedOut(response);
  if (!data) throw new Error(`Could not load sleep logs: ${JSON.stringify(error)}`);
  return data;
}

export async function getAccount(): Promise<Account> {
  const { data, error, response } = await api.GET("/api/auth/me");
  redirectIfSignedOut(response);
  if (!data) throw new Error(`Could not load your account: ${JSON.stringify(error)}`);
  return data;
}

/**
 * The API explains every error it makes on purpose. No explanation usually means it doesn't have the endpoint,
 * because it's running older code than this app, so say that while developing.
 */
const NO_EXPLANATION =
  process.env.NODE_ENV === "development"
    ? "The API doesn't seem to have this feature. Is it running the matching branch? Restart it after switching."
    : "Something went wrong. Please try again.";

/** Turns an ASP.NET Core problem response into one message a person can read. */
export function problemMessage(error: unknown, fallback = NO_EXPLANATION): string {
  const problem = error as { title?: string; errors?: Record<string, string[]> } | undefined;
  const messages = problem?.errors ? Object.values(problem.errors).flat() : [];
  return messages[0] ?? problem?.title ?? fallback;
}
