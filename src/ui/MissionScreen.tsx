import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { TacticalAudioEngine } from '../audio/audioEngine';
import { createEventCursor } from '../audio/cues';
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
import { beginAbilityExecution } from '../sim/abilities';
import { dropBeside } from '../sim/bodyActions';
import {
  assignControlGroup,
  cancelOperativeCommand,
  cancelSyncAction,
  issueGroupMoveCommand,
  issueOperativeCommand,
  previewMovePath,
  recallControlGroup,
  releaseSingleSync,
  selectOperatives,
  stageSyncAction,
  toggleStanceForSelected,
} from '../sim/squad';
import { computeShotHitChance } from '../sim/combat';
import { dist2D } from '../sim/math';
import { floorChangeAt } from '../sim/navigation';
import {
  FLOOR_HEIGHT,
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
  overlayOpen: boolean;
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
  pick: PickResult;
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
  'Press P to plan. Give orders while time is stopped, then press P to resume.',
  'Click a body to lift it. Press J to put it down, or click a hiding place.',
  'Officers and dog handlers see through a disguise at close range.',
  'Ctrl or Cmd + click adds a waypoint. Hold Shift to run the next leg.',
  'A radio operator who finishes his call brings the whole garrison down on you.',
];

export const MissionScreen: React.FC<MissionScreenProps> = ({
  overlayOpen,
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
  const [initialWorld] = useState(() => createWorldFromMission(mission, squad));
  const worldRef = useRef(initialWorld);
  const keysHeldRef = useRef<Set<string>>(new Set());
  const mousePosRef = useRef<{ x: number; y: number }>({ x: -1, y: -1 });
  const routePreviewKey = useRef('');
  const routePreviewAt = useRef(0);
  const middleDragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({ active: false, lastX: 0, lastY: 0 });
  const lastClickRef = useRef<{ time: number; x: number; y: number; walked: boolean; selected?: boolean } | null>(null);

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
      keysHeldRef.current.clear();
      middleDragRef.current.active = false;
      lastClickRef.current = null;
      setDragBox(null);
      setHover(null);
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
  const onMissionEndRef = useRef(onMissionEnd);
  onMissionEndRef.current = onMissionEnd;
  const sceneReadyRef = useRef(false);
  const toastSeqRef = useRef(0);

  const [loading, setLoading] = useState<{ step: string; fraction: number } | null>({ step: 'Briefing the squad', fraction: 0 });
  const [paused, setPaused] = useState(false);
  const [planning, setPlanning] = useState(false);
  const planningRef = useRef(false);
  planningRef.current = planning;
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
  const [viewQuarter, setViewQuarter] = useState(0);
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
  pausedRef.current = paused || showMap || overlayOpen;
  useEffect(() => {
    if (showMap || paused) audio.playUi('paper');
  }, [audio, showMap, paused]);
  useEffect(() => {
    if (!paused && !showMap && !overlayOpen && !loading) return;
    keysHeldRef.current.clear();
    middleDragRef.current.active = false;
    lastClickRef.current = null;
    setDragBox(null);
    setContextMenu(null);
    setHover(null);
    rendererRef.current?.setHoverTarget(null);
  }, [paused, showMap, overlayOpen, loading]);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const modesRef = useRef({ activeAbilityId, gunDrawn, syncMode, examineMode, contextMenu });
  modesRef.current = { activeAbilityId, gunDrawn, syncMode, examineMode, contextMenu };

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
      audio.startMission(world.missionDef.weather);
      setPlanning(false);
      setActiveAbilityId(null);
      setGunDrawn(false);
      setExamineMode(false);
      setExaminedId(null);
      setSyncMode(Boolean(world.syncPlan));
      setToasts([]);
      setCursor('default');
      setViewMode('auto');
      setViewQuarter(0);
      setLoading({ step: 'Briefing the squad', fraction: 0 });
      renderer
        .loadWorld(world, (p) => setLoading({ step: p.step, fraction: p.fraction }))
        .then(() => {
          if (rendererRef.current !== renderer || worldRef.current !== world) return;
          sceneReadyRef.current = true;
          if (world.tick === 0) audio.playUi('radio');
          setLoading(null);
          (window as unknown as { __BD_READY?: boolean }).__BD_READY = true;
          if (import.meta.env.DEV) {
            (window as unknown as { __BD_DEBUG?: unknown }).__BD_DEBUG = {
              focus: (x: number, z: number) => renderer.focusCameraOn(x, z),
              zoom: (delta: number) => renderer.zoomCamera(delta),
              examine: (id: string | null) => renderer.setExaminedEnemy(id),
              screen: (x: number, y: number, z: number) => renderer.worldToScreen(x, y, z),
              pick: (x: number, y: number) => {
                const hit = renderer.pickAtScreen(x, y, worldRef.current);
                return hit ? { kind: hit.kind, id: hit.id, x: hit.pos.x, z: hit.pos.z, floor: hit.floor } : null;
              },
              previewCount: () => renderer.getRoutePreviewCount(),
              throwAt: (x: number, z: number, kind: 'lure' | 'smoke' = 'lure') => {
                const world = worldRef.current;
                const op = world.operatives.find((o) => o.selected && o.alive && !o.extracted)
                  ?? world.operatives.find((o) => o.alive && !o.extracted);
                if (!op) return false;
                return beginAbilityExecution(world, op, kind === 'smoke' ? 'deploy_smoke' : 'throw_lure', undefined, { x, y: 0, z }, op.floor);
              },
              world: () => worldRef.current,
              order: (x: number, z: number, mode: 'walk' | 'run' = 'walk', codename?: string) => {
                const world = worldRef.current;
                const named = codename ? world.operatives.filter((o) => o.codename === codename && o.alive && !o.extracted) : [];
                const selected = world.operatives.filter((o) => o.selected && o.alive && !o.extracted);
                const ids = (named.length > 0 ? named : selected.length > 0 ? selected : world.operatives.filter((o) => o.alive && !o.extracted)).map((o) => o.id);
                issueGroupMoveCommand(world, ids, { x, y: 0, z }, 0, mode);
              },
              stance: () => toggleStanceForSelected(worldRef.current),
              sight: (codename: string, enemyId: string) => {
                const world = worldRef.current;
                const op = world.operatives.find((o) => o.codename === codename);
                const enemy = world.enemies.find((e) => e.id === enemyId);
                if (!op || !enemy) return null;
                const dist = Math.hypot(op.pos.x - enemy.pos.x, op.pos.z - enemy.pos.z);
                const trace = traceLineOfFire(world, op.pos.x, op.pos.z, op.floor, enemy.pos.x, enemy.pos.z, enemy.floor);
                return {
                  dist, blocked: trace.blockedBy, range: op.weapon.range, alive: op.alive,
                  hp: enemy.hp, body: enemy.bodyState,
                  x: op.pos.x, z: op.pos.z, ex: enemy.pos.x, ez: enemy.pos.z,
                };
              },
              nest: (enemyId: string) => {
                const world = worldRef.current;
                const enemy = world.enemies.find((e) => e.id === enemyId);
                if (!enemy) return [];
                const spots: string[] = [];
                for (let i = 0; i < 16; i++) {
                  const angle = (i / 16) * Math.PI * 2;
                  const x = enemy.pos.x + Math.cos(angle) * 10;
                  const z = enemy.pos.z + Math.sin(angle) * 10;
                  const trace = traceLineOfFire(world, x, z, enemy.floor, enemy.pos.x, enemy.pos.z, enemy.floor);
                  if (trace.blockedBy === 'none') spots.push(`${x.toFixed(1)},${z.toFixed(1)}`);
                }
                return spots;
              },
              probe: (enemyId: string) => {
                const world = worldRef.current;
                const enemy = world.enemies.find((e) => e.id === enemyId);
                const op = world.operatives.find((o) => o.selected && o.alive) ?? world.operatives.find((o) => o.alive);
                if (!enemy || !op) return [];
                const dx = enemy.pos.x - op.pos.x;
                const dz = enemy.pos.z - op.pos.z;
                const dist = Math.hypot(dx, dz) || 1;
                const lines: string[] = [];
                for (const stop of [6, 10, 14, 20, 28]) {
                  if (stop >= dist) continue;
                  const travel = (dist - stop) / dist;
                  const x = op.pos.x + dx * travel;
                  const z = op.pos.z + dz * travel;
                  const trace = traceLineOfFire(world, x, z, op.floor, enemy.pos.x, enemy.pos.z, enemy.floor);
                  lines.push(`${stop}m away @${x.toFixed(0)},${z.toFixed(0)} ${trace.blockedBy}`);
                }
                return lines;
              },
              lanes: () => {
                const world = worldRef.current;
                const lines: string[] = [];
                for (const op of world.operatives) {
                  if (!op.alive || op.extracted) continue;
                  for (const enemy of world.enemies) {
                    if (enemy.bodyState !== 'alive' || enemy.floor !== op.floor) continue;
                    const dist = Math.hypot(op.pos.x - enemy.pos.x, op.pos.z - enemy.pos.z);
                    if (dist > op.weapon.range + 0.4) continue;
                    const trace = traceLineOfFire(world, op.pos.x, op.pos.z, op.floor, enemy.pos.x, enemy.pos.z, enemy.floor);
                    if (trace.blockedBy === 'none') lines.push(`${op.codename} -> ${enemy.id} ${dist.toFixed(1)}m clear`);
                  }
                }
                return lines;
              },
              fire: (x: number, z: number, enemyId?: string) => {
                const world = worldRef.current;
                const target = enemyId ? world.enemies.find((e) => e.id === enemyId) : undefined;
                const aimX = target?.pos.x ?? x;
                const aimZ = target?.pos.z ?? z;
                const living = world.operatives.filter((o) => o.alive && !o.extracted);
                const reach = (op: (typeof living)[number]) => Math.hypot(op.pos.x - aimX, op.pos.z - aimZ);
                const inRange = living.filter((o) => o.weapon.range >= reach(o) + 0.4);
                const shooter = inRange.find((o) => o.selected)
                  ?? inRange.slice().sort((a, b) => b.weapon.range - a.weapon.range)[0]
                  ?? living.find((o) => o.selected)
                  ?? living[0];
                if (!shooter) return;
                issueOperativeCommand(world, shooter, {
                  type: 'fire_at',
                  pos: { x: aimX, y: 0, z: aimZ },
                  floor: target?.floor ?? shooter.floor,
                  targetEnemyId: target?.id,
                });
              },
            };
          }
        });
    },
    [audio],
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

    const pendingEvents = createEventCursor();
    const playPending = (world: WorldState, delay = 0): void => {
      const events = pendingEvents(world.events);
      if (!events) return;
      const { x, z } = renderer.getCameraTarget();
      const floor = renderer.getViewMode() === 'auto'
        ? world.operatives.find(op => op.selected && op.alive && !op.extracted)?.floor ?? 0
        : renderer.getViewFloor();
      audio.processSimEvents(events, { x, y: floor * FLOOR_HEIGHT, z, world, yaw: renderer.getViewYaw() }, delay);
    };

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

      if (world.status === 'active') {
        audio.setSnapshot(!sceneReadyRef.current || pausedRef.current ? 'paused' : planningRef.current ? 'planning' : 'live');
      }
      if (sceneReadyRef.current && !pausedRef.current && world.status === 'active') {
        const panSpeed = 22 * dt;
        const held = keysHeldRef.current;
        if (held.has('KeyW') || held.has('ArrowUp')) renderer.panCamera(0, panSpeed);
        if (held.has('KeyS') || held.has('ArrowDown')) renderer.panCamera(0, -panSpeed);
        if (held.has('KeyA') || held.has('ArrowLeft')) renderer.panCamera(-panSpeed, 0);
        if (held.has('KeyD') || held.has('ArrowRight')) renderer.panCamera(panSpeed, 0);
        if (settingsRef.current.edgeScrolling && !modesRef.current.contextMenu && !middleDragRef.current.active && mousePosRef.current.x >= 0) {
          const { x, y } = mousePosRef.current;
          const m = 10;
          if (x < m) renderer.panCamera(-panSpeed, 0);
          else if (x > window.innerWidth - m) renderer.panCamera(panSpeed, 0);
          if (y < m) renderer.panCamera(0, panSpeed);
          else if (y > window.innerHeight - m) renderer.panCamera(0, -panSpeed);
        }

        playPending(world);
        accumulator = planningRef.current ? 0 : accumulator + dt;
        let steps = 0;
        while (accumulator >= SIM_FIXED_DT && steps < 4 && world.status === 'active') {
          const staging = Boolean(world.syncPlan);
          stepWorld(world, SIM_FIXED_DT);
          if (staging && !world.syncPlan) {
            setSyncMode(false);
            const failure = world.events.find((event) => event.text?.startsWith('SYNC ABORTED'));
            pushToast(failure?.text ?? 'Orders released', failure ? 'red' : 'green');
          }
          playPending(world, steps * SIM_FIXED_DT);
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
        if (world.status === 'active') {
          audio.setAdaptiveMusicState(getHighestAlertState(world));
        } else if (!missionEndedRef.current) {
          missionEndedRef.current = true;
          audio.endMission(world.status === 'victory');
          onMissionEndRef.current(computeMissionResult(world), Boolean(world.checkpoint));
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
  }, [mission, squad, audio, loadScene, pushToast]);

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
    if (op && op.alive && !op.extracted) rendererRef.current?.focusCameraOn(op.pos.x, op.pos.z);
  };

  const selectAndFocus = (ids: string[], additive = false): void => {
    selectOperatives(worldRef.current, ids, additive);
    if (ids.length !== 1) return;
    const [id] = ids;
    if (id && worldRef.current.operatives.some((op) => op.id === id && op.selected)) {
      focusOperative(id);
    }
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
        if (lead.carryingBodyId) actions.push({ label: 'Put down carried body [J]', cmd: dropBeside(world, lead) });
        else {
          actions.push({ label: 'Pick up body', cmd: { type: 'carry_body', targetEnemyId: en.id }, highlight: true });
          if (en.bodyState === 'unconscious' && !en.restrained) actions.push({ label: 'Tie up (no recovery)', cmd: { type: 'restrain', targetEnemyId: en.id } });
          if (!en.looted) actions.push({ label: `Search body (+${en.lootAmmo} rounds${en.intelId ? ', papers' : ''})`, cmd: { type: 'loot_body', targetEnemyId: en.id } });
        }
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
      else actions.push({ label: `Use: ${it.name}`, cmd: { type: 'interact', interactableId: it.id }, highlight: true });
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
      if (lead.drivingVehicleId === veh.id || lead.aboardBoatId === veh.id) {
        actions.push({ label: lead.aboardBoatId ? 'Return to shore [J]' : 'Leave vehicle [J]', cmd: { type: 'vehicle', vehicleId: veh.id, action: 'exit' }, highlight: true });
      } else if (veh.type === 'inflatable_boat') {
        const riders = veh.occupantIds?.length ?? 0;
        title = `${veh.name} — ${riders}/6`;
        actions.push({ label: 'Board the boat', cmd: { type: 'vehicle', vehicleId: veh.id, action: 'board' }, highlight: true });
        if (lead.role === 'marine') actions.push({ label: 'Deflate and pack', cmd: { type: 'vehicle', vehicleId: veh.id, action: 'pack' } });
      } else {
        if (veh.drivable && veh.state === 'parked') actions.push({ label: 'Take the wheel', cmd: { type: 'vehicle', vehicleId: veh.id, action: 'drive' }, highlight: true });
        if (veh.state === 'parked' && (lead.role === 'engineer' || lead.role === 'sapper')) actions.push({ label: 'Sabotage engine', cmd: { type: 'vehicle', vehicleId: veh.id, action: 'sabotage' } });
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
    return { x: clientX, y: clientY, title, actions, pick };
  };

  // Commandos rules: a plain left-click walks or uses the obvious thing; hurting someone needs an armed weapon or tool
  const resolveDefaultCommand = (pick: PickResult, moveMode: 'walk' | 'run' = 'walk'): OperativeCommand | null => {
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
      if (en.bodyState === 'alive') return null;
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
      if (lead.drivingVehicleId === pick.id || lead.aboardBoatId === pick.id) return { type: 'vehicle', vehicleId: pick.id, action: 'exit' };
      if (veh?.type === 'inflatable_boat') return { type: 'vehicle', vehicleId: pick.id, action: 'board' };
      if (veh?.drivable && veh.state === 'parked') return { type: 'vehicle', vehicleId: pick.id, action: 'drive' };
      return { type: 'vehicle', vehicleId: pick.id, action: 'sabotage' };
    }
    if (pick.kind === 'evidence' && pick.id) return { type: 'clean_evidence', evidenceId: pick.id };
    return { type: 'move', pos: pick.pos, floor: pick.floor, moveMode };
  };

  const issueCommand = (cmd: OperativeCommand, pick: PickResult, append = false): boolean => {
    const world = worldRef.current;
    const selected = getSelectedOps();
    const lead = selected[0];
    if (!lead || pausedRef.current || !sceneReadyRef.current) return false;
    const staging = modesRef.current.syncMode;
    const mode = staging ? 'stage' : append ? 'append' : 'replace';
    let accepted: boolean;
    if (cmd.type === 'move') {
      accepted = issueGroupMoveCommand(world, selected.map((op) => op.id), cmd.pos, cmd.floor, cmd.moveMode, mode);
    } else if (staging) {
      accepted = stageSyncAction(world, lead.id, cmd);
    } else if (cmd.type === 'fire_at') {
      accepted = selected.map((op) => issueOperativeCommand(world, op, cmd)).some(Boolean);
    } else {
      accepted = issueOperativeCommand(world, lead, cmd);
    }
    const color = !accepted ? '#e45537' : staging ? '#e3bb74' : cmd.type === 'move'
      ? cmd.moveMode === 'run' && lead.stance !== 'prone' ? '#f2d33a' : '#7ee08a'
      : cmd.type === 'fire_at' ? '#ff5a40' : '#a6d2e2';
    rendererRef.current?.spawnMoveRipple(pick.pos, pick.floor, color);
    if (accepted) {
      audio.playUi('click');
      setActiveAbilityId(null);
    } else {
      audio.playUi('lock');
      if (!lead.lastFeedback) pushToast('Order unavailable', 'red');
    }
    bump();
    return accepted;
  };

  const handleOrder = (
    pick: PickResult,
    altKey: boolean,
    clientX: number,
    clientY: number,
    moveMode: 'walk' | 'run',
    append: boolean,
  ): OperativeCommand | null => {
    if (altKey) {
      setContextMenu(buildContextMenu(pick, clientX, clientY));
      return null;
    }
    setContextMenu(null);
    if (!modesRef.current.activeAbilityId && !modesRef.current.gunDrawn && pick.kind === 'enemy' &&
        worldRef.current.enemies.some((enemy) => enemy.id === pick.id && enemy.bodyState === 'alive')) {
      setExaminedId((current) => current === pick.id ? null : pick.id!);
      audio.playUi('click');
      return null;
    }
    const cmd = resolveDefaultCommand(pick, moveMode);
    return cmd && issueCommand(cmd, pick, append) ? cmd : null;
  };

  /** The holster (or F) draws the one gun the lead carries; drawing it puts any armed tool away. */
  const toggleGun = (): void => {
    if (getSelectedOps().length === 0) return;
    setGunDrawn((g) => !g);
    setActiveAbilityId(null);
    setExamineMode(false);
    audio.playUi('cloth');
  };

  /** Right-click: put the armed weapon, tool or gadget away, like Commandos. */
  const disarm = (): boolean => {
    const { activeAbilityId: abilityId, gunDrawn: fire, examineMode: examine, syncMode: sync } = modesRef.current;
    if (!abilityId && !fire && !examine && !sync && !worldRef.current.syncPlan) return false;
    cancelSyncAction(worldRef.current);
    setActiveAbilityId(null);
    setGunDrawn(false);
    setExamineMode(false);
    setSyncMode(false);
    setCursor('default');
    return true;
  };

  const toggleSync = (): void => {
    if (modesRef.current.syncMode || worldRef.current.syncPlan) disarm();
    else {
      setExamineMode(false);
      setSyncMode(true);
    }
    audio.playUi('type');
  };

  const toggleExamine = (): void => {
    setActiveAbilityId(null);
    setGunDrawn(false);
    setExamineMode((value) => !value);
    audio.playUi('click');
  };

  const stopSelected = (): void => {
    disarm();
    getSelectedOps().forEach((op) => {
      cancelOperativeCommand(op);
      op.lastFeedback = null;
      if (op.aboardBoatId) {
        const boat = worldRef.current.vehicles.find((item) => item.id === op.aboardBoatId);
        if (boat) {
          boat.path = [];
          boat.pathIndex = 0;
          boat.disembarkPos = null;
        }
      }
    });
    setContextMenu(null);
    lastClickRef.current = null;
    audio.playUi('click');
    bump();
  };

  const changeStance = (): void => {
    toggleStanceForSelected(worldRef.current);
    audio.playUi('cloth');
    bump();
  };

  const leaveOrDrop = (): void => {
    const lead = getSelectedOps()[0];
    if (!lead) return;
    const vehicleId = lead.drivingVehicleId ?? lead.aboardBoatId;
    if (!vehicleId && !lead.carryingBodyId) return;
    const order: OperativeCommand = vehicleId ? { type: 'vehicle', vehicleId, action: 'exit' } : dropBeside(worldRef.current, lead);
    issueCommand(order, { kind: 'ground', pos: order.type === 'drop_body' ? order.pos : lead.pos, floor: lead.floor });
  };

  const chooseAbility = (abilityId: string): void => {
    const lead = getSelectedOps()[0];
    const ability = ABILITIES[abilityId];
    if (!lead || !ability || !Object.hasOwn(lead.abilityCooldowns, abilityId)) return;
    const cooldown = lead.abilityCooldowns[abilityId] ?? 0;
    if (cooldown > 0) {
      audio.playUi('lock');
      return pushToast(`${ability.name} · ${Math.ceil(cooldown)}s remaining`, 'amber');
    }
    if (ability.defaultCharges !== null && (lead.abilityCharges[abilityId] ?? 0) <= 0 && abilityId !== 'deploy_boat') {
      audio.playUi('lock');
      return pushToast(`${ability.name} · empty`, 'amber');
    }
    setContextMenu(null);
    setGunDrawn(false);
    setExamineMode(false);
    if (ability.targetKind === 'self') {
      setActiveAbilityId(null);
      issueCommand({ type: 'ability', abilityId }, { kind: 'operative', id: lead.id, pos: lead.pos, floor: lead.floor });
    } else {
      setActiveAbilityId((previous) => previous === abilityId ? null : abilityId);
      audio.playUi('cloth');
    }
  };

  const describeHover = (pick: PickResult | null, hurry = false): { info: HoverInfo | null; cursor: CursorKind } => {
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
          hint: alive
          ? 'Click to pin or unpin · Right-click for orders'
          : lead?.carryingBodyId ? 'Press J to put down the carried body' : 'Click to lift · Right-click for more orders',
        },
        cursor: alive ? 'examine' : !lead || lead.carryingBodyId ? 'forbidden' : 'carry',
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
      if (it?.type === 'hiding_spot') {
        const full = it.hiddenBodyIds.length >= it.capacity;
        return { info: { title: it.name, subtitle: `${it.hiddenBodyIds.length} / ${it.capacity} occupied`,
          hint: full ? 'No room left' : lead?.carryingBodyId ? 'Click to stow the carried body' : 'Bring a body here' }, cursor: full ? 'forbidden' : 'carry' };
      }
      return {
        info: it ? { title: it.name, subtitle: it.description, hint: `Status: ${it.state} · Alt+click for specialist options` } : null,
        cursor: 'interact',
      };
    }
    if (pick.kind === 'vehicle' && pick.id) {
      const v = world.vehicles.find((x) => x.id === pick.id);
      if (v && (v.id === lead?.drivingVehicleId || v.id === lead?.aboardBoatId)) {
        return { info: { title: v.name, subtitle: 'Aboard', hint: `Click or press J to ${lead.aboardBoatId ? 'land' : 'exit'}` }, cursor: 'interact' };
      }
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
      return { info: v ? { title: v.name, subtitle: `Status: ${v.state}`, hint: v.drivable && v.state === 'parked' ? 'Click to drive · J to exit' : 'Right-click for vehicle orders' } : null, cursor: 'interact' };
    }
    if (pick.kind === 'evidence') {
      return { info: { title: 'Evidence', subtitle: 'A patrol that finds this will start searching.', hint: 'Left-click to clean it up' }, cursor: 'interact' };
    }
    if (!lead) return { info: null, cursor: 'default' };
    if (pick.kind === 'ground' && pick.floor !== lead.floor) {
      const change = floorChangeAt(world, pick.pos.x, pick.pos.z, pick.floor, lead.role, 0.8);
      if (change) {
        return {
          info: {
            title: change.link.label,
            subtitle: pick.floor > lead.floor ? 'Upstairs' : 'Downstairs',
            hint: 'Click to take it',
          },
          cursor: sync ? 'sync' : hurry && lead.stance !== 'prone' ? 'run' : 'walk',
        };
      }
    }
    if (pick.kind === 'ground' && pick.floor === lead.floor) {
      const change = floorChangeAt(world, pick.pos.x, pick.pos.z, lead.floor, lead.role, 1.8);
      if (change && !change.allowed) {
        return {
          info: {
            title: change.link.label,
            subtitle: 'Not this operative',
            hint: 'Only a Green Beret or Recon can climb this.',
          },
          cursor: 'forbidden',
        };
      }
    }
    return { info: null, cursor: sync ? 'sync' : hurry && lead.stance !== 'prone' ? 'run' : 'walk' };
  };

  // Keyboard (PRD 8.1–8.5)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (overlayOpen || !sceneReadyRef.current || e.defaultPrevented) return;
      if (e.repeat) {
        if (e.code === 'Space' || e.code === 'Tab') e.preventDefault();
        return;
      }
      const world = worldRef.current;
      if (showMap) {
        if (e.code === 'Escape' || e.code === 'KeyM') setShowMap(false);
        return;
      }
      if (e.code === 'Escape') {
        if (paused) return setPaused(false);
        if (contextMenu) return setContextMenu(null);
        if (disarm()) return;
        if (planning) return setPlanning(false);
        setPaused(true);
        return;
      }
      if (e.code === 'F9') {
        e.preventDefault();
        setShowDiagnostics((d) => !d);
        return;
      }
      if (pausedRef.current) return;
      if (contextMenu && !['ShiftLeft', 'ShiftRight', 'AltLeft', 'AltRight'].includes(e.code)) setContextMenu(null);
      if ((e.ctrlKey || e.metaKey) && e.code !== 'KeyA' && !e.code.startsWith('Digit')) return;
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !(e.code === 'KeyS' && e.shiftKey)) keysHeldRef.current.add(e.code);
      if (e.code === 'KeyP') return setPlanning((value) => !value);
      if (e.code === 'KeyJ') return leaveOrDrop();
      if (e.code === 'Enter' && releaseSingleSync(world)) {
        e.preventDefault();
        setSyncMode(false);
        bump();
        return;
      }
      if (e.code === 'KeyZ') {
        const lead = getSelectedOps()[0];
        if (lead) focusOperative(lead.id);
        return;
      }
      if (e.code === 'BracketLeft' || e.code === 'BracketRight') {
        e.preventDefault();
        const direction = e.code === 'BracketRight' ? 1 : -1;
        rendererRef.current?.rotateMap(direction);
        setViewQuarter((quarter) => (quarter + direction + 4) % 4);
        return;
      }
      if (e.code === 'KeyM') {
        setShowMap((m) => !m);
        return;
      }
      if (e.code === 'KeyN') {
        setShowMinimap((v) => !v);
        return;
      }
      if (e.code === 'KeyV') return setShowCones((v) => !v);
      if (e.code === 'KeyB') return toggleExamine();
      if (e.code === 'KeyC' || e.code === 'Space') {
        e.preventDefault();
        changeStance();
        return;
      }
      if (e.code === 'KeyF') {
        toggleGun();
        return;
      }
      if (e.code === 'KeyS' && e.shiftKey) return toggleSync();
      if (e.code === 'KeyA' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        selectOperatives(world, world.operatives.filter((o) => o.alive && !o.extracted).map((o) => o.id), false);
        bump();
        return;
      }
      if (e.code === 'KeyX') return stopSelected();
      if (e.code === 'PageUp') return setViewMode(1);
      if (e.code === 'PageDown') return setViewMode(0);
      if (e.code === 'Home') return setViewMode('auto');
      if (e.code === 'Tab') {
        e.preventDefault();
        const alive = world.operatives.filter((o) => o.alive && !o.extracted);
        if (alive.length > 0) {
          const idx = alive.findIndex((o) => o.selected);
          const next = alive[(idx + 1) % alive.length]!;
          selectAndFocus([next.id]);
          bump();
        }
        return;
      }
      if (e.code.startsWith('Digit')) {
        const num = Number(e.code.replace('Digit', ''));
        if (num >= 1 && num <= 6) {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (assignControlGroup(world, num)) pushToast(`Group ${num} assigned`, 'ink');
            else pushToast('Select a squad first', 'amber');
          } else if (e.altKey) {
            e.preventDefault();
            if (!recallControlGroup(world, num)) {
              pushToast(`Group ${num} is empty`, 'amber');
            } else {
              const selected = getSelectedOps();
              if (selected.length === 1) focusOperative(selected[0]!.id);
            }
          } else {
            const op = world.operatives[num - 1];
            if (op && op.alive && !op.extracted) {
              selectAndFocus([op.id], e.shiftKey);
            }
          }
          bump();
          return;
        }
      }
      const lead = getSelectedOps()[0];
      if (lead) {
        for (const abId of Object.keys(lead.abilityCooldowns)) {
          const ab = ABILITIES[abId];
          if (ab && e.code === `Key${ab.hotkey}`) {
            chooseAbility(abId);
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
  }, [contextMenu, showMap, overlayOpen, paused, planning, getSelectedOps, pushToast]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (pausedRef.current || !sceneReadyRef.current) return;
    if (e.button === 1) {
      e.preventDefault();
      setHover(null);
      middleDragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
      return;
    }
    if (e.button !== 0) return;
    if (contextMenu) return setContextMenu(null);
    // Orders resolve on release so a drag can still box-select
    setDragBox({ x1: e.clientX, y1: e.clientY, x2: e.clientX, y2: e.clientY });
  };

  /** One left click, Commandos style: armed item → use it; operative → select; otherwise walk / act. */
  const handleLeftClick = (clientX: number, clientY: number, shiftKey: boolean, altKey: boolean, append: boolean): void => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const pick = renderer.pickAtScreen(clientX, clientY, worldRef.current);
    const now = performance.now();
    const last = lastClickRef.current;
    const isDouble = last !== null && now - last.time < DOUBLE_CLICK_MS && Math.hypot(clientX - last.x, clientY - last.y) < 10;
    // A second click during the pan could issue an order to the ground behind the operative.
    if (isDouble && last.selected) {
      lastClickRef.current = null;
      return;
    }
    lastClickRef.current = { time: now, x: clientX, y: clientY, walked: false };

    if (modesRef.current.examineMode) {
      if (pick?.kind === 'enemy' && pick.id) setExaminedId((cur) => (cur === pick.id ? null : pick.id!));
      else {
        setExaminedId(null);
        setExamineMode(false);
      }
      return;
    }
    if (!pick) return;
    const armed = Boolean(modesRef.current.activeAbilityId || modesRef.current.gunDrawn);
    // No friendly fire: a drawn gun still lets you pick up another man; tools may target allies
    if (!modesRef.current.activeAbilityId && pick.kind === 'operative' && pick.id) {
      selectAndFocus([pick.id], shiftKey);
      lastClickRef.current.selected = true;
      audio.playUi('click');
      bump();
      return;
    }
    const run = shiftKey || (!armed && !append && isDouble && last.walked && pick.kind === 'ground');
    const cmd = handleOrder(pick, altKey, clientX, clientY, run ? 'run' : 'walk', append);
    if (cmd?.type === 'move' && !append && !run) lastClickRef.current.walked = true;
  };

  const refreshHover = (clientX: number, clientY: number, shift: boolean, append = false): void => {
    const renderer = rendererRef.current;
    if (!renderer || !sceneReadyRef.current || pausedRef.current || contextMenu || dragBox || middleDragRef.current.active) {
      if (routePreviewKey.current) {
        routePreviewKey.current = '';
        renderer?.setRoutePreview(null);
      }
      return;
    }
    const pick = renderer.pickAtScreen(clientX, clientY, worldRef.current);
    const described = describeHover(pick, shift);
    setCursor(described.cursor);
    renderer.setHoverTarget(pick && pick.kind !== 'ground' && pick.kind !== 'operative' ? pick.id ?? null : null);
    setHover((previous) => previous?.title === described.info?.title && previous?.hint === described.info?.hint &&
      previous?.subtitle === described.info?.subtitle ? previous : described.info);
    updateRoutePreview(pick, shift, append);
  };

  /** Dashes from the lead to the cursor, the same route a click would order. */
  const updateRoutePreview = (pick: PickResult | null, hurry: boolean, append: boolean): void => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const lead = getSelectedOps()[0];
    const { activeAbilityId: abilityId, gunDrawn: gun, examineMode: examine } = modesRef.current;
    const show = Boolean(
      lead && lead.alive && !lead.extracted && !lead.aboardBoatId && !abilityId && !gun && !examine && pick?.kind === 'ground',
    );
    if (!show || !lead || !pick) {
      if (routePreviewKey.current) {
        routePreviewKey.current = '';
        renderer.setRoutePreview(null);
      }
      return;
    }
    const key = `${lead.id}:${Math.round(pick.pos.x)}:${Math.round(pick.pos.z)}:${pick.floor}:${hurry ? 1 : 0}:${append ? 1 : 0}:${lead.stance}:${Math.round(lead.pos.x)}:${Math.round(lead.pos.z)}:${lead.floor}`;
    if (key === routePreviewKey.current) return;
    const now = performance.now();
    if (now - routePreviewAt.current < 70) return;
    routePreviewAt.current = now;
    const nodes = previewMovePath(worldRef.current, lead, pick.pos, pick.floor, hurry ? 'run' : 'walk', append);
    routePreviewKey.current = nodes ? key : `no:${key}`;
    if (!nodes) {
      renderer.setRoutePreview(null);
      return;
    }
    const tail = append && lead.pathIndex < lead.path.length ? lead.path.at(-1) : undefined;
    renderer.setRoutePreview({
      operativeId: lead.id,
      run: hurry && lead.stance !== 'prone',
      from: tail ? { x: tail.x, z: tail.z, floor: tail.floor } : null,
      nodes,
    });
  };

  useEffect(() => {
    const { x, y } = mousePosRef.current;
    if (x < 0 || !mountRef.current?.contains(document.elementFromPoint(x, y))) return;
    const held = keysHeldRef.current;
    const hurry = held.has('ShiftLeft') || held.has('ShiftRight');
    const append = held.has('ControlLeft') || held.has('ControlRight') || held.has('MetaLeft') || held.has('MetaRight');
    refreshHover(x, y, hurry, append);
  }, [tick, activeAbilityId, gunDrawn, examineMode, syncMode]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    const renderer = rendererRef.current;
    if (middleDragRef.current.active && renderer) {
      const dx = e.clientX - middleDragRef.current.lastX;
      const dy = e.clientY - middleDragRef.current.lastY;
      middleDragRef.current.lastX = e.clientX;
      middleDragRef.current.lastY = e.clientY;
      renderer.dragCamera(dx, dy);
      return;
    }
    if (dragBox) {
      setDragBox((b) => (b ? { ...b, x2: e.clientX, y2: e.clientY } : null));
      return;
    }
    refreshHover(e.clientX, e.clientY, e.shiftKey, e.ctrlKey || e.metaKey);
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
          selectAndFocus(ids, e.shiftKey);
          audio.playUi('click');
          bump();
        }
      } else if (!dragged && !pausedRef.current && sceneReadyRef.current) {
        handleLeftClick(e.clientX, e.clientY, e.shiftKey, e.altKey, e.ctrlKey || e.metaKey);
      }
      setDragBox(null);
    }
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>): void => {
    e.preventDefault();
    if (pausedRef.current || !sceneReadyRef.current) return;
    setDragBox(null);
    lastClickRef.current = null;
    if (contextMenu) {
      setContextMenu(null);
      return;
    }
    if (disarm()) return audio.playUi('click');
    const pick = rendererRef.current?.pickAtScreen(e.clientX, e.clientY, worldRef.current);
    if (pick) setContextMenu(buildContextMenu(pick, e.clientX, e.clientY));
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>): void => {
    if (pausedRef.current || contextMenu || !sceneReadyRef.current) return;
    const pixels = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
    rendererRef.current?.zoomCamera(e.deltaY * pixels, e.clientX, e.clientY);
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
    setGunDrawn(false);
    setActiveAbilityId(null);
    setExamineMode(false);
    setContextMenu(null);
    setHover(null);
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
        onMouseLeave={() => {
          middleDragRef.current.active = false;
          setDragBox(null);
          rendererRef.current?.setHoverTarget(null);
          rendererRef.current?.setRoutePreview(null);
          routePreviewKey.current = '';
          setHover(null);
        }}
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
            planning={planning}
            onTogglePlanning={() => setPlanning((value) => !value)}
            world={world}
            highestAlert={getHighestAlertState(world)}
            showCones={showCones}
            examineMode={examineMode}
            syncMode={syncMode}
            viewMode={viewMode}
            viewQuarter={viewQuarter}
            onRotateMap={(direction) => {
              rendererRef.current?.rotateMap(direction);
              setViewQuarter((quarter) => (quarter + direction + 4) % 4);
            }}
            onSelectOperative={(id, additive) => {
              selectAndFocus([id], additive);
              audio.playUi('click');
              bump();
            }}
            onToggleCones={() => setShowCones((v) => !v)}
            onToggleExamine={toggleExamine}
            onToggleSync={toggleSync}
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
            staged={world.syncPlan?.slots.some((slot) => slot.operativeId === leadId) ?? false}
            onAbility={chooseAbility}
            onToggleStance={changeStance}
            onToggleSync={toggleSync}
            onCancel={stopSelected}
            onLeaveOrDrop={leaveOrDrop}
            onFocus={() => { if (lead) focusOperative(lead.id); }}
          />
        </>
      )}

      {!loading && <div className="field-signals">
        {planning && <button type="button" className="kit-resume" onClick={() => setPlanning(false)}>
          TIME HELD · RESUME [P]
        </button>}
        {(activeAbilityId || gunDrawn || syncMode || examineMode || world.syncPlan) && (
          <div className="px-paper hud-slip">
            {activeAbilityId && <span><strong>{ABILITIES[activeAbilityId]?.name}</strong> · Choose a target · Esc cancels</span>}
            {gunDrawn && lead && <span><strong>{lead.weapon.name}</strong> drawn · Right-click to holster</span>}
            {examineMode && <span>Examine · Click a guard to pin · Click ground to finish</span>}
            {(syncMode || world.syncPlan) && (
              <span>Sync · {!world.syncPlan ? 'Assign two or more orders' : world.syncPlan.slots.length === 1
                ? 'Choose another operative or release this order'
                : `${world.syncPlan.slots.filter((slot) => slot.ready).length}/${world.syncPlan.slots.length} ready`}</span>
            )}
            {world.syncPlan?.slots.length === 1 && <button type="button" onClick={() => {
              if (releaseSingleSync(world)) setSyncMode(false);
            }}>RELEASE ↵</button>}
            {world.syncPlan && <button type="button" onClick={toggleSync}>ABORT</button>}
          </div>
        )}
        {world.objectives.filter((objective) => objective.kind === 'primary' && objective.type !== 'extract').every((objective) => objective.status === 'completed') && (
          <div className="px-paper hud-extract">Objectives met · Bring the squad to extraction</div>
        )}
      </div>}

      <EventToasts toasts={toasts} />
      {hover && !contextMenu && <HoverTag {...hover} />}
      {contextMenu && (
        <IndexCardMenu
          {...contextMenu}
          onChoose={(a) => {
            issueCommand(a.cmd, contextMenu.pick);
            setContextMenu(null);
          }}
        />
      )}

      {showDiagnostics && diag && !loading && (
        <div
          className="bd-type"
          style={{
            position: 'fixed',
            right: 16,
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

      {showMap && (
        <TacticalMapModal
          world={world}
          initialFloor={lead?.floor ?? 0}
          onNavigate={(x, z) => rendererRef.current?.focusCameraOn(x, z)}
          onClose={() => setShowMap(false)}
        />
      )}

      {paused && !overlayOpen && (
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
