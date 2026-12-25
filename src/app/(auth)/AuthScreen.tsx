import { Card } from "@/components/Card";
import { MoonIcon } from "@/components/icons";

type Props = {
  title: string;
  subtitle: string;
  /** Small print under the card. */
  footer?: React.ReactNode;
  /** The form. */
  children: React.ReactNode;
};

/**
 * Sign-up and log-in screens. The form card sits in the middle of the screen; the logo and heading
 * stack above it and any small print below, in rows that share the leftover height equally,
 * so a taller heading or footer never pushes the form off centre.
 */
export function AuthScreen({ title, subtitle, footer, children }: Props) {
  return (
    <main className="grid flex-1 grid-rows-[1fr_auto_1fr] px-6 py-10">
      <div className="flex flex-col items-center justify-end gap-3 pb-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-dusk">
          <MoonIcon className="h-7 w-7 text-lavender" />
        </span>
        <p className="text-sm font-semibold tracking-wide text-sun">Drift</p>
        <h1 className="mt-3 text-2xl font-bold">{title}</h1>
        <p className="text-sm text-haze">{subtitle}</p>
      </div>

      <Card className="p-5">{children}</Card>

      <div className="pt-6 text-center text-[11px] text-haze">{footer}</div>
    </main>
  );
}
