import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";

/** Pages you can open without signing in. */
const AUTH_PAGES = ["/log-in", "/sign-up"];

/**
 * A quick check before any page renders: no session cookie, go to log-in; already signed in, skip log-in.
 * It only looks at whether the cookie exists. The API checks the token itself on every call,
 * and an expired one lands on /session-expired.
 */
export function proxy(request: NextRequest) {
  const signedIn = request.cookies.has(SESSION_COOKIE);
  const onAuthPage = AUTH_PAGES.includes(request.nextUrl.pathname);

  if (!signedIn && !onAuthPage) return NextResponse.redirect(new URL("/log-in", request.url));
  if (signedIn && onAuthPage) return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
}

export const config = {
  // Not for Next.js internals, static files, or /session-expired (which has to run while the cookie is still there).
  matcher: ["/((?!_next/static|_next/image|session-expired|favicon\\.ico|.*\\.(?:png|jpg|svg|ico)$).*)"],
};
