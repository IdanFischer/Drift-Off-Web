import type { Metadata } from "next";
import { signUp } from "../actions";
import { AuthForm } from "../AuthForm";
import { AuthScreen } from "../AuthScreen";

export const metadata: Metadata = { title: "Sign up – Drift Off" };

export default function SignUpPage() {
  return (
    <AuthScreen
      title="Create your account"
      subtitle="Log your sleep, hit your bedtime, earn rewards."
      footer="You'll start with a 7 hour goal, in bed by 11:00 PM. You can change it later."
    >
      <AuthForm mode="sign-up" action={signUp} />
    </AuthScreen>
  );
}
