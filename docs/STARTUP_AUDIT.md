# Theater Command startup audit

Source snapshot 6a2f540 · 2026-12-12 · Static analysis only

The production launcher accepts a complete legacy installation. Closing the picker or changing the title cannot provide the data the engine opens. The first standalone test should demonstrate real configuration loading from independently authored content before any work on the menu.

## Reproduce

From the repository root with Node 22, run `node WebAssembly/tools/standalone_inventory.mjs > startup-candidates.csv`. Keep the generated CSV outside version control. No installed game or retail data is read.

The legacy contract lists 30 archive names and 16 internal entry checks. Separately, the scan found 616 C++ references including 31 subsystem file literals and one object directory scan. These represent 327 case-folded paths or patterns. The scan reads .cpp files in GeneralsMD GameEngine/Source, GameEngineDevice/Source and WebAssembly/src. It includes test probes, optional modes and conditional builds. It misses paths assembled at runtime, names inside data, headers and calls split across lines. Counts do not establish a minimum asset set.

## Trace through the source

Paths below are relative to WebAssembly unless prefixed with G for GeneralsMD/Code/GameEngine/Source.

| Stage | Evidence | Consequence |
|---|---|---|
| Local import | harness/launcher-asset-manager.mjs 26–51, 596–601 and harness/launcher-asset-worker.js 195–215, 1121 | The manager checks the complete name set. The worker validates BIG contents. Keep this contract for owned game imports. |
| Mount | harness/play.mjs 741–755, 1078, 1131 and harness/bridge.js 12758–12830 | The launcher prepares archive descriptors and mounts before realEngineInit. An empty prepared list fails. An original package needs an explicit source and manifest of its own. |
| Resolution | G/Common/GameEngine.cpp 489–517 and G/Common/System/FileSystem.cpp 175–190 | The local filesystem is initialized first. A failed local open falls through to archive lookup. Capture the result of each lookup at this boundary. |
| Configuration | G/Common/System/SubsystemInterface.cpp 178–194 and G/Common/INI/INI.cpp 276–284, 352–359 | Each subsystem initializes before its named INI paths load in order. The loader throws INI_CANT_OPEN_FILE on a missing file. The global data pair is Data/INI/Default/GameData.ini followed by Data/INI/GameData.ini. Empty files cannot prove usable data. |
| Language | src/wasm_archive_probe.cpp 28–29 and G/GameClient/GameText.cpp 325–361 | Text initialization checks an enabled STR path or localized CSF. It can return without text. Verify visible labels separately from boot success. |
| World and presentation | G/Common/GameEngine.cpp 577–580, 621–622, 700, 884–954 and G/Common/Audio/GameAudio.cpp 219 | Water, weather, roads, terrain, recursive object definitions, map cache and audio settings create additional dependencies. The shell map check depends on configuration. |
| Interface | G/GameClient/GameClient.cpp 268, 573 and G/GameClient/GUI/ControlBar/ControlBar.cpp 1144 | Layout files and named controls are separate requirements. Check bindings and missing strings, then test selection through the actual engine. |

## Next experiment

1. Add opt-in diagnostics for startup phase, normalized virtual path, open result and provider. Include directory enumeration. Avoid recording local host paths, file contents or credentials.
2. Use a clean browser profile and an original development package. Track creator, source, license, conversion method and checksum for every file. Keep the legacy ownership and validation path intact.
3. Record the earliest failed read and distinguish optional probes from fatal loads. Test missing, malformed and valid original configuration. Verify parsed values and the next subsystem reached.
4. Resolve data-driven references for maps, WND layouts, W3D meshes, materials, textures, fonts and sound. Only mark standalone boot verified after clean-profile launch, correct rendering and input without retail files.

## Startup trace instrumentation

The diagnostic build records read opens and directory listing contributions only during GameEngine::runNextInitStep on its own thread. It excludes existence probes, direct provider calls, other threads and later match loading. The option defaults to OFF. Build in a separate case-sensitive checkout with the project's pinned Emscripten activated. From WebAssembly run

```sh
TC_TRACE_STARTUP_FILES=ON CNC_BUILD_DIR=build/trace CNC_DIST_DIR=build/trace-dist CNC_PORT_THREADS=1 CNC_BUILD_TARGETS=cnc-port bash tools/build_wasm.sh
```

Capture stderr lines beginning with TC_BOOT. The tab-separated fields are marker, numeric InitSession step, operation, provider, count and normalized path. Read count indicates successful open. List count is the number of new unique names contributed by that provider. Zero additions may mean duplicates. Only relative paths under Data, Art, Maps and Window are shown. Treat diagnostic logs as local because asset names may be user-authored. No file payloads are logged.

Run `python3 WebAssembly/tools/test_startup_trace.py` from the repository root. This compiles the actual two lookup methods with test providers. It does not boot the game or validate Emscripten output.
