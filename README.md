# Scene Forge Lab

A playable Three.js game and graphics comparison toolkit. Defend a bridge from twelve flying wisps, change rendering modes mid-fight or replay the same inputs on both sides of a split screen.

![First pass on the left and refined pass on the right](preview.jpg)

## No installation

[Download Riverlight.html](https://github.com/alexhvastovich/scene-forge-lab/releases/download/v1.2.0/Riverlight.html) and open it in Chrome or Edge. It works offline. To rebuild the file from source, run npm run offline after npm ci.

## Play and compare

Click **Play / restart**. Move with WASD, click a target to cast or hold Space to attack the nearest wisp. Each wisp has two hit points. Keep away from contact and clear twelve before you lose five lives. Cross the river at the bridge.

Press **G** to switch between basic and detailed graphics without resetting gameplay. The slider shows both at once. **Combat replay** replays scripted inputs through the same simulation. **Inspect strike** and **Replay** return to the original scene study. Desktop keyboard and mouse recommended.

## Check timing and sound

Click **Sound off** to enable local Web Audio. The cast crack, wisp chime, damage, footfalls, river and victory chord are synthesized in the browser. Pause silences the mix. Press G to compare visuals without restarting the sound.

Run `npm run audit:scene` to save nine full HD images in captures. For each view, compare 000 (2.875 seconds, anticipation), 001 (3.125, flash), and 002 (3.625, recovery). Use `npm test` to verify replay and audio event counts. These commands run locally.

## Profile the renderer

Run `npm run profile` after installing dependencies. It captures the same combat frame at 1080p in installed Chrome and reads Three.js renderer counters. Example for replay frame 24 on the development machine:

| Mode | Draw calls | Triangles |
|---|---:|---:|
| First pass | 105 | 1,742 |
| Detailed | 1,797 | 40,580 |
| Detailed with instancing | 507 | 72,830 |

Instancing groups repeated meshes, reducing submissions. Coarser culling can submit additional triangles. These single-view counters do not measure GPU time. Test on target devices. Split view renders twice. Add `?unbatched` to try the unoptimized mode.

## Run locally

Install Node.js 20+ with npm. In a terminal run

```sh
git clone https://github.com/alexhvastovich/scene-forge-lab.git
cd scene-forge-lab
npm ci
npm start
```

Open [the local viewer](http://127.0.0.1:8080) in a WebGL 2 browser. Move the slider right for the first pass or left for the refined version. **Inspect strike** freezes both at 3.125 seconds. Use **Replay** to restart. Append `?width=960` for slower devices. Stop the server with Ctrl+C.

## Use it with a coding assistant

Open the repo in your editor and ask your agent to read [the skill](skills/riverlight/SKILL.md) and [the prompt](prompt.txt). Try this follow-up.

> Follow the Riverlight skill. Add a wind gust that reaches the trees just after the lightning strike. Keep the base scene and timing unchanged. Capture both versions and inspect the result.

Use the [checklist](CHECKLIST.md) to repeat the experiment. The game logic in game.js is independent of the renderer. Adapt batch.js to group repeated static meshes in other projects. The skill is a set of instructions. You supply the coding assistant. The viewer runs locally without a model or API key.

## Tools

- `npm test` checks camera projection, shared layout and strike timing.
- `npm run capture` uses installed Google Chrome to save three matched 1920×1080 PNGs in captures/. Set BROWSER to msedge to use installed Edge.
- `npm run capture -- --loop` saves three four-second sequences at 24 fps. Allow disk space for 288 PNG files.
- `harness.js` controls the clock, split viewport and replay. Replace build() in scene.js for your own scene. Update test.js for the new subject and timing.

## What changed

The first pass used simple geometry. I added shared combat and input handling to both versions after the initial scene study. A subsequent authored pass kept the same layout and added tiled roofs, window frames, foliage, shadows, warm lights, animated water highlights, branching lightning and impact rings. The skill documents that workflow. The harness lets you reproduce the comparison. The extra work is part of the result. This demo does not measure two independent model runs or automatically upgrade arbitrary games.

The original scene uses procedural geometry. No downloaded models or textures are needed. Inspired by [Meng To's public game skills](https://github.com/MengTo/Skills#alderford-game-skills). MIT license for this repo. Three.js and Playwright retain their respective licenses.
