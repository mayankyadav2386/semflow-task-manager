# SemFlow — 4th Semester Study & Activity Planner

A warm, minimal study-planner web app built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS** to help manage 4th-semester coursework alongside extra activities.

## Features

- **Today Dashboard** — Daily focus summary, 75% attendance warning banner, priority tasks with quick-add, today's schedule preview, and a persistent mini Pomodoro dock.
- **Tasks & Extra Activities** — Unified task buckets (`Today`, `Upcoming`, `Later / Backlog`) covering both 4th-semester coursework and non-academic clubs/habits with streak cards.
- **Weekly Timetable** — Interactive Monday–Saturday grid (`8 AM`–`9 PM`) with category filters (`Lectures`, `Labs`, `Focus blocks`, `Extra activities`) and a mobile day switcher.
- **Attendance Tracker (75% Alert Guard)** — Subject-wise progress rings, `+ Present` / `- Absent` / `Undo` actions, exact recovery (`attend next N classes`) and safe-to-skip calculations, plus a recent check-in log.
- **Focus Timer & Analytics** — Persistent Pomodoro timer linked to subjects or extra activities, paired with live Recharts stacked-bar and donut charts.
- **Canvas LMS Integration** — Sample preview mode + live Canvas REST API sync (via a read-only local Vite dev proxy using your Personal Access Token) for syllabi, grading policies, unit progress, and importing assignments straight into Tasks.
- **Rishiverse Attendance Sync** — Privacy-first attendance importer (no college password required) supporting copy-pasted Rishiverse tables, CSV/JSON exports, live diff previews, and a sample snapshot.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

> **Note:** Sample data is pre-loaded in memory for UI exploration. Click **Reset** in the sidebar footer to restore initial data. Live Canvas LMS syncing works both locally via Vite's `/api/canvas-proxy` middleware and in production on Vercel via the `api/canvas-proxy.ts` Serverless Function.
