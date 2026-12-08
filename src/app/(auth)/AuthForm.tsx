"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import type { AuthFormState } from "./actions";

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

      {state.error && (
        <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-full bg-sun py-4 font-semibold text-night transition hover:bg-sun-deep disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
      >
        {pending ? (signUp ? "Creating account…" : "Logging in…") : signUp ? "Create account" : "Log in"}
      </button>

      <p className="text-center text-sm text-haze">
        {signUp ? "Already have an account? " : "New to Drift? "}
        <Link href={signUp ? "/log-in" : "/sign-up"} className="font-semibold text-sun hover:underline">
          {signUp ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}

function Field({ label, name, error, hint, ...input }: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
} & React.ComponentProps<"input">) {
  const id = `field-${name}`;
  const note = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-haze">{label}</label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`rounded-xl border bg-dusk-raised px-4 py-3 text-moonlight outline-none transition placeholder:text-haze focus:border-sun ${error ? "border-red-400/60" : "border-line"}`}
        {...input}
      />
      {note && (
        <p id={`${id}-note`} className={`text-[11px] ${error ? "text-red-200" : "text-haze"}`}>{note}</p>
      )}
    </div>
  );
}
