---
name: riverlight
description: Refine and compare a Three.js scene using a locked camera, matched action timing and repeatable browser captures.
---

For the four-version lightning study, follow [the game visuals skill](../game-visuals/SKILL.md), run `npm run study` and inspect `captures/check`. The instructions below cover the separate playable demo.

Read prompt.txt and run npm test and npm run capture from the repo root. Keep the first-pass image and source unchanged. Work in the rich branch of build() in scene.js. For other scenes, implement the same build(rich) interface returning scene, camera and frame(seconds). Keep the event at 3 seconds or adjust the strike control, captures and test together.

1. Look at the before frame at phone size. Identify the focal point, readable silhouette and the path the viewer should follow.
2. Lock projection, subject transforms, shot duration and random seed. Make animation a pure function of elapsed seconds. Avoid incremental updates that break replay.
3. Add a cool ambient fill and local warm sources motivated by visible fixtures. Inspect exposure around the brightest event.
4. Break repetitive surfaces into believable parts with varied materials. Reserve high contrast for the subject. Keep paths and actor silhouettes clear.
5. Connect action to the environment. Time light spill, fragments and fading ripples to impact, then reset cleanly.
6. Run npm test and npm run capture -- --loop. Review the before, after and split at impact, recovery and the loop seam. Check for floating objects, clipping, unreadable action and stutter. Fix specific defects and recapture.
7. Report extra work and tools used. Distinguish an authored refinement from an independent model benchmark. Never downgrade the baseline.

## Inspect a change

Run `npm run audit:scene`. Compare before and after at each of 2.875, 3.125 and 3.625 seconds. At phone size, cover the upper half of both recovery frames. Can you locate the impact from the surface response? Record one visible failure, change one variable and repeat. For another game, update the three times in capture.js around a single action and document the new times.

For sound, compare consecutive states. Trigger once per new cast timestamp, separately on health loss and score changes. Never retrigger a held spell while paused, scrubbing or flipping graphics. Check with sound on, off and after a replay reset.

## Game graphics

Keep the same simulation, hit boxes, movement and input timing. In game.js use replay() to reproduce the fight. Change the rendering branch in scene.js. Make enemy health, impact, and safe ground legible while the camera follows the player. Avoid covering the player with foreground props. Play to victory and test defeat.

Run npm run profile before and after changes. Compare the three images and report both calls and triangles. Batch only compatible static objects. Mark animated meshes with userData.dynamic. Test a moving camera for culling artifacts. Do not infer FPS from draw count.
