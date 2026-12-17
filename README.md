# Day Planner

A weekly planner that fits study time around your classes and routines. Built for TCSS 490 at UW Tacoma (Autumn 2026, Extra Artifact 1).

**Live app:** https://cm0407.github.io/day-planner/ (once GitHub Pages is turned on)

## What it does

1. **Setup:** type in your classes (days, times, room, color) and routines (meals, gym, work shifts), then add study goals like "6 hours a week for TCSS 490 in 90-minute sessions."
2. **Week:** all seven days side by side. Dashed blocks are study sessions the app placed in your open time.
3. **Today:** a timeline of the day, what's up next, and how much study and free time you have.

Everything is saved in your browser's local storage. There's no account and nothing is sent anywhere.

## Built with

[React](https://react.dev/) and [Vite](https://vite.dev/), tested with [Vitest](https://vitest.dev/), styled to match my [portfolio](https://cm0407.github.io/Software-Projects/).

## Files

```
day-planner/
├── index.html                 the page shell; React draws everything inside <div id="root">
├── src/
│   ├── main.jsx               starts React
│   ├── App.jsx                the plan, the tabs, warnings, saving
│   ├── index.css              the portfolio's dark green theme plus the app layout
│   ├── components/
│   │   ├── TodayView.jsx      one day: timeline + agenda
│   │   ├── WeekView.jsx       seven days side by side
│   │   ├── Timeline.jsx       draws one day's blocks (used by both views)
│   │   └── SetupView.jsx      forms for classes, routines, study goals, settings
│   └── lib/
│       ├── schedule.js        the planner: free gaps, placing study sessions, overlap checks
│       ├── schedule.test.js   tests for the planner
│       ├── storage.js         saving/loading, the example week, default settings
│       ├── colors.js          block colors
│       └── time.js            "13:30" ↔ minutes, 12-hour formatting
├── .github/workflows/deploy.yml   builds and publishes to GitHub Pages on every push
├── NOTES.md                   build log: what I asked for, decided, and dropped
└── CLAUDE.md                  project notes for Claude Code
```

## Run it locally

You need [Node.js](https://nodejs.org/) installed.

```
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

Other commands: `npm test` runs the planner tests, `npm run build` makes the production files in `dist/`, `npm run lint` checks the code.

## How it was built

See [NOTES.md](NOTES.md) for the session-by-session log.
