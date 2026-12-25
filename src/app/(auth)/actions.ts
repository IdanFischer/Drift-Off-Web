"use server";

import { redirect } from "next/navigation";
import { api, problemMessage } from "@/lib/api/client";
import { clearSession, saveSession } from "@/lib/session";

export type AuthFormState = {
  /** One message for the whole form (wrong password, email taken, API down). */
  error: string | null;
  /** Messages for single fields, keyed by input name. */
  fieldErrors: Record<string, string>;
  /** What was typed, so a failed attempt doesn't wipe the form. Never the password. */
  values: { email: string; displayName?: string };
};

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

/** Server Actions for the sign-up and log-in forms. On success they store the session cookie and open Home. */
export async function signUp(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
  const body = {
    email: text(form, "email"),
    password: text(form, "password"),
    displayName: text(form, "displayName"),
    // Filled in by the browser; UTC only if the page ran without JavaScript.
    timeZone: text(form, "timeZone") || "UTC",
  };
  const values = { email: body.email, displayName: body.displayName };

  const result = await call(() => api.POST("/api/auth/sign-up", { body }));
  if ("unreachable" in result) return { error: result.unreachable, fieldErrors: {}, values };

  const { data, error, response } = result;
  if (data) {
    await saveSession(data.token, data.expiresAt);
    redirect("/");
  }
  if (response.status === 409) {
    return { error: null, fieldErrors: { email: "That email already has an account. Log in instead." }, values };
  }
  const fieldErrors = fieldMessages(error);
  return { error: Object.keys(fieldErrors).length ? null : problemMessage(error), fieldErrors, values };
}

export async function logIn(_prev: AuthFormState, form: FormData): Promise<AuthFormState> {
  const body = { email: text(form, "email"), password: text(form, "password") };
  const values = { email: body.email };

  const result = await call(() => api.POST("/api/auth/log-in", { body }));
  if ("unreachable" in result) return { error: result.unreachable, fieldErrors: {}, values };

  const { data, error, response } = result;
  if (data) {
    await saveSession(data.token, data.expiresAt);
    redirect("/");
  }
  if (response.status === 401) return { error: "Email or password is incorrect.", fieldErrors: {}, values };
  return { error: null, fieldErrors: fieldMessages(error), values };
}

export type ForgotPasswordState = { error: string | null; email: string; sent: boolean };

/** Asks the API to email a reset link. It gives the same answer whether or not the email has an account. */
export async function forgotPassword(_prev: ForgotPasswordState, form: FormData): Promise<ForgotPasswordState> {
  const email = text(form, "email");

  const result = await call(() => api.POST("/api/auth/forgot-password", { body: { email } }));
  if ("unreachable" in result) return { error: result.unreachable, email, sent: false };
  if (!result.response.ok) return { error: problemMessage(result.error), email, sent: false };
  return { error: null, email, sent: true };
}

export type ResetPasswordState = {
  error: string | null;
  fieldErrors: Record<string, string>;
  /** The link is expired, used or made up, so the only way forward is a new one. */
  linkGone: boolean;
};

/** Sets a new password with the token from the emailed link, then asks the person to log in with it. */
export async function resetPassword(_prev: ResetPasswordState, form: FormData): Promise<ResetPasswordState> {
  const password = text(form, "password");
  if (password !== text(form, "confirmPassword")) {
    return { error: null, fieldErrors: { confirmPassword: "The passwords don't match." }, linkGone: false };
  }

  const result = await call(() => api.POST("/api/auth/reset-password", { body: { token: text(form, "token"), password } }));
  if ("unreachable" in result) return { error: result.unreachable, fieldErrors: {}, linkGone: false };

  const { error, response } = result;
  if (response.ok) {
    // The API just ended every session, so if this browser was signed in, its cookie is dead.
    await clearSession();
    redirect("/log-in?reset=1");
  }
  if (response.status === 410) return { error: null, fieldErrors: {}, linkGone: true };
  const fieldErrors = fieldMessages(error);
  return { error: fieldErrors.password ? null : problemMessage(error), fieldErrors, linkGone: false };
}

export async function logOut(): Promise<void> {
  // End the session on the API too, so the token is useless even if it leaked. If that fails, still sign out here.
  await api.POST("/api/auth/log-out").catch(() => undefined);
  await clearSession();
  redirect("/log-in");
}

/** fetch throws when the API isn't running at all; show that as a message instead of an error page. */
async function call<T>(request: () => Promise<T>): Promise<T | { unreachable: string }> {
  try {
    return await request();
  } catch {
    return { unreachable: "Can't reach Drift Off right now. Please try again in a moment." };
  }
}

/** ASP.NET Core names fields "email" or "Email" depending on which check failed; the form uses camelCase. */
function fieldMessages(error: unknown): Record<string, string> {
  const errors = (error as { errors?: Record<string, string[]> } | undefined)?.errors ?? {};
  return Object.fromEntries(
    Object.entries(errors).map(([key, messages]) => [key.charAt(0).toLowerCase() + key.slice(1), messages[0] ?? ""]),
  );
}
