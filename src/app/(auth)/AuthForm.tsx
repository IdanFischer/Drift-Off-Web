"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { Field } from "@/components/Field";
import type { AuthFormState } from "./actions";
import { FormError, SubmitButton } from "./FormParts";

type Props = {
  mode: "sign-up" | "log-in";
  action: (prev: AuthFormState, form: FormData) => Promise<AuthFormState>;
  /** Shown above the form, e.g. "Your session expired". */
  notice?: string;
};

const initial: AuthFormState = { error: null, fieldErrors: {}, values: { email: "" } };

/** The sign-up and log-in forms. They post through Server Actions, so they work before JavaScript loads too. */
export function AuthForm({ mode, action, notice }: Props) {
  const [state, formAction, pending] = useActionState(action, initial);
  const signUp = mode === "sign-up";

  // Bedtimes are scored in your own time zone, so sign-up sends the browser's (e.g. "America/New_York").
  const timeZone = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (timeZone.current) timeZone.current.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
  }, []);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {notice && !state.error && (
        <p className="rounded-xl border border-line bg-dusk px-4 py-3 text-sm text-haze">{notice}</p>
      )}

      {signUp && (
        <Field
          label="Name"
          name="displayName"
          autoComplete="name"
          defaultValue={state.values.displayName}
          error={state.fieldErrors.displayName}
          maxLength={80}
          required
        />
      )}
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values.email}
        error={state.fieldErrors.email}
        required
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete={signUp ? "new-password" : "current-password"}
        error={state.fieldErrors.password}
        hint={signUp ? "At least 8 characters." : undefined}
        minLength={signUp ? 8 : undefined}
        maxLength={128}
        required
      />
      {signUp && <input ref={timeZone} type="hidden" name="timeZone" />}

      {!signUp && (
        <Link href="/forgot-password" className="-mt-1 self-end text-sm text-haze hover:text-moonlight hover:underline">
          Forgot password?
        </Link>
      )}

      <FormError message={state.error} />

      <SubmitButton pending={pending} pendingLabel={signUp ? "Creating account…" : "Logging in…"}>
        {signUp ? "Create account" : "Log in"}
      </SubmitButton>

      <p className="text-center text-sm text-haze">
        {signUp ? "Already have an account? " : "New to Drift Off? "}
        <Link href={signUp ? "/log-in" : "/sign-up"} className="font-semibold text-sun hover:underline">
          {signUp ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
