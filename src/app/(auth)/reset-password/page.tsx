import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen } from "../AuthScreen";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata: Metadata = { title: "Choose a new password – Drift Off" };

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthScreen title="Choose a new password" subtitle="You'll be logged out on all your devices.">
      <Suspense fallback={<div className="h-64" />}>
        <FormWithToken searchParams={searchParams} />
      </Suspense>
    </AuthScreen>
  );
}

async function FormWithToken({ searchParams }: { searchParams: PageProps<"/reset-password">["searchParams"] }) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === "string" ? token : ""} />;
}
