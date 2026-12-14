import { describe, expect, it } from 'vitest';
import { createTacticalAudioEngine, musicIsOn, withMusicToggled } from '../src/audio/audioEngine';
import { createMixer, delayUntilGrid } from '../src/audio/mixer';
import { createEventCursor, scoreEvents, spatialize } from '../src/audio/cues';
import regions from '../src/audio/regions.json';
import reports from '../src/audio/reports.json';
import { createDefaultSettings } from '../src/persistence/saveStore';
import { createWorldFromMission, restoreCheckpoint, stepWorld } from '../src/sim/engine';
import { SIM_FIXED_DT, type SimEvent } from '../src/sim/types';
import { TEST_COMPOUND } from './fixtures/testCompound';

const origin = { x: 0, y: 0, z: 0 };
const names = (...events: SimEvent[]) => scoreEvents(events, origin).map(cue => cue.name);

describe('tactical audio', () => {
  it('lands score changes on the 80 BPM grid', () => {
    const beat = .75;
    const bar = 3;
    expect(delayUntilGrid(0, beat)).toBe(0);
    expect(delayUntilGrid(.02, beat)).toBe(0);
    expect(delayUntilGrid(.2, beat)).toBeCloseTo(.55);
    expect(delayUntilGrid(.74, beat)).toBe(0);
    expect(delayUntilGrid(1, bar)).toBeCloseTo(2);
    expect(delayUntilGrid(-.04, beat)).toBeCloseTo(.04);
  });

  it('toggles the music bus and restores a zeroed level', () => {
    const audio = createDefaultSettings().audio;
    expect(musicIsOn(audio)).toBe(true);
    const silenced = withMusicToggled(audio);
    expect(silenced).toMatchObject({ musicEnabled: false, musicVolume: 0.6 });
    expect(musicIsOn(silenced)).toBe(false);
    expect(withMusicToggled(silenced)).toMatchObject({ musicEnabled: true, musicVolume: 0.6 });
    expect(withMusicToggled({ ...audio, musicVolume: 0, musicEnabled: true }).musicVolume).toBe(0.6);
  });

  it('consumes pending orders, new ticks and checkpoint restores once without draining the simulation', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const pending = createEventCursor();
    const denied: SimEvent = { type: 'feedback', text: 'Door is locked.' };
    world.events.push(denied);
    expect(pending(world.events)).toEqual([denied]);
    expect(pending(world.events)).toBeUndefined();
    world.events.push({ type: 'radio' });
    expect(pending(world.events)).toEqual([{ type: 'radio' }]);
    expect(world.events).toHaveLength(2);
    stepWorld(world, SIM_FIXED_DT);
    world.events.push(denied);
    expect(pending(world.events)).toContain(denied);
    expect(restoreCheckpoint(world)).toBe(true);
    expect(names(...pending(world.events)!)).toEqual(['stamp']);
    world.status = 'failed';
    stepWorld(world, SIM_FIXED_DT);
    expect(pending(world.events)).toBeUndefined();
  });

  it('collapses duplicate auditory and gameplay notifications but keeps standalone events', () => {
    const report: SimEvent = { type: 'sound', category: 'gunshot', entityId: 'guard' };
    expect(names(report)).toEqual(['shot']);
    expect(names(report, { ...report, type: 'shot' }, { type: 'sound', category: 'alarm' }, { type: 'alarm' })).toEqual(['shot', 'alarm']);
    expect(names({ type: 'shot', category: 'gunshot_suppressed' })).toEqual(['mutedShot']);
    expect(names({ type: 'sound', category: 'alarm', text: 'siren', pos: origin, floor: 0 })).toEqual(['alarm']);
    expect(names({ type: 'sound', text: 'jam', pos: origin, floor: 0 })).toEqual(['radio']);
    const farBlast = scoreEvents([{ type: 'explosion', pos: { x: 55, y: 0, z: 0 }, floor: 0 }], origin);
    expect(farBlast[0]!.name).toBe('blast');
    expect(farBlast[0]!.level).toBeGreaterThan(.6);
    expect(names({ type: 'sound', category: 'distraction' }, { type: 'ability', abilityId: 'deploy_smoke' })).toEqual(['cloth']);
    expect(names({ type: 'sound', category: 'distraction', text: 'smoke' })).toEqual(['smoke']);
    expect(names({ type: 'intel' }, { type: 'objective', text: 'OBJECTIVE COMPLETE: Radio' },
      { type: 'objective', text: 'OBJECTIVE UNLOCKED: Extract' })).toEqual(['paper', 'objective']);
  });

  it('uses action metadata for doors, equipment and boat feedback', () => {
    expect(names({ type: 'door', doorState: 'open' }, { type: 'door', doorState: 'closed' },
      { type: 'door', doorState: 'locked' })).toEqual(['open', 'close', 'lock']);
    expect(names({ type: 'ability', abilityId: 'sabotage_tech' }, { type: 'feedback', boatAction: 'land' },
      { type: 'feedback' })).toEqual(['spark', 'water', 'lock']);
    expect(names(
      { type: 'ability', abilityId: 'lockpick_door', entityId: 'op', pos: origin, floor: 0 },
      { type: 'door', doorState: 'open', pos: origin, floor: 0 },
    )).toEqual(['lock', 'open']);
    expect(names({ type: 'feedback', text: 'carry', pos: origin, floor: 0 })).toEqual(['cloth']);
    expect(names({ type: 'feedback', text: 'drop', pos: origin, floor: 0 })).toEqual(['cloth', 'fall']);
  });

  it('starts a stair with a wooden step and a ladder with a metal one', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const op = world.operatives[0]!;
    op.pos = { x: 27, y: 0, z: 25 };
    op.floor = 0;
    op.path = [{ x: 27, y: 4, z: 25, floor: 1 }];
    op.pathIndex = 0;
    stepWorld(world, SIM_FIXED_DT);
    expect(world.events.some(event => event.type === 'sound' && event.text === 'wood')).toBe(true);
    for (let step = 0; step < 24 && op.floor === 0; step += 1) stepWorld(world, SIM_FIXED_DT);
    expect(op.floor).toBe(1);
    expect(world.events.some(event => event.type === 'sound' && event.text === 'wood')).toBe(true);
    op.pos = { x: 52.5, y: 0, z: 12.2 };
    op.floor = 0;
    op.climbTimer = 0;
    op.path = [{ x: 52.5, y: 4, z: 10.5, floor: 1 }];
    op.pathIndex = 0;
    world.events.length = 0;
    stepWorld(world, SIM_FIXED_DT);
    expect(world.events.some(event => event.type === 'sound' && event.text === 'metal:run')).toBe(true);
    world.alarmTimer = 6.02;
    world.facilityAlarm = true;
    stepWorld(world, SIM_FIXED_DT);
    expect(world.events.some(event => event.text === 'siren')).toBe(true);
    world.radioJammedTimer = 5.02;
    world.radioJamCenter = { x: 10, y: 0, z: 10 };
    stepWorld(world, SIM_FIXED_DT);
    expect(world.events.some(event => event.text === 'jam')).toBe(true);
  });

  it('keeps the most audible footstep in each sector and culls far or silent movement', () => {
    const step: SimEvent = { type: 'sound', category: 'footstep', text: 'snow:run', pos: { ...origin, x: 7 } };
    const cues = scoreEvents([
      { ...step, text: 'wood', pos: { ...origin, x: 11 } }, step,
      { ...step, text: 'ice', pos: { ...origin, z: 7 } },
      { ...step, text: 'grass', pos: { x: 20, y: 0, z: 20 } },
      { type: 'sound', category: 'footstep' },
    ], origin);
    const steps = cues.filter(cue => cue.name === 'snow' || cue.name === 'ice');
    expect(cues.filter(cue => cue.name !== 'cloth').map(cue => cue.name)).toEqual(['snow', 'ice']);
    expect(cues.filter(cue => cue.name === 'cloth')).toHaveLength(1);
    expect(steps[0]!.pan).toBeGreaterThan(0);
    expect(steps[1]!.pan).toBeCloseTo(-steps[0]!.pan!);
    expect(steps[0]!.rate).toBeGreaterThan(steps[1]!.rate!);
    expect(steps[0]!.level).toBeGreaterThan(steps[1]!.level);
    const atFeet = scoreEvents([{ ...step, pos: { ...origin } }], origin);
    const downRange = scoreEvents([{ ...step, pos: { ...origin, x: 8 } }], origin);
    expect(atFeet[0]!.level).toBeGreaterThan(downRange[0]!.level * 2);
  });

  it('muffles other floors, walls and closed doors without consuming AI randomness', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const before = world.rngState;
    const listener = { x: 21, y: 0, z: 24, world };
    const event: SimEvent = { type: 'hit', pos: { x: 15, y: 0, z: 24 }, floor: 0 };
    const wall = spatialize(event, listener);
    world.walls = [];
    const door = { ...world.doors[0]!, x: 18, z: 24, floor: 0, orientation: 'ns', state: 'closed' } as const;
    world.doors = [door];
    const closed = spatialize(event, listener);
    world.doors[0]!.state = 'open';
    const open = spatialize(event, listener);
    const upstairs = spatialize({ ...event, floor: 1 }, listener);
    for (const occluded of [wall, closed, upstairs]) {
      expect(occluded.gain).toBeLessThan(open.gain);
      expect(occluded.cutoff).toBeLessThan(open.cutoff);
    }
    expect(world.rngState).toBe(before);
    expect(world.sounds).toHaveLength(0);
  });

  it('keeps a silent guard between every take in the sprite', () => {
    const guard = (sprite: Record<string, number[][]>): void => {
      let previousEnd = 0;
      for (const takes of Object.values(sprite)) {
        expect(takes.length).toBeGreaterThan(0);
        for (const take of takes) {
          expect(take[0]! - previousEnd).toBeGreaterThan(.075);
          expect(take[1]).toBeGreaterThan(.05);
          previousEnd = take[0]! + take[1]!;
        }
      }
    };
    guard(regions);
    guard(reports);
  });

  it('gives each weapon its own report, bolt, distance and room', () => {
    const near = scoreEvents([{
      type: 'shot', category: 'gunshot', weaponId: 'enfield_no4t', entityId: 'rifle', floor: 0,
      pos: { x: 4, y: 0, z: 0 },
    }], origin);
    const far = scoreEvents([{
      type: 'shot', category: 'gunshot', weaponId: 'enfield_no4t', entityId: 'rifle', floor: 0,
      pos: { x: 40, y: 0, z: 0 },
    }], origin);
    const sten = scoreEvents([{
      type: 'shot', category: 'gunshot', weaponId: 'sten_mk5', entityId: 'smg', floor: 0,
      pos: { x: 4, y: 0, z: 0 },
    }], origin);
    const upstairs = scoreEvents([{
      type: 'shot', category: 'gunshot', weaponId: 'sten_mk5', entityId: 'smg', floor: 1,
      pos: { x: 4, y: 0, z: 0 },
    }], origin);
    expect(near.map(cue => cue.name)).toEqual(['shot', 'bolt']);
    expect(near[0]!.report).toBe('enfield_no4t');
    expect(near[0]!.room).toBe('open');
    expect(far[0]!.cutoff).toBeLessThan(near[0]!.cutoff!);
    expect(far[0]!.delay).toBeGreaterThan(near[0]!.delay!);
    expect(far[0]!.level).toBeGreaterThan(near[0]!.level * .32);
    expect(far[0]!.level).toBeLessThan(near[0]!.level * .55);
    const quietNear = scoreEvents([{
      type: 'shot', category: 'gunshot_suppressed', weaponId: 'welrod_mk2', entityId: 'pistol', floor: 0,
      pos: { x: 4, y: 0, z: 0 },
    }], origin);
    const quietFar = scoreEvents([{
      type: 'shot', category: 'gunshot_suppressed', weaponId: 'welrod_mk2', entityId: 'pistol', floor: 0,
      pos: { x: 40, y: 0, z: 0 },
    }], origin);
    expect(quietFar[0]!.level / quietNear[0]!.level).toBeLessThan(far[0]!.level / near[0]!.level);
    expect(far[0]!.send).toBeGreaterThan(near[0]!.send!);
    expect(far.map(cue => cue.name)).toEqual(['shot']);
    expect(sten.map(cue => cue.name)).toEqual(['shot']);
    expect(sten[0]!.report).toBe('sten_mk5');
    expect(upstairs[0]!.room).toBe('tight');
    expect(upstairs[0]!.send).toBeGreaterThan(sten[0]!.send!);
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    world.walls = [];
    world.doors = [];
    const shot = { type: 'shot' as const, category: 'gunshot' as const, weaponId: 'sten_mk5', entityId: 'smg', floor: 0 as const };
    const indoors = scoreEvents([{ ...shot, pos: { x: 34, y: 0, z: 18 } }], { x: 30, y: 0, z: 16, world });
    const outdoors = scoreEvents([{ ...shot, pos: { x: 10, y: 0, z: 44 } }], { x: 6, y: 0, z: 44, world });
    expect(indoors[0]!.room).toBe('tight');
    expect(outdoors[0]!.room).toBe('open');
    expect(indoors[0]!.send).toBeGreaterThan(outdoors[0]!.send!);
  });

  it('strikes the surface under a miss and cracks only when the round passes close', () => {
    const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }]);
    const wood = scoreEvents([{
      type: 'sound', category: 'impact', pos: { x: 14, y: 0, z: 24 }, floor: 0,
    }], { x: 14, y: 0, z: 24, world });
    const grass = scoreEvents([{
      type: 'sound', category: 'impact', pos: { x: 40, y: 0, z: 40 }, floor: 0,
    }], { x: 40, y: 0, z: 40, world });
    expect(wood[0]!.name).toBe('strikeWood');
    expect(grass[0]!.name).toBe('strikeSoft');
    const pass = scoreEvents([
      { type: 'shot', category: 'gunshot', weaponId: 'enfield_no4t', entityId: 'rifle', floor: 0, pos: { x: -8, y: 0, z: 0 } },
      { type: 'sound', category: 'impact', entityId: 'rifle', floor: 0, pos: { x: 8, y: 0, z: 1 } },
    ], origin);
    expect(pass.map(cue => cue.name)).toContain('whiz');
    expect(pass.map(cue => cue.name)).toContain('strikeStone');
    const quiet = scoreEvents([
      { type: 'shot', category: 'gunshot_suppressed', weaponId: 'welrod_mk2', entityId: 'pistol', floor: 0, pos: { x: -8, y: 0, z: 0 } },
      { type: 'sound', category: 'impact', entityId: 'pistol', floor: 0, pos: { x: 8, y: 0, z: 1 } },
    ], origin);
    expect(quiet.map(cue => cue.name)).not.toContain('whiz');
    const pastTheEar = scoreEvents([
      { type: 'shot', category: 'gunshot', weaponId: 'sten_mk5', entityId: 'guard', floor: 0, pos: { x: -12, y: 0, z: 0 } },
      { type: 'sound', category: 'impact', text: 'near-miss', entityId: 'guard', floor: 0, pos: { x: 2.2, y: 0, z: 0 } },
    ], origin);
    expect(pastTheEar.map(cue => cue.name)).toContain('whiz');
    expect(pastTheEar.map(cue => cue.name)).not.toContain('strikeStone');
    const longMiss = scoreEvents([
      { type: 'shot', category: 'gunshot', weaponId: 'mosin_pu', entityId: 'sniper', floor: 0, pos: { x: -40, y: 0, z: 0 } },
      { type: 'sound', category: 'impact', text: 'near-miss', entityId: 'sniper', floor: 0, pos: { x: 2.4, y: 0, z: 0 } },
    ], origin);
    expect(longMiss.map(cue => cue.name)).toContain('whiz');
    const underfoot = scoreEvents([
      { type: 'shot', category: 'gunshot', weaponId: 'sten_mk5', entityId: 'guard', floor: 0, pos: { x: -12, y: 0, z: 0 } },
      { type: 'sound', category: 'impact', text: 'near-miss', entityId: 'guard', floor: 0, pos: { x: 2.2, y: 0, z: 0 } },
    ], { x: 0, y: 4, z: 0 });
    expect(underfoot.map(cue => cue.name)).not.toContain('whiz');
    const roof = scoreEvents([{
      type: 'sound', category: 'impact', floor: 1, pos: { x: 52, y: 4, z: 10 },
    }], { x: 52, y: 4, z: 10, world });
    expect(roof[0]!.name).toBe('strikeMetal');
    const yard = scoreEvents([{
      type: 'shot', category: 'gunshot', weaponId: 'sten_mk5', entityId: 'far', floor: 0, pos: { x: 20, y: 0, z: 0 },
    }], origin);
    const above = scoreEvents([{
      type: 'shot', category: 'gunshot', weaponId: 'sten_mk5', entityId: 'far', floor: 1, pos: { x: 20, y: 0, z: 0 },
    }], origin);
    expect(above[0]!.room).toBe('tight');
    expect(above[0]!.send).toBeGreaterThan(yard[0]!.send!);
    expect(names({ type: 'takedown', text: 'Guard subdued (choke)', pos: origin, floor: 0 })).toEqual(['cloth', 'fall']);
    expect(names({ type: 'takedown', text: 'Guard subdued (sedative)', pos: origin, floor: 0 })).toEqual(['cloth']);
    expect(names({ type: 'takedown', text: 'Guard subdued (blunt)', pos: origin, floor: 0 })).toEqual(['cloth', 'hit', 'fall']);
    expect(names({ type: 'death', pos: origin, floor: 0 })).toEqual(['hit', 'fall']);
    const shotDead = scoreEvents([
      { type: 'shot', category: 'gunshot', weaponId: 'sten_mk5', entityId: 'guard', floor: 0, pos: origin },
      { type: 'death', entityId: 'guard', floor: 0, pos: origin },
    ], origin);
    expect(shotDead.map(cue => cue.name)).toContain('fall');
    expect(shotDead.map(cue => cue.name)).not.toContain('hit');
    const stabbed = scoreEvents([
      { type: 'shot', category: 'gunshot', weaponId: 'sten_mk5', entityId: 'other', floor: 0, pos: { x: 12, y: 0, z: 0 } },
      { type: 'death', entityId: 'knife', floor: 0, pos: origin },
    ], origin);
    expect(stabbed.map(cue => cue.name)).toContain('hit');
    expect(stabbed.map(cue => cue.name)).toContain('fall');
    expect(names({ type: 'feedback', text: 'reload', pos: origin, floor: 0 }, { type: 'feedback', text: 'dry-fire', pos: origin, floor: 0 }))
      .toEqual(['cycle', 'dry']);
  });

  it('plays a report from its sprite slice through the mixer graph', async () => {
    const targets: number[] = [];
    const filters: Array<{ frequency: { value: number }; Q: { value: number } }> = [];
    const gains: Array<{ value: number }> = [];
    const links: Array<[object, object]> = [];
    const started: Array<{ when: number; offset: number; duration: number }> = [];
    const param = (value = 0) => ({
      value,
      cancelScheduledValues: () => undefined,
      setValueAtTime: (next: number) => { value = next; },
      linearRampToValueAtTime: (next: number) => { value = next; },
      setTargetAtTime: (next: number) => { targets.push(next); value = next; },
    });
    const node = (extra: Record<string, unknown> = {}) => {
      const self = {
        connect: (dest: object) => {
          links.push([self, dest]);
          return dest;
        },
        disconnect: () => undefined,
        ...extra,
      };
      return self;
    };
    const playback = { duration: 80, getChannelData: () => new Float32Array(8) };
    const context = {
      sampleRate: 44100,
      currentTime: 12,
      destination: node(),
      createGain: () => {
        const gain = param(1);
        gains.push(gain);
        return node({ gain });
      },
      createWaveShaper: () => node({ curve: null as Float32Array | null, oversample: 'none' }),
      createBiquadFilter: () => {
        const filter = { type: 'lowpass', frequency: param(19500), Q: param(.707) };
        filters.push(filter);
        return node(filter);
      },
      createConvolver: () => node({ buffer: null as unknown }),
      createBuffer: (_channels: number, length: number) => ({
        duration: length / 44100,
        getChannelData: () => new Float32Array(length),
      }),
      createStereoPanner: () => node({ pan: param(0) }),
      createBufferSource: () => {
        const playbackRate = param(1);
        const source = node({
          buffer: null as unknown,
          loop: false,
          loopEnd: 0,
          playbackRate,
          onended: null as (() => void) | null,
          start: (when: number, offset = 0, duration = 0) => { started.push({ when, offset, duration }); },
          stop: () => undefined,
        });
        return source;
      },
      decodeAudioData: async () => playback,
      close: async () => undefined,
    };
    const previous = globalThis.fetch;
    globalThis.fetch = (async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) })) as unknown as typeof fetch;
    const mixer = createMixer(context as unknown as AudioContext, {
      muted: false, masterVolume: 1, musicVolume: 1, musicEnabled: true, sfxVolume: 1, ambienceVolume: 1, uiVolume: 1,
    });
    try {
      mixer.play({ name: 'stone', bus: 'field', level: .4, cooldown: .01 });
      for (let step = 0; step < 8; step += 1) await Promise.resolve();
      expect(started.some(entry => regions.stone.some(([offset, duration]) => offset === entry.offset && duration === entry.duration))).toBe(true);
      started.length = 0;
      const before = gains.length;
      mixer.play({
        name: 'shot', bus: 'field', level: 1.2, report: 'enfield_no4t',
        cutoff: 3200, send: .22, room: 'tight', pan: .4, cooldown: .03,
      });
      const shot = started.at(-1)!;
      expect(reports.enfield_no4t.some(([offset, duration]) => offset === shot.offset && duration === shot.duration)).toBe(true);
      expect(filters.at(-1)!.frequency.value).toBe(3200);
      expect(filters.at(-1)!.Q.value).toBeCloseTo(.707);
      expect(gains.slice(before).some(gain => gain.value === .22)).toBe(true);
      expect(links.some(([from, to]) => {
        const source = from as { gain?: { value: number } };
        const dest = to as { gain?: { value: number } };
        return dest.gain?.value === .22 && (source.gain?.value ?? 0) >= 1.115 && (source.gain?.value ?? 0) <= 1.21;
      })).toBe(true);
      expect(targets).toContain(.48);
      mixer.play({
        name: 'shot', bus: 'field', level: 1.2, report: 'enfield_no4t',
        cutoff: 3200, send: .22, room: 'tight', group: 'again',
      });
      expect(started.at(-1)!.offset).not.toBe(shot.offset);
    } finally {
      mixer.dispose();
      globalThis.fetch = previous;
    }
  });

  it('supports direct mission entry and teardown with no browser audio', () => {
    const audio = createTacticalAudioEngine(createDefaultSettings().audio);
    audio.startMission('arctic_snow');
    audio.setSnapshot('planning');
    audio.unlock();
    audio.processSimEvents([{ type: 'alarm' }], origin);
    audio.setAdaptiveMusicState('combat');
    audio.endMission(false);
    audio.stopMission();
    audio.dispose();
  });
});
