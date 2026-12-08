import { MoonIcon } from "@/components/icons";

/** Sign-up and log-in: no tab bar, just the logo and one card, centred like a phone screen. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col justify-center gap-6 px-6 py-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-dusk">
          <MoonIcon className="h-7 w-7 text-lavender" />
        </span>
        <p className="text-sm font-semibold tracking-wide text-sun">Drift</p>
      </div>
      {children}
    </main>
  );
}
