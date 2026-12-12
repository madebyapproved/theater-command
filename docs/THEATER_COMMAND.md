# Theater Command project brief

See [current status](PROJECT_STATUS.md) for verification and deployment history.

## Mission
Build a free standalone browser-based real-time strategy game, Theater Command, using the genuine Command & Conquer: Generals / Zero Hour engine through the NewShoes WebAssembly port. This is a total conversion, not a retail-game-dependent mod. Do not return to the abandoned custom HTML/Canvas RTS engine.

Repository: https://github.com/madebyapproved/theater-command
Upstream: https://github.com/Agusx1211/NewShoes
Original source: https://github.com/electronicarts/CnC_Generals_Zero_Hour
Target site: https://madebyapproved.github.io/theater-command/.

## User-approved direction
The user is the creative director, not the programmer or asset artist. Handle engineering, asset creation, integration and testing with minimal manual intervention. Ask for visual feedback when useful; do not require the user to manually model vehicles, edit individual files, or relay routine build screenshots. Use authenticated Git access and terminal tooling if available; never request credentials in chat. Work in reviewable branches and use pull requests; do not assume permission to merge or deploy.

Setting: fictional alternate timeline, 2030–2035. Contemporary and emerging military vehicles, plus selected real canceled prototypes. All unit capabilities and faction advantages are fictional game balance, not real-world military assessments. Six factions: USA, South Korea, China, Japan, Russia, European-led NATO (separate from USA for gameplay). USA and South Korea are intentionally the two strongest flagship factions. Begin with these two. A separate balanced competitive mode is optional later.

## Gameplay and interaction
Preserve actual native Generals / Zero Hour input, selection, camera, contextual commands, pathfinding, construction, production, combat, AI and simulation rather than approximating them. Previous Canvas prototypes repeatedly failed on mouse behavior, selection and cursor feedback. Do not carry over their custom input code. Verify the engine's original classic and alternate mouse layouts against upstream implementation and tests; do not invent mappings. Preserve right-button rapid scrolling and selection while scrolling. Verify contextual move, attack, select, invalid and construction cursors, click selection of units AND buildings, drag selection, control groups, rally points, camera movement, minimap, production and construction queues. Use construction dozers and physical supply economy consistent with Generals. Initial target is single-player skirmish; multiplayer later.

## Visual direction — approved
Keep UI extremely close to Generals: Zero Hour's military-industrial design philosophy, approximately 90% faithful / 10% modern refinement. Do not redesign it into a minimalist modern dashboard. Independently recreate the full-width bottom command console, integrated bottom-left minimap, contextual production and command buttons, square beveled rendered cameos, selection portraits, angular dimensional borders, compact rectangular tooltips, green/yellow/red health indicators, condensed technical typography, metallic and molded-plastic materials. Support widescreen, high-DPI artwork and adjustable UI scale where feasible. Faction-specific styling with consistent control positions: USA blue-gray alloys/cool blue; ROK graphite/olive/teal; China warm steel/crimson; Russia olive/weathered metal; Japan graphite/silver/restrained red; NATO gunmetal/slate blue. Main menu cinematic military environment is a later target.

Fully 3D battlefield; recognizable military silhouettes, realistic proportions and textures, consistent scale, independent turrets and rotors, vehicle shadows, damage states and wreckage, atmospheric lighting. Broken Arrow and World in Conflict for vehicle/environment fidelity; Tempest Rising for architecture; Generals for actual UI/gameplay. These are references only, not sources of redistributable assets. Create original models, textures, terrain, maps, structures, infantry, icons, cameos, cursor artwork, audio, voice lines, effects, UI and game data. Programmatic modeling and original generated artwork are acceptable; concept images are not functioning game-ready models. Validate model conversion to W3D or other supported formats. Track provenance and licensing of every dependency; do not copy retail assets or proprietary game data. Preserve GPL notices and comply with upstream licensing and source distribution obligations. Verify license details rather than assuming all repository contents are freely redistributable.

## Roster
Approved key decisions: KF-21 Boramae replaces FA-50 as ROK multirole fighter; include Black Hawks in both factions; USA-exclusive RAH-66 Comanche (real canceled prototype, fictional operational version). USA excels in air and technology; ROK in armor, artillery and production. Suggested roster below is a design baseline, not a verified current military inventory. Developmental/fictional variants are allowed in setting; gameplay numbers to be balanced later.

USA: rifle infantry, M1A2 SEPv3 Abrams, M2A4 Bradley, Stryker, M109A7 Paladin, M142 HIMARS, AH-64E Apache, AH-1Z Viper, MH-60 DAP, UH-60M Black Hawk, CH-47F Chinook, RAH-66 Comanche, F-22, F/A-18E/F Super Hornet, F-35A, Patriot, RQ-4 Global Hawk; optional late-game B-2/B-21.
ROK: rifle infantry, K2 Black Panther, K21, K808, K9 Thunder (A1/A2), K239 Chunmoo, AH-64E Apache, LAH Miron, UH-60P Black Hawk (armed fictional upgrade optional), KUH-1 Surion, CH-47 Chinook, KF-21 Boramae Block II, F-15K Slam Eagle, F-35A, KM-SAM Block II, L-SAM, RQ-4; optional late-game K3 concept tank. No FA-50 in initial roster.
China: Type 99A, ZBD-04A, ZBL-08, PLZ-05, PHL-16, Z-10, Z-20, J-20, J-16, HQ-9; mass production and drones.
Japan: Type 10, Type 89, Type 16, Type 99, M270, AH-64DJP, CH-47J, F-15J, F-2, F-35A, Type 03; defensive/electronics emphasis.
Russia: T-90M, BMP-3, BTR-82A, 2S19, BM-30, Ka-52, Mi-8, Su-35, Su-34, Su-57, S-400; heavy armor/artillery.
European NATO: Leopard 2A7, CV90, Boxer, PzH 2000, M270, Tiger, NH90, Typhoon, Rafale, F-35A, SAMP/T; multinational specialization.

## Standalone engineering milestones
1. Establish reproducible browser engine build and downloadable/runtime artifacts; validate deployment and cross-origin isolation. Free GitHub Pages preferred if size, headers and licensing permit.
2. Inventory actual runtime asset and game-data dependencies, including hard-coded boot paths, required INI, WND, W3D, terrain/map, texture, audio and string formats. Prior audit found 30 archive entries across both titles, not a complete standalone dependency proof. Replace dependencies with independently authored compatible data, not merely disable ownership checks.
3. Minimal clean boot on an original map with original assets: one selectable USA command center, one construction dozer, one Abrams, original console and contextual cursors. No retail files provided by tester. Build a repeatable asset pipeline and manifest. Initial vertical slice may add power plant, war factory, K2, Apache.
4. Confirm actual native controls and simulation with automated browser tests and manual/visual checks where available. Test selection, movement, combat, construction, production, AI, errors, and resource loading in a clean browser. Compare against upstream behavior.
5. Expand USA and ROK to a complete playable skirmish (target about 24 unique units total, 8 building types per faction, one map; planning targets, not commitments). Add original high-quality faction-specific assets and Generals-style UI. Expand other four factions afterward.
6. Publish a fully standalone release, including required source/license notices; verify a fresh user can visit and play without installs or retail files. Multiplayer and additional maps later.

## Working practices
Keep changes focused and testable. Read actual source rather than guess. Maintain docs/PROJECT_STATUS.md (or suitable existing equivalent) with implemented/tested/planned/blocked features, latest commit, build links and next actions. Maintain asset manifest and licensing evidence. Do not claim AAA assets, behavior parity or successful builds without validation. When tests fail, inspect actual logs before retrying. User should primarily review playable builds and visual direction, not operate CI manually. No background completion promises; report what was actually done in each task.
