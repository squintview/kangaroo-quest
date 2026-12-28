# Kangaroo Quest

An offline iPad practice app for the **Math Kangaroo** contest, Levels 1–2 (grades 1 and 2).
It installs to the iPad Home Screen, runs full-screen, and works without the internet.
All questions are original. The app is not affiliated with Math Kangaroo USA.

## What's inside
- **72 question types** across 9 worlds: number sense, balances and missing numbers, patterns, shapes,
  spatial reasoning (cubes, turns, mirrors, maps), logic, counting, clocks/calendars/coins/rulers, and word problems.
- Most types are **generators**: each draws a new figure and new numbers every time, and the answer is computed,
  so the bank never runs out. There are also 29 hand-written "5-point" puzzles.
- Contest format: **5 choices (A–E)**, **3/4/5-point** levels, answer letters balanced (tested).
- **Daily quest** (~20 min): review of past mistakes → 4 warm-ups → 5 in the weakest world → 2 challenge puzzles.
- **Practice**: 2 tries per question, hints, an explanation and a named strategy ("Make a list", "Work backward"…).
- **Mock contest**: 24 questions (8 × 3, 8 × 4, 8 × 5 points), 75-minute clock based on real time, no feedback
  until the end, flag and skip, then a full review. The clock and answers survive the app being closed.
- **Fix my mistakes**: spaced review (questions come back after 1, 2, 4, 8 days).
- **Read to me** using the iPad's built-in voice. **Grade 1 / Grade 2** setting.
- **Grown-ups area** (behind a times-table question): minutes per day, accuracy by world and point level,
  mock history, coach notes, settings, contest-date countdown, backup/restore.

## Put it on the iPad
The app has to be served over **HTTPS** once so Safari can install it for offline use. After that it runs offline.

1. Host the folder (see below) and open the address in **Safari** on the iPad.
2. Tap **Share ⬆︎ → Add to Home Screen → Add**.
3. Open it from the Home Screen once while online. The Grown-ups page should then say "✅ Ready to work offline".

Progress is stored on the iPad, inside the Home Screen app. Removing the icon deletes it, so use
**Grown-ups → Save backup** now and then.

### Hosting options
- **GitHub Pages** (free, recommended): push this folder to a GitHub repo and turn on Pages (Settings → Pages →
  Deploy from branch → `main` / root). The address is `https://<user>.github.io/<repo>/`.
- **Any static host** (Netlify, Cloudflare Pages…): upload the folder as is. There is no build step.
- **Home Wi-Fi only (no offline)**: `npm run serve` on the Mac, then open `http://<mac-ip>:8080` on the iPad.
  This works while the Mac is on, but Safari only allows offline mode over HTTPS.

## Develop
```
npm test          # 20 tests: every template × grade × level × 250 seeds, engine, offline cache list
npm run serve     # http://localhost:8080
open http://localhost:8080/tools/gallery.html?grade=1   # one of every question type, with answers
```
No dependencies and no build step: plain ES modules, so the code that is tested is the code that ships.

```
js/content/templates/*.js   question generators and hand-written puzzles
js/content/registry.js      builds a question from "template~seed~grade~points"; balances answer letters
js/content/svg.js           figure drawing (clocks, balances, cubes, grids, coins, rulers…)
js/engine/                  storage (validated), progress (ratings, spaced review, streaks), select, session
js/ui/                      screens (plain HTML strings; taps are wired in js/main.js)
sw.js                       offline cache
```

**Releasing a change:** bump the version in both `js/version.js` and `sw.js` (a test checks they match), then deploy.
The iPad picks up the new version the next time the app is opened while online.
While developing on localhost, the service worker caches files. Use a private window, or clear the site data, to see edits.

Adding a question type: add an object to a file in `js/content/templates/` with
`{ id, topic, levels: { 1: [3, 4], 2: [4, 5] }, strategy, make(rng, grade, points) }`, then run `npm test`.
