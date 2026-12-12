# Ridge Line • Theater Command

[Play Ridge Line](https://madebyapproved.github.io/theater-command/ridge.html) in desktop Chrome. Allow the initial isolation reload, then select **Start skirmish**. No file selection, account, purchases or game installation are needed.

## First match

1. Your yellow dozer starts selected. Choose **Factory** and click clear ground to the right of the dozer. Stay near the blue headquarters. A green circle indicates a valid site.
2. The supply truck delivers credits automatically. Click the finished factory, choose **Armor**, wait for production to finish and repeat. Scouts are faster and cost less.
3. Press **F** to select all combat vehicles. Press **Q** to attack the red HQ and follow the advance. Keep your HQ alive. Winning or losing opens a replay option for a fresh match.

| Control | Action |
| --- | --- |
| Left click or drag | Select a unit, building or group. Shift-click adds a combat vehicle. |
| Right click | Move, target an opponent or set a production rally point. Right-click an unfinished factory with a dozer to resume construction. |
| Advance | Move while stopping to engage enemies in range. |
| WASD, arrows or right drag | Pan the camera and stop following an assault. |
| Mouse wheel | Change zoom. |
| Map | Click to pan or right-click to order a move. |
| Ctrl + 1–9, then 1–9 | Assign and recall a group. |
| H / X | Select home base / stop selected units. |
| Escape / Space | Cancel the active placement or order mode, otherwise pause or resume. |

## Implementation and limits

This original scenario shares the threaded cnc-port WebAssembly binary with the inherited NewShoes launcher. Its own C++ simulation advances in 50 ms steps with up to 80 simultaneous entities. The browser supplies controls, WebGL 2 rendering, audio and a tactical map. The legacy match runtime, retail archives and original W3D pipeline are not invoked. The independent scenario was approved as the first playable milestone. Preserve the legacy import and native conversion work.

There is one map and one computer opponent with scheduled waves. Positions are visible to both teams. Units steer locally and may bunch up around obstructions. Production has one slot per building. Matches do not persist after reload. Desktop is the test target. Touch controls are preliminary.

## Asset and dependency register

| Material | Source and rights |
| --- | --- |
| Terrain, rocks, foliage, vehicles, buildings, effects | Original procedural geometry, palette and seeded surface texture in WebAssembly/pages/field.mjs. Distributed as source under the repository license. |
| Command icons, sound and interface | Original inline vector drawings, Web Audio oscillators and CSS in WebAssembly/pages/ridge.*. System fonts. No extracted retail data or copied artwork. |
| Rendering library | [Three.js 0.160.1](https://www.npmjs.com/package/three/v/0.160.1), pinned in package-lock.json. The release copies three.module.min.js and the [MIT notice](https://madebyapproved.github.io/theater-command/three-LICENSE.txt). |
| Runtime | See [license](../LICENSE.md), [asset policy](../WebAssembly/ASSETS.md) and [deployment notices](../WebAssembly/pages/legal.html). |

## Verification

Use a case-sensitive filesystem and the pinned Emscripten and Rust toolchains. From WebAssembly run the following commands.

```sh
npm ci
npm run check:pages
c++ -std=c++17 tools/ridge_test.cpp -o /tmp/theater-ridge-test
/tmp/theater-ridge-test
npm run build:pages-runtime
npm run test:pages-artifact-guard
npx playwright install chromium
python3 -m http.server 8371 --bind 127.0.0.1 -d pages-dist
```

From another terminal in WebAssembly run `node harness/ridge_browser_smoke.mjs http://127.0.0.1:8371/ridge.html`. Pass the public game URL instead to verify a deployment. Set RIDGE_BROWSER=chrome to use installed Chrome and RIDGE_SHOTS to an untracked directory to capture screenshots. The test drives actual UI controls, checks isolation, rejects a blocked placement, constructs a factory, produces armor, attacks, verifies victory, restarts and verifies defeat. It takes several minutes.
