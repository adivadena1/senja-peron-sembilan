# Senja di Peron Sembilan — 3 Departures, 30 Differences, 1 Loupe

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/adivadena1/senja-peron-sembilan/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/adivadena1/senja-peron-sembilan/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference hunt at a dusk railway station, built for the make.fun
**Best Spot the Difference Game** bounty.

![Cover](screenshots/1-cover.jpg)

## The game

- **3 departures** on one hand-drawn station scene: Peron Senja (8 differences),
  Gerbong Malam (10), Sinyal Fajar (12) — 30 differences in all, each one a
  named slot (the clock, the platform sign, the bench cat, the conductor's
  scarf…) drawn differently in the right-hand picture.
- **Click either picture** where they differ; found differences are ringed in
  both panels and the remaining counter ticks down.
- **A departure clock** drains on every level — a wrong click costs 5 seconds,
  and finishing early pays a time bonus.
- **Stingy hints**: 3 / 3 / 2 per level, each one pulses a ring around a hiding
  difference and costs 10 seconds.
- **A brass loupe** (`L`) magnifies the scene under your cursor for close work.
- **Combo scoring**: quick consecutive finds multiply; mistakes break the chain,
  with a flame meter filling toward ×6.
- **A living dusk**: layered clouds, brick station walls, a striped awning,
  riveted carriages, wet-platform puddle reflections, foreground planters,
  and twinkling lamplight over both pictures.

## Controls

Mouse/touch: click a difference in either picture. Keyboard: `H` hint,
`L` loupe, `R` restart level.

## Run it

Static, no dependencies: serve the folder and open `game/index.html`, or
`node serve.ts` for the local dev server. `node main.ts` writes the make.fun
dossier to `/output` (set `MAKEFUN_OUTPUT_DIR` locally).
