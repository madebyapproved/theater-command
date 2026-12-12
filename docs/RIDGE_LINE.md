# Ridge Line • Theater Command

[Play Ridge Line](https://madebyapproved.github.io/theater-command/ridge.html) in desktop Chrome. Allow the initial isolation reload, then select **Start skirmish**. No file selection, account, purchases or game installation are needed.

## First match

1. Your yellow dozer starts selected. Choose **Factory** and click clear ground to the right of the dozer. Stay near the blue headquarters. A green circle indicates a valid site.
2. The supply truck delivers credits automatically. Click the finished factory, choose **Armor**, wait for production to finish and repeat. Scouts are faster and cost less.
3. Press **F** to select all combat vehicles. Press **Q** to attack the red HQ and follow the advance. Keep your HQ alive. Winning or losing opens a replay option for a fresh match.

| Control | Action |
| --- | --- |
| Classic (default) | Left-click to select, move, attack, set a rally point or resume an unfinished factory with a dozer. Right-click cancels a pending command or clears selection. |
| Alternate | Left-click selects or clears on empty ground. Right-click gives contextual orders. Change the layout in the briefing or pause menu. This preference persists when browser storage is available. |
| Both layouts | Left-drag for a group. Shift-click toggles individual vehicles. Shift-drag adds vehicles. Double-click a vehicle for its visible type, or Alt-double-click for its type across the map. |
| Factory, Advance or Rally button | Left-click a destination or right-click to cancel. Enable double-click attack-move in the menu to use the layout’s order button twice on open ground. |
| Right drag | Hold away from the starting point to scroll continuously. Return to the anchor or release to stop. |
| Middle drag / quick click | Rotate / restore default heading and zoom. |
| Wheel / edges | Zoom / pan. WASD and arrows also pan. |
| Tactical map | With a selection, the order button gives a destination and the other button jumps. Without a selection, either button jumps. |
| Ctrl + 1–9, then 1–9 | Assign and recall a group. |
| H / X | Select home base / stop selected units. |
| Escape / Space | Cancel the active placement or order mode, otherwise pause or resume. |

## Implementation and limits

This original scenario shares the threaded cnc-port WebAssembly binary with the inherited NewShoes launcher. Its own C++ simulation advances in 50 ms steps with up to 80 simultaneous entities. The browser supplies controls, WebGL 2 rendering, audio and a tactical map. The legacy match runtime, retail archives and original W3D pipeline are not invoked. The independent scenario was approved as the first playable milestone. Preserve the legacy import and native conversion work.

There is one map and one computer opponent with scheduled waves. Positions are visible to both teams. Units steer locally and may bunch up around obstructions. Production has one slot per building. Matches do not persist after reload. Desktop is the test target. Touch controls are preliminary.

### Mouse reference and gaps

The reference is the repository’s GeneralsMD message stream (SelectionXlat.cpp, CommandXlat.cpp, LookAtXlat.cpp), ControlBarCallback.cpp and OptionsMenu.cpp. Ridge Line defaults to Classic, while the inherited web launcher defaults to Alternate. The standalone input adapter uses browser pointer events and rendered mesh picking. Drag tolerance (4 CSS pixels), double-click time (500 ms), scroll velocity and zoom easing are scenario settings. Native frame timing, retail preferences, forced targeting and waypoint queues have not been reproduced. Verify against a licensed reference session before claiming exact parity.

## Asset and dependency register

| Material | Source and rights |
| --- | --- |
| Terrain, rocks, foliage, vehicles, buildings, effects | Original procedural geometry, palette and seeded surface texture in WebAssembly/pages/field.mjs. Distributed as source under the repository license. |
| Command icons, sound and interface | Original rendered model portraits, vector pointers and action drawings, Web Audio oscillators and CSS in WebAssembly/pages/ridge.*. System fonts. No extracted retail data or copied artwork. |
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

From another terminal in WebAssembly run `node harness/ridge_browser_smoke.mjs http://127.0.0.1:8371/ridge.html`. Pass the public game URL instead to verify a deployment. Set RIDGE_BROWSER=chrome to use installed Chrome and RIDGE_SHOTS to an untracked directory to capture screenshots. The test drives actual UI controls, checks isolation, rejects a blocked placement, constructs a factory, produces armor, attacks, verifies victory, restarts and verifies defeat. It takes several minutes. Run `node harness/ridge_mouse_smoke.mjs http://127.0.0.1:8371/ridge.html` for Classic and Alternate gestures, camera outline, selection, map orders and preference persistence.
