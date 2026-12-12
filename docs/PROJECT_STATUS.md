# Theater Command status

## 2026-12-12 · Ridge Line graphics and mouse update

- Based on the shipped standalone scenario from PR #3. Classic is the initial mouse layout. Alternate and double-click attack-move are saved browser preferences. See [controls and verification](RIDGE_LINE.md).
- Updated procedural terrain, vehicles, structures, contact shadows, portraits, smoke, dust and tactical map. Clicks use mesh intersections. No additional runtime dependencies or retail content.
- Local Chrome verified both control layouts, rapid scrolling without losing selection, camera rotation/reset, map orders and preferences. Pages checks and both artifact guards passed. Recheck the live build with both Ridge Line browser tests after deployment.
- Exact retail parity remains open. Compare scroll speed, zoom response, drag tolerance and modifier commands with a licensed reference. The original engine path remains separate.

## 2026-12-12 · Ridge Line standalone scenario

[Play Ridge Line](https://madebyapproved.github.io/theater-command/ridge.html) · [Controls, asset register and tests](RIDGE_LINE.md) · [Current deployed commit](https://madebyapproved.github.io/theater-command/harness/build-info.json) · [Pages workflow](https://github.com/madebyapproved/theater-command/actions/workflows/pages.yml)

The first playable milestone uses original scenario logic compiled into the same cnc-port WebAssembly module. This approach was approved to allow immediate play while full native data work remains open. The legacy launcher is still accessible. No retail import is needed for Ridge Line.

- Implemented a desert map, HQ, dozer, factory, supply route, armor and scout production, selection, group orders, radar, enemy waves, win/loss and restart.
- Tested from the feature branch based on 6a2f540. Local threaded release, native simulation outcomes, dependency audit, Pages guards and Chrome factory-to-victory, restart and idle defeat flows passed. Confirm the current public revision using the links above.
- Next collect play feedback and improve steering, presentation and balance. The original NewShoes match path still needs independently authored data and validation. No native parity, multiplayer or completed faction roster is claimed.

## Earlier engine preview

[Project brief](THEATER_COMMAND.md) · [Pages runs](https://github.com/madebyapproved/theater-command/actions/workflows/pages.yml) · [Live launcher](https://madebyapproved.github.io/theater-command/) · [Deployed revision](https://madebyapproved.github.io/theater-command/harness/build-info.json)

**Verified release** · [40a1889](https://github.com/madebyapproved/theater-command/commit/40a1889fe7f28f29b0e5e37a1c6ca8b6a4b9c9fc) from [PR #1](https://github.com/madebyapproved/theater-command/pull/1) reached [GitHub Pages](https://github.com/madebyapproved/theater-command/actions/runs/49029004312). The public build metadata and corresponding-source links matched that commit. Documentation updates also trigger Pages, so use the deployed revision link above to identify the latest build.

- [Release CI](https://github.com/madebyapproved/theater-command/actions/runs/49027480976) passed compilation, artifact guards, mobile navigation and browser isolation. [WebAssembly smoke](https://github.com/madebyapproved/theater-command/actions/runs/49027481093) passed on the same source tree.
- Live Chromium verification reached the NewShoes file picker and the hardware panel reported shared memory ready. All five public discovery files matched local generation. No game files imported or match played. Cloudflare deployment failed separately and is outside the selected host.
- **Next milestone** · Inventory startup dependencies and build a reproducible original asset pipeline. The live site still asks for owned game files.

## Recovery history

- Baseline [70ec91b](https://github.com/madebyapproved/theater-command/commit/70ec91b99a1f19d9ca69752ea14d650dcff49ddd) enabled manual smoke runs. [Smoke #1](https://github.com/madebyapproved/theater-command/actions/runs/49023052681) passed component and browser smoke checks. It did not establish standalone gameplay.
- [Pages #1](https://github.com/madebyapproved/theater-command/actions/runs/49023052671/job/150795874087) passed configuration after Pages was enabled but rejected July metadata before compilation. The target returned 404 before recovery. Cloudflare is outside this recovery.
- Merged branch `fix/pages-review` updated fork discovery, public capability evidence and legal links. Review again by 2027-03-12. Keep the 90-day check. Run `npm run check:pages` in WebAssembly. Use a case-sensitive checkout for engine builds.
- Release acceptance requires threaded CI, exact artifact audit, Chromium isolation and a live check matching the published revision. Check the links above for changes since this snapshot.

## Full native conversion still needs original data

The inherited launcher requires both games. The 30 entries in [the archive contract](../WebAssembly/harness/launcher-archive-specs.js) describe legacy import only. Ridge Line content is independent of that archive inventory. See [asset policy](../WebAssembly/ASSETS.md), [UI provenance](../WebAssembly/harness/assets/README.md) and [license](../LICENSE.md). No prior audit kit is assumed available.

Next trace boot reads through the filesystem and inventory INI, WND, W3D, map, terrain, texture, audio and language dependencies. Record origin, license and conversion evidence for each new asset. Build a clean-profile original map test with one selectable USA command center, dozer and Abrams before expanding. Verify native controls and simulation through the real engine. Preserve ownership checks for legacy import.

## Standalone audit · 2026-12-12

[Static startup audit](STARTUP_AUDIT.md) and reproducible CSV generator added on audit/standalone-boot against 6a2f540. The legacy contract has 30 archives and 16 entry checks. The C++ scan produced 327 distinct normalized candidates. These are unverified until traced at runtime. Next instrument file lookup and directory enumeration, then validate original configuration in a clean profile. No live site or engine behavior changed.

### Startup tracing

Added an opt-in startup file trace and tested both compile modes with native C++ test providers. See the [trace instructions](STARTUP_AUDIT.md#startup-trace-instrumentation). No trace from a running WebAssembly engine yet. Next build the diagnostic variant on a case-sensitive filesystem, exercise original package loading and collect the first observed failure. The trace is off in public builds.
