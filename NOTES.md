# Build Log: Day Planner (Extra Artifact 1)

## Goal

A weekly planner for my daily life. I type in my classes and routines once, say how many hours a week I want to study for each class, and the app finds open time and places the study sessions for me. It has a "today" view with what's next and a "week" view with everything at once.

This is an extra artifact for TCSS 490 (worth +0.3), and it's also something I want to use myself. It gets a card on my portfolio with a link and a short reflection, and the link goes to Extra Artifact 1 in the Unit 10 module on Canvas.

## AI tools used

- Session 1: Claude Code
- Session 2: Claude Code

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
- **GitHub repo:** created as `cm0407/Day-Planner`. GitHub made its own "Initial commit" with a one-line README, which didn't share history with my local commit. I force-pushed (`--force-with-lease`) to replace it, since the README was only a placeholder.

**Abandoned (for now):**

- Flexible routines like "gym 3 times a week, whenever." Routines have fixed days and times in this version.
- Dragging blocks around by hand. The app places study time and I change the settings if I don't like where it went.
- Importing from Canvas, MyUW, or Google Calendar. Typing classes in was enough for version 1.
- Deadlines that turn into work time before a due date, check-offs and weekly stats, and AI planning. Those are Level 2 and Level 3 ideas from the brainstorm.

**What I learned:**

- I've always wanted a simple day scheduling site. The ones online aren't up to par with what I'd like: simple, easily accessible, and without ads.
- The code is split into folders by job. `lib/` holds the scheduling logic in plain JavaScript with no React in it. `components/` holds the React components, which only draw things on the screen. `App.jsx` is the manager: it holds the app's state (my whole plan) and passes it down to the components as props.
- The reason for this structure is that each part can be tested and changed on its own. The scheduling logic has its own tests that run without a browser, and I can change how a screen looks without breaking the logic.
- I only needed to build the `Timeline` component once. It draws one day's blocks, and both the Today and Week views reuse it. The week view just draws it seven times.

## Session 2: Dec 16

**Asked Claude Code for:**

1. A redesign using the approach of Anthropic's frontend-design skill: a green-white gradient look instead of only dark green.
2. To push the update to GitHub.

**Decided:**

- The frontend-design skill isn't installed in my Claude Code, so Claude followed its main method by hand: pick one clear design direction before writing code, and avoid default-looking fonts and layouts.
- **Direction: "botanical planner paper."** The page starts deep forest green at the top and fades through mint into white, and the cards sit on it like white stationery with dark green text. The white part has a faint dot grid, like planner paper.
- **Fonts:** Fraunces (a soft serif) for the title and headings, Instrument Sans for reading text, and JetBrains Mono kept for times so they line up. Inter was dropped because it's the font every site uses.
- Title changed from `~/day-planner_` (terminal style, from my portfolio) to "Day *Planner*" with a small leaf mark. Headings lost their `//` prefix.
- Class colors stay the same in the saved data, so plans already saved in a browser still work. The CSS now mixes each color toward white (`color-mix`) instead of toward dark green, so blocks are soft colors with dark text.
- Study blocks now have light diagonal stripes as well as the dashed border, so they stand out more on a light background.
- "Up next" is a dark green card, so the most important thing on the Today tab stands out.
- Only the CSS and the fonts changed, plus three small markup edits (headings, title, and routine color dots). The class names stayed the same, so the React components didn't need to change.

**Abandoned:**

- A dark-to-white gradient with no light mode. Text would need to switch from light to dark partway down the page, which is hard to keep readable.

## Next steps

- [ ] Run it locally and try it with my real schedule
- [x] Create the GitHub repo `Day-Planner` and push
- [x] Set Pages to deploy from GitHub Actions. Live at https://cm0407.github.io/Day-Planner/
- [ ] Write my reflection on the portfolio card, push the portfolio, and submit the link to Extra Artifact 1 on Canvas
- [ ] Possible next features: deadlines → work time, check-offs with a weekly summary, studying later in the day instead of always first thing
