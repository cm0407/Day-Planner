# Build Log: Day Planner (Extra Artifact 1)

## Goal

A weekly planner for my daily life. I type in my classes and routines once, say how many hours a week I want to study for each class, and the app finds open time and places the study sessions for me. It has a "today" view with what's next and a "week" view with everything at once.

This is an extra artifact for TCSS 490 (worth +0.3), and it's also something I want to use myself. It gets a card on my portfolio with a link and a short reflection, and the link goes to Extra Artifact 1 in the Unit 10 module on Canvas.

## AI tools used

- Session 1: Claude Code

## Session 1: Dec 16

**Asked Claude Code for:**

1. A brainstorm of web app ideas. I picked a schedule maker: a daily life plan that works around my classes.
2. To build its suggested first version: the basics (weekly classes, a daily timeline, routines, color coding) plus auto-filling study time.
3. No login, classes typed in by hand, built in React, and set up like my other projects with a NOTES file for my decisions.
4. A portfolio card for it, since it counts as an extra artifact.

**Decided:**

- **React with Vite.** Vite is the tool that runs the app while I work on it (`npm run dev`) and packs it into plain HTML, CSS, and JavaScript for the web (`npm run build`). Plain JavaScript, not TypeScript, to keep the first React project simple.
- **No login or server.** The plan is saved in this browser's local storage, like Facitant. The catch is that it doesn't sync between my laptop and my phone.
- **Three tabs:** Today (timeline and agenda with "up next," study time, and free time), Week (all seven days side by side), and Setup (where I type everything in). Each tab has its own link (`#today`, `#week`, `#setup`), so the back button works.
- **How auto-fill works** (`src/lib/schedule.js`): classes and routines go in first, like the big items in a suitcase. Each study goal is split into sessions (6 hours in 90-minute sessions = 4 sessions). Each session goes on the day where that class has the fewest sessions so far, then the day with the least study so far. Inside that day it takes the earliest open gap that fits.
- **Study rules in Settings:** study only between set times, a break around every class and routine (15 minutes by default), and a maximum amount of study per day. If something doesn't fit, a yellow warning says how much time was left over instead of hiding it.
- **Study blocks have dashed borders,** so I can tell what the app placed from what I typed in. A study goal with the same name as a class gets that class's color.
- The scheduler is plain JavaScript with no React in it, so it has its own tests (`npm test`, 8 tests with Vitest).
- Styled like my portfolio and Facitant: dark green, graph-paper lines, JetBrains Mono and Inter.
- First load shows a made-up example week ("Example: Software Dev," "Example: Algorithms"). Setup has "Start fresh" to clear it.
- **Deploy:** a GitHub Actions workflow builds the app and publishes it to GitHub Pages every time I push to `main`. A React app has to be built first, so Pages can't serve the source folder the way it does for my portfolio.
- Added an `extra` field to my portfolio's `cards.js` so extra artifacts show as "Extra artifact 1" with an x label instead of y.

**Abandoned (for now):**

- Flexible routines like "gym 3 times a week, whenever." Routines have fixed days and times in this version.
- Dragging blocks around by hand. The app places study time and I change the settings if I don't like where it went.
- Importing from Canvas, MyUW, or Google Calendar. Typing classes in was enough for version 1.
- Deadlines that turn into work time before a due date, check-offs and weekly stats, and AI planning. Those are Level 2 and Level 3 ideas from the brainstorm.

**What I learned:**

- **[YOUR TURN: what clicked or surprised you, e.g. React state, how the scheduler picks a time slot, or why a React app needs a build step]**

## Next steps

- [ ] Run it locally and try it with my real schedule
- [ ] Create the GitHub repo `day-planner`, push, and set Pages to deploy from GitHub Actions
- [ ] Write my reflection on the portfolio card, push the portfolio, and submit the link to Extra Artifact 1 on Canvas
- [ ] Possible next features: deadlines → work time, check-offs with a weekly summary, studying later in the day instead of always first thing
