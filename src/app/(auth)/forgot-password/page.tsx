import type { Metadata } from "next";
import { AuthScreen } from "../AuthScreen";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password – Drift Off" };

export default function ForgotPasswordPage() {
  return (
    <AuthScreen title="Forgot your password?" subtitle="We'll email you a link to choose a new one.">
      <ForgotPasswordForm />
    </AuthScreen>
  );
}
