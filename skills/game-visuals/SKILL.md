---
name: game-visuals
description: Review game models, textures and one action by capturing matched views, inspecting the frames and testing a specific correction. Use for game graphics, VFX or gameplay readability.
---

# Review a game scene

Start with one visual target, such as a village where players can follow the path to a bridge. Save the original frame. Make a list of the objects that must stay in place. Lock the camera, inputs, seed and time before changing art. Inspect the full image, a small image, and close views of the same objects.

## Tools and evidence

Check whether you can open project files, edit code, run the project and view the resulting pictures. If one of these is missing, name it and ask for the relevant capture or log. Start with a read-only inspection. Link each observation to a frame, region and file before editing. Keep original controls unchanged. Do not infer a visual improvement from passing tests.

For this project use Node and npm for the scripts, Three.js for rendering and Playwright with Chrome for the capture harness. Run `npm run workshop` for the isolated layers at one second. Compare captures/workshop/base.png against people.png, landscape.png, houses.png or water.png, then review all.png. The base already has the effect fix and initial decoration. Use WORKSHOP.md for example tasks.

## Review the models and materials

- People. Read the face under the hat, hand contact with props, feet on the ground and silhouette at gameplay size. Check idle motion throughout its loop.
- Trees. Break up repeated outlines with branching, varied crown sizes and leaf clusters. Preserve the view of the player and doorways.
- Houses and props. Use real geometry where the outline changes, such as roof tiles and beams. Use texture for surface detail such as plaster and grain. Check scale, seams and contact shadows.
- Grass and roads. Break up the boundary with stones, tufts and flowers. Keep the route clear. Check wind at normal playback speed.
- Water. Establish direction with moving surface detail. Check shoreline contact, bridge shadows, reflections and the animation loop.
- Recheck the whole composition at phone width. Separate cosmetic work from gameplay changes, report extra work, and profile before recommending for production.

In Riverlight run `npm run study` and compare basic-0.png, detailed-0.png and revised-0.png in captures/check. Use `npm run study -- --details` for matched close views in captures/check/details. Suffix 1 is the detailed prompt and 3 is the full village. Compare frame 0 first. For another game adapt ADAPT.md. Capture one change at a time when diagnosing a defect.

## Check one action

1. Pick a moment the player should understand. Name a perception goal in plain language. For example, "I should see which tile the spell hit." Obtain the baseline from the current project and keep it unchanged.
2. Choose three times around the event. Save the seed, inputs, simulation tick, viewport, camera and subject positions. Seek from a deterministic state on each run. Preserve gameplay, collision and hit timing.
3. Run the capture tool. In this repo run `npm run study` and inspect `captures/check`. Compare detailed-1.png with fixed-1.png first. The detailed control should retain its original 4.34-unit error. Inspect the additional art pass separately in revised-1.png. For another project follow ADAPT.md. If the engine already exports frame sequences, use its frame capture and unit tests instead. Do not report a visual result until you have opened the images.
4. Compare anticipation, contact and recovery at display size and phone width. Check silhouette, foreground obstruction, contrast and whether light, contact shadow and particles originate at the correct location. Compare screen coordinates of the player, target and terrain. A moving camera must match the reference at each timestamp.
5. State one observed failure with the frame and region where it appears. If the evidence looks good, say so. Avoid degrading the reference or inventing a failure. Convert the observed problem into one check where possible. Measure related positions in the same coordinate space, accounting for parent transforms.
6. Change one thing. Run the capture and the check again. Save a fix-only image before adding stylistic detail. If the check fails, diagnose it and try again. Keep the prior result available. Test a second location to expose hard-coded effects.
7. Review the whole action at normal speed. Check for popping, drift, aliasing, excessive flashes, and a readable return to play. Keep sound and color treatment identical across comparisons. Report changes, evidence, limitations, time or extra passes and any regressions. A passing numeric check cannot establish visual quality by itself.

Example for a landing: compare feet with the floor on the first grounded tick. The dust emitter should share that contact point, with no dust in the airborne frame. Check the result on a slope too.
