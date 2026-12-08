import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./session-cookie";

/**
 * The API's session token lives in an HttpOnly cookie: page scripts can't read it, so an XSS bug
 * can't steal it. The Next.js server reads it and sends it to the API as a Bearer header.
 */
export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** Only in Server Actions and Route Handlers: Server Components can't set cookies. */
export async function saveSession(token: string, expiresAt: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // http://localhost in dev
    sameSite: "lax", // sent on normal navigation, not on cross-site form posts
    path: "/",
    expires: new Date(expiresAt), // same as the API's expiry, so the cookie dies with the session
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
