# Tetris Break

Keyboard Tetris with a how-to-play guide, sound, music, levels, a pause button and saved high scores. It also saves your game, so you resume where you stopped.

## What it does

Keyboard Tetris with a how-to-play guide, sound effects, music, levels, a pause button and saved high scores, for short breaks while an agent works. Every sound is made in the page with the browser Web Audio API, so the app ships no audio files and downloads nothing. The music is Korobeiniki, a public domain folk tune, and it speeds up a little with each level. The game saves itself while you play. It keeps a copy in the app and in the browser storage on every piece, so leaving the page or closing the window suddenly loses at most the piece in the air. When you come back, the board opens paused with your pieces, score and level intact. Press Resume to continue. Game over or Restart clears the saved game.

## Install

1. Open the Kiro Crew dashboard and go to **Apps → Discover → Sources** (the gear icon).
2. Choose **Install from a local directory** and enter `/path/to/conjure/showcase/tetris-break`.
3. Open **Apps → Library**, enable **Tetris Break**, and accept the trust dialog.

From a terminal on the Crew host you can also run:

```bash
kirocrew app install /path/to/conjure/showcase/tetris-break
kirocrew app enable tetris-break
```

## Use

Open Tetris Break from the Crew dashboard sidebar. If you left a game unfinished, it opens paused. Press Resume (or P) to continue.

New to Tetris? The **How to play** card beside the board gives the goal and explains each key on its own row:

| Key | What it does |
|---|---|
| Left / Right arrow | Move the piece left or right |
| Down arrow | Drop faster (1 point a row) |
| Up arrow or X | Turn the piece right |
| Z | Turn the piece left |
| Space | Drop to the bottom (2 points a row) |
| P or Esc | Pause or resume |
| M | Sound on or off |
| Enter | Start or play again |

Fill a full row to clear it, and do not let the blocks reach the top. The faint shadow shows where the piece will land, and the small box shows the next piece. Hover any button to see what it does and its key.

Sound effects and music are both on at first. Press **Sound on/off** (or M) to mute or unmute everything, and **Music on/off** to turn the background tune off or on. Both choices are remembered, so if you turned music off before, it stays off until you press Music again. Music plays only while a game runs: it stops on pause, game over or when you leave the page, and starts again when you resume. Browsers keep sound silent until you press a key or click, so the first sound comes with your first move.

When a game ends with a top 10 score, type your name and press Save score (or Enter). If the save fails, the page tries once more on its own. If it still fails, it shows the reason and keeps your score, so you can press Save score again.

## Permissions

- `permissions.api` is not declared. The page calls only this app's own backend with a plain same-origin `fetch`: `/apps/tetris-break/api/scores` to read and save high scores and `/apps/tetris-break/api/game` to save and restore the running game. It calls no Crew gateway paths, so it needs no entry.
- `permissions.storage` is advisory: the backend keeps `scores.json` and `game.json` in the app data folder, and the page keeps the running game and the Sound and Music choices in the browser localStorage. Crew does not enforce it yet.
- `permissions.network` is `false` and advisory: the app makes no outside calls, and all sounds are made in the page. Crew does not enforce it yet.

---

Built with [Conjure](https://github.com/okerekechinweotito/conjure).
