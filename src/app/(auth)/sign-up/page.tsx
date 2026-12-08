import type { Metadata } from "next";
import { Card } from "@/components/Card";
import { signUp } from "../actions";
import { AuthForm } from "../AuthForm";

export const metadata: Metadata = { title: "Sign up – Drift" };

export default function SignUpPage() {
  return (
    <>
      <header className="text-center">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-haze">Log your sleep, hit your bedtime, earn rewards.</p>
      </header>
      <Card className="p-5">
        <AuthForm mode="sign-up" action={signUp} />
      </Card>
      <p className="text-center text-[11px] text-haze">
        You&apos;ll start with a 7 hour goal, in bed by 11:00 PM. You can change it later.
      </p>
    </>
  );
}
