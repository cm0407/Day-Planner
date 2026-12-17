# CLAUDE.md

Day Planner: Collins's TCSS 490 (Autumn 2026) Extra Artifact 1 (+0.3), and a planner Collins uses personally. Classes and routines are typed in by hand; study goals ("N hours/week in M-minute sessions") are auto-placed into free time. Its card is the `extra: true` entry in `../Portfolio/cards.js`; the link goes to Extra Artifact 1 in the Unit 10 module on Canvas.

Repo: https://github.com/cm0407/Day-Planner · Live: https://cm0407.github.io/Day-Planner/ (Pages paths are case-sensitive: the lowercase URL 404s)

## Working with Collins

- **Teach, don't just do.** Explain in plain language, as a teacher would: big picture first, then detail, defining each new term the first time. This is Collins's first React project, so explain React ideas (state, props, effects) when they come up. Give git commands for Collins to run instead of running them, unless asked.
- **Don't write personal content.** Reflections in `NOTES.md` and the portfolio card must be Collins's own words. Draft the factual parts and mark the rest **[YOUR TURN]**.
- **Windows machine.** Give PowerShell commands. Use `python`, not `python3`. Don't edit files with PowerShell `Get-Content`/`Set-Content` (Windows PowerShell 5.1 garbles UTF-8 characters like – and ·); use the editor tools.
- **Keep the log.** After each working session, add an entry to `NOTES.md`: what was asked, what was decided, what was abandoned.
- **No Co-Authored-By: Claude lines** in commits.

## Structure

- `src/lib/` is plain JavaScript with no React: `schedule.js` (`fixedBlocksForDay`, `freeGaps`, `planStudy`, `dayAgenda`, `findProblems`), `time.js`, `storage.js`, `colors.js`. Keep logic here so it stays testable.
- `src/App.jsx` holds the single `plan` state object `{ settings, classes, routines, studyGoals }`, saved to localStorage under `dayplanner:v1`. Study blocks are derived with `useMemo(planStudy)`, never stored.
- Days are indexed Monday = 0 … Sunday = 6 (`todayIndex` converts from JS `Date`). Times are stored as `"HH:MM"` strings and converted to minutes since midnight for math.
- `planStudy` is deterministic: same plan in, same blocks out. Keep it that way so blocks don't jump around between renders.
- Components: `TodayView`, `WeekView`, `Timeline` (shared), `SetupView` (with `FixedItemPanel` for both classes and routines).

## Run, test, deploy

- `npm run dev` (local), `npm test` (Vitest), `npm run lint` (oxlint), `npm run build`
- Deploy: push to `main`; `.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages. In the repo's Settings → Pages, Source must be "GitHub Actions".
- `vite.config.js` uses `base: './'` so built paths work under `/day-planner/`.

## Constraints

- Front end only, no login (Collins's decision). Data never leaves the browser.
- Public repo and site: no secrets, no personal schedule data in the example plan.
