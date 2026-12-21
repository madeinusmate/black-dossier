<p align="center">
  <img src="public/favicon.svg" width="72" alt="A stamped dossier folder">
</p>

<h1 align="center">Black Dossier</h1>

<p align="center">
  A real-time tactical stealth game in the browser.<br>
  Cold War. Thirteen handcrafted missions. Ten specialists. No account, no install.
</p>

<p align="center">
  <a href="#play">Play</a> ·
  <a href="#the-campaign">Campaign</a> ·
  <a href="#controls">Controls</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#development">Development</a>
</p>

Watch a patrol finish its loop. Crawl the pale edge of a vision cone. Cut the power before you cross the searchlight. When the shot is the only way through, know how far it will be heard.

Black Dossier is a single-player squad stealth game in the tradition of *Commandos: Behind Enemy Lines*: small teams, authored patrols, lethal mistakes, and missions that are puzzles before they are firefights. It runs in a desktop browser. Campaign progress stays on your machine.

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="docs/screenshots/operation-iron-veil.png" alt="Operation Iron Veil, the Lichtenberg compound in East Berlin at night">
      <br><strong>Iron Veil</strong><br>East Berlin, 1952
    </td>
    <td width="33%" valign="top">
      <img src="docs/screenshots/operation-jade-harbour.png" alt="Operation Jade Harbour, Victoria Harbour and the Kowloon waterfront">
      <br><strong>Jade Harbour</strong><br>Hong Kong, 1956
    </td>
    <td width="33%" valign="top">
      <img src="docs/screenshots/operation-white-signal.png" alt="Operation White Signal, a polar station on the Barents fjord">
      <br><strong>White Signal</strong><br>Barents Fjord, 1959
    </td>
  </tr>
</table>

## Play

You deploy up to six operatives from a roster of ten. Each one has a job the others cannot do: the spy walks past a regular guard in a stolen uniform, the sapper cuts the wire, the marine swims the harbour, the sniper holds a lane from a roof.

The simulation is strict on purpose.

- Guards see in two bands. The near band spots anyone. The far band spots people who are standing. Lying down, and low cover, are how you cross the pale band.
- Sound travels. Running, doors, gunfire, and explosives draw a search to the place the noise seemed to come from, not to your exact feet.
- Bodies wake up unless they are restrained or hidden. Snow keeps footprints. Blood stays until someone cleans it.
- A radio operator who finishes his call brings reinforcements. Officers and dog handlers see through a disguise up close.
- Gunfights are short. A few hits kill. The medic can stop bleeding. She cannot bring back the dead.

Finish every primary objective, then extract the people who are still alive. Optional objectives, time, casualties, evidence, and intelligence decide the medal. Checkpoints are written at insertion and after each primary objective.

Sound starts on the first click or keypress. Headphones help locate footsteps relative to the camera. Closed doors, walls and floors muffle the field mix. Planning softens the scene without muting orders. Options has separate controls for music, field effects, ambience and interface sounds, plus master volume and mute. None of these settings change what guards hear.

## The campaign

The first operation is open from the start. Later files unlock in order as each operation is completed. Finished files stay available for replay. The places and dates are real. The operations, syndicates, and named people are fiction, and the game says so in each briefing.

The campaign is five chapters, from the open city of the early 1950s through the night the Berlin Wall opened.

| # | Mission | Year | Where | The job |
| --- | --- | --- | --- | --- |
| 1 | **Operation Iron Veil** | 1952 | Lichtenberg sector, East Berlin | Free Agent Kestrel from the Stasi compound and take the cipher ledger. |
| 2 | **Operation Chalk Line** | 1953 | Conference tents, Panmunjom | Take the swapped folio off the recess table and get back south of the chalk before dawn. A shot ends the night. |
| 3 | **Operation Sector Coin** | 1955 | Schwedenplatz, Soviet sector, Vienna | Take the liaison minute-book from the registry and extract through the north tram gap before the booth locks at dawn. |
| 4 | **Operation Jade Harbour** | 1956 | Victoria Harbour, Kowloon | Lift the cipher crate from the godown, silence the bunker radio, and blow the relay and the roof dish. The marine crosses the harbour in a diving kit, or ferries the squad in an inflatable. |
| 5 | **Operation Jack Iron** | 1956 | IPC pumping station, Syrian desert | Take the throughput books and limpet the station tanker. Leave the pump halls standing. |
| 6 | **Operation Lime Roof** | 1957 | Casbah roofs, Algiers | Free the courier, take the notebook from the bindery, and extract by the south market stair. |
| 7 | **Operation Coffer Pit** | 1959 | Downstream apron, Bratsk cofferdam | Silence the signals cabin, take the survey tapes, mine the dish, and leave on the west service road. |
| 8 | **Operation White Signal** | 1959 | Severny Polar Station, Barents Fjord | Cut the telemetry, bring down the radome and the signals dish, and walk the survivors off the pine ridge. |
| 9 | **Operation Diesel Hall** | 1960 | Signals office off the May Day route, Moscow | Take the confirmation that a U-2 is down and leave before a clerk carries it to the reviewing stand. |
| 10 | **Operation Cane Reel** | 1962 | Missile site in the cane, Sagua la Grande | Kill the radar generator, expose the film reel from the cane blind, and extract through the north tree line. A shot or a blast on a missile ends the night. |
| 11 | **Operation Tide Step** | 1966 | Ground-floor study, Dorsoduro, Venice | Carry the case upstairs before the flood peak, then extract from the landing after the water falls. |
| 12 | **Operation Gauge Pit** | 1968 | Gauge-change yard, Chop | Throw the points, winch the archive wagon onto the western spur, take the film crate, and leave by the west gate before dawn. |
| 13 | **Operation The Opening** | 1989 | Bornholmer Straße checkpoint, Berlin | Take the opening file, bring the passenger out, and cross the Bösebrücke in the crowd after the barrier goes up. |

Each site has its own architecture: Lichtenberg brick, Panmunjom canvas, Vienna civic stone, Kowloon tong lau, the Syrian pump halls, Algiers lime terraces, the Bratsk cofferdam, the polar station, Moscow office frontage, Cuban cane, Venice squares, the Chop yard, and the Bösebrücke. [Compare all fourteen game views](docs/screenshots/campaign-environments.jpg). Historical references and modeling decisions are in [docs/campaign-environments.md](docs/campaign-environments.md).

<p align="center">
  <img src="docs/screenshots/campaign-environments.jpg" alt="Fourteen in-game views of the campaign environments, from East Berlin in 1952 to Bornholmer Straße in 1989">
</p>

## The ten specialists

Deploy any six. Nobody levels up. The role is the character.

| Callsign | Role | What only they do |
| --- | --- | --- |
| Vanguard | Green Beret | Climbs marked walls, carries bodies at full speed, throws smoke |
| Neptune | Marine | Swims with the diving kit, launches the inflatable, harpoon and limpet charges |
| Longbow | Sniper | Long rifle, overwatch cone, ricochet distraction |
| Anvil | Sapper | Timed charges, wire cutters, traps |
| Mirage | Spy | Uniforms that fail if you sprint, crawl, or get close to an officer |
| Circuit | Engineer | Silent lockpicks, generators, vehicles |
| Cipher | Radio operator | Reveals patrols, jams a radio call, plants a false order |
| Scalpel | Medic | Stops bleeding, long sedatives |
| Hammer | Weapons specialist | Light machine gun, suppression, shots that punch vehicles |
| Hawkeye | Recon | Confirms uncertain map marks, leaves cameras and motion sensors |

## Controls

The camera is an isometric view with four quarter turns. `[` turns the map counter-clockwise and `]` turns it clockwise, or use the turn buttons on the top bar. Scroll the wheel to pull back until the whole mission fits.

| | |
| --- | --- |
| Select | Click an operative, or drag a box. Shift-click adds or removes. `Ctrl+A` selects everyone. |
| Slots | `1`–`6` select a portrait. `Ctrl+1`–`6` saves a group. `Alt+1`–`6` recalls it. `Tab` cycles. |
| Move | Click ground to walk. Double-click to run. |
| Crawl | `C` or `Space`. Prone is quiet, hides in the far vision band, and uses low cover. |
| Camera | `WASD`, arrows, middle-mouse drag, or the screen edge. Click the notebook map to jump. `[` and `]` turn the map. |
| Map | `M` opens the tactical map. `N` shows or hides the notebook. |
| Vision | `V` draws enemy cones. `B`, then click a guard, pins his patrol notes. |
| Gun | `F` draws. Click to fire from where he stands. Right-click or `F` holsters. |
| Orders | Pick a tool from the knapsack, then click the target. `Alt`-click lists every legal order. |
| Sync | `Shift+S`. Several operatives hold until all of them are ready, then act together. |
| Planning | `P` holds the mission clock so you can give orders. `P` again resumes. |
| Floors | Buildings cut away when your people go inside. `Page Up` / `Page Down` force a floor. `Home` returns to automatic. |
| Pause | `Esc` pauses. It also closes the map, the order card, and a drawn weapon. |

## Requirements

- A desktop browser with WebGL 2. Chrome and Edge are the ones this build is aimed at.
- To work on the game: Node.js 20 or newer, and [pnpm](https://pnpm.io).

There is no server, no login, and no cloud save. The campaign lives in IndexedDB in the browser you played it in.

## Getting started

```bash
pnpm install
pnpm dev
```

Vite prints a local URL, usually [http://localhost:5173](http://localhost:5173). Open it, take the first briefing, and choose a squad.

A production build:

```bash
pnpm build
pnpm preview
```

`pnpm build` typechecks, then writes the static site to `dist/`.

## Development

The simulation does not read the scene graph. Rendering and the React HUD read world state and turn clicks into commands. That split is what `pnpm test` exercises: patrols, vision, sound, navigation, objectives, scoring, and the harbour crossing, with no WebGL.

```bash
pnpm test          # one run
pnpm test:watch    # rerun on change
pnpm typecheck     # tsc --noEmit
```

| Path | What lives there |
| --- | --- |
| `src/sim` | World step, stealth, combat, AI, pathfinding, boats, scoring |
| `src/missions` | The thirteen campaign maps and the level-authoring helpers |
| `src/render` | Isometric scene, terrain, water, characters, props |
| `src/render/architecture` | Six hundred placeable 3D models used on the maps |
| `src/render/districts` | Exterior architecture for each campaign site |
| `src/render/venice` | Venice canals, houses, landmarks, and the 1966 tide |
| `src/ui` | Menu, briefing, squad select, and the in-mission desk |
| `src/audio` | Music and effects |
| `src/persistence` | Browser campaign saves |
| `src/data` | Roster and the field manual |
| `tests` | Simulation tests |
| `docs/campaign-environments.md` | Historical references for the thirteen sites |
| `BLACK_DOSSIER_PRD.md` | The design and engineering baseline |

Mission content is data. A new map is a `MissionDefinition`: zones, walls, patrols, and objectives. Geometry is validated when the tests load the campaign.

With the development server running, `node scripts/campaign-exteriors.mjs` regenerates the district captures in `scripts/previews`. Set `BD_URL` if the server uses a port other than 5173.

### Sound design

All playback uses local files in `public/assets/audio`. There are no runtime ElevenLabs requests, keys or voice lines. `src/audio/cues.ts` maps simulation events to spatial effects. `src/audio/mixer.ts` keeps three 72-second, 80 BPM score layers in sync, crossfades them by threat level and ducks the score for radio, alarms, impacts and musical cues. Each weather has a looping stereo soundscape with occasional off-centre details.

The shipped files are ready to play. To re-cut effects or ambience, run `python3 scripts/build_sound_bank.py` with NumPy, SciPy, SoundFile (MP3 support), curl and FFmpeg (libmp3lame). This build-only connector downloads source recordings from the ElevenLabs public library into the ignored `scripts/previews/elevenlabs` cache. It writes `foley.mp3`, its matching `src/audio/regions.json` timing index and the weather loops. Keep the index and sprite together. The score and musical cues are separate renders.

## Contributing

Issues and pull requests are welcome.

1. Branch from `main`.
2. Keep gameplay rules in `src/sim`. A feature that only works because a mesh moved is not finished.
3. Run `pnpm test` and `pnpm typecheck` before you open the pull request.
4. In the description, say which mission or system you touched and how you checked it.

If you add a mission, give it a briefing that marks the operation as fiction, a recommended squad, an insertion that is safe to stand in, and tests for anything a player can soft-lock.

## Acknowledgements

The squad-stealth shape of this game is indebted to *Commandos: Behind Enemy Lines*. Black Dossier is an independent project. It is not affiliated with, endorsed by, or a product of the owners of that game.

Locations and the broad Cold War setting are historical. Every operation, unit name, and person in the campaign is invented.

## License

The game code, original art, and mission content in this repository are released under the [MIT License](LICENSE).

Copyright (c) 2026 Stefano Cantù

Third-party audio, fonts and libraries stay under their own terms. The MIT grant does not replace those terms.

## Third-party notices

Sound effects and soundscapes: [ElevenLabs · elevenlabs.io](https://elevenlabs.io/sound-effects), edited and layered for Black Dossier. The source list is in `scripts/build_sound_bank.py`. Check the [ElevenLabs usage terms](https://help.elevenlabs.io/hc/en-us/articles/13313564601361-Can-I-publish-the-content-I-generate-on-the-platform) before commercial release; the game does not establish commercial clearance for those recordings.

The original score uses [VS Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/SFZ) instrument samples by Sam Gossner and Simon Dalzell, with sample editing by Elan Hickler (CC0).

Type is loaded from Google Fonts. The font files are not in this repository.

| Typeface | Copyright | License |
| --- | --- | --- |
| Black Ops One | Copyright 2022 The Black-Ops Project Authors | [SIL Open Font License 1.1](https://scripts.sil.org/OFL) |
| Courier Prime | Copyright 2015 The Courier Prime Project Authors | [SIL Open Font License 1.1](https://scripts.sil.org/OFL) |
| Reenie Beanie | Copyright (c) 2010 James Grieshaber | [SIL Open Font License 1.1](https://scripts.sil.org/OFL) |
| Silkscreen | Copyright 2001 The Silkscreen Project Authors | [SIL Open Font License 1.1](https://scripts.sil.org/OFL) |
| Pixelify Sans | Copyright 2021 The Pixelify Sans Project Authors | [SIL Open Font License 1.1](https://scripts.sil.org/OFL) |
| Stardos Stencil | Copyright (c) 2011 Vernon Adams. Reserved names: Stardos, Stardos Stencil | [SIL Open Font License 1.1](https://scripts.sil.org/OFL) |
| VT323 | Copyright 2011 The VT323 Project Authors | [SIL Open Font License 1.1](https://scripts.sil.org/OFL) |
| Special Elite | Copyright (c) 2010 Brian J. Bonislawsky DBA Astigmatic (AOETI) | [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) |

Runtime libraries:

| Package | Copyright | License |
| --- | --- | --- |
| React, React DOM | Copyright (c) Meta Platforms, Inc. and affiliates | MIT |
| Three.js | Copyright © 2010–2025 three.js authors | MIT |
| Lucide | Copyright (c) Lucide Contributors 2022. Portions copyright (c) Cole Bemis 2013–2022 as part of Feather | ISC |
