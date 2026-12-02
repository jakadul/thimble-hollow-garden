# thimble-hollow-garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/jakadul/thimble-hollow-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/jakadul/thimble-hollow-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Thimble Hollow** is a gardening game for the desktop browser, played with mouse and keyboard. Till four raised beds,
sow eight crops that ripen on different schedules, carry a watering can to thirsty soil, harvest into a basket and sell at
a market whose prices lean with the season. A year is 28 days across spring, summer, autumn and winter; rain refills the
beds, frost ends everything but kale, and each season has a coin goal.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Keys: `1`-`5` tools (hoe, seeds, can, sickle, compost), `Q`/`E` pick seeds, `S` sell,
`N` sleep, `B` almanac, arrows and `Space` to work without the mouse.

## Layout

- `game/src/` is the game, one job per file: `crops.js`, `calendar.js`, `soil.js`, `economy.js`, `actions.js`, `day.js`
  (rules); `controller.js`, `input.js`, `ui.js`, `layout.js` (play); `art_*.js`, `view_*.js`, `render.js` (drawing);
  `autopilot.js` and `shots.js` (screenshot scenes played with the real rules).
- `tools/` holds the balance run, the Playwright play-through and the screenshot capture.
- `main.ts` hands the game in to make.fun: it copies `game/` and `screenshots/` and writes the dossier.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
