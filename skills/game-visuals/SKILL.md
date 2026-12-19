---
name: game-visuals
description: Improve one game action by capturing matched views, inspecting the frames and testing a specific correction. Use for game graphics, VFX or gameplay readability.
---

# Check one action

1. Pick a moment the player should understand. Name a perception goal in plain language. For example, "I should see which tile the spell hit." Obtain the baseline from the current project and keep it unchanged.
2. Choose three times around the event. Save the seed, inputs, simulation tick, viewport, camera and subject positions. Seek from a deterministic state on each run. Preserve gameplay, collision and hit timing.
3. Run the capture tool. In this repo run `npm run study` and inspect `captures/check`. Compare detailed-1.png with fixed-1.png first. The detailed control should retain its original 4.34-unit error. Inspect the additional art pass separately in revised-1.png. For another project follow ADAPT.md. If the engine already exports frame sequences, use its frame capture and unit tests instead. Do not report a visual result until you have opened the images.
4. Compare anticipation, contact and recovery at display size and phone width. Check silhouette, foreground obstruction, contrast and whether light, contact shadow and particles originate at the correct location. Compare screen coordinates of the player, target and terrain. A moving camera must match the reference at each timestamp.
5. State one observed failure with the frame and region where it appears. If the evidence looks good, say so. Avoid degrading the reference or inventing a failure. Convert the observed problem into one check where possible. Measure related positions in the same coordinate space, accounting for parent transforms.
6. Change one thing. Run the capture and the check again. Save a fix-only image before adding stylistic detail. If the check fails, diagnose it and try again. Keep the prior result available. Test a second location to expose hard-coded effects.
7. Review the whole action at normal speed. Check for popping, drift, aliasing, excessive flashes, and a readable return to play. Keep sound and color treatment identical across comparisons. Report changes, evidence, limitations, time or extra passes and any regressions. A passing numeric check cannot establish visual quality by itself.

Example for a landing: compare feet with the floor on the first grounded tick. The dust emitter should share that contact point, with no dust in the airborne frame. Check the result on a slope too.
