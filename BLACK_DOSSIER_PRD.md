# BLACK DOSSIER
## Product Requirements Document

**Document status:** Final product and technical requirements baseline  
**Product:** BLACK DOSSIER  
**Genre:** Single-player real-time tactical stealth  
**Setting:** Cold War  
**Platform:** Desktop web browser  
**Initial release scope:** Three handcrafted missions  
**Primary technology direction:** TypeScript, Three.js, WebGL2  
**Audience:** Product, game design, engineering, technical art, QA, and AI-assisted development agents

---

# 1. Executive Summary

BLACK DOSSIER is a browser-based, single-player tactical stealth game inspired by the core design principles of *Commandos: Behind Enemy Lines*. It transposes the classic specialist-squad, observation, infiltration, timing, and coordinated-action formula into a grounded Cold War setting.

The game is built around a small squad of highly specialized operatives. Players study patrol patterns, identify blind spots, exploit environmental systems, use specialist equipment, coordinate actions, and complete mission objectives while avoiding detection. Combat is dangerous and generally less desirable than remaining undetected.

The initial release is a focused, polished experience consisting of three handcrafted missions. The game is free to play, runs directly in supported desktop browsers, and requires no installation or user account. It is designed as a single-player product with browser-local campaign persistence.

The product must preserve the defining tactical qualities of the Commandos formula. It must not drift into a conventional real-time strategy game, role-playing game, action shooter, military simulator, or open-world sandbox.

This PRD defines:

- The player experience, campaign, mission structure, operatives, enemies, stealth, combat, and scoring.
- The technical architecture and subsystem requirements.
- Performance targets and measurable acceptance criteria.
- Prototype gates for the highest-risk systems.
- Testing, release, and production requirements.
- Explicit distinctions between fixed product requirements, proposed implementation choices, and unresolved engineering parameters.

## 1.1 Product vision

Deliver a modern, browser-accessible tactical stealth game in which success comes from observation, planning, specialist abilities, timing, and precise squad control.

## 1.2 Product principles

1. **Tactical stealth first.** Observation, timing, positioning, and avoiding detection are the central gameplay loop.
2. **Specialists matter.** Each operative has a distinct role and capabilities that create meaningful tactical options.
3. **The environment is a tactical system.** Objects and infrastructure should matter when they create gameplay opportunities.
4. **Predictable rules, meaningful complexity.** Players should be able to understand why an action succeeded or failed.
5. **High lethality.** A small number of mistakes can result in an operative's death.
6. **Handcrafted missions.** Levels are designed tactical puzzles, not procedurally generated sandboxes.
7. **Historical grounding.** Real locations, countries, and Cold War context provide authenticity. Fictional operations must be clearly presented as fiction.
8. **Browser performance is a product requirement.** The game must be engineered for stable desktop browser execution, not treated as a desktop game merely embedded in a web page.

---

# 2. Product Scope

## 2.1 Initial release

The initial release includes:

- Three complete, polished, handcrafted missions.
- A sequential single-player campaign.
- A roster of ten specialist operative roles.
- Squad selection before each mission.
- Individual and group operative control.
- Real-time tactical stealth and combat.
- Enemy patrol, perception, investigation, and alert systems.
- Tactical map and reconnaissance.
- Mission scoring and medal evaluation.
- Browser-local campaign save data.
- An interactive field manual.
- English-language interface and text.
- Desktop support for Chrome and Edge.

## 2.2 Explicit exclusions

The initial release does not include:

- Multiplayer or cooperative play.
- User accounts or cloud synchronization.
- Backend services or online progression.
- Global leaderboards.
- User-generated content.
- Mission editor.
- Mod support.
- Community features.
- Mission replay playback or recorded command playback.
- Mobile or tablet support.
- Native desktop application.
- Voice acting.
- Multiple difficulty settings.
- Character leveling, skill trees, or RPG progression.
- Weapon pickup or weapon selection.
- Procedural mission generation.
- Open-world gameplay.
- Dedicated accessibility feature suite beyond standard usable interface and input design.

Community features may be reconsidered after launch, but they are not part of the initial technical architecture or delivery commitment.

## 2.3 Platform and operating assumptions

| Requirement | Definition |
|---|---|
| Distribution | Direct website |
| Installation | None |
| Platform | Desktop web browser |
| Initial browsers | Current stable Chrome and Edge |
| Rendering | WebGL2 |
| Display targets | 1920×1080 and 2560×1440 |
| Input | Mouse and keyboard |
| Mobile | Unsupported |
| Language | English |
| Connectivity | Internet connection required to load and play |
| Account | Not required |
| Backend | None in initial release |
| Save storage | Browser-local storage |
| Price | Free |

The game must clearly identify unsupported browsers or unavailable WebGL2 capability rather than failing silently.

---

# 3. Target Experience and Core Gameplay Loop

## 3.1 Core loop

1. Review the mission briefing, historical context, objectives, and available intelligence.
2. Select an appropriate squad from the operative roster.
3. Enter the mission at a fixed insertion point.
4. Observe the environment, patrols, vision cones, access points, and hazards.
5. Use reconnaissance and tactical map information to improve understanding of the area.
6. Plan an infiltration route and identify opportunities for specialist abilities.
7. Move operatives individually or as a group.
8. Use distractions, disguises, sabotage, non-lethal actions, or lethal actions as appropriate.
9. Coordinate simultaneous actions where required.
10. Complete all primary objectives.
11. Reach the fixed extraction point.
12. Extract the squad and receive a mission score, medal, and performance breakdown.

## 3.2 Intended player behaviour

The game should reward:

- Watching patrols before acting.
- Understanding enemy vision and sound perception.
- Separating and coordinating squad members.
- Selecting the right specialist for a tactical problem.
- Exploiting elevation, shadows, cover, buildings, and environmental systems.
- Removing or concealing evidence.
- Managing ammunition and limited equipment.
- Avoiding unnecessary casualties and alarms.
- Completing optional objectives where risk is justified.

The game should not reward indiscriminate combat as the dominant strategy.

---

# 4. Setting, Narrative, and Historical Treatment

## 4.1 Setting

The campaign spans the Cold War chronologically and uses real historical locations and countries. The central geopolitical context is the confrontation between the NATO/Western bloc and the Warsaw Pact/Soviet bloc.

The campaign uses a fictional intelligence-led special operations organization with links to Western intelligence services such as the CIA and MI6. It is primarily told from a Western perspective, with occasional missions involving opposing-side perspectives.

## 4.2 Narrative structure

- The campaign is a historical anthology rather than one continuous conspiracy story.
- Operatives and selected supporting characters recur across missions.
- Narrative is minimal and gameplay-first.
- There is no voice acting.
- Storytelling uses text-based briefings, documents, mission intelligence, and radio communications.
- Mission intelligence is specific to the current mission and does not create a persistent campaign-intel progression system.
- A historical archive unlocks material as the campaign progresses.

## 4.3 Historical archive

The archive may include:

- Historical events.
- Locations and geopolitical context.
- Relevant equipment and technology.
- Intelligence and security organizations.
- Short historical explanations connected to the mission setting.

The archive must distinguish documented history from fictional characters, units, and operations. Fictional missions must not be presented as verified historical events.

---

# 5. Campaign Structure

## 5.1 Campaign progression

- Missions unlock sequentially.
- A mission must be completed before the next mission becomes available.
- Completed missions remain replayable.
- The player chooses a squad and loadout before each mission.
- Mission outcomes do not change later mission availability or gameplay.
- The campaign has no branching narrative or permanent consequence system.

## 5.2 Squad roster and deployment

- The roster contains ten specialist operative roles.
- The player selects a squad before entering each mission.
- The target squad size is six or more operatives, subject to mission design and technical validation.
- The exact maximum deployment size remains an implementation decision and must be validated through performance and level-design testing.
- Operatives do not level up.
- Operatives do not have subclasses.
- Operative identity and specialist capabilities remain fixed.

## 5.3 Casualties and recovery

- Operative casualties are recovered after mission completion.
- A dead operative is unavailable for the remainder of the current mission.
- There is no permanent campaign death.
- A mission fails if all selected operatives are killed.
- The player may retry without permanent campaign penalties.

## 5.4 Mission records

For each mission, save:

- Completion state.
- Best score.
- Best medal.
- Best category breakdown.
- Best completion time.
- Casualties and detection statistics from the best attempt.
- Intelligence and optional objectives completed.
- Previous attempts, where practical and without creating unbounded storage growth.

The system must distinguish the best attempt from the most recent attempt.

## 5.5 Campaign completion

At the end of the campaign, show an overall summary containing:

- Missions completed.
- Overall performance.
- Mission medals.
- Aggregate score or performance summary.
- Casualties.
- Detection events.
- Optional objectives.
- Intelligence recovered.

No cinematic epilogue is required.

---

# 6. Initial Mission Set

All initial missions are handcrafted, medium-sized tactical environments. Each mission should take approximately 45–90 minutes for a first successful completion, depending on player approach and exploration.

Each mission must offer multiple viable approaches while preserving authored patrol logic and tactical puzzle structure.

## 6.1 Mission 1: Berlin, 1952

**Location:** East Berlin  
**Opposition:** Warsaw Pact forces and East German security personnel  
**Primary objective:** Rescue a captured Western intelligence operative  
**Environment:** Security facility and surrounding grounds  
**Scale:** Medium

Design requirements:

- Establish the core stealth and squad-control mechanics.
- Introduce patrol observation, access routes, and basic evidence management.
- Provide opportunities for multiple specialist roles.
- Teach through level design and the field manual rather than a tutorial mission.
- Include a clear extraction route and objective dependency structure.

## 6.2 Mission 2: Hong Kong, 1955–1957

**Location:** Commercial harbour and industrial district  
**Opposition:** Fictional foreign intelligence network  
**Primary objectives:** Intercept intelligence cargo and destroy a covert communications network  
**Environment:** Warehouse and harbour complex  
**Scale:** Medium

Design requirements:

- Introduce more complex environmental interactions.
- Use multiple connected objective areas.
- Provide opportunities for distraction, infiltration, sabotage, and alternate access routes.
- Make sound and enemy communication relevant to tactical decisions.

## 6.3 Mission 3: Arctic listening station, late 1950s

**Location:** Remote Arctic installation  
**Opposition:** Soviet military and intelligence personnel  
**Primary objective:** Destroy a classified radar and signals-intelligence installation  
**Environment:** Central facility and surrounding perimeter  
**Scale:** Medium

Design requirements:

- Combine previously introduced stealth, navigation, sabotage, and squad coordination systems.
- Use a more challenging perimeter and interior layout.
- Require the player to consider specialist equipment and objective dependencies.
- Weather is visual only and does not change gameplay rules.

## 6.4 Mission-wide requirements

Every mission must include:

- Multiple primary objectives, all required for mission success.
- Optional secondary objectives that improve score.
- Fixed insertion and extraction points.
- Extraction available only after all primary objectives are complete.
- Fixed, visible resupply locations shown in the briefing.
- Patrols that are mostly predictable and authored.
- Multiple viable infiltration approaches.
- Objective dependencies with more than one possible route where level design permits.
- Optional tasks such as rescuing informants, recovering intelligence, or eliminating evidence.
- Dynamic objective updates when mission intelligence or task completion reveals new requirements.
- A tactical map with partial intelligence.
- A clear failure state when a critical objective becomes impossible or all selected operatives are dead.

---

# 7. Operative Roster and Abilities

## 7.1 General operative rules

Each operative has:

- A fixed specialist identity.
- A signature weapon.
- Signature equipment.
- A limited number of selectable gadget slots.
- Exclusive abilities that support specific tactical challenges.
- Health and ammunition state.
- A selection state and individual command context.

The player cannot select a different primary weapon for an operative. Operatives cannot pick up enemy weapons. Ammunition may be collected from enemies and resupply points.

Gadgets are replenished through mission-specific supply crates and selected objectives. Equipment is assigned individually and cannot be shared between operatives.

All operatives can perform basic takedowns and restrain enemies. The Green Beret is more efficient at carrying bodies; other operatives carry bodies more slowly.

## 7.2 Roles

### 1. Green Beret

- Climbing.
- Close combat.
- Silent takedowns.
- Efficient body carrying.
- General infiltration specialist.

### 2. Marine / Diver

- Harpoon.
- Combat knife.
- Underwater explosives.
- Specialist water access and underwater operations where supported by mission design.

### 3. Sniper

- Long-range elimination.
- Overwatch.
- Distraction shots.
- Precision engagement from suitable positions.

### 4. Sapper

- Explosives.
- Mines.
- Traps.
- Structural sabotage.
- Destruction of designated mission targets.

### 5. Spy / Infiltrator

- Disguises.
- Social manipulation.
- Contextual access to restricted areas.
- Silent eliminations.
- Behaviour-sensitive disguise system.

### 6. Engineer

- Lockpicking.
- Electrical systems.
- Machinery.
- Vehicle sabotage.
- Interaction with technical infrastructure.

### 7. Radio Operator

- Intercept communications.
- Jam communications.
- Transmit false communications.
- Interact with designated radio infrastructure.

### 8. Medic

- Treat wounds.
- Improve recovery.
- Carry additional medical supplies.
- Stabilize wounded operatives where supported.

The Medic cannot instantly restore all health and cannot revive dead operatives.

### 9. Weapons Specialist

- Heavy weapons.
- Suppression.
- Sustained fire.
- Direct combat support.

### 10. Recon Specialist

- Advanced surveillance.
- Remote cameras.
- Motion sensors.
- Enhanced reconnaissance.

## 7.3 Ability implementation requirements

- Abilities must be represented as explicit gameplay actions, not visual-only effects.
- Every ability must define valid targets, range, prerequisites, resource costs, duration, cooldown or replenishment rules, animation state, interruption behaviour, and feedback.
- Mission scripting must be able to require or optionally reward specialist abilities.
- Invalid actions must fail clearly and explain why.
- Ability execution must be authoritative in the simulation layer, not inferred from animation completion.

Exact ranges, timings, damage, resource quantities, and cooldown values are balancing parameters to be established through playtesting.

---

# 8. Squad Control and Player Input

## 8.1 Selection

Players can select operatives using:

- Clicking the operative in the world.
- Clicking the operative portrait.
- Drag-selection.
- Keyboard shortcuts.
- Control groups assigned with Ctrl + number.

Selection must be visible in the world and on the HUD.

## 8.2 Movement and commands

- Click-to-move.
- Context-sensitive commands.
- Right-click is the default contextual action.
- Modifier keys provide alternative actions.
- An expanded context menu exposes additional environmental interactions.
- Movement is loose group movement with natural spacing.
- No predefined formations.
- Individual path adjustments are supported.
- One command at a time; no command queue.
- Command cancellation and replacement must be supported.

## 8.3 Synchronized actions

Players can assign synchronized actions to multiple operatives. Execution begins automatically once all assigned operatives are ready.

The system must:

- Track participating operatives.
- Track each operative's readiness.
- Validate targets and prerequisites before execution.
- Handle an operative becoming incapacitated, interrupted, blocked, or invalidated before execution.
- Provide clear visual feedback for readiness and failure.
- Avoid executing a partial synchronized action unless the action explicitly permits it.

## 8.4 Camera

- Fixed isometric camera.
- Zoom supported.
- Edge scrolling supported.
- No camera rotation.
- Camera movement must not interfere with selection or command input.
- Camera must support visibility and navigation across multi-floor environments.

## 8.5 Time controls

- Normal simulation speed only.
- No pause during active gameplay.
- No slow motion.
- No fast-forward.
- The pause menu stops gameplay simulation and provides Resume, Settings, and Exit Mission. Restart is also accessible.

---

# 9. Stealth System

Stealth is the primary gameplay system and must be implemented as a coherent simulation rather than a collection of disconnected scripted checks.

## 9.1 Vision

Enemy vision is affected by:

- Distance.
- Field of view and facing direction.
- Lighting.
- Shadows.
- Cover and occlusion.
- Elevation.
- Operative stance.
- Movement state.
- Relevant enemy equipment and archetype capabilities.

Vision checks must account for valid world geometry and floor separation.

The player can toggle vision-cone overlays for all visible enemies.

## 9.2 Stances and movement

Two stances are supported:

- Standing.
- Crouching.

Movement speed and stance affect visibility and detection. The game does not include a prone stance.

## 9.3 Lighting

- Darkness and shadows reduce visibility.
- Lighting can be manipulated through predefined switches and generators.
- Lighting changes must update relevant visibility calculations.
- Lighting does not need to be physically simulated for every object.
- The implementation may use baked lighting plus selected dynamic lights, provided gameplay-relevant visibility remains consistent.

## 9.4 Suspicion and alert states

Enemy awareness uses a continuous suspicion value mapped to clear states:

1. Unaware.
2. Suspicious.
3. Investigating.
4. Searching.
5. Combat.

Suspicion rises and falls based on observations and incidents. State transitions must be explainable to the player through animations, UI, sound, or other feedback.

## 9.5 Disguises

Disguises are contextual.

- Suspicion depends on behaviour and context.
- A disguise must not grant universal immunity.
- Restricted actions, locations, proximity, or observed behaviour may expose an operative.
- Disguise rules must be authored and testable per mission.

## 9.6 Sound

Sound propagation uses a simplified hybrid model.

Relevant variables include:

- Sound source type.
- Distance.
- Walls and obstacles.
- Movement speed.
- Weapon and ammunition type.
- Relevant environmental occlusion.

Enemies distinguish broad sound categories such as suspicious movement, gunshots, and explosions. They investigate an approximate origin and sound type rather than receiving the player's exact position.

Underwater acoustics are out of scope.

## 9.7 Evidence

Evidence includes:

- Footprints.
- Blood trails.
- Bodies.
- Damaged infrastructure.
- Other mission-specific suspicious traces.

Evidence may increase suspicion or alarm. Selected evidence can be removed or concealed using designated tools and interactions.

Bodies persist until moved or hidden. Valid hiding locations include containers, buildings, vegetation, and designated hiding spots.

Unconscious enemies may recover depending on the takedown method. Recovery rates are consistent across enemy archetypes unless explicitly overridden by mission design.

Discovery of evidence increases suspicion and may trigger an alarm.

## 9.8 Non-lethal and lethal actions

Both non-lethal and lethal actions are valid tactical approaches. Mission scoring evaluates outcomes rather than universally requiring one approach.

---

# 10. Enemy AI

## 10.1 Enemy archetypes

The eight core archetypes are:

1. Regular Guard.
2. Officer.
3. Elite Soldier.
4. Sniper.
5. Radio Operator.
6. Technician / Engineer.
7. Dog Handler.
8. Driver / Vehicle Crew.

Civilians are independent agents. Mission-specific intelligence and security personnel may be added where required.

## 10.2 Factions

Factions differ in:

- Uniforms.
- Weapons.
- Equipment.
- Behavioural parameters.
- Communication and security procedures.

Enemy perception capabilities vary by archetype and equipment.

## 10.3 Patrols

- Patrols are mostly predictable, predefined routes.
- Patrol behaviour is authored per mission.
- Patrol timing and transitions must be reproducible enough for tactical observation and testing.
- Patrols may respond to incidents, but must not behave omnisciently.

## 10.4 Communication and alert escalation

Enemies share information through proximity and radio.

- Local incidents may escalate to facility-wide alarm through communication systems.
- Radio operators and relevant infrastructure can influence escalation.
- Reinforcements are conditional on alarm state and mission configuration.
- Lockdown increases enemy presence or patrol density but does not arbitrarily change doors or routes.
- Security recovery behaviour varies by incident.
- Enemies remember incidents dynamically according to severity and available intelligence.

## 10.5 Search behaviour

Search patterns are coordinated based on incident type and information available.

Enemies should investigate plausible locations, use relevant search areas, and communicate discoveries. They must not know the player's exact location unless they have legitimately perceived it.

## 10.6 Combat behaviour

Enemy combat behaviour includes:

- Taking cover.
- Flanking.
- Coordinated suppression.
- Target selection.
- Repositioning.
- Communication where applicable.

Suppression affects enemy accuracy only. It does not introduce a generalized morale or movement impairment system.

## 10.7 Civilians

Civilians operate as independent agents and may report suspicious activity depending on context and what they witness. Their reactions must be mission-authored and consistent.

---

# 11. Combat, Health, and Failure

## 11.1 Combat

- Manual mouse targeting.
- Accuracy depends on distance and weapon type.
- Standing and crouching may affect accuracy and exposure.
- Damage is weapon-specific.
- Individual hit calculations are used.
- Weapons automatically reload when ammunition is available.
- Weapon noise varies by weapon and ammunition.
- A few successful shots can kill an operative or enemy.

Exact accuracy curves, damage values, reload times, and hitbox parameters are tuning values, not fixed product requirements.

## 11.2 Health

- Operatives have hit points.
- Reaching zero health means death.
- Wounds reduce total health.
- There are no additional injury penalties beyond reduced health.
- The Medic can stabilize or treat operatives within defined limits.
- The Medic cannot revive a dead operative or instantly restore full health.

## 11.3 Mission failure

A mission fails when:

- A critical objective becomes impossible to complete; or
- All selected operatives are dead.

The game must detect objective impossibility through mission-state rules rather than relying only on arbitrary scripted timers.

## 11.4 Retry and checkpoints

- Unlimited retries.
- No permanent campaign penalty.
- Retry may restart the full mission or restore the latest checkpoint.
- Checkpoint state must include all mission-critical simulation state required for a consistent restart.

---

# 12. Environment and Interactions

## 12.1 Environment design

- Fully 3D environments.
- Mostly exterior routes with selected interior areas.
- Medium-sized maps.
- High verticality.
- Selected interactive entrances.
- Most objects that are presented as tactically relevant must have a meaningful gameplay function.
- The game does not simulate every object in the environment.

## 12.2 Doors and access

Most doors are static. Selected entrances support interaction such as opening, locking, unlocking, or specialist access.

Door state must be represented in the navigation and visibility systems where relevant.

## 12.3 Lighting and infrastructure

Selected switches and generators can alter lighting or infrastructure state.

These changes must update the simulation state and all affected gameplay systems.

## 12.4 Destruction

- Limited scripted destruction of mission-critical objects.
- No widespread physics-based destruction.
- Mission-critical destructible objects must have explicit state, objective links, visual feedback, and save/checkpoint behaviour.

## 12.5 Vehicles

- Selected vehicles can be driven.
- Other vehicles can be sabotaged.
- Vehicle behaviour is mission-specific.
- The game does not require a generalized vehicle simulation.

## 12.6 Hazards

Supported hazards include:

- Electricity.
- Fuel.
- Fire.
- Explosives.

Generalized chain-reaction simulation is out of scope unless explicitly implemented for a specific mission.

## 12.7 Weather

Weather is static per mission and visual only. It has no gameplay effect.

---

# 13. Mission Objectives and Scripting

## 13.1 Objective types

Mission objectives may include:

- Rescue.
- Interception.
- Sabotage.
- Destruction.
- Intelligence recovery.
- Evidence removal.
- Informant rescue.
- Extraction.

## 13.2 Objective rules

- Primary objectives determine mission success.
- All primary objectives must be completed before extraction.
- Secondary objectives improve score.
- Objectives may have dependencies.
- Multiple paths may satisfy an objective where designed.
- New objectives may appear when intelligence is recovered or mission events occur.
- Objective state must be visible in the HUD and tactical map.

## 13.3 Data-driven mission definition

Mission content should be defined as data wherever practical rather than hardcoded into core engine logic.

A mission definition should describe:

- Mission identity and metadata.
- Scene and asset references.
- Insertion and extraction points.
- Operative deployment constraints.
- Enemy placements and patrol definitions.
- Civilian placements and behaviours.
- Objective graph and dependencies.
- Triggers and scripted events.
- Resupply locations.
- Interactive objects.
- Tactical map data.
- Checkpoint definitions.
- Scoring weights and thresholds.
- Mission-specific rules and overrides.

The exact schema is an engineering deliverable and must be versioned.

## 13.4 Mission-state integrity

The mission system must prevent invalid states such as:

- Extraction enabled before primary objectives are complete.
- A completed objective reverting without an explicit scripted reason.
- A required target becoming unreachable through an unintended state transition.
- A checkpoint restoring an inconsistent objective and world state.
- A mission becoming unwinnable without a failure state or clear explanation.

---

# 14. Tactical Map and Reconnaissance

## 14.1 Map

- 2D overhead map.
- Available at any time.
- Informational only.
- No commands or planning actions are issued from the map.
- Multi-floor environments use stacked floor layers with automatic transitions.

## 14.2 Intelligence

- Initial map information is partial and based on the briefing.
- Reconnaissance expands available information.
- Enemy positions identified through intelligence remain marked.
- Patrol routes become visible after observation or intelligence gathering.
- Patrol information may include uncertainty where the player has incomplete information.

## 14.3 Markers

Supported marker types:

- Waypoints.
- Danger zones.
- Target markers.
- Synchronized action points.

The map must clearly distinguish confirmed information from uncertain or inferred information.

---

# 15. Scoring and Results

## 15.1 Scoring categories

Six weighted categories:

1. Stealth.
2. Objectives.
3. Casualties.
4. Time.
5. Evidence.
6. Intelligence.

Each mission has its own weights and thresholds.

## 15.2 Scoring rules

- Undetected completion receives a strong reward.
- Detection does not automatically prevent a high score.
- Primary objectives determine success.
- Secondary objectives add score.
- Operative deaths carry a heavy penalty.
- Successful squad extraction is rewarded.
- Non-lethal and lethal approaches are both viable.

## 15.3 Medals

- Bronze.
- Silver.
- Gold.

Thresholds are mission-specific.

## 15.4 Results screen

The results screen includes:

- Final score.
- Medal.
- Category breakdown.
- Casualties.
- Detection events.
- Completion time.
- Intelligence recovered.
- Objectives completed.
- Squad extraction status.

The results screen appears immediately after extraction. No cinematic epilogue is required.

Only personal bests are stored. There are no leaderboards.

---

# 16. User Interface and Field Manual

## 16.1 Main menu

The main menu uses a classic military operations terminal aesthetic.

## 16.2 HUD

The active mission HUD includes:

- Operative portraits and status.
- Selected operative indication.
- Health and ammunition.
- Available abilities and equipment.
- Contextual commands.
- Objective list and status.
- Mission alerts.
- Tactical map access.
- Vision-cone overlay toggle.
- Cursor and destination indicators.

## 16.3 Pause menu

- Resume.
- Settings.
- Exit Mission.
- Restart Mission.

Opening the pause menu stops active gameplay simulation.

## 16.4 Settings

- Audio.
- Graphics.
- Controls.

Graphics quality is selected automatically based on available hardware, with user-adjustable settings where practical.

## 16.5 Field manual

An interactive field manual documents:

- Operative abilities.
- Enemy archetypes.
- Stealth systems.
- Combat systems.
- Squad controls.
- Environmental interactions.
- Mission rules.

There is no tutorial mission and no contextual tutorial system. The manual is the primary reference for game rules.

---

# 17. Visual and Audio Direction

## 17.1 Visual direction

- Classic isometric tactical strategy aesthetic.
- Modern 3D rendering.
- Grounded semi-realism.
- Three-dimensional environments and characters.
- Optimized character models and animation.
- Hybrid baked and dynamic lighting.
- Static weather per mission.

Visual effects must communicate gameplay state, especially detection, sound investigation, damage, interaction availability, and objective completion.

## 17.2 Audio

- Cinematic adaptive soundtrack.
- Music responds to stealth, suspicion, search, and combat states.
- Detailed environmental sound.
- 3D positional audio.
- Weapon and equipment sound differentiation.
- Text-only dialogue and radio communication.
- No voice acting.

Audio state changes must follow simulation events and must not become the sole means of communicating critical gameplay information.

---

# 18. Technical Product Requirements

This section defines the engineering baseline. It separates mandatory outcomes from proposed implementation choices and parameters that must be established through prototyping.

## 18.1 Requirement classifications

- **MUST:** Required for initial release.
- **SHOULD:** Strongly preferred unless a documented technical reason prevents it.
- **PROPOSED:** Recommended implementation, subject to validation.
- **OPEN:** Must be decided through prototype work, measurement, or playtesting.

An implementation choice is not a product requirement unless explicitly marked MUST.

## 18.2 Technology baseline

| Area | Baseline |
|---|---|
| Language | TypeScript |
| Rendering engine | Three.js |
| Graphics API | WebGL2 |
| Platform | Desktop browser |
| Initial browsers | Chrome and Edge |
| Architecture | Modular client-side application |
| Mission content | Data-driven definitions |
| Persistence | Browser-local |
| Backend | None |
| Build | Reproducible production build |
| Testing | Unit, integration, simulation, browser, and playtesting |

**PROPOSED:** Use a modern TypeScript build toolchain and a component-based UI framework for menus and HUD. The specific UI framework and build tool should be selected based on team familiarity and integration complexity.

**MUST:** Core gameplay simulation must not depend on the UI framework or rendering scene graph.

## 18.3 System architecture

The application must be divided into clearly bounded subsystems:

1. Application shell and boot lifecycle.
2. Rendering and camera.
3. Simulation clock and world state.
4. Entity/component or equivalent gameplay model.
5. Input and command interpretation.
6. Operative control.
7. Navigation and pathfinding.
8. Collision and interaction queries.
9. Visibility and line of sight.
10. Sound propagation.
11. Enemy perception and AI.
12. Combat and health.
13. Stealth and evidence.
14. Mission objectives and scripting.
15. Tactical map and reconnaissance.
16. Audio.
17. HUD and menus.
18. Save and campaign persistence.
19. Asset loading and resource management.
20. Diagnostics and telemetry for development.

Dependencies must flow through defined interfaces. Core simulation systems must not directly manipulate DOM elements or depend on presentation-only state.

### 18.3.1 Simulation/render separation

**MUST:**

- Simulation state is authoritative for gameplay.
- Rendering reads simulation state and presents it.
- Rendering frame rate must not determine simulation outcomes.
- Simulation must be testable without rendering a full 3D scene.
- UI actions must be converted into explicit game commands.
- Animations must not be the source of truth for objective, combat, or interaction completion.

**PROPOSED:** Use a fixed-step simulation loop with an accumulator and interpolated rendering.

**OPEN:** Simulation tick rate. Prototype candidate values should be benchmarked rather than chosen without evidence.

## 18.4 Entity and gameplay data model

The game needs a consistent representation for:

- Operatives.
- Enemies.
- Civilians.
- Vehicles.
- Interactive objects.
- Doors and access points.
- Hazards.
- Mission objectives.
- Sound sources.
- Evidence objects.
- Patrol routes.
- Tactical map markers.

Each gameplay entity must have a stable runtime identity during a mission and a defined lifecycle.

**PROPOSED:** Use an entity-component-system approach or a similarly modular composition model. The choice must support independent testing, efficient queries, and predictable state ownership. A full general-purpose ECS framework is not mandatory.

**MUST:** Do not use Three.js scene objects as the only source of gameplay truth. Rendering objects may reference simulation entities, but simulation state must remain independently accessible.

## 18.5 World coordinates and floors

The world model must support:

- Three-dimensional positions.
- Multiple floors.
- Floor transitions.
- Stairs and ladders where authored.
- Interior and exterior connectivity.
- Elevation-aware line of sight.
- Floor-aware tactical map representation.
- Camera cutaway or visibility handling.

**MUST:** A character on one floor must not be treated as occupying the same navigable space as a character directly above or below it.

**OPEN:** Exact floor representation and navigation graph structure. Validate a layered navigation graph or equivalent approach in the first prototype.

## 18.6 Navigation and pathfinding

Navigation is a critical system.

**MUST:**

- Characters can navigate around static obstacles.
- Characters can use authored multi-floor connections.
- Pathfinding respects doors and traversability state.
- Characters cannot pass through solid geometry.
- Movement commands can be cancelled or replaced.
- Multiple operatives can move through constrained areas without permanently blocking each other.
- Invalid or unreachable destinations provide feedback.
- Pathfinding supports both individual and group movement.
- Dynamic obstacles and other agents are handled without persistent deadlocks.

**PROPOSED:**

- Navigation meshes for walkable surfaces.
- Explicit links for stairs, ladders, doors, and other floor transitions.
- Local steering or avoidance for short-range agent spacing.
- A hierarchical or region-based pathfinding layer if full-map pathfinding becomes too expensive.

**OPEN:**

- Navigation mesh generation workflow.
- Repath frequency.
- Local avoidance algorithm.
- Maximum concurrent path requests.
- Path smoothing and cornering parameters.

### Navigation acceptance criteria

1. An operative reaches a valid unobstructed destination without crossing blocked geometry.
2. An operative can traverse every authored floor connection in a test map.
3. A closed locked door blocks navigation where appropriate.
4. Opening a traversable door updates navigation availability.
5. A group of selected operatives can pass through a standard doorway without permanent deadlock.
6. Repeated movement commands do not leave agents permanently following obsolete paths.
7. Unreachable destinations are identified and communicated.
8. A mission can be completed using the navigation system without developer-only movement interventions.

## 18.7 Collision and interaction

**MUST:**

- Operatives, enemies, and relevant world geometry have collision representations.
- Interaction targets have explicit range and eligibility rules.
- Contextual command resolution is deterministic for a given world state.
- Selection raycasts and interaction raycasts are separated.
- Invalid interactions do not partially change world state.
- Doors, vehicles, hazards, and interactive objects expose explicit state.

**PROPOSED:** Use simplified collision proxies for gameplay and separate visual geometry. Do not rely on expensive per-triangle collision for every query.

## 18.8 Line of sight and visibility

Visibility must account for:

- Distance.
- Field of view.
- Facing direction.
- Occlusion by geometry.
- Elevation and floor separation.
- Lighting.
- Shadows.
- Operative stance.
- Movement state.
- Enemy perception capability.

**MUST:**

- Walls and opaque objects block vision.
- Floor separation is respected.
- Gameplay visibility and the visible vision-cone overlay use consistent rules.
- Detection is updated from simulation state, not from rendered pixels.
- Visibility checks are efficient enough for the maximum validated enemy population.
- Relevant lighting changes update visibility results.

**PROPOSED:** Use geometric field-of-view tests followed by ray or shape-cast occlusion checks. Use spatial partitioning and cached results where safe.

**OPEN:** Exact perception update frequency, ray budgets, and caching invalidation rules.

### Visibility acceptance criteria

1. A target outside the field of view is not detected through the vision system.
2. An opaque wall blocks line of sight.
3. A target on a different floor is not detected through a floor slab.
4. Crouching and standing produce the intended different visibility results.
5. Lighting changes alter visibility according to the configured rules.
6. The vision-cone overlay does not materially contradict actual detection behaviour.
7. Detection remains stable when rendering frame rate changes.

## 18.9 Sound propagation

Sound is a gameplay system and must be distinct from audio playback.

**MUST:**

- Sound events have a source, category, intensity, and position.
- Distance reduces perceived sound strength.
- Walls and obstacles attenuate sound.
- Movement speed and weapon/ammunition type affect sound characteristics.
- Enemies receive an approximate source location rather than exact player coordinates.
- Enemies can classify broad sound categories.
- Sound events can trigger suspicion or investigation based on enemy capabilities and context.
- Audio playback and AI sound events are linked but independently testable.

**PROPOSED:** Use a simplified propagation model based on distance, room/zone connectivity, and obstacle attenuation rather than full acoustic simulation.

**OPEN:** Attenuation coefficients, propagation zones, event lifetime, and investigation radius.

### Sound acceptance criteria

1. A sound event can be created without playing audio.
2. A sound event is attenuated by distance.
3. A configured wall or closed door attenuates sound.
4. Enemies investigate an approximate origin, not an exact operative location.
5. Different sound categories can produce different investigation behaviours.
6. Sound propagation does not require a physics simulation for every audio frame.
7. Sound event processing remains within the performance budget established by profiling.

## 18.10 Stealth and evidence state

**MUST:**

- Suspicion is represented as a continuous value.
- Alert states are derived from defined thresholds and transitions.
- Suspicion can rise and decay.
- Evidence has type, location, discoverability, and state.
- Body state distinguishes alive, unconscious, dead, carried, and hidden as applicable.
- Unconscious recovery is determined by takedown method.
- Discovery of evidence can create suspicion or escalation.
- Evidence removal and concealment are explicit actions.
- Disguise rules are contextual and mission-configurable.

**PROPOSED:** Model suspicion and alert transitions as explicit state machines with configurable parameters.

**OPEN:** Thresholds, decay rates, evidence discovery radii, and recovery timings.

## 18.11 Enemy AI architecture

**MUST:**

- AI supports patrol, perception, investigation, search, combat, and recovery behaviour.
- AI state transitions are explicit and inspectable in development builds.
- Patrol routes are authored and predictable.
- Enemies communicate through proximity or radio rules.
- Information shared between enemies has defined scope and lifetime.
- Search behaviour uses known or inferred incident locations.
- Reinforcements and lockdown are mission-configurable.
- AI does not gain omniscient player location.
- Civilians have independent reporting rules.
- AI logic is testable without rendering.

**PROPOSED:** Use finite-state machines or behaviour trees. A hybrid approach is acceptable if state ownership and transitions remain explicit.

**OPEN:** Exact AI update frequency, perception scheduling, maximum agent count, and path request budget.

### AI acceptance criteria

1. A guard follows its authored patrol when no incident occurs.
2. A valid visual incident can transition the guard into suspicion or investigation.
3. A sound event can cause investigation at an approximate origin.
4. A radio operator can escalate an incident when communication conditions are satisfied.
5. A disconnected or disabled radio prevents the relevant communication path.
6. Search behaviour is constrained by available information.
7. Enemies do not instantly know an operative's exact location after an unrelated incident.
8. Combat AI can use cover and attempt flanking in a test scenario.
9. AI state and transition reason can be inspected in a development diagnostic view.
10. AI remains functional under the maximum validated mission population.

## 18.12 Squad command system

**MUST:**

- Operatives can be selected individually and in groups.
- Commands are issued through mouse and keyboard.
- Context-sensitive actions are resolved from current world state.
- Commands can be cancelled or replaced.
- Group movement provides natural spacing.
- Individual movement adjustments are supported.
- Control groups are supported.
- Synchronized actions track readiness and execution conditions.
- Operatives provide feedback when commands cannot be completed.

**OPEN:** Exact key bindings and context-menu layout, subject to usability testing.

### Squad acceptance criteria

1. A player can select one operative by clicking the world model and by clicking its portrait.
2. Drag selection selects all eligible operatives in the selection area.
3. Control groups can be assigned and recalled.
4. Group movement does not permanently trap operatives in doorways.
5. A player can redirect one operative without redirecting the entire group.
6. Replacing a movement command cancels the previous destination.
7. Synchronized actions execute only when all required operatives are ready.
8. An invalidated synchronized action fails safely and communicates the reason.

## 18.13 Combat and health simulation

**MUST:**

- Combat targeting is manual.
- Weapon accuracy depends on distance and weapon type.
- Hit resolution occurs in simulation.
- Health and ammunition are simulation state.
- Reloading occurs when ammunition is available.
- Death immediately changes operative availability.
- Suppression affects enemy accuracy only.
- Medic actions cannot revive dead operatives.

**OPEN:** Damage values, accuracy curves, reload durations, hitbox definitions, and weapon-specific sound values.

## 18.14 Mission scripting and objective graph

**MUST:**

- Objectives are represented as explicit states.
- Primary and secondary objectives are distinct.
- Dependencies are represented in data.
- Mission triggers can update objectives.
- Extraction is gated by primary objective completion.
- Failure conditions are explicit.
- Checkpoints restore a coherent mission state.
- Mission definitions are versioned.
- Mission logic is testable without rendering.

**PROPOSED:** Use a data-driven objective graph with event-based triggers and explicit condition evaluation.

### Mission acceptance criteria

1. Primary objectives cannot be bypassed by an unrelated trigger.
2. Extraction remains disabled until every required primary objective is complete.
3. Completing a required objective updates the HUD and map.
4. Optional objectives affect score but do not block completion unless explicitly configured.
5. A mission can fail when a critical objective becomes impossible.
6. A checkpoint restores objective, entity, door, evidence, and relevant AI state consistently.
7. A mission can be loaded from its data definition without changing core engine code.

## 18.15 Tactical map

**MUST:**

- Map is a 2D overhead representation.
- Map supports multi-floor layers.
- Confirmed intelligence is visually distinct from uncertainty.
- Enemy markers and patrol routes are shown only when revealed.
- Map markers support waypoints, danger zones, targets, and synchronized actions.
- The map is informational only and cannot issue commands.

## 18.16 Save and persistence

**MUST:**

- No account or backend is required.
- Campaign progress is stored locally in the browser.
- Save data is versioned.
- Save writes are robust against interruption where practical.
- Invalid or incompatible save data must not crash the application.
- The player receives clear feedback if local storage is unavailable or full.
- The game must not claim that data is cloud-backed.

**PROPOSED:** Use IndexedDB for structured campaign and mission persistence, with a small versioned metadata record.

**OPEN:** Exact save frequency and checkpoint serialization strategy.

### Persistence acceptance criteria

1. Completing a mission and refreshing the browser preserves campaign progress.
2. Replaying a completed mission does not erase its best result.
3. A new best result updates the best record.
4. An older supported save version can be migrated or rejected with a clear recovery path.
5. Corrupted save data does not crash the game.
6. Storage failure is surfaced to the player.
7. Clearing browser data is documented as a potential cause of save loss.

## 18.17 Asset loading and resource lifecycle

**MUST:**

- All assets required for a mission are loaded before active gameplay begins.
- Loading progress and failures are communicated.
- Mission assets are released when leaving a mission where they are no longer needed.
- Re-entering a mission does not create unbounded GPU or memory resource growth.
- Asset references are validated during development builds.
- Missing critical assets fail clearly rather than producing silent gameplay errors.

**PROPOSED:** Use an asset manifest per mission, shared asset bundles for common resources, and explicit disposal of GPU resources.

## 18.18 Audio architecture

**MUST:**

- Audio supports positional environmental and gameplay sounds.
- Adaptive music responds to stealth, suspicion, search, and combat.
- Audio events are driven by simulation events.
- Audio can be muted and adjusted through settings.
- Critical gameplay information is also communicated visually.

## 18.19 Browser compatibility and capability detection

**MUST:**

- Detect WebGL2 availability before entering the game.
- Detect essential graphics capabilities.
- Detect unsupported browser conditions.
- Provide a clear error or compatibility message.
- Support current stable Chrome and Edge desktop releases at launch.
- Handle browser tab visibility changes without corrupting simulation state.
- Avoid reliance on browser APIs unavailable in the supported target browsers.

The game requires an internet connection to load and play. It does not require an account or a game backend.

## 18.20 Security and privacy

The initial release has no user accounts, backend, or online progression.

**MUST:**

- Do not collect unnecessary personal information.
- Do not place secrets or credentials in client code.
- Validate all loaded mission data and save data.
- Treat local save data as untrusted input.
- Avoid executing arbitrary content from mission data.
- Provide a clear privacy statement appropriate to actual analytics and hosting behaviour.

Any future analytics integration must be explicitly reviewed and documented before release.

---

# 19. Performance and Quality Requirements

Performance targets must be measured on defined reference hardware. The final hardware profile is an open decision and must be documented before release qualification.

## 19.1 Frame rate

- **MUST:** Maintain at least 30 FPS on the agreed minimum reference configuration during representative gameplay.
- **TARGET:** 60 FPS on the agreed recommended reference configuration.
- Rendering frame rate must not change simulation outcomes.
- Temporary loading or shader compilation stutter must be identified and minimized.

## 19.2 Display

- 1920×1080 is a supported target.
- 2560×1440 is a supported target.
- UI must remain legible at both resolutions.
- Scaling must preserve usable HUD layout.

## 19.3 Rendering optimization

The rendering implementation should use:

- Level of detail.
- Frustum culling.
- Spatial partitioning.
- Instancing or batching where appropriate.
- Optimized materials and shader variants.
- Baked lighting for static environment elements.
- Limited dynamic lighting.
- Efficient shadow configuration.
- Texture and geometry budgets.
- Explicit GPU resource lifecycle management.

## 19.4 Simulation optimization

The simulation should use:

- Event-driven updates where possible.
- Spatial partitioning for proximity queries.
- Scheduled or staggered AI perception updates where appropriate.
- Cached path and visibility results with correct invalidation.
- Bounded pathfinding requests.
- Efficient broad-phase collision and interaction queries.
- Profiling of worst-case enemy and operative populations.

## 19.5 Memory and loading

**OPEN:** Exact memory ceiling and asset budgets must be established against reference hardware.

**MUST:**

- No unbounded growth in mission runtime memory.
- Mission transitions release resources no longer required.
- All mission assets are loaded before active gameplay.
- Loading time is measured and reported during development.
- Large assets are optimized for browser delivery.

## 19.6 Performance qualification scenarios

At minimum, profile:

1. A quiet area with the full deployed squad.
2. A dense patrol area with multiple active enemies.
3. A full alarm/search scenario.
4. A combat scenario with multiple simultaneous effects.
5. A multi-floor environment with active visibility checks.
6. A mission checkpoint restore.
7. Repeated mission entry and exit to detect resource leaks.

Performance budgets for draw calls, triangles, texture memory, AI updates, path requests, and simulation time are **OPEN** until measured in the vertical slice. They must be recorded and enforced after the first stable baseline is established.

---

# 20. Testing and Quality Assurance

## 20.1 Testing strategy

Testing combines:

- Unit tests.
- Integration tests.
- Deterministic simulation tests.
- Navigation test scenes.
- AI behaviour tests.
- Mission-state tests.
- Browser compatibility tests.
- Performance profiling.
- Automated playtesting agents.
- Manual playtesting.
- External playtesting before release.

## 20.2 Unit tests

Test isolated rules including:

- Suspicion changes.
- Alert-state transitions.
- Weapon damage and hit resolution.
- Ammunition and reload behaviour.
- Objective condition evaluation.
- Mission failure conditions.
- Score calculations.
- Save migration and validation.
- Ability prerequisites and costs.

## 20.3 Integration tests

Test interactions between:

- Navigation and doors.
- Vision and lighting.
- Vision and floor geometry.
- Sound events and enemy investigation.
- Enemy communication and radio state.
- Operative actions and evidence state.
- Objective completion and extraction.
- Checkpoint restore and mission state.
- Mission state and save persistence.

## 20.4 Simulation tests

The simulation must support automated tests without requiring a visible browser render.

Tests should verify:

- Repeatable patrol progression under controlled conditions.
- Correct state transitions for known incidents.
- No omniscient AI information transfer.
- Objective graph consistency.
- Mission completion and failure.
- Operative movement and path completion.
- Synchronized action validity.

Where practical, use deterministic random seeds for reproducible simulation tests.

## 20.5 Automated playtesting agents

AI agents may be used to:

- Exercise common movement commands.
- Attempt objective completion.
- Detect navigation deadlocks.
- Explore mission state transitions.
- Trigger alert and combat scenarios.
- Test checkpoint and retry flows.
- Generate repeatable performance scenarios.

Automated agents supplement, but do not replace, human playtesting.

## 20.6 Manual playtesting

Manual playtesting must evaluate:

- Tactical clarity.
- Patrol readability.
- Squad controllability.
- Mission pacing.
- Difficulty and lethality.
- Specialist usefulness.
- Stealth feedback.
- Objective clarity.
- Multiple viable approaches.
- Scoring fairness.
- Browser performance.

## 20.7 Bug severity

Suggested severity levels:

- **Blocker:** Prevents launch, mission completion, or reliable startup.
- **Critical:** Causes frequent crashes, save corruption, broken core systems, or unavoidable mission failure.
- **Major:** Substantially impairs a core mechanic or mission.
- **Minor:** Limited gameplay or presentation defect.
- **Polish:** Non-blocking visual, audio, or usability refinement.

No known blocker or critical issue may remain at release.

---

# 21. Prototype Strategy and Technical Gates

The project is solo-developed and AI-first. The architecture must be validated through small end-to-end slices before large-scale content production.

## 21.1 Prototype 1: Technical feasibility

Build a small test environment containing:

- One operative.
- A small number of guards.
- One patrol route.
- One building with at least two floors.
- One door.
- One vision blocker.
- One sound event.
- One objective.
- One extraction point.

Validate:

1. Isometric camera and selection.
2. Click-to-move.
3. Multi-floor navigation.
4. Collision and obstacle handling.
5. Vision and line of sight.
6. Sound propagation.
7. Enemy patrol and investigation.
8. Objective completion and extraction.
9. Stable browser performance.

**Gate:** Do not proceed to full mission production until the prototype demonstrates reliable navigation, visibility, sound, and simulation/render separation.

## 21.2 Prototype 2: Squad-control feasibility

Add:

- Multiple operatives.
- Group selection.
- Control groups.
- Group movement.
- Individual path adjustment.
- Synchronized actions.
- Constrained passages and multi-floor movement.

**Gate:** Squad movement must be controllable and must not produce persistent deadlocks in representative layouts.

## 21.3 Prototype 3: AI and alert feasibility

Add:

- Multiple enemy archetypes.
- Shared information.
- Radio communication.
- Investigation and search.
- Alarm escalation.
- Reinforcement conditions.
- Combat cover and flanking.

**Gate:** AI must respond to legitimate information and must not become omniscient. CPU cost must remain within the performance budget.

## 21.4 Vertical slice

Build one polished, complete mission environment with:

- Final-quality visual direction.
- A complete objective graph.
- Multiple operatives.
- Representative enemy archetypes.
- Stealth and evidence.
- Combat.
- Tactical map.
- Scoring.
- Extraction.
- Save and retry.
- Audio and HUD.

**Gate:** A player unfamiliar with the development process must be able to complete the mission without developer intervention. Performance, navigation, stealth, and save behaviour must meet agreed acceptance criteria.

## 21.5 Production gate

Only after vertical-slice approval should the remaining two missions be produced at full content scale.

---

# 22. Production Workflow

## 22.1 Team and production model

- Solo developer.
- AI-first production workflow.
- AI agents may work autonomously within defined tasks and quality gates.
- Assets are generated as needed, primarily using AI-assisted generation.
- The developer retains responsibility for integration, validation, quality, and release.

## 22.2 Development sequence

1. Architecture and technical feasibility.
2. Movement, camera, and selection.
3. Navigation and multi-floor support.
4. Simulation and entity model.
5. Vision and stealth.
6. Sound propagation.
7. Enemy AI and communication.
8. Combat and health.
9. Squad control and synchronized actions.
10. Mission scripting and objective graph.
11. Tactical map and reconnaissance.
12. Save and campaign progression.
13. Vertical slice.
14. Mission production.
15. Audio, visual polish, and UI.
16. External playtesting.
17. Performance and compatibility qualification.
18. Release.

The sequence may be adjusted based on prototype findings, but high-risk technical systems must be validated before large content investment.

## 22.3 Backlog and milestone management

The project should use an automated backlog and milestone tracking process.

Each task should include:

- Scope.
- Dependencies.
- Acceptance criteria.
- Test requirements.
- Relevant subsystem.
- Status.
- Known risks.
- Evidence of completion.

AI-generated code and assets must pass the same integration and quality gates as manually produced work.

## 22.4 Asset pipeline

The asset pipeline must define:

- Source asset format.
- Export format.
- Naming conventions.
- Scale and coordinate conventions.
- Material conventions.
- Texture limits.
- Level-of-detail requirements.
- Animation naming and state mapping.
- Licensing and provenance records.
- Validation and optimization steps.

Generated assets must be reviewed for visual consistency, technical correctness, and rights suitability.

---

# 23. Release Requirements

The game is ready for initial release when:

1. All three missions are complete and polished.
2. All primary objectives can be completed.
3. All missions can be successfully extracted from.
4. Mission failure and retry work correctly.
5. Campaign progression and mission replay work.
6. Browser-local saves persist reliably under supported conditions.
7. Operative selection and squad control are reliable.
8. Navigation works across all authored floors and routes.
9. Stealth and sound systems meet their acceptance criteria.
10. Enemy AI behaves consistently and does not use omniscient information.
11. Mission scoring and medals work.
12. Field manual content is complete.
13. Audio, HUD, menus, and settings are functional.
14. Chrome and Edge compatibility is verified.
15. Performance targets are met on documented reference configurations.
16. External playtesting has been completed.
17. No known blocker or critical bug remains.
18. The game communicates browser-local save limitations.
19. The game has a clear compatibility failure path for unsupported hardware or browsers.

There is no early-access release phase.

---

# 24. Risks and Mitigations

| Risk | Impact | Mitigation / validation |
|---|---|---|
| Multi-floor navigation is unreliable | Core gameplay failure | Validate layered navigation in first prototype |
| Squad members block each other | Core control frustration | Test local avoidance and constrained passages early |
| Vision checks are expensive | Performance degradation | Use spatial partitioning, scheduled checks, and profiling |
| Sound simulation is too simplistic | Stealth feels arbitrary | Use a test matrix for distance, walls, and source categories |
| AI becomes omniscient | Breaks tactical trust | Track information provenance and communication scope |
| AI population overwhelms browser | Low frame rate | Profile worst-case mission scenarios and bound update work |
| Mission scripting becomes brittle | Content production slows | Use data-driven objective graphs and validation tools |
| Browser storage is cleared | Campaign progress lost | Explain local storage limitations and validate save writes |
| AI-generated assets are inconsistent | Visual quality suffers | Define art direction, asset pipeline, and review gates |
| Scope expands beyond three missions | Delayed release | Treat all excluded features as out of scope |
| Rendering and simulation become coupled | Hard-to-test systems | Enforce module boundaries and headless simulation tests |
| Checkpoint state is incomplete | Unreliable retry | Define checkpoint serialization and integration tests early |

---

# 25. Open Technical Decisions

These values must be decided through measurement, implementation experiments, or playtesting. They must not be silently invented as fixed requirements.

| Decision | Why it is open | Required resolution |
|---|---|---|
| Simulation tick rate | Depends on movement, AI, and combat fidelity | Benchmark candidate fixed-step rates |
| Minimum reference hardware | Needed for meaningful performance targets | Define and publish reference configurations |
| Maximum operative deployment | Depends on mission design and performance | Validate in squad prototype |
| Maximum concurrent enemy count | Depends on AI and browser CPU cost | Profile representative worst-case scenarios |
| Navigation representation | Multi-floor complexity | Validate navmesh plus explicit links or equivalent |
| Local avoidance method | Affects squad reliability | Prototype and compare candidate methods |
| AI update scheduling | Performance versus responsiveness | Profile staggered and event-driven approaches |
| Vision update frequency | Performance versus detection quality | Test worst-case visibility scenarios |
| Sound attenuation coefficients | Gameplay tuning | Build repeatable sound test scenes |
| Suspicion thresholds and decay | Gameplay tuning | Tune through playtesting |
| Weapon damage and accuracy | Combat balance | Tune through combat tests |
| Gadget quantities and replenishment | Mission balance | Set per mission and test alternate approaches |
| Save frequency | Reliability and performance | Choose after checkpoint serialization tests |
| Memory budget | Browser and hardware variation | Measure vertical slice on reference hardware |
| Rendering budgets | Scene complexity dependent | Establish budgets after first representative scene |
| UI framework and build tool | Implementation choice | Select based on maintainability and integration |

A decision log should record the selected value, rationale, evidence, and any resulting changes to acceptance criteria.

---

# 26. Definition of Done

A feature is complete only when:

- Its requirements are documented.
- Its simulation behaviour is implemented independently of presentation where applicable.
- Its success and failure states are defined.
- Its relevant acceptance criteria pass.
- Automated tests exist for critical logic.
- It has been tested in a representative browser build.
- It has no known blocker or critical defect.
- It is integrated with save, mission, and UI systems where relevant.
- Performance impact has been measured for performance-sensitive systems.
- Documentation and field manual content are updated where required.

A feature is not complete merely because it works in a developer-only scene or appears correct in a rendered screenshot.

---

# 27. Final Product Boundary

BLACK DOSSIER is a focused tactical stealth game.

The defining experience is a player controlling a squad of specialists through handcrafted Cold War missions, observing enemy behaviour, planning infiltration, exploiting the environment, and coordinating precise actions.

The initial release must prioritize the quality and reliability of this core loop over feature breadth.

The following are non-negotiable product boundaries:

- Preserve the classic real-time tactical stealth formula.
- Keep specialist operatives central.
- Keep patrol observation and timing central.
- Keep stealth and environmental awareness central.
- Keep squad control precise and readable.
- Keep missions handcrafted and objective-driven.
- Keep combat dangerous.
- Keep the initial release to three polished missions.
- Do not introduce RPG progression, conventional RTS systems, open-world structure, or unrelated genres.
- Validate high-risk technical systems before scaling content production.

**BLACK DOSSIER succeeds when the player feels that every successful infiltration was earned through observation, planning, and precise execution.**
