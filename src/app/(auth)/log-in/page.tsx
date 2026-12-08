import type { Metadata } from "next";
import { Suspense } from "react";
import { Card } from "@/components/Card";
import { logIn } from "../actions";
import { AuthForm } from "../AuthForm";

export const metadata: Metadata = { title: "Log in – Drift" };

export default function LogInPage({ searchParams }: PageProps<"/log-in">) {
  return (
    <>
      <header className="text-center">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-haze">Log in to see last night and keep your streak going.</p>
      </header>
      <Card className="p-5">
        {/* searchParams is request data, so only the notice waits for it; the rest of the page is static. */}
        <Suspense fallback={<AuthForm mode="log-in" action={logIn} />}>
          <LogInForm searchParams={searchParams} />
        </Suspense>
      </Card>
    </>
  );
}

async function LogInForm({ searchParams }: { searchParams: PageProps<"/log-in">["searchParams"] }) {
  const { expired } = await searchParams;
  return <AuthForm mode="log-in" action={logIn} notice={expired ? "Your session ended. Please log in again." : undefined} />;
}
