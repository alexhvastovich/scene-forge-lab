# Workshop · Improve a game scene with an AI coding agent

Can you see the wizard’s eyes under his hat? Can you tell which hand holds the staff? Use those two questions to learn the workflow. Save a frame, change one thing, then look again from the same camera. By the end you’ll also have a test that catches a lightning effect landing in the wrong place.

## 1. Get matching pictures

For a quick look, open the [v1.5.0 offline viewer](https://github.com/alexhvastovich/scene-forge-lab/releases/download/v1.5.0/Village.html) and try the four versions and individual layer switches. For code edits and automatic captures, use the source project with Node.js 20+, npm and Chrome with WebGL 2. If you’ve already extracted the source ZIP, open a terminal in the folder containing `package.json` and skip the first two lines.

```sh
git clone https://github.com/alexhvastovich/scene-forge-lab.git
cd scene-forge-lab
npm ci
npm run study
npm run workshop
```

Open `captures/check/basic-0.png`, `detailed-0.png` and `revised-0.png` side by side. Each shows the village at 2.875 seconds, just before the lightning. Look first at the character on the left bank, then follow the path over the bridge. Try the same three files ending in `-0-phone.png`. What can you still recognize at 384 pixels wide?

For the interactive lab, run the following command.

```sh
npm start
```

Open [study.html](http://127.0.0.1:8080/study.html). Choose **Before**, then switch versions with the clock paused. Use **Play** for motion. Stop the server with Ctrl+C or use a second terminal for the remaining commands. The capture commands start their own local server.

## 2. Compare the two saved prompts

**Basic** · [prompt.txt](prompt.txt)

> Build an isometric village at dusk. Put a wizard by the river and have lightning strike the water.

**Detailed** · [advanced.txt](advanced.txt)

> Build an isometric village at dusk. Put a wizard by the river and have lightning strike the water. Make dusk cinematic with warm lit windows, cool blue shadows, convincing river reflections and a bright electric strike that lights the water. Keep the wizard readable. Keep camera and action fixed.

A separate coding agent made [one pass](advanced.js) on the [starter scene](scene.js) without seeing rendered feedback. Look for warm windows and reflected light. Then check whether you can see the face under the brim. The finished village took additional modeling, materials and review passes. That extra work matters when interpreting the comparison.

The commands render saved JavaScript locally. No AI model or API key is required to reproduce the pictures. The remaining prompts below are **suggested exercises** you can give your coding assistant.

## 3. Give the agent an inspection task

| Part | What it does here |
| --- | --- |
| [Graphics skill](skills/game-visuals/SKILL.md) | Gives the agent instructions for reviewing readability, preserving the action and reporting evidence. Open the file and read it alongside the agent. |
| Tools | A file editor changes JavaScript. A terminal runs npm. Playwright controls Chrome. Three.js draws the scene. An image viewer lets you or the agent inspect the result. |
| Harness | [study.js](study.js) selects versions and times. [study.html](study.html) draws each frame and reports scene positions. [compare.js](compare.js) saves images and checks the camera and landmarks. |

**Try this first**

> Read skills/game-visuals/SKILL.md and run npm run study. Open basic-0.png and detailed-0.png in captures/check, plus their phone versions. Identify up to three visible problems. For each, name the file, a region of the picture, the source file you would change and a way to judge the result. Wait before editing.

If your assistant can’t run commands or open files, run the study yourself and attach the pictures to a chat that accepts images. Keep a copy of your initial captures outside the output folders. Reruns reuse the filenames.

## 4. Isolate one art change

Select **Workshop** or change a checkbox to enter Workshop mode. Pause playback and turn every layer off. This gives you the art foundation, including the contact correction and shared decoration from [revision.js](revision.js). Turn on just one switch at a time. The six scene images from `npm run workshop` show the same exercise at **1.000 second** in `captures/workshop/`. Use the time slider to match that instant. The study’s Before button selects a different time.

| File | Compare against `base.png` |
| --- | --- |
| `base.png` | The common foundation with all four switches off. It already includes more work than the basic prompt. |
| `people.png` | **People** alone. Look at the wizard and the pair on the right bank. |
| `landscape.png` | **Trees + grass** alone. Trace a crown and the edge of the path. |
| `houses.png` | **Houses + bridge** alone. Trace the roof edge and bridge rails. |
| `water.png` | **Water** alone. Inspect the banks and the shadow under the bridge. |
| `all.png` | All four together. Check whether the new details compete with the player. |

[workshop.js](workshop.js) checks for six distinct pictures, a matching camera and matching landmarks. It also checks that clearing all four boxes restores the foundation and compares all layers with **Full village**. Open `layers.json` for the recorded positions and `controls.png` for the interface.

Each single-layer image starts from the same foundation. Comparing `people.png` directly with `landscape.png` changes two things at once.

### People · make the face readable

In [people.js](people.js), `people` keeps the original wizard group at X = −3.6 and replaces its visible meshes. Inside `human`, stretched spheres form the nose, hands and beard. The eyes and beard share the head transform. Tilting the head toward the elevated camera reveals the face. The staff stays upright as the arm bends toward the grip. Different hair, clothing and gesture timing distinguish the two villagers.

> Keep the wizard’s feet fixed. Make the eyes visible below the brim and keep the hand around the staff. Show me the whole frame and a close view. Watch two four-second cycles for a jump at the seam or a hand slipping away.

For close views run `npm run study -- --details`. Compare `captures/check/details/wizard-1-0.jpg` with `wizard-3-0.jpg`. Here `1` means detailed and `3` means the full village. The last number is the frame at 24 fps. Frame 0 here is the start of the loop, unlike the study’s `-0.png` at 2.875 seconds. These crops help diagnose a detail. Use the full frame to decide whether the change helps during play.

### Trees and grass · change one number yourself

[landscape.js](landscape.js) joins tapered cylinders into branching trunks. Dodecahedra give the crown its main shape. Smaller clusters and lighter leaf colors break up the outline. `InstancedMesh` draws repeated shapes in groups with individual transforms and colors. The terrain has color variation beneath the tufts and stones.

Try a small, reversible edit in `landscape.js`. Find the first line below and replace it with the second. Keep only one call.

```js
grass.add(x,0,z,h*.98,h,h,pick(grassColors),random()*tau)
grass.add(x,0,z,h*.98,h*1.4,h,pick(grassColors),random()*tau)
```

Save, refresh any open viewer, run `npm run workshop` again and compare the old and new `landscape.png`. Only the height of ordinary grass tufts should change. The seed `77051` and the order of random calls stay fixed. Check the space around the wizard and the route to the bridge. Restore the first line and rerun when done.

> Keep each tree rooted in place. Vary trunk lean and the outline of the large leaf clusters. Preserve the view of the player and the path. Show the result at phone width and report performance on the target device if you can measure it.

Instancing can reduce draw calls. A still image cannot establish the frame rate. The repository’s `npm run profile` measures the separate combat demo, so use the workshop page itself for performance checks on this village.

### Houses and bridge · separate form from surface

In [houses.js](houses.js), look for `shingle` and `texture(kind)`. A subdivided box gives tiles a curved edge that can change the roof silhouette. The code also generates 128 × 128 textures in memory for wood, rails, lime plaster and tile. Grain runs along timber while neighboring tiles vary in tone.

> Keep the door and window openings fixed. Make the roof edge read as overlapping tiles and give the timber a distinct grain. Show me which detail changes the outline and which is visible only up close.

Compare `roof-1-0.jpg` and `roof-3-0.jpg` in the details folder. Repeat with `bridge`. Check the original game view before spending more time on a texture.

### Water · judge motion at normal speed

[water.js](water.js) extends the river’s fragment shader. Position and time drive the current. The `bank` term strengthens froth near the edges, and the moving flecks use varied starting positions. Turn **Water** on and press **Play**. Follow one fleck, then look across the river for several marks moving in lockstep.

> Preserve the strike position and the existing reflections. Vary where the foam starts. Make the current readable along both banks. Show a full loop and point out any obvious repetition.

For frame-by-frame review, `npm run study -- --movie` writes four sequences of 96 JPEGs to `captures/check/movie/`. Play each sequence at 24 fps. Compare the last frame with the first at normal speed. These are the four study versions, separate from the workshop layer exports.

## 5. Reproduce the lighting bug

Run `npm run study`. In `captures/check/` compare `detailed` and `fixed` with each matching suffix. Use **Fix only** in the viewer to keep additional modeling out of the diagnosis.

| Suffix | Time | Question |
| --- | ---: | --- |
| `-0.png` | 2.875 s | Is the scene clear before the strike? |
| `-1.png` | 3.125 s | Does the flash originate where the bolt hits the river? |
| `-2.png` | 3.625 s | Has the bolt disappeared and can you read the path again? |

At impact, the bolt ends at (0, −0.19, 4). The detailed version’s lamp sits at (0, 0.84, −0.34). Ignore height because the lamp floats above the surface. The horizontal distance is `Math.hypot(0 - 0, 4 - (-0.34))`, or **4.34 units** across a river five units wide.

[revision.js](revision.js) finds the lowest endpoint of the bolt segments. It positions the lamp and glow relative to that point and updates the water shader’s `contactXZ` with world coordinates. The measured horizontal lamp error drops to **0** in both corrected versions.

Open `captures/check/comparison.json` for the camera, anchors and measurements. Then inspect `movement.json`. The test moves the bolt one unit along X and back at impact. The light, glow and water must follow. A hard-coded center can pass at the first location and fail at the second. The study allows up to one pixel of drift for the wizard, bridge ends and impact point. It deliberately checks that the detailed control still exhibits the original error.

## 6. Bring back evidence

- [ ] Save the reference and the edited image at the same time, resolution and camera.
- [ ] Identify one visible improvement and one remaining limitation. Check the phone version.
- [ ] Watch two loops. Check occlusion, gesture timing, current, flash and recovery.
- [ ] Rerun `npm run study`. Check that camera and landmark comparisons pass and both corrected versions track the moved strike.
- [ ] Record changed files, extra passes and any performance measurements. Label unmeasured costs.

For another game, start with [ADAPT.md](ADAPT.md). Choose one camera and one action. In a browser, implement `window.captureFrame(variant, seconds)` to restore the same state, draw the frame and return camera data, projected anchors and checks. In a native engine use its own frame capture. For a landing, compare the foot, ground and dust origin on the first grounded frame. Move the landing to a slope and run the same test again.
