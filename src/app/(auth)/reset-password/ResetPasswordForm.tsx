"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field } from "@/components/Field";
import { resetPassword, type ResetPasswordState } from "../actions";
import { FormError, SubmitButton } from "../FormParts";

const initial: ResetPasswordState = { error: null, fieldErrors: {}, linkGone: false };

/** `token` comes from the emailed link. */
export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(resetPassword, initial);

  if (!token || state.linkGone) {
    return (
      <div role="alert" className="flex flex-col gap-3 text-center">
        <h2 className="text-lg font-semibold">This link doesn&apos;t work any more</h2>
        <p className="text-sm text-haze">Links work once, for an hour. Ask for a new one and use the latest email.</p>
        <Link href="/forgot-password" className="mt-2 text-sm font-semibold text-sun hover:underline">
          Email me a new link
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        error={state.fieldErrors.password}
        hint="At least 8 characters."
        minLength={8}
        maxLength={128}
        required
      />
      <Field
        label="Repeat new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={state.fieldErrors.confirmPassword}
        maxLength={128}
        required
      />
      <FormError message={state.error} />
      <SubmitButton pending={pending} pendingLabel="Saving…">Save new password</SubmitButton>
    </form>
  );
}
