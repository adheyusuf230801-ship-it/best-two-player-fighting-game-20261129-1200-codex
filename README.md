[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/adheyusuf230801-ship-it/best-two-player-fighting-game-20261129-1200-codex/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/adheyusuf230801-ship-it/best-two-player-fighting-game-20261129-1200-codex/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Built for the [Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200) bounty on make.fun.

# EMBERFALL DUEL

Two rivals at the last living furnace. An original, offline, keyboard fighting game for two players, with an optional sparring CPU. All artwork is drawn with Canvas paths and all sounds are synthesized with WebAudio. There are no packages, downloaded assets, or runtime network requests.

## Play

Run `node serve.ts` with Node 22 supporting TypeScript stripping, or a newer Node release. Open `http://127.0.0.1:8080`. Use `node serve.ts --port 8091` to choose another port. Enter starts a match. On the title, **1** switches Vireo between a local player and CPU.

| Action | Sable · Cinder Blade | Vireo · Jade Sentinel |
| --- | --- | --- |
| Move | A / D | Left / Right |
| Jump | W | Up |
| Guard | Hold S | Hold Down |
| Light | F | K |
| Heavy | G | L |

**P / Escape** pauses or resumes. **Enter** resumes, continues a round, or rematches. **M** toggles sound. Losing window focus or hiding the tab pauses play.

## Fight with intention

Both fighters begin each round at 100 HP. Lights start in six frames and deal 7 damage; heavies start in 24 frames, reach farther, and deal 17. Guard stops movement and prevents jumping or attacking, but takes 1 chip from lights and 3 from heavies. Chip can finish a round. Airborne fighters cannot guard. Fighters face each other when free to act; committed attacks can be jumped over and punished from behind.

Whiffed heavies have a long recovery. Step just outside a swing, then punish with a light or heavy. Attacks have a short input buffer near the end of recovery. Counter-strike labels indicate an interrupted windup, without changing base damage. Hit-stop, knockback, guard sparks, health trails, and distinct impact sounds make each exchange readable. Simultaneous attacks can trade, including a double knockout.

Rounds last 60 seconds of active simulation. A KO ends the round; timeout awards the fighter with higher HP. Draws give neither fighter a win. First to two round wins takes the match.

## Deterministic captures

`?shot=title&seed=1`, `?shot=fight&seed=1`, and `?shot=win&seed=1` render a single frozen scene. Fight stages a heavy impact and stunned opponent; win stages a KO match result. Identical seeds produce identical particles. Normal play runs at a fixed 1/60 second step; time and randomness in game logic never depend on wall time. The animation scheduler alone reads browser timestamps.

## Package

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies the static `game/` tree and `screenshots/`, then writes a canonical `dossier.json` using the unchanged vendor helper. Default output is `/output`. The standard library is the only server/packaging dependency. `shots.json` lists the three capture scenes. No build or dependency installation is required.

Re-authored for make.fun competition `best-two-player-fighting-game-20261129-1200` in the November 29, 2026 competition session. See `LICENSE` for licensing.
