import type { Metadata } from "next";
import { Suspense } from "react";
import { logIn } from "../actions";
import { AuthForm } from "../AuthForm";
import { AuthScreen } from "../AuthScreen";

export const metadata: Metadata = { title: "Log in – Drift" };

export default function LogInPage({ searchParams }: PageProps<"/log-in">) {
  return (
    <AuthScreen title="Welcome back" subtitle="Log in to see last night and keep your streak going.">
      {/* searchParams is request data, so only the notice waits for it; the rest of the page is static. */}
      <Suspense fallback={<AuthForm mode="log-in" action={logIn} />}>
        <LogInForm searchParams={searchParams} />
      </Suspense>
    </AuthScreen>
  );
}

async function LogInForm({ searchParams }: { searchParams: PageProps<"/log-in">["searchParams"] }) {
  const { expired } = await searchParams;
  return <AuthForm mode="log-in" action={logIn} notice={expired ? "Your session ended. Please log in again." : undefined} />;
}
