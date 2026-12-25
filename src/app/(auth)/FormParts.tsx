/** Pieces every form on the signed-out screens shares. */

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
      {message}
    </p>
  );
}

export function SubmitButton({ pending, pendingLabel, children }: {
  pending: boolean;
  pendingLabel: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 rounded-full bg-sun py-4 font-semibold text-night transition hover:bg-sun-deep disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
