"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field } from "@/components/Field";
import { forgotPassword, type ForgotPasswordState } from "../actions";
import { FormError, SubmitButton } from "../FormParts";

const initial: ForgotPasswordState = { error: null, email: "", sent: false };

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(forgotPassword, initial);

  if (state.sent) {
    return (
      <div role="status" className="flex flex-col gap-3 text-center">
        <h2 className="text-lg font-semibold">Check your email</h2>
        <p className="text-sm text-haze">
          If <span className="break-all text-moonlight">{state.email}</span> has a Drift Off account, a link to choose a new
          password is on its way. It works for an hour.
        </p>
        <p className="text-sm text-haze">Nothing after a few minutes? Check your spam folder.</p>
        <Link href="/log-in" className="mt-2 text-sm font-semibold text-sun hover:underline">Back to log in</Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.email} required />
      <FormError message={state.error} />
      <SubmitButton pending={pending} pendingLabel="Sending…">Email me a link</SubmitButton>
      <Link href="/log-in" className="text-center text-sm font-semibold text-sun hover:underline">Back to log in</Link>
    </form>
  );
}
