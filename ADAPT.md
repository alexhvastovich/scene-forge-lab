# Use the harness with another game

Try the working example with `npm ci` and `npm run study` in this repository. [study.html](study.html) projects world coordinates to canvas pixels. [study.js](study.js) passes four variants and three times to [compare.js](compare.js). Replace the example checks with ones for your own action.

Copy skills/game-visuals/SKILL.md and compare.js into your project. Install Node 20+, Chrome and playwright-core. For CommonJS projects rename compare.js to compare.mjs and use that extension below. Ask your coding assistant to read the skill, agree on a single action, and implement this adapter on a local development page.

```js
// Game-side interface. Replace the three example functions with your engine's equivalents.
window.captureFrame = async (variant, seconds) => {
  await restoreAndSeek(variant, seconds, {seed: 39})
  drawNow()
  return {
    camera: [...camera.matrixWorld.elements, ...camera.projectionMatrix.elements],
    anchors: [screenXY(player), screenXY(target)], // [x,y] in canvas pixels
    checks: {groundedBeforeDust: !dust.active || player.grounded}
  }
}
```

Render into the first canvas. Pause the game clock during capture. Keep WebGL's drawing buffer available or render immediately before returning. Use a dedicated profile or local test game with no private content. The example check covers the first landing, so limit it to that action. Test a known bad case before fixing it.

```js
// save as capture.mjs and run node capture.mjs
import {chromium} from 'playwright-core'
import {compare} from './compare.js'
const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage({viewport:{width:1920,height:1080}})
  await page.goto('http://127.0.0.1:8080/')
  await page.waitForFunction(()=>typeof window.captureFrame==='function')
  await compare(page,{variants:['before','after'],times:[0.9,1,1.3]})
} finally { await browser.close() }
```

Inspect captures/check. Each timestamp has a full-size image and a 384-pixel preview for each version. The report includes camera, resolution, anchor drift and the checks you supplied. The default tolerance is one pixel. The tool exits with an error on failure and leaves comparison.json for diagnosis. A separate coding agent or human must inspect images and edit the game.

For Unity, Unreal or Godot native builds, reuse the skill and substitute the engine's own fixed-tick capture and assertion APIs. The included JavaScript utility works with browser canvases.
