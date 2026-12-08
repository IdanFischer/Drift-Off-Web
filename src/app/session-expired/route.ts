import { redirect } from "next/navigation";
import { clearSession } from "@/lib/session";

/**
 * Where pages send you when the API says your session is gone (expired, or logged out on another device).
 * It drops the dead cookie, which a page can't do while rendering, then opens the log-in page.
 */
export async function GET() {
  await clearSession();
  redirect("/log-in?expired=1");
}
