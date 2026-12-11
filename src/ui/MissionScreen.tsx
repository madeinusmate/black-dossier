import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { TacticalAudioEngine } from '../audio/audioEngine';
import { ABILITIES, getOperativeProfile } from '../data/roster';
import type { UserSettings } from '../persistence/saveStore';
import { assetUrl } from '../render/assets';
import { createTacticalSceneRenderer, type PickResult, type TacticalSceneRenderer, type ViewMode } from '../render/sceneRenderer';
import {
  createWorldFromMission,
  getDiagnostics,
  getHighestAlertState,
  restoreCheckpoint,
  stepWorld,
  type SquadDeploySpec,
} from '../sim/engine';
import { computeMissionResult } from '../sim/scoring';
import {
  assignControlGroup,
  cancelOperativeCommand,
  cancelSyncAction,
  issueGroupMoveCommand,
  issueOperativeCommand,
  recallControlGroup,
  selectOperatives,
  stageSyncAction,
  toggleStanceForSelected,
} from '../sim/squad';
import { computeShotHitChance } from '../sim/combat';
import { dist2D } from '../sim/math';
import {
  SIM_FIXED_DT,
  type EnemyState,
  type MissionDefinition,
  type MissionResult,
  type OperativeCommand,
  type OperativeState,
  type WorldState,
} from '../sim/types';
import { traceLineOfFire } from '../sim/vision';
import { cursorCss, itemCursorCss, type CursorKind } from './cursors';
import { ABILITY_ICON } from './hud/pxAssets';
import { Backpack } from './hud/Backpack';
import {
  EventToasts,
  HoverTag,
  IndexCardMenu,
  NotebookMinimap,
  RadioTeletype,
  type ContextAction,
  type ToastItem,
} from './hud/HudWidgets';
import { TopBar } from './hud/TopBar';
import { LoadingScreen } from './LoadingScreen';
import { PauseMenu } from './Overlays';
import { TacticalMapModal } from './TacticalMapModal';

interface MissionScreenProps {
  mission: MissionDefinition;
  squad: SquadDeploySpec[];
  settings: UserSettings;
  audio: TacticalAudioEngine;
  restoreCheckpointCounter: number;
  onMissionEnd: (result: MissionResult, hasCheckpoint: boolean) => void;
  onOpenManual: () => void;
  onOpenSettings: () => void;
  onExitToMenu: () => void;
}

interface ContextMenuState {
  x: number;
  y: number;
  title: string;
  actions: ContextAction[];
}

interface HoverInfo {
  title: string;
  subtitle: string;
  hint: string;
}

const MINIMAP_PREF_KEY = 'bd.showMinimap';
const DOUBLE_CLICK_MS = 320;

const readMinimapPref = (): boolean => {
  try {
    return window.localStorage.getItem(MINIMAP_PREF_KEY) === '1';
  } catch {
    return false;
  }
};

/** Hit odds, reach and noise for the lead's gun against one guard, as shown on the hover tag. */
const describeShot = (world: WorldState, shooter: OperativeState, target: EnemyState): string => {
  const w = shooter.weapon;
  const d = dist2D(shooter.pos.x, shooter.pos.z, target.pos.x, target.pos.z);
  const noise = w.suppressed ? 'silenced' : `heard ${w.noiseRadius} m away`;
  if (d > w.range) return `Out of range: ${Math.round(d)} m, the ${w.name} reaches ${w.range} m · ${noise}`;
  const trace = traceLineOfFire(world, shooter.pos.x, shooter.pos.z, shooter.floor, target.pos.x, target.pos.z, target.floor);
  if (trace.blockedBy !== 'none') return `No clear shot: ${trace.blockedBy} in the way · ${noise}`;
  const chance = computeShotHitChance(w, d, shooter.stance === 'prone', false, target.inCover, false);
  return `Left-click: fire · ${Math.round(chance * 100)}% to hit at ${Math.round(d)} m · ${noise}`;
};

const LOADING_TIPS = [
  'Watch a patrol through a full loop before you move.',
  'Crouched operatives are only spotted in the near band of a vision cone.',
  'Bodies left in the open will be found. Carry them into bins, lockers or hedges.',
  'Officers and dog handlers see through a disguise at close range.',
  'Cut the power and the floodlights die with it.',
  'A radio operator who finishes his call brings the whole garrison down on you.',
];

export const MissionScreen: React.FC<MissionScreenProps> = ({
  mission,
  squad,
  settings,
  audio,
  restoreCheckpointCounter,
  onMissionEnd,
  onOpenManual,
  onOpenSettings,
  onExitToMenu,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<TacticalSceneRenderer | null>(null);
  const worldRef = useRef<WorldState>(createWorldFromMission(mission, squad));
  const keysHeldRef = useRef<Set<string>>(new Set());
  const mousePosRef = useRef<{ x: number; y: number }>({ x: -1, y: -1 });
  const middleDragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({ active: false, lastX: 0, lastY: 0 });
  const lastClickRef = useRef<{ time: number; x: number; y: number; walked: boolean } | null>(null);

  // Edge scrolling must see the pointer over the HUD too: the top bar covers the top screen edge
  useEffect(() => {
    const onMove = (e: MouseEvent): void => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
    };
    const onLeave = (e: MouseEvent): void => {
      if (!e.relatedTarget) mousePosRef.current = { x: -1, y: -1 };
    };
    const onBlur = (): void => {
      mousePosRef.current = { x: -1, y: -1 };
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseout', onLeave);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseout', onLeave);
      window.removeEventListener('blur', onBlur);
    };
  }, []);
  const missionEndedRef = useRef(false);
  const sceneReadyRef = useRef(false);
  const toastSeqRef = useRef(0);

  const [loading, setLoading] = useState<{ step: string; fraction: number } | null>({ step: 'Briefing the squad', fraction: 0 });
  const [paused, setPaused] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showMinimap, setShowMinimap] = useState(readMinimapPref);
  useEffect(() => {
    try {
      window.localStorage.setItem(MINIMAP_PREF_KEY, showMinimap ? '1' : '0');
    } catch {
      // Storage can be unavailable (private mode); the toggle still works for this session
    }
  }, [showMinimap]);
  const [showCones, setShowCones] = useState(settings.showVisionConesDefault);
  const [showDiagnostics, setShowDiagnostics] = useState(settings.showDiagnostics);
  const [viewMode, setViewMode] = useState<ViewMode>('auto');
  const [activeAbilityId, setActiveAbilityId] = useState<string | null>(null);
  const [gunDrawn, setGunDrawn] = useState(false);
  const [syncMode, setSyncMode] = useState(false);
  const [examineMode, setExamineMode] = useState(false);
  const [examinedId, setExaminedId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [cursor, setCursor] = useState<CursorKind>('default');
  const [dragBox, setDragBox] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [tick, setTick] = useState(0);
  const [tip] = useState(() => LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)]!);

  const pausedRef = useRef(paused);
  pausedRef.current = paused || showMap;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const modesRef = useRef({ activeAbilityId, gunDrawn, syncMode, examineMode });
  modesRef.current = { activeAbilityId, gunDrawn, syncMode, examineMode };

  const bump = (): void => setTick((t) => (t + 1) % 1_000_000);

  const pushToast = useCallback((text: string, tone: ToastItem['tone']): void => {
    toastSeqRef.current += 1;
    const id = toastSeqRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone, ttl: 2.6 }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2600);
  }, []);

  const loadScene = useCallback(
    (world: WorldState): void => {
      const renderer = rendererRef.current;
      if (!renderer) return;
      sceneReadyRef.current = false;
      setLoading({ step: 'Briefing the squad', fraction: 0 });
      renderer
        .loadWorld(world, (p) => setLoading({ step: p.step, fraction: p.fraction }))
        .then(() => {
          if (rendererRef.current !== renderer) return;
          sceneReadyRef.current = true;
          setLoading(null);
          (window as unknown as { __BD_READY?: boolean }).__BD_READY = true;
          if (import.meta.env.DEV) {
            (window as unknown as { __BD_DEBUG?: unknown }).__BD_DEBUG = {
              focus: (x: number, z: number) => renderer.focusCameraOn(x, z),
              zoom: (delta: number) => renderer.zoomCamera(delta),
              examine: (id: string | null) => renderer.setExaminedEnemy(id),
              screen: (x: number, y: number, z: number) => renderer.worldToScreen(x, y, z),
              world: () => worldRef.current,
            };
          }
        });
    },
    [],
  );

  // Renderer lifetime + fixed-step simulation loop (PRD 18.3.1)
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const devPixelOverride = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('px') : null;
    const pixelArt =
      devPixelOverride === 'off' || devPixelOverride === 'classic' || devPixelOverride === 'chunky' ? devPixelOverride : settingsRef.current.pixelArt;
    const renderer = createTacticalSceneRenderer(settingsRef.current.graphicsQuality, pixelArt);
    rendererRef.current = renderer;
    renderer.mount(el);
    renderer.setShowVisionCones(showCones);
    loadScene(worldRef.current);
    audio.startMission(mission.weather);

    const onResize = (): void => renderer.resize();
    window.addEventListener('resize', onResize);

    let lastTime = performance.now();
    let accumulator = 0;
    let rafId = 0;
    let uiTimer = 0;

    const frame = (now: number): void => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const world = worldRef.current;

      if (sceneReadyRef.current && !pausedRef.current && world.status === 'active') {
        const panSpeed = 22 * dt;
        const held = keysHeldRef.current;
        if (held.has('KeyW') || held.has('ArrowUp')) renderer.panCamera(0, panSpeed);
        if ((held.has('KeyS') && !held.has('ShiftLeft')) || held.has('ArrowDown')) renderer.panCamera(0, -panSpeed);
        if (held.has('KeyA') || held.has('ArrowLeft')) renderer.panCamera(-panSpeed, 0);
        if (held.has('KeyD') || held.has('ArrowRight')) renderer.panCamera(panSpeed, 0);
        if (settingsRef.current.edgeScrolling && !middleDragRef.current.active && mousePosRef.current.x >= 0) {
          const { x, y } = mousePosRef.current;
          const m = 10;
          if (x < m) renderer.panCamera(-panSpeed, 0);
          else if (x > window.innerWidth - m) renderer.panCamera(panSpeed, 0);
          if (y < m) renderer.panCamera(0, panSpeed);
          else if (y > window.innerHeight - m) renderer.panCamera(0, -panSpeed);
        }

        accumulator += dt;
        let steps = 0;
        while (accumulator >= SIM_FIXED_DT && steps < 4) {
          stepWorld(world, SIM_FIXED_DT);
          const lead = world.operatives.find((o) => o.selected && o.alive) ?? world.operatives[0];
          audio.processSimEvents(world.events, lead?.pos ?? mission.insertionPoint.pos);
          for (const ev of world.events) {
            if (ev.type === 'objective' && ev.text?.startsWith('OBJECTIVE COMPLETE')) pushToast('Objective complete', 'green');
            else if (ev.type === 'objective' && (ev.text?.startsWith('NEW OBJECTIVE') || ev.text?.startsWith('OBJECTIVE UNLOCKED'))) pushToast('New orders received', 'ink');
            else if (ev.type === 'alarm') pushToast('Alarm raised', 'red');
            else if (ev.type === 'checkpoint' && ev.text?.startsWith('CHECKPOINT')) pushToast('Checkpoint saved', 'amber');
            else if (ev.type === 'death' && ev.text?.startsWith('OPERATIVE KIA')) pushToast(ev.text.replace('OPERATIVE KIA: ', '').split(' (')[0] + ' is down', 'red');
          }
          accumulator -= SIM_FIXED_DT;
          steps += 1;
        }
        audio.setAdaptiveMusicState(getHighestAlertState(world));

        if (world.status !== 'active' && !missionEndedRef.current) {
          missionEndedRef.current = true;
          onMissionEnd(computeMissionResult(world), Boolean(world.checkpoint));
        }
      } else {
        accumulator = 0;
      }

      renderer.syncWorld(world, dt);
      uiTimer += dt;
      if (uiTimer >= 0.1) {
        uiTimer = 0;
        bump();
      }
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      audio.stopMission();
      renderer.dispose();
      rendererRef.current = null;
      (window as unknown as { __BD_READY?: boolean }).__BD_READY = false;
    };
  }, [mission, squad]);

  useEffect(() => rendererRef.current?.setQuality(settings.graphicsQuality), [settings.graphicsQuality]);
  useEffect(() => {
    if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('px')) return;
    rendererRef.current?.setPixelArt(settings.pixelArt);
  }, [settings.pixelArt]);
  useEffect(() => rendererRef.current?.setShowVisionCones(showCones), [showCones]);
  useEffect(() => rendererRef.current?.setViewMode(viewMode), [viewMode]);
  useEffect(() => rendererRef.current?.setExaminedEnemy(examinedId), [examinedId]);
  useEffect(() => rendererRef.current?.setGunDrawn(gunDrawn), [gunDrawn]);

  useEffect(() => {
    if (restoreCheckpointCounter > 0) {
      missionEndedRef.current = false;
      if (restoreCheckpoint(worldRef.current)) {
        loadScene(worldRef.current);
        setPaused(false);
      }
    }
  }, [restoreCheckpointCounter, loadScene]);

  const getSelectedOps = useCallback(
    () => worldRef.current.operatives.filter((o) => o.selected && o.alive && !o.extracted),
    [],
  );

  const focusOperative = (id: string): void => {
    const op = worldRef.current.operatives.find((o) => o.id === id);
    if (op && op.alive) rendererRef.current?.focusCameraOn(op.pos.x, op.pos.z);
  };

  const buildContextMenu = (pick: PickResult, clientX: number, clientY: number): ContextMenuState | null => {
    const world = worldRef.current;
    const lead = getSelectedOps()[0];
    if (!lead) return null;
    const actions: ContextAction[] = [];
    let title = 'Orders';
    if (pick.kind === 'enemy' && pick.id) {
      const en = world.enemies.find((e) => e.id === pick.id);
      if (!en) return null;
      title = `${en.name} — ${en.bodyState}`;
      if (en.bodyState === 'alive') {
        actions.push({ label: 'Subdue (non-lethal)', cmd: { type: 'takedown', targetEnemyId: en.id, lethal: false }, highlight: true });
        actions.push({ label: 'Knife takedown', cmd: { type: 'takedown', targetEnemyId: en.id, lethal: true } });
        actions.push({ label: `Fire — ${lead.weapon.name}`, cmd: { type: 'fire_at', pos: { ...en.pos }, floor: en.floor, targetEnemyId: en.id } });
        const profile = getOperativeProfile(lead.role);
        for (const abId of profile.abilityIds) {
          const ab = ABILITIES[abId];
          if (ab && ab.targetKind === 'enemy' && ab.role !== 'all') {
            actions.push({ label: ab.name, cmd: { type: 'ability', abilityId: abId, targetEntityId: en.id } });
          }
        }
      } else {
        if (en.bodyState === 'unconscious' && !en.restrained) actions.push({ label: 'Tie up (no recovery)', cmd: { type: 'restrain', targetEnemyId: en.id }, highlight: true });
        if (!en.looted) actions.push({ label: `Search body (+${en.lootAmmo} rounds${en.intelId ? ', papers' : ''})`, cmd: { type: 'loot_body', targetEnemyId: en.id } });
        if (!lead.carryingBodyId) actions.push({ label: 'Pick up body', cmd: { type: 'carry_body', targetEnemyId: en.id } });
      }
    } else if (pick.kind === 'door' && pick.id) {
      const door = world.doors.find((d) => d.id === pick.id);
      if (!door) return null;
      title = `${door.name} — ${door.state}`;
      if (door.state === 'locked') {
        if (lead.role === 'engineer') actions.push({ label: 'Pick the lock', cmd: { type: 'door', doorId: door.id, action: 'lockpick' }, highlight: true });
        actions.push({ label: 'Try a captured key', cmd: { type: 'door', doorId: door.id, action: 'toggle' } });
      } else {
        actions.push({ label: door.state === 'open' ? 'Close door' : 'Open door', cmd: { type: 'door', doorId: door.id, action: 'toggle' }, highlight: true });
      }
    } else if (pick.kind === 'interactable' && pick.id) {
      const it = world.interactables.find((x) => x.id === pick.id);
      if (!it) return null;
      title = it.name;
      if (it.type === 'hiding_spot' && lead.carryingBodyId) actions.push({ label: 'Hide the body here', cmd: { type: 'hide_body', interactableId: it.id }, highlight: true });
      actions.push({ label: `Use: ${it.name}`, cmd: { type: 'interact', interactableId: it.id }, highlight: !lead.carryingBodyId });
      if ((it.type === 'radar_dish' || it.type === 'comms_tower' || it.type === 'fuel_tank') && lead.role === 'sapper') {
        actions.push({ label: 'Plant timed charge', cmd: { type: 'ability', abilityId: 'plant_c4', targetEntityId: it.id } });
      }
      if ((it.type === 'generator' || it.type === 'radio_console' || it.type === 'electric_panel' || it.type === 'alarm_panel') && lead.role === 'engineer') {
        actions.push({ label: 'Sabotage', cmd: { type: 'ability', abilityId: 'sabotage_tech', targetEntityId: it.id } });
      }
    } else if (pick.kind === 'vehicle' && pick.id) {
      const veh = world.vehicles.find((v) => v.id === pick.id);
      if (!veh) return null;
      title = veh.name;
      if (veh.type === 'inflatable_boat') {
        const riders = veh.occupantIds?.length ?? 0;
        title = `${veh.name} — ${riders}/6`;
        actions.push({ label: 'Board the boat', cmd: { type: 'vehicle', vehicleId: veh.id, action: 'board' }, highlight: true });
        if (lead.role === 'marine') actions.push({ label: 'Deflate and pack', cmd: { type: 'vehicle', vehicleId: veh.id, action: 'pack' } });
      } else {
        if (veh.drivable && veh.state === 'parked') actions.push({ label: 'Take the wheel', cmd: { type: 'vehicle', vehicleId: veh.id, action: 'drive' }, highlight: true });
        actions.push({ label: 'Sabotage engine', cmd: { type: 'vehicle', vehicleId: veh.id, action: 'sabotage' } });
      }
    } else if (pick.kind === 'evidence' && pick.id) {
      title = 'Evidence';
      actions.push({ label: 'Clean it up', cmd: { type: 'clean_evidence', evidenceId: pick.id }, highlight: true });
    } else {
      title = pick.floor === 0 ? 'Ground' : 'Upper floor';
      actions.push({ label: 'Walk here', cmd: { type: 'move', pos: pick.pos, floor: pick.floor, moveMode: 'walk' }, highlight: true });
      actions.push({ label: 'Run here (noisy)', cmd: { type: 'move', pos: pick.pos, floor: pick.floor, moveMode: 'run' } });
      if (lead.carryingBodyId) actions.push({ label: 'Put the body down', cmd: { type: 'drop_body', pos: pick.pos, floor: pick.floor } });
    }
    if (actions.length === 0) return null;
    return { x: clientX, y: clientY, title, actions };
  };

  // Commandos rules: a plain left-click walks or uses the obvious thing; hurting someone needs an armed weapon or tool
  const resolveDefaultCommand = (pick: PickResult): OperativeCommand | null => {
    const world = worldRef.current;
    const lead = getSelectedOps()[0];
    if (!lead) return null;
    const { activeAbilityId: abilityId, gunDrawn: gun } = modesRef.current;
    if (abilityId) {
      if (abilityId === 'deploy_boat' && pick.kind === 'vehicle' && pick.id) {
        const veh = world.vehicles.find((v) => v.id === pick.id);
        if (veh?.type === 'inflatable_boat') return { type: 'vehicle', vehicleId: veh.id, action: 'pack' };
      }
      return { type: 'ability', abilityId, targetEntityId: pick.id, targetPos: pick.pos, targetFloor: pick.floor };
    }
    // Gun drawn: every click is a shot at that spot, never a walk order
    if (gun) {
      const en = pick.kind === 'enemy' && pick.id ? world.enemies.find((e) => e.id === pick.id) : undefined;
      return { type: 'fire_at', pos: { ...pick.pos }, floor: pick.floor, targetEnemyId: en && en.bodyState !== 'dead' ? en.id : undefined };
    }
    if (pick.kind === 'enemy' && pick.id) {
      const en = world.enemies.find((e) => e.id === pick.id);
      if (!en) return null;
      if (en.bodyState === 'alive') return { type: 'move', pos: pick.pos, floor: pick.floor, moveMode: 'walk' };
      if (lead.carryingBodyId) return null;
      if (en.bodyState === 'unconscious' && !en.restrained) return { type: 'restrain', targetEnemyId: en.id };
      if (!en.looted) return { type: 'loot_body', targetEnemyId: en.id };
      return { type: 'carry_body', targetEnemyId: en.id };
    }
    if (pick.kind === 'door' && pick.id) {
      const door = world.doors.find((d) => d.id === pick.id);
      if (!door) return null;
      return { type: 'door', doorId: door.id, action: door.state === 'locked' && lead.role === 'engineer' ? 'lockpick' : 'toggle' };
    }
    if (pick.kind === 'interactable' && pick.id) {
      const it = world.interactables.find((x) => x.id === pick.id);
      if (it?.type === 'hiding_spot' && lead.carryingBodyId) return { type: 'hide_body', interactableId: it.id };
      return { type: 'interact', interactableId: pick.id };
    }
    if (pick.kind === 'vehicle' && pick.id) {
      const veh = world.vehicles.find((v) => v.id === pick.id);
      if (veh?.type === 'inflatable_boat') return { type: 'vehicle', vehicleId: pick.id, action: 'board' };
      return { type: 'vehicle', vehicleId: pick.id, action: 'sabotage' };
    }
    if (pick.kind === 'evidence' && pick.id) return { type: 'clean_evidence', evidenceId: pick.id };
    return { type: 'move', pos: pick.pos, floor: pick.floor, moveMode: 'walk' };
  };

  const issueCommand = (cmd: OperativeCommand, pick: PickResult): void => {
    const world = worldRef.current;
    const selected = getSelectedOps();
    const lead = selected[0];
    if (!lead) return;
    audio.playUi('click');
    if (modesRef.current.syncMode) {
      stageSyncAction(world, lead.id, cmd);
      rendererRef.current?.spawnMoveRipple(pick.pos, pick.floor, '#c084fc');
    } else if (cmd.type === 'move') {
      issueGroupMoveCommand(world, selected.map((o) => o.id), cmd.pos, cmd.floor, cmd.moveMode);
      rendererRef.current?.spawnMoveRipple(pick.pos, pick.floor, cmd.moveMode === 'run' ? '#f2d33a' : '#7ee08a');
    } else if (cmd.type === 'fire_at') {
      // Every selected operative fires his own weapon at the same spot; the gun stays drawn for the next shot
      selected.forEach((op) => issueOperativeCommand(world, op, cmd));
      rendererRef.current?.spawnMoveRipple(pick.pos, pick.floor, '#ff5a40');
    } else {
      issueOperativeCommand(world, lead, cmd);
      rendererRef.current?.spawnMoveRipple(pick.pos, pick.floor, '#7cc7ff');
    }
    if (cmd.type === 'ability') setActiveAbilityId(null);
    bump();
  };

  const handleOrder = (pick: PickResult, altKey: boolean, clientX: number, clientY: number): OperativeCommand | null => {
    if (getSelectedOps().length === 0) return null;
    if (altKey) {
      setContextMenu(buildContextMenu(pick, clientX, clientY));
      return null;
    }
    setContextMenu(null);
    const cmd = resolveDefaultCommand(pick);
    if (cmd) issueCommand(cmd, pick);
    return cmd;
  };

  /** Re-issues the last walk order as a run for everyone standing; prone operatives keep crawling. */
  const upgradeToRun = (pick: PickResult): void => {
    const world = worldRef.current;
    const runners = getSelectedOps().filter((o) => o.stance !== 'prone');
    if (runners.length === 0) return;
    issueGroupMoveCommand(world, runners.map((o) => o.id), pick.pos, pick.floor, 'run');
    rendererRef.current?.spawnMoveRipple(pick.pos, pick.floor, '#f2d33a');
    bump();
  };

  /** The holster (or F) draws the one gun the lead carries; drawing it puts any armed tool away. */
  const toggleGun = (): void => {
    if (getSelectedOps().length === 0) return;
    setGunDrawn((g) => !g);
    setActiveAbilityId(null);
    setExamineMode(false);
    audio.playUi('click');
  };

  /** Right-click: put the armed weapon, tool or gadget away, like Commandos. */
  const disarm = (): boolean => {
    const { activeAbilityId: abilityId, gunDrawn: fire, examineMode: examine, syncMode: sync } = modesRef.current;
    if (!abilityId && !fire && !examine && !sync) return false;
    setActiveAbilityId(null);
    setGunDrawn(false);
    setExamineMode(false);
    setSyncMode(false);
    setCursor('default');
    return true;
  };

  const describeHover = (pick: PickResult | null): { info: HoverInfo | null; cursor: CursorKind } => {
    const world = worldRef.current;
    const lead = getSelectedOps()[0];
    const { activeAbilityId: abilityId, gunDrawn: gun, examineMode: examine, syncMode: sync } = modesRef.current;
    if (!pick) return { info: null, cursor: 'forbidden' };
    if (abilityId) return { info: null, cursor: 'ability' };
    if (examine) return { info: null, cursor: pick.kind === 'enemy' ? 'examine' : 'default' };
    if (pick.kind === 'operative') return { info: null, cursor: 'default' };
    if (pick.kind === 'enemy' && pick.id) {
      const en = world.enemies.find((e) => e.id === pick.id);
      if (!en) return { info: null, cursor: 'default' };
      const alive = en.bodyState === 'alive';
      const status = alive
        ? `${en.archetype.replace(/_/g, ' ')} · ${en.alertState} · suspicion ${Math.round(en.suspicion)}%`
        : `${en.bodyState}${en.restrained ? ', tied up' : ''}${en.looted ? ', searched' : ''}`;
      if (gun && lead && en.bodyState !== 'dead') {
        return { info: { title: en.name, subtitle: status, hint: describeShot(world, lead, en) }, cursor: 'shoot' };
      }
      return {
        info: {
          title: `${en.name}`,
          subtitle: status,
          hint: alive ? 'Draw the gun (F or the holster) or a tool, then left-click · Alt+click: all options' : 'Left-click: tie up / search / carry',
        },
        cursor: !lead ? 'default' : alive ? (sync ? 'sync' : 'walk') : 'carry',
      };
    }
    if (gun && lead) return { info: null, cursor: 'shoot' };
    if (pick.kind === 'door' && pick.id) {
      const d = world.doors.find((x) => x.id === pick.id);
      return {
        info: d ? { title: d.name, subtitle: `Door is ${d.state}`, hint: d.state === 'locked' ? 'Engineer can pick it, or use a captured key' : 'Left-click to open or close' } : null,
        cursor: d?.state === 'locked' ? 'key' : 'interact',
      };
    }
    if (pick.kind === 'interactable' && pick.id) {
      const it = world.interactables.find((x) => x.id === pick.id);
      return {
        info: it ? { title: it.name, subtitle: it.description, hint: `Status: ${it.state} · Alt+click for specialist options` } : null,
        cursor: 'interact',
      };
    }
    if (pick.kind === 'vehicle' && pick.id) {
      const v = world.vehicles.find((x) => x.id === pick.id);
      if (v?.type === 'inflatable_boat') {
        const riders = v.occupantIds?.length ?? 0;
        return {
          info: {
            title: v.name,
            subtitle: `${riders}/6 aboard`,
            hint: 'Left-click to board. A move on the water steers it; a shore click lands everyone. The marine packs an empty boat.',
          },
          cursor: 'interact',
        };
      }
      return { info: v ? { title: v.name, subtitle: `Status: ${v.state}`, hint: 'Engineer or Sapper can sabotage it' } : null, cursor: 'interact' };
    }
    if (pick.kind === 'evidence') {
      return { info: { title: 'Evidence', subtitle: 'A patrol that finds this will start searching.', hint: 'Left-click to clean it up' }, cursor: 'interact' };
    }
    if (!lead) return { info: null, cursor: 'default' };
    return { info: null, cursor: sync ? 'sync' : 'walk' };
  };

  // Keyboard (PRD 8.1–8.5)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      keysHeldRef.current.add(e.code);
      const world = worldRef.current;
      if (e.code === 'Escape') {
        if (contextMenu) return setContextMenu(null);
        if (activeAbilityId || gunDrawn || examineMode) {
          setActiveAbilityId(null);
          setGunDrawn(false);
          setExamineMode(false);
          return;
        }
        if (showMap) return setShowMap(false);
        setPaused((p) => !p);
        return;
      }
      if (e.code === 'F9') {
        e.preventDefault();
        setShowDiagnostics((d) => !d);
        return;
      }
      if (pausedRef.current) return;
      if (e.code === 'KeyM') {
        setShowMap((m) => !m);
        return;
      }
      if (e.code === 'KeyN') {
        setShowMinimap((v) => !v);
        return;
      }
      if (!sceneReadyRef.current) return;
      if (e.code === 'KeyV') return setShowCones((v) => !v);
      if (e.code === 'KeyB') {
        setExamineMode((x) => !x);
        return;
      }
      if (e.code === 'KeyC' || e.code === 'Space') {
        e.preventDefault();
        toggleStanceForSelected(world);
        bump();
        return;
      }
      if (e.code === 'KeyF') {
        toggleGun();
        return;
      }
      if (e.code === 'KeyS' && e.shiftKey) {
        setSyncMode((s) => !s);
        return;
      }
      if (e.code === 'KeyA' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        selectOperatives(world, world.operatives.filter((o) => o.alive && !o.extracted).map((o) => o.id), false);
        bump();
        return;
      }
      if (e.code === 'KeyX') {
        getSelectedOps().forEach((o) => cancelOperativeCommand(o));
        cancelSyncAction(world);
        setActiveAbilityId(null);
        setGunDrawn(false);
        bump();
        return;
      }
      if (e.code === 'PageUp') return setViewMode(1);
      if (e.code === 'PageDown') return setViewMode(0);
      if (e.code === 'Home') return setViewMode('auto');
      if (e.code === 'Tab') {
        e.preventDefault();
        const alive = world.operatives.filter((o) => o.alive && !o.extracted);
        if (alive.length > 0) {
          const idx = alive.findIndex((o) => o.selected);
          const next = alive[(idx + 1) % alive.length]!;
          selectOperatives(world, [next.id], false);
          focusOperative(next.id);
          bump();
        }
        return;
      }
      if (e.code.startsWith('Digit')) {
        const num = Number(e.code.replace('Digit', ''));
        if (num >= 1 && num <= 6) {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            assignControlGroup(world, num);
            pushToast(`Group ${num} assigned`, 'ink');
          } else if (e.altKey) {
            e.preventDefault();
            recallControlGroup(world, num);
          } else {
            const op = world.operatives[num - 1];
            if (op && op.alive && !op.extracted) {
              selectOperatives(world, [op.id], e.shiftKey);
              if (!e.shiftKey) focusOperative(op.id);
            }
          }
          bump();
          return;
        }
      }
      const lead = getSelectedOps()[0];
      if (lead) {
        for (const abId of getOperativeProfile(lead.role).abilityIds) {
          const ab = ABILITIES[abId];
          if (ab && e.code === `Key${ab.hotkey}`) {
            if (ab.targetKind === 'self') {
              issueOperativeCommand(world, lead, { type: 'ability', abilityId: abId });
              bump();
            } else {
              setActiveAbilityId((prev) => (prev === abId ? null : abId));
              setGunDrawn(false);
            }
            return;
          }
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent): void => {
      keysHeldRef.current.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [activeAbilityId, gunDrawn, examineMode, contextMenu, showMap, getSelectedOps, pushToast]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>): void => {
    audio.unlock();
    if (paused || !sceneReadyRef.current) return;
    if (e.button === 1) {
      middleDragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
      return;
    }
    if (e.button !== 0) return;
    setContextMenu(null);
    // Orders resolve on release so a drag can still box-select
    setDragBox({ x1: e.clientX, y1: e.clientY, x2: e.clientX, y2: e.clientY });
  };

  /** One left click, Commandos style: armed item → use it; operative → select; otherwise walk / act. */
  const handleLeftClick = (clientX: number, clientY: number, shiftKey: boolean, altKey: boolean): void => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const pick = renderer.pickAtScreen(clientX, clientY, worldRef.current);
    const now = performance.now();
    const last = lastClickRef.current;
    const isDouble = last !== null && now - last.time < DOUBLE_CLICK_MS && Math.hypot(clientX - last.x, clientY - last.y) < 10;
    lastClickRef.current = { time: now, x: clientX, y: clientY, walked: false };

    if (modesRef.current.examineMode) {
      if (pick?.kind === 'enemy' && pick.id) setExaminedId((cur) => (cur === pick.id ? null : pick.id!));
      else setExaminedId(null);
      return;
    }
    if (!pick) return;
    const armed = Boolean(modesRef.current.activeAbilityId || modesRef.current.gunDrawn);
    // No friendly fire: a drawn gun still lets you pick up another man; tools may target allies
    if (!modesRef.current.activeAbilityId && pick.kind === 'operative' && pick.id) {
      selectOperatives(worldRef.current, [pick.id], shiftKey);
      if (isDouble) focusOperative(pick.id);
      audio.playUi('click');
      bump();
      return;
    }
    if (!armed && isDouble && last?.walked) {
      upgradeToRun(pick);
      lastClickRef.current = null;
      return;
    }
    const cmd = handleOrder(pick, altKey, clientX, clientY);
    if (cmd?.type === 'move' && cmd.moveMode === 'walk' && lastClickRef.current) lastClickRef.current.walked = true;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    const renderer = rendererRef.current;
    if (middleDragRef.current.active && renderer) {
      const dx = (e.clientX - middleDragRef.current.lastX) * 0.05;
      const dy = (e.clientY - middleDragRef.current.lastY) * 0.05;
      middleDragRef.current.lastX = e.clientX;
      middleDragRef.current.lastY = e.clientY;
      renderer.panCamera(-dx, dy);
      return;
    }
    if (dragBox) {
      setDragBox((b) => (b ? { ...b, x2: e.clientX, y2: e.clientY } : null));
      return;
    }
    if (!renderer || !sceneReadyRef.current || pausedRef.current) return;
    const pick = renderer.pickAtScreen(e.clientX, e.clientY, worldRef.current);
    const described = describeHover(pick);
    setCursor(described.cursor);
    renderer.setHoverTarget(pick && pick.kind !== 'ground' && pick.kind !== 'operative' ? pick.id ?? null : null);
    setHover(described.info);
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (e.button === 1) {
      middleDragRef.current.active = false;
      return;
    }
    if (e.button === 0 && dragBox && rendererRef.current) {
      const dragged = Math.hypot(dragBox.x2 - dragBox.x1, dragBox.y2 - dragBox.y1) > 8;
      const armed = Boolean(activeAbilityId || gunDrawn || examineMode);
      if (dragged && !armed) {
        const ids = rendererRef.current.getOperativesInScreenRect(dragBox.x1, dragBox.y1, dragBox.x2, dragBox.y2, worldRef.current);
        if (ids.length > 0) {
          selectOperatives(worldRef.current, ids, e.shiftKey);
          audio.playUi('click');
          bump();
        }
      } else if (!paused && sceneReadyRef.current) {
        handleLeftClick(e.clientX, e.clientY, e.shiftKey, e.altKey);
      }
      setDragBox(null);
    }
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>): void => {
    e.preventDefault();
    audio.unlock();
    if (contextMenu) {
      setContextMenu(null);
      return;
    }
    if (disarm()) audio.playUi('click');
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>): void => {
    rendererRef.current?.zoomCamera(e.deltaY > 0 ? 1.4 : -1.4);
  };

  const restartMission = (): void => {
    missionEndedRef.current = false;
    worldRef.current = createWorldFromMission(mission, squad);
    loadScene(worldRef.current);
    setPaused(false);
  };

  const restoreFromCheckpoint = (): void => {
    missionEndedRef.current = false;
    if (restoreCheckpoint(worldRef.current)) {
      loadScene(worldRef.current);
      setPaused(false);
    }
  };

  const world = worldRef.current;
  const selected = getSelectedOps();
  const lead = selected[0] ?? null;
  const leadId = lead?.id ?? null;
  useEffect(() => {
    // Nobody left holding the gun (deselected, killed or extracted): holster it
    if (!leadId) setGunDrawn(false);
  }, [leadId]);
  const diag = showDiagnostics ? getDiagnostics(world) : null;
  const metrics = showDiagnostics ? rendererRef.current?.getRenderMetrics() : null;
  const viewport = rendererRef.current?.getViewportGroundQuad() ?? null;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#0c0907' }}>
      <div
        ref={mountRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => setHover(null)}
        onContextMenu={handleContextMenu}
        onWheel={handleWheel}
        style={{
          position: 'absolute',
          inset: 0,
          cursor: activeAbilityId ? itemCursorCss(ABILITY_ICON[activeAbilityId] ?? 'gear') : cursorCss(cursor),
        }}
      />
      <div className="bd-vignette" style={{ zIndex: 2 }} />

      {dragBox && (
        <div
          style={{
            position: 'fixed',
            left: Math.min(dragBox.x1, dragBox.x2),
            top: Math.min(dragBox.y1, dragBox.y2),
            width: Math.abs(dragBox.x2 - dragBox.x1),
            height: Math.abs(dragBox.y2 - dragBox.y1),
            border: '2px dashed #ffd84a',
            outline: '2px solid rgba(20, 12, 4, 0.7)',
            background: 'repeating-linear-gradient(45deg, rgba(255, 216, 74, 0.1) 0 4px, transparent 4px 8px)',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        />
      )}

      {!loading && (
        <>
          <TopBar
            world={world}
            highestAlert={getHighestAlertState(world)}
            showCones={showCones}
            examineMode={examineMode}
            syncMode={syncMode}
            viewMode={viewMode}
            onSelectOperative={(id, additive) => {
              selectOperatives(world, [id], additive);
              audio.playUi('click');
              bump();
            }}
            onFocusOperative={focusOperative}
            onToggleCones={() => setShowCones((v) => !v)}
            onToggleExamine={() => setExamineMode((x) => !x)}
            onToggleSync={() => setSyncMode((s) => !s)}
            onCycleView={() => setViewMode((m) => (m === 'auto' ? 0 : m === 0 ? 1 : 'auto'))}
            onOpenMap={() => setShowMap(true)}
            showMinimap={showMinimap}
            onToggleMinimap={() => {
              setShowMinimap((v) => !v);
              audio.playUi('click');
            }}
            onOpenManual={onOpenManual}
            onPause={() => setPaused(true)}
          />
          {showMinimap && (
            <NotebookMinimap
              world={world}
              tick={tick}
              floor={lead?.floor ?? 0}
              viewport={viewport}
              onNavigate={(x, z) => rendererRef.current?.focusCameraOn(x, z)}
              onOpenFull={() => setShowMap(true)}
            />
          )}
          <RadioTeletype messages={world.radioLog} />
          <Backpack
            lead={lead}
            selectedCount={selected.length}
            activeAbilityId={activeAbilityId}
            gunDrawn={gunDrawn}
            onToggleGun={toggleGun}
            syncMode={syncMode}
            onAbility={(abId) => {
              if (!lead) return;
              const ab = ABILITIES[abId];
              if (!ab) return;
              audio.playUi('click');
              if (ab.targetKind === 'self') {
                issueOperativeCommand(world, lead, { type: 'ability', abilityId: abId });
                bump();
              } else {
                setActiveAbilityId((prev) => (prev === abId ? null : abId));
                setGunDrawn(false);
              }
            }}
            onToggleStance={() => {
              toggleStanceForSelected(world);
              bump();
            }}
            onToggleSync={() => setSyncMode((s) => !s)}
            onCancel={() => {
              selected.forEach((o) => cancelOperativeCommand(o));
              cancelSyncAction(world);
              setActiveAbilityId(null);
              setGunDrawn(false);
              bump();
            }}
          />
          {lead?.lastFeedback && (
            <div className="px-paper hud-whisper" style={{ position: 'fixed', bottom: 72, right: 12, zIndex: 31 }}>
              <span className="px-label" style={{ color: '#8a1c12' }}>{lead.codename}: </span>
              <span>{lead.lastFeedback}</span>
            </div>
          )}
        </>
      )}

      {(activeAbilityId || gunDrawn || syncMode || examineMode || world.syncPlan) && !loading && (
        <div
          className="px-paper hud-slip"
          style={{
            position: 'fixed',
            top: 'calc(62 * var(--px))',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 32,
          }}
        >
          {activeAbilityId && <span>Targeting <strong>{ABILITIES[activeAbilityId]?.name}</strong> — pick a target (Esc cancels)</span>}
          {gunDrawn && lead && (
            <span>
              <strong>{lead.weapon.name}</strong> drawn — left-click anywhere to fire ({lead.weapon.range} m reach,{' '}
              {lead.weapon.suppressed ? 'silenced' : `heard ${lead.weapon.noiseRadius} m away`}) · right-click holsters
            </span>
          )}
          {examineMode && <span>Examine — click a guard to pin his field of view</span>}
          {(syncMode || world.syncPlan) && (
            <span>
              Synchronised action: {world.syncPlan ? `${world.syncPlan.slots.filter((s) => s.ready).length}/${world.syncPlan.slots.length} ready` : 'give each operative an order'}
            </span>
          )}
          {world.syncPlan && (
            <button
              type="button"
              className="px-btn danger"
              style={{ height: 28, padding: '0 10px' }}
              onClick={() => {
                cancelSyncAction(world);
                setSyncMode(false);
                bump();
              }}
            >
              ABORT
            </button>
          )}
        </div>
      )}

      {!loading &&
        world.objectives.filter((o) => o.kind === 'primary' && o.type !== 'extract').every((o) => o.status === 'completed') && (
          <div className="px-paper hud-extract" style={{ position: 'fixed', top: 'calc(78 * var(--px))', left: '50%', transform: 'translateX(-50%)', zIndex: 31 }}>
            <span className="px-blink" style={{ animationDuration: '1.6s' }}>
              All objectives met — get the squad to the extraction point
            </span>
          </div>
        )}

      <EventToasts toasts={toasts} />
      {hover && !contextMenu && <HoverTag {...hover} />}
      {contextMenu && (
        <IndexCardMenu
          {...contextMenu}
          onChoose={(a) => {
            const fakePick: PickResult = { kind: 'ground', pos: 'pos' in a.cmd && a.cmd.pos ? a.cmd.pos : getSelectedOps()[0]?.pos ?? { x: 0, y: 0, z: 0 }, floor: 'floor' in a.cmd && a.cmd.floor !== undefined ? a.cmd.floor : 0 };
            issueCommand(a.cmd, fakePick);
            setContextMenu(null);
          }}
        />
      )}

      {showDiagnostics && diag && !loading && (
        <div
          className="bd-type"
          style={{
            position: 'fixed',
            left: 16,
            top: 92,
            width: 330,
            maxHeight: '48vh',
            overflowY: 'auto',
            padding: 10,
            fontSize: 11,
            zIndex: 33,
            background: 'rgba(8, 14, 10, 0.9)',
            color: '#9ef08f',
            border: '1px solid #2f6b38',
          }}
        >
          <div>DEV DIAGNOSTICS (F9)</div>
          <div>FPS {metrics?.fps ?? 0} · draws {metrics?.drawCalls ?? 0} · tris {metrics?.triangles ?? 0}</div>
          <div>tick {diag.tick} @30Hz · step {diag.lastStepMs.toFixed(2)}ms</div>
          <div>paths/tick {diag.pathRequestsThisTick} · LoS/tick {diag.visionChecksThisTick} · evidence {diag.evidenceCount}</div>
          <div style={{ marginTop: 6, color: '#f2d070' }}>AI STATE INSPECTOR</div>
          {world.enemies.slice(0, 14).map((en) => (
            <div key={en.id} style={{ color: en.bodyState === 'alive' ? '#cfe8d2' : '#5a6a5c' }}>
              {en.name.slice(0, 16)}: {en.bodyState === 'alive' ? en.alertState : en.bodyState} ({Math.round(en.suspicion)}) — {en.alertReason}
            </div>
          ))}
        </div>
      )}

      {showMap && <TacticalMapModal world={world} initialFloor={lead?.floor ?? 0} onClose={() => setShowMap(false)} />}

      {paused && (
        <PauseMenu
          codeName={mission.codeName}
          title={mission.title}
          location={mission.location}
          year={mission.year}
          illustration={mission.art.illustration}
          checkpointLabel={world.checkpoint?.label ?? null}
          onResume={() => setPaused(false)}
          onRestore={restoreFromCheckpoint}
          onRestart={restartMission}
          onOpenSettings={onOpenSettings}
          onOpenManual={onOpenManual}
          onAbort={onExitToMenu}
          onUiSound={(kind) => audio.playUi(kind)}
        />
      )}

      {loading && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 80 }}>
          <LoadingScreen
            title={mission.codeName}
            subtitle={`${mission.title} — ${mission.location}`}
            progress={{ loaded: Math.round(loading.fraction * 100), total: 100, label: loading.step }}
            error={null}
            illustration={assetUrl(mission.art.illustration)}
            tip={tip}
          />
        </div>
      )}
    </div>
  );
};
