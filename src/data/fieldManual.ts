export interface ManualSection {
  id: string;
  title: string;
  code: string;
  summary: string;
  items: Array<{
    heading: string;
    detail: string;
    tip?: string;
  }>;
}

export const FIELD_MANUAL_SECTIONS: ManualSection[] = [
  {
    id: 'controls',
    title: 'Squad Controls & Commands',
    code: 'FM-01',
    summary: 'Real-time precision control of individual specialists or loose groups. No tactical pause — plan before committing.',
    items: [
      {
        heading: 'Split insertion',
        detail: 'Some missions drop the squad in several zones instead of together. The squad sheet shows each operative\'s drop letter; click it to send him somewhere else. In the mission the same letter sits on his portrait, and clicking his portrait, selecting him on the map or pressing his number key centres the camera on him. The zones are marked on the notebook map.',
      },
      {
        heading: 'Selection & Control Groups',
        detail: 'Left-click any operative on the map or in the portrait bar to select. Shift+Left-Click adds/removes. Drag a selection box on the ground to select multiple operatives. Keys 1–6 select deployed slots; Ctrl+1–6 saves a control group; Alt+1–6 recalls it; Tab cycles operatives.',
        tip: 'Press Ctrl+A to select all active operatives.',
      },
      {
        heading: 'Movement & Stances',
        detail: 'Left-click the ground to walk (quiet). Double-click to run (faster, louder footsteps). Press C or Space, or the backpack stance button, to lie down: a prone operative crawls slowly and silently, stays out of the far band of every vision cone and hides behind low cover such as sandbags, crates, barrels, bushes and snowdrifts. Prone operatives cannot run; a double-click just keeps them crawling.',
        tip: 'Bushes conceal a prone operative completely — standing up behind one gives you away.',
      },
      {
        heading: 'Contextual Actions & Expanded Menu',
        detail: 'Left-click bodies, doors, switches, vehicles, or objectives for the default action. To use a weapon, tool or gadget, pick it first (its hotkey or its backpack pocket): the cursor changes, and the next left-click on a target carries it out. Right-click puts the item away and restores the normal cursor. Alt+Left-Click opens the order card listing every valid interaction (Subdue, Knife, Loot, Carry, Restrain, Lockpick, Sabotage, Sync Action).',
      },
      {
        heading: 'Synchronized Actions (Key: Shift+S)',
        detail: 'Toggle Sync Mode (Shift+S or HUD button) and assign actions to 2 or more operatives. Each operative moves into range and holds until ALL assigned specialists report READY, then execute simultaneously. If any operative is incapacitated or blocked, the sync safely aborts with an explanation.',
      },
      {
        heading: 'Camera & Multi-Floor View',
        detail: 'Four isometric viewpoints. [ turns the map counter-clockwise and ] turns it clockwise, ninety degrees a tap, or use the turn buttons on the top bar. Pan with WASD, Arrow Keys, Middle-Mouse Drag, screen edges, or by clicking the notebook minimap (show or hide it with the MAP label on the top bar, or N). Zoom with the Mouse Wheel. Buildings cut away automatically when your operatives step inside; PageUp / PageDown force the upper or ground floor view and Home returns to automatic cutaway.',
      },
      {
        heading: 'Examine (Key: B)',
        detail: 'Press B (or the eye-glass button) and click an enemy to pin his vision cone, alert state and patrol notes on screen. Click empty ground to stop examining.',
      },
    ],
  },
  {
    id: 'stealth',
    title: 'Stealth, Vision, Sound & Evidence',
    code: 'FM-02',
    summary: 'Stealth is a deterministic simulation governed by light, occlusion, floor slabs, sound attenuation, and evidence.',
    items: [
      {
        heading: 'Enemy Vision Cones (Toggle: V)',
        detail: 'Press V to display exact raycast vision cones for all visible enemies. Each cone has two bands: the bright near band spots anyone, the pale far band only spots operatives who are standing. Dog handlers have a longer near band. Range shrinks in darkness and smoke; walls, rocks, trees and floor slabs block sight, while elevated watchtower snipers see the courtyards below.',
        tip: 'Pale band? Lie down and crawl. Bright band? Get out of it.',
      },
      {
        heading: 'Searchlights',
        detail: 'Watchtower searchlights sweep a lit pool back and forth on a fixed rhythm. An operative caught in the pool counts as standing for every guard looking that way: lying prone does not help inside the light. Time your crossing for the far end of the sweep, or cut the tower power to kill the beam.',
      },
      {
        heading: 'Continuous Suspicion & 5 Alert States',
        detail: 'Enemy awareness rises continuously from 0–100 across five states: Unaware → Suspicious → Investigating → Searching → Combat. Enemies never gain omniscient knowledge of your position — losing line of sight forces them to search your last known coordinates.',
      },
      {
        heading: 'Sound Propagation',
        detail: 'Running, doors, sabotage, gunshots, and explosions emit sound events attenuated by distance, walls, closed doors, and floor slabs. Enemies hear an approximate origin and investigate that sector rather than knowing your exact coordinates.',
      },
      {
        heading: 'Behaviour-Sensitive Disguises',
        detail: 'The Spy can don opposition uniforms to walk past regular guards. However, Officers and Dog Handlers see through disguises at medium/close range, and lying prone, sprinting, carrying bodies, or attacking immediately compromises the uniform.',
      },
      {
        heading: 'Bodies, Recovery & Evidence',
        detail: 'Unconscious enemies wake up unless restrained or sedated (choke ~75s, sedative ~195s). Carry bodies (Green Beret moves at full speed!) and hide them in bins, lockers, or hedgerows. Snow leaves temporary footprints and lethal takedowns leave blood — clean or conceal traces before patrols discover them.',
      },
    ],
  },
  {
    id: 'combat',
    title: 'Combat, Lethality & Health',
    code: 'FM-03',
    summary: 'Gunfights are short, loud, and lethal. A few shots can kill an operative.',
    items: [
      {
        heading: 'Drawing the Gun & Firing',
        detail: 'Every operative carries one gun. Click it in the rucksack holster (or press F) to draw it: the pointer becomes a crosshair and a red ring shows its reach. Each left-click fires one round at that spot from where the operative stands, at a guard or at any point on the map; he never walks while the gun is drawn. Right-click, F or the holster puts it away. Hover a guard to read your hit chance, the distance and how far the shot will be heard. Hit probability depends on weapon, distance, stance (prone steadies the aim), cover and suppression; a guard who strays into a shot aimed elsewhere is harder to hit.',
      },
      {
        heading: 'Noise of Gunfire',
        detail: 'A shot is heard out to the weapon’s noise radius (silenced weapons only a few metres): guards who hear it come to look where it came from, and a radio operator or officer who joins the search can raise the alarm. A round that misses strikes the ground or a wall with a crack that draws guards within about 6 m to that spot, so a silenced shot into the dirt is also a lure.',
      },
      {
        heading: 'Suppression & Reloading',
        detail: 'Weapons reload automatically when reserve ammunition is available (loot bodies or visit visible Resupply Crates). The Weapons Specialist’s LMG applies heavy Suppression, reducing enemy accuracy by 64%.',
      },
      {
        heading: 'Wounds & Medical Limits',
        detail: 'Heavy hits cause bleeding. The Medic can stabilize bleeding and restore partial HP over time, but CANNOT instantly restore 100% health and CANNOT revive dead operatives. If all operatives die, the mission fails.',
      },
    ],
  },
  {
    id: 'specialists',
    title: 'The Ten Specialist Roles',
    code: 'FM-04',
    summary: 'Deploy up to 6 operatives per mission from the 10-specialist roster. No leveling — every role is mission-ready.',
    items: [
      { heading: 'Green Beret (VANGUARD)', detail: 'Climbs marked wall/pipe routes, carries bodies at full speed, suppressed pistol, lures & smoke.' },
      { heading: 'Marine / Diver (NEPTUNE)', detail: 'Puts on the diving kit to swim. Without it he stays on shore. His inflatable boat is launched in the water; the squad boards it, and a shore click lands everyone. Silent harpoon and limpet charges.' },
      { heading: 'Sniper (LONGBOW)', detail: '34m precision rifle, automated Overwatch Cone, and long-range Ricochet Distraction Shot.' },
      { heading: 'Sapper (ANVIL)', detail: 'Plants timed C4 on mission targets, cuts perimeter wire fences, deploys non-lethal traps & proximity mines.' },
      { heading: 'Spy (MIRAGE)', detail: 'Behaviour-sensitive enemy disguises, Social Diversion to turn guards away, Welrod pistol & chloroform.' },
      { heading: 'Engineer (CIRCUIT)', detail: 'Silently lockpicks locked doors, sabotages generators, electrical panels, alarm consoles, and vehicles.' },
      { heading: 'Radio Operator (CIPHER)', detail: 'Intercepts enemy comms to reveal patrols, jams enemy radio escalation for 25s, broadcasts false orders.' },
      { heading: 'Medic (SCALPEL)', detail: 'Treats wounds & halts bleeding, carries long-duration sedatives and smoke cover.' },
      { heading: 'Weapons Specialist (HAMMER)', detail: 'Bren LMG for sustained fire, heavy enemy accuracy suppression, and armor-piercing bursts against vehicles.' },
      { heading: 'Recon Specialist (HAWKEYE)', detail: 'Binocular Recon Scan confirms uncertain map intel, deploys persistent Remote Cameras & through-wall Motion Sensors.' },
    ],
  },
  {
    id: 'enemies',
    title: 'Enemy Archetypes & Escalation',
    code: 'FM-05',
    summary: 'Study enemy uniforms and equipment before engaging.',
    items: [
      { heading: 'Regular Guard & Driver', detail: 'Follow predictable authored patrols. Drivers inspect sabotaged motor-pool vehicles.' },
      { heading: 'Security Officer', detail: 'Sees through Spy disguises at 9.5m, carries facility keys & intel, can call alarms via radio.' },
      { heading: 'Elite Soldier', detail: 'High HP, fast suspicion buildup, uses cover and actively flanks during combat.' },
      { heading: 'Watchtower Sniper', detail: 'Elevated 25m narrow sightline covering exterior yards. Neutralize or bypass via shadow/smoke.' },
      { heading: 'Radio Operator', detail: 'Channels a 2.8s broadcast to trigger a Facility Alarm & Reinforcements unless jammed, disabled, or neutralized.' },
      { heading: 'Technician & Dog Handler', detail: 'Technicians investigate tripped generators/lights. Dog Handlers have 1.5x hearing and detect close disguises.' },
      { heading: 'Civilians', detail: 'Non-combatants who either flee combat or report witnessed crimes/bodies to the nearest guard.' },
    ],
  },
  {
    id: 'missions',
    title: 'Objectives, Map, Checkpoints & Scoring',
    code: 'FM-06',
    summary: 'How mission progression, intelligence, and medals are evaluated.',
    items: [
      {
        heading: 'Primary vs Secondary Objectives',
        detail: 'All Primary Objectives must be completed before the Extraction Point activates. Secondary Objectives are optional and significantly increase your final mission score.',
      },
      {
        heading: '2D Tactical Map (Key: M)',
        detail: 'Available anytime (informational only). Supports multi-floor layers. Confirmed intel appears crisp; unconfirmed briefing estimates appear dashed in amber until verified by Recon Scan, Remote Camera, Comms Intercept, or recovered documents.',
      },
      {
        heading: 'Checkpoints & Scoring',
        detail: 'Checkpoints save automatically at insertion and upon completing each primary objective. Six weighted categories (Stealth, Objectives, Casualties, Time, Evidence, Intelligence) determine Bronze, Silver, and Gold medals. Campaign progress is saved locally in your browser (IndexedDB).',
      },
    ],
  },
];
