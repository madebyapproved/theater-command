# Theater Command status

## 2026-12-12 · Pages recovery

[Project brief](THEATER_COMMAND.md) · [Pages runs](https://github.com/madebyapproved/theater-command/actions/workflows/pages.yml) · [Target site](https://madebyapproved.github.io/theater-command/) · [Deployed revision](https://madebyapproved.github.io/theater-command/harness/build-info.json)

- Baseline [70ec91b](https://github.com/madebyapproved/theater-command/commit/70ec91b99a1f19d9ca69752ea14d650dcff49ddd) enabled manual smoke runs. [Smoke #1](https://github.com/madebyapproved/theater-command/actions/runs/49023052681) passed component and browser smoke checks. It did not establish standalone gameplay.
- [Pages #1](https://github.com/madebyapproved/theater-command/actions/runs/49023052671/job/150795874087) passed configuration after Pages was enabled but rejected July metadata before compilation. The target returned 404. Cloudflare is outside this recovery.
- Branch `fix/pages-review` updates fork discovery, public capability evidence and legal links. Review again by 2027-03-12. Keep the 90-day check. Run `npm run check:pages` in WebAssembly. Use a case-sensitive checkout for engine builds.
- Release acceptance requires threaded CI, exact artifact audit, Chromium isolation and a live check matching the published revision. Check the links above for changes since this snapshot.

## Standalone work remains blocked on original data

The inherited launcher requires both games. The 30 entries in [the archive contract](../WebAssembly/harness/launcher-archive-specs.js) describe legacy import only. No original gameplay assets have been added. See [asset policy](../WebAssembly/ASSETS.md), [UI provenance](../WebAssembly/harness/assets/README.md) and [license](../LICENSE.md). No prior audit kit is assumed available.

Next trace boot reads through the filesystem and inventory INI, WND, W3D, map, terrain, texture, audio and language dependencies. Record origin, license and conversion evidence for each new asset. Build a clean-profile original map test with one selectable USA command center, dozer and Abrams before expanding. Verify native controls and simulation through the real engine. Preserve ownership checks for legacy import.

## Verification log

[PR #1](https://github.com/madebyapproved/theater-command/pull/1) at 37c0bec passed local release checks and [compiled on Linux](https://github.com/madebyapproved/theater-command/actions/runs/49026620001). The artifact audit caught missing web-agent guidance in project.md. The follow-up renders the same boundary in both generated guides and tests both before compilation. Check the PR and Pages runs above for final results.
