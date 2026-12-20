# Scene Forge Lab

How much can a better prompt do for a game scene? This Three.js example pairs a [graphics skill](skills/game-visuals/SKILL.md) for your coding assistant with a [browser comparison tool](compare.js). Reproduce the Riverlight experiment locally or [adapt it to your game](ADAPT.md).

![Basic prompt, detailed prompt and complete village at the same time](village.jpg)

From left to right, the [simple prompt](prompt.txt), [more detailed prompt](advanced.txt) and full village after multiple rounds of modeling and material work. The middle version was a single code pass on the starter scene with no rendered feedback. The final version includes extra labor. These captures show one example, not a model ranking.

[Download the offline village viewer](https://github.com/alexhvastovich/scene-forge-lab/releases/download/v1.5.0/Village.html) and open it in Chrome or Edge. Pick a moment, switch versions, then press Play. Use the Workshop checkboxes to isolate people, trees and grass, buildings and the bridge, or water. Use the source project below for automated checks, your own edits and the [checklist](CHECKLIST.md). Rebuild the viewer with `node village-offline.js` after installing dependencies.

## Follow the AI workshop

[Start the step-by-step tutorial](WORKSHOP.md) for copyable prompts and an explanation of what the agent, skill, tools and harness each do. Once dependencies are installed, run `npm run workshop`. Compare the six images in `captures/workshop` at the same time and camera position. The base for this exercise includes the effect correction and initial art pass. For the original simple prompt use the basic images from the study below.

## Run the village comparison

Install Node.js 20+ with npm, Git and Google Chrome with WebGL 2 support. For installed Microsoft Edge, set the environment variable `BROWSER` to `msedge`. If you download and extract the source ZIP, skip Git and start with `npm ci` in the extracted folder.

```sh
git clone https://github.com/alexhvastovich/scene-forge-lab.git
cd scene-forge-lab
npm ci
npm test
npm run study
```

Compare **basic-0.png**, **detailed-0.png** and **revised-0.png** in captures/check. Run `npm run study -- --details` to render close views of the wizard, villagers, trees, roof, bridge, ground and water. In captures/check/details compare `wizard-1-0.jpg` with `wizard-3-0.jpg` and repeat with the other filenames. The middle number selects detailed (1) or revised (3). The final number is the frame at 24 fps.

| Scene layer | Inspect |
|---|---|
| [People](people.js) | Wizard face and grip, gestures of two villagers |
| [Trees and ground](landscape.js) | Branch shapes, clustered leaves, grass blades and stones |
| [Homes and bridge](houses.js) | Shingle geometry, timber texture, plaster, railings |
| [River](water.js) | Foam, current and reflections along the bank |

### Isolate a lighting defect

Open `captures/check/detailed-1.png` and `captures/check/fixed-1.png`. Follow the bolt down from the bridge. Where is the brightest flare? Compare the same pair with the `-phone.png` suffix at 384 pixels wide.

| Filename prefix | What changed | Horizontal light error |
|---|---|---:|
| basic | [Original prompt](prompt.txt) and starter scene | No flash lamp |
| detailed | [More specific prompt](advanced.txt), one [lighting and water pass](advanced.js) | 4.34 units |
| fixed | [Correction](revision.js) tying the light, glow and water to the bolt | 0 |
| revised | Same correction plus extra art and lighting work | 0 |

For each version, image 0 is before contact at 2.875 seconds, image 1 shows impact at 3.125 seconds and image 2 shows recovery at 3.625 seconds. The river is five units wide. The measurement ignores height so the lamp can sit above the surface. The detailed version is a known failing control. The study expects its original error and requires both corrections to pass.

- `captures/check/comparison.json` records the camera, resolution, projected wizard, bridge and strike positions, plus check results. The study allows one pixel of anchor drift.
- `captures/check/movement.json` records a second test that moves the bolt one unit along X and back. It checks that the light, glow and water center follow.
- Run `npm start` and open the [graphics lab](http://127.0.0.1:8080/study.html) to scrub through all four versions. Stop the server with Ctrl+C.
- Optional `npm run study -- --movie` saves four 96-frame JPEG sequences at 24 fps in `captures/check/movie`. Save your evidence before rerunning and replacing the files.

## Give your agent a task

Open this folder in your coding assistant and try this instruction.

> Read skills/game-visuals/SKILL.md and run npm run study. Compare people, trees, buildings, grass and water in basic, detailed and revised at full and phone size. Then inspect detailed and fixed at all three timestamps. Identify where the flash originates. Check the measured offset and movement report. Explain the fix and distinguish it from the extra art pass. Leave the original controls unchanged.

The study renders saved code locally. It requires no model or API key. It automates capture and checks. A person or coding agent still needs to inspect images, edit the code and rerun. This is one worked example with extra effort on the later passes. It cannot establish which prompt or model will perform best on another game.

Follow [ADAPT.md](ADAPT.md) to connect your own canvas, timestamps, camera, anchors and action checks to `window.captureFrame(variant, seconds)`. Native engines need their own capture adapter. The separate playable demo below uses its own two graphics modes.

## Play Riverlight

Defend a bridge from twelve flying wisps, change rendering modes mid-fight or replay the same inputs on both sides of a split screen.

![First pass on the left and refined pass on the right](preview.jpg)

### No installation

[Download Riverlight.html](https://github.com/alexhvastovich/scene-forge-lab/releases/download/v1.2.0/Riverlight.html) and open it in Chrome or Edge. It works offline. To rebuild the file from source, run npm run offline after npm ci.

### Play and compare

Click **Play / restart**. Move with WASD, click a target to cast or hold Space to attack the nearest wisp. Each wisp has two hit points. Keep away from contact and clear twelve before you lose five lives. Cross the river at the bridge.

Press **G** to switch between basic and detailed graphics without resetting gameplay. The slider shows both at once. **Combat replay** replays scripted inputs through the same simulation. **Inspect strike** and **Replay** return to the original scene study. Desktop keyboard and mouse recommended.

### Check timing and sound

Click **Sound off** to enable local Web Audio. The cast crack, wisp chime, damage, footfalls, river and victory chord are synthesized in the browser. Pause silences the mix. Press G to compare visuals without restarting the sound.

Run `npm run audit:scene` to save nine full HD images in captures. For each view, compare 000 (2.875 seconds, anticipation), 001 (3.125, flash), and 002 (3.625, recovery). Use `npm test` to verify replay and audio event counts. These commands run locally.

### Profile the renderer

Run `npm run profile` after installing dependencies. It captures the same combat frame at 1080p in installed Chrome and reads Three.js renderer counters. Example for replay frame 24 on the development machine:

| Mode | Draw calls | Triangles |
|---|---:|---:|
| First pass | 105 | 1,742 |
| Detailed | 1,797 | 40,580 |
| Detailed with instancing | 507 | 72,830 |

Instancing groups repeated meshes, reducing submissions. Coarser culling can submit additional triangles. These single-view counters do not measure GPU time. Test on target devices. Split view renders twice. Add `?unbatched` to try the unoptimized mode.

### Run the game locally

After setup, run `npm start`.

Open [the local viewer](http://127.0.0.1:8080) in a WebGL 2 browser. Move the slider right for the first pass or left for the refined version. **Inspect strike** freezes both at 3.125 seconds. Use **Replay** to restart. Append `?width=960` for slower devices. Stop the server with Ctrl+C.

### Use it with a coding assistant

Open the repo in your editor and ask your agent to read [the skill](skills/riverlight/SKILL.md) and [the prompt](prompt.txt). Try this follow-up.

> Follow the Riverlight skill. Add a wind gust that reaches the trees just after the lightning strike. Keep the base scene and timing unchanged. Capture both versions and inspect the result.

Use the [checklist](CHECKLIST.md) to repeat the experiment. The game logic in game.js is independent of the renderer. Adapt batch.js to group repeated static meshes in other projects. The skill is a set of instructions. You supply the coding assistant. The viewer runs locally without a model or API key.

### Tools

- `npm test` checks camera projection, shared layout and strike timing.
- `npm run capture` uses installed Google Chrome to save three matched 1920×1080 PNGs in captures/. Set BROWSER to msedge to use installed Edge.
- `npm run capture -- --loop` saves three four-second sequences at 24 fps. Allow disk space for 288 PNG files.
- `harness.js` controls the clock, split viewport and replay. Replace build() in scene.js for your own scene. Update test.js for the new subject and timing.

### What changed

The first pass used simple geometry. I added shared combat and input handling to both versions after the initial scene study. A subsequent authored pass kept the same layout and added tiled roofs, window frames, foliage, shadows, warm lights, animated water highlights, branching lightning and impact rings. The skill documents that workflow. The harness lets you reproduce the comparison. The extra work is part of the result. This demo does not measure two independent model runs or automatically upgrade arbitrary games.

The original scene uses procedural geometry. No downloaded models or textures are needed. Inspired by [Meng To's public game skills](https://github.com/MengTo/Skills#alderford-game-skills). MIT license for this repo. Three.js and Playwright retain their respective licenses.
