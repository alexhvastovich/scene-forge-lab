# Scene Forge Lab

A small Three.js comparison tool for AI-assisted scene work. Drag a wipe across two synchronized renders of Riverlight, a miniature village during a lightning storm.

![First pass on the left and refined pass on the right](preview.jpg)

## No installation

[Download Riverlight.html](https://github.com/alexhvastovich/scene-forge-lab/releases/download/v1.0.0/Riverlight.html) and open it in Chrome or Edge. It works offline. To rebuild the file from source, run npm run offline after npm ci.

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

Use the [checklist](CHECKLIST.md) to repeat the experiment. The skill is a set of instructions. You supply the coding assistant. The viewer runs locally without a model or API key.

## Tools

- `npm test` checks camera projection, shared layout and strike timing.
- `npm run capture` uses installed Google Chrome to save three matched 1920×1080 PNGs in captures/. Set BROWSER to msedge to use installed Edge.
- `npm run capture -- --loop` saves three four-second sequences at 24 fps. Allow disk space for 288 PNG files.
- `harness.js` controls the clock, split viewport and replay. Replace build() in scene.js for your own scene. Update test.js for the new subject and timing.

## What changed

The original prompt produced a simple first pass. A subsequent authored pass kept the same layout and added tiled roofs, window frames, foliage, shadows, warm lights, animated water highlights, branching lightning and impact rings. The skill documents that workflow. The harness lets you reproduce the comparison. The extra work is part of the result. This demo does not measure two independent model runs or automatically upgrade arbitrary games.

The original scene uses procedural geometry. No downloaded models or textures are needed. Inspired by [Meng To's public game skills](https://github.com/MengTo/Skills#alderford-game-skills). MIT license for this repo. Three.js and Playwright retain their respective licenses.
