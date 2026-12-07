# Drift Web

The web app for Drift, a sleep tracker that turns good sleep habits into a game. Log when you went to bed and woke up in a day-by-day sleep diary, and Drift shows how each night compared with your goals. Coming next: XP for sleeping 7+ hours and hitting your target bedtime, streaks, levels and badges.

<p>
  <img src="docs/screenshots/home.png" alt="Home screen: 7h 42m slept, goal reached, bedtime 12 minutes early" width="260">
  <img src="docs/screenshots/sleep-log.png" alt="Sleep log: a week strip with dots for logged nights and the selected night's details with Edit and Delete" width="260">
  <img src="docs/screenshots/log-sleep.png" alt="Log sleep screen with bedtime and wake-up steppers and a total sleep bar" width="260">
</p>

This repository is the frontend only. It needs the Drift API (the Drift-Off-api repository) running to show data. The sleep log uses the API's `GET`, `PUT` and `DELETE /api/sleep-logs/{nightOf}` endpoints.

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

## Run it locally

You need [Node 20.9+](https://nodejs.org), and the Drift API running on http://localhost:5080 (see its README).

```bash
cp .env.example .env.local   # sets API_URL
npm install
npm run dev                  # http://localhost:3000
```

## Project layout

```
src/app/(tabs)/        Screens with the bottom tab bar (Home, History, Rewards, Goals).
src/app/log/           Sleep log: week strip, day view, add/edit/delete form and their Server Actions.
src/lib/api/           Typed API client and generated OpenAPI types.
```

## Checks

```bash
npm run lint && npm run typecheck && npm run build
```

After changing the API, regenerate the types with the API running: `npm run gen:api`.

## Roadmap

- [x] **Milestone 1:** log a night end to end; Home and Log sleep screens
- [x] **Sleep diary:** calendar day view; add, edit or delete any night
- [ ] **Milestone 2:** accounts and the Goals screen
- [ ] **Milestone 3:** XP, streaks, levels, badges, weekly challenge and the Rewards screen
- [ ] **Milestone 4:** History charts (week, month, year)
- [ ] **Milestone 5:** deploy, bedtime reminders, demo account
