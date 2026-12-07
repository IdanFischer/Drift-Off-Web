import "server-only";
import createClient from "openapi-fetch";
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
});

export type SleepLog = components["schemas"]["SleepLogResponse"];
export type TodaySummary = components["schemas"]["TodaySummaryResponse"];
export type Goal = components["schemas"]["GoalResponse"];

export async function getTodaySummary(): Promise<TodaySummary> {
  const { data, error } = await api.GET("/api/summary/today");
  if (!data) throw new Error(`Could not load today's summary: ${JSON.stringify(error)}`);
  return data;
}

/** Every logged night between two dates (inclusive). */
export async function getSleepLogs(from: string, to: string): Promise<SleepLog[]> {
  const { data, error } = await api.GET("/api/sleep-logs", { params: { query: { from, to } } });
  if (!data) throw new Error(`Could not load sleep logs: ${JSON.stringify(error)}`);
  return data;
}

/** Turns an ASP.NET Core problem response into one message a person can read. */
export function problemMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  const problem = error as { title?: string; errors?: Record<string, string[]> } | undefined;
  const messages = problem?.errors ? Object.values(problem.errors).flat() : [];
  return messages[0] ?? problem?.title ?? fallback;
}
