# Wren and the Moon Lantern

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/DeBu9/point-and-click-game-peer/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/DeBu9/point-and-click-game-peer/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A small, complete point and click adventure for the make.fun bounty
“Make the best point and click game”, written and painted from scratch
in plain JavaScript and canvas — no engine, no assets, no network.

## The story

Dusk on Lantern Dock. Wren, the young lantern-keeper, has one job: raise
the Moon Lantern so the fishing boats can find their way home. Tonight
everything is in her way — the mooring rope has knotted itself into a
bird's nest, the lamp is dry, and the release lever won't budge.
Bram the ferryman knows where his penknife is, if she asks the right
questions; Marmalade the harbor cat knows everything, and says nothing.

A three-step, story-driven puzzle: find something sharp, free the rope,
feed the lamp, pull the lever. The ferryman remembers what you have
done, the bell has consequences (gulls), and the cat is sitting on your
spare gloves.

## Play it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts   # http://localhost:8080
```

Mouse only: click a place or a thing and Wren walks to it. Hotspots
glow and name themselves under the cursor. Click an inventory item to
hold it up, then click where to use it; Esc puts it away. Space or
Enter also advances dialogue.

## Entry layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/` — the game itself, one job per file:
  - `index.html`, `styles.css` — the page, the dialogue box, the inventory strip;
  - `src/main.js` — the engine: walking, dialogue, input, the render loop;
  - `src/art.js` — the whole painted scene, drawn in code;
  - `src/hotspots.js` — every usable thing in the scene and what it does;
  - `src/story.js` — every line of dialogue, in one readable place;
  - `src/state.js` — the game's memory: flags, inventory, the cat's tally;
  - `src/audio.js` — small synthesized sounds (bell, pop, launch), no files.
- `screenshots/` — three real renders of the game (the dock at dusk,
  the ferryman mid-conversation with both finds in the strip, the launch).
- `vendor/makefun-game.ts` — the dossier library, unchanged from the kit.
- `LICENSE` — MIT.

## License

MIT — see `LICENSE`.
