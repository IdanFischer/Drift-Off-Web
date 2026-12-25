# Drift Web

The web app for Drift, a sleep tracker that turns good sleep habits into a game. Log when you went to bed and woke up in a day-by-day sleep diary, and Drift shows how each night compared with your goals. Coming next: XP for sleeping 7+ hours and hitting your target bedtime, streaks, levels and badges.

<p>
  <img src="docs/screenshots/home.png" alt="Home screen: 7h 42m slept, goal reached, bedtime 12 minutes early" width="260">
  <img src="docs/screenshots/sleep-log.png" alt="Sleep log: a week strip with dots for logged nights and the selected night's details with Edit and Delete" width="260">
  <img src="docs/screenshots/log-sleep.png" alt="Log sleep screen with bedtime and wake-up steppers and a total sleep bar" width="260">
</p>

This repository is the frontend only. It needs the Drift API (the Drift-Off-api repository) running to show data. The sleep log uses the API's `GET`, `PUT` and `DELETE /api/sleep-logs/{nightOf}` endpoints. Sign-up, log-in, log-out and password reset use its `/api/auth` endpoints.

## Stack

| Layer | Tech | Why |
| --- | --- | --- |
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 | Server Components fetch data on the server; Server Actions handle forms without client-side fetch code. |
| Contract | OpenAPI → `openapi-typescript` | Request and response types are generated from the API, so a renamed field fails the build. |

```
Browser ──► Next.js server ──REST/JSON──► Drift API (separate repo)
            (pages + Server Actions)
```

The browser never talks to the API directly: pages fetch on the Next.js server and the form posts through a Server Action. That keeps the API's address private and means there's no CORS setup to get wrong.

### Sign-in

`/sign-up` and `/log-in` post through Server Actions to the API, which returns a session token. The token goes into an HttpOnly cookie (`drift_session`), so scripts in the page can't read it, and every API call from the Next.js server sends it as `Authorization: Bearer <token>`. `src/proxy.ts` sends anyone without the cookie to `/log-in`. If the API answers 401 (the session expired after 30 days, or was logged out elsewhere), the page goes through `/session-expired`, which clears the cookie and opens the log-in page. Log out is on the Goals tab.

**Forgot password:** `/forgot-password` asks the API to email a link, and always shows the same "check your email" message, so it doesn't reveal who has an account. The link opens `/reset-password?token=…`, which sets the new password and sends you to log in. Links work once, for an hour. Locally the emails land in Mailpit at http://localhost:8025 (see the API's README).

## Run it locally

You need [Node 20.9+](https://nodejs.org), and the Drift API running on http://localhost:5080 (see its README).

```bash
cp .env.example .env.local   # sets API_URL
npm install
npm run dev                  # http://localhost:3000
```

## Project layout

```
src/app/(auth)/        Sign-up, log-in, forgot and reset password pages and their Server Actions (also log-out).
src/app/(tabs)/        Screens with the bottom tab bar (Home, History, Rewards, Goals).
src/app/log/           Sleep log: week strip, day view, add/edit/delete form and their Server Actions.
src/lib/api/           Typed API client and generated OpenAPI types.
src/lib/session.ts     Reads and writes the session cookie.
src/proxy.ts           Sends signed-out visitors to /log-in.
```

## Checks

```bash
npm run lint && npm run typecheck && npm run build
```

After changing the API, regenerate the types with the API running: `npm run gen:api`.

## Roadmap

- [x] **Milestone 1:** log a night end to end; Home and Log sleep screens
- [x] **Sleep diary:** calendar day view; add, edit or delete any night
- [x] **Accounts:** sign up, log in, log out, reset a forgotten password by email
- [ ] **Milestone 2:** the Goals screen
- [ ] **Milestone 3:** XP, streaks, levels, badges, weekly challenge and the Rewards screen
- [ ] **Milestone 4:** History charts (week, month, year)
- [ ] **Milestone 5:** deploy, bedtime reminders, demo account
