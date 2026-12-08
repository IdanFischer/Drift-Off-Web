import { Suspense } from "react";
import { Card } from "@/components/Card";
import { logOut } from "@/app/(auth)/actions";
import { getAccount } from "@/lib/api/client";

export default function GoalsPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Goals</h1>
      <Card>
        <p className="text-sm text-haze">Set your nightly hours, bedtime and wake-up goals in Milestone 2.</p>
      </Card>

      <Suspense fallback={<div className="h-28 animate-pulse rounded-card bg-dusk" aria-busy="true" />}>
        <AccountCard />
      </Suspense>
    </>
  );
}

async function AccountCard() {
  const account = await getAccount();
  return (
    <Card className="mt-auto">
      <p className="text-xs text-haze">Signed in as</p>
      <p className="mt-1 font-semibold">{account.displayName}</p>
      <p className="text-sm text-haze">{account.email}</p>
      <form action={logOut} className="mt-4">
        <button
          type="submit"
          className="w-full rounded-full border border-line py-3 font-semibold text-moonlight transition hover:bg-dusk-raised"
        >
          Log out
        </button>
      </form>
    </Card>
  );
}
