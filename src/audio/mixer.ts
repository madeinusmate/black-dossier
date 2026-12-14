import type { AlertState, WeatherType } from '../sim/types';
import type { AudioSettings, Snapshot } from './audioEngine';
import type { Bus, Cue, Foley, Report, Stinger } from './cues';
import regions from './regions.json';
import reports from './reports.json';

const STEMS = ['veil', 'wire', 'pursuit'] as const;
type Stem = typeof STEMS[number];
type Recording = Stem | Stinger | WeatherType | 'foley' | 'reports';
const INTENSITY: Record<AlertState, [number, number, number]> = {
  unaware: [1, 0, 0],
  suspicious: [.91, .45, 0],
  investigating: [.84, .85, .08],
  searching: [.77, .96, .53],
  combat: [.58, .82, 1.16],
};
const MAX_VOICES = 20;
const SCORE_SECONDS = 72;
const BEAT = 60 / 80;
const BAR = BEAT * 4;

/** How long to wait so a musical event lands on the next grid line. Already-close times stay put. */
export const delayUntilGrid = (musicTime: number, quantum: number): number => {
  if (!Number.isFinite(musicTime) || quantum <= 0) return 0;
  if (musicTime < 0) return -musicTime;
  const into = musicTime % quantum;
  if (into < .035 || quantum - into < .035) return 0;
  return quantum - into;
};

function reflections(context: AudioContext, seconds: number, darkness: number): ConvolverNode {
  const convolver = context.createConvolver();
  const impulse = context.createBuffer(2, Math.round(context.sampleRate * seconds), context.sampleRate);
  const taps = [.017, .029, .046, .071];
  const tapGain = [.5, -.32, .2, -.11];
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let tap = 0; tap < taps.length; tap++) {
      const index = Math.round(context.sampleRate * (taps[tap] ?? 0) * (channel ? 1.04 : .97));
      if (index > 0 && index < data.length) data[index] = (data[index] ?? 0) + (tapGain[tap] ?? 0);
    }
    let noise = 0;
    const color = channel ? .58 : .7;
    for (let index = Math.round(context.sampleRate * .02); index < data.length; index++) {
      noise = noise * color + (Math.random() - .5) * (1 - color);
      data[index] = (data[index] ?? 0) + noise * (1 - index / data.length) ** darkness;
    }
    let peak = 0;
    for (let index = 0; index < data.length; index++) peak = Math.max(peak, Math.abs(data[index]!));
    const gain = .5 / (peak || 1);
    for (let index = 0; index < data.length; index++) data[index] = data[index]! * gain;
  }
  convolver.buffer = impulse;
  return convolver;
}

function safetyCurve(): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(4097);
  for (let index = 0; index < curve.length; index++) {
    const value = index / 2048 - 1;
    const excess = Math.max(0, Math.abs(value) - .55);
    curve[index] = Math.sign(value) * (Math.min(.55, Math.abs(value)) + .31 * Math.tanh(excess / .31));
  }
  return curve;
}

export function createMixer(context: AudioContext, initial: AudioSettings) {
  const bus = (destination: AudioNode, level = 1): GainNode => {
    const node = context.createGain();
    node.gain.value = level;
    node.connect(destination);
    return node;
  };
  const ceiling = context.createWaveShaper();
  ceiling.curve = safetyCurve();
  ceiling.oversample = '2x';
  ceiling.connect(context.destination);
  const master = bus(ceiling);
  const sliders = { music: bus(master), ui: bus(master), field: bus(master), ambience: bus(master) };
  const fieldFilter = context.createBiquadFilter();
  fieldFilter.type = 'lowpass';
  fieldFilter.frequency.value = 19500;
  fieldFilter.Q.value = .707;
  fieldFilter.connect(sliders.field);
  const wetTone = context.createBiquadFilter();
  wetTone.type = 'lowpass';
  wetTone.frequency.value = 4800;
  wetTone.Q.value = .707;
  wetTone.connect(fieldFilter);
  const tight = reflections(context, .46, 3.4);
  const openAir = reflections(context, 1.55, 2.15);
  const tightIn = bus(tight, .9);
  const openIn = bus(openAir, 1);
  tight.connect(wetTone);
  openAir.connect(wetTone);
  const field = bus(fieldFilter);
  const ambience = bus(sliders.ambience);
  const music = bus(sliders.music);
  const duck = bus(music);
  const layers = [bus(duck, .93), bus(duck, 0), bus(duck, 0)];
  const destinations: Record<Bus, AudioNode> = { music: sliders.music, ui: sliders.ui, field, ambience };
  const controller = new AbortController();
  const loads = new Map<Recording, Promise<AudioBuffer | null>>();
  const buffers = new Map<Recording, AudioBuffer>();
  const voices = new Map<AudioBufferSourceNode, { gain: GainNode; wet?: GainNode; bus: Bus }>();
  const lastTake = new Map<Foley | Report, number>();
  const cooldowns = new Map<string, number>();
  let revision = 0;
  let bed: { source: AudioBufferSourceNode; gain: GainNode } | undefined;
  let settings = initial;
  let playing: AlertState = 'unaware';
  let epoch: number | undefined;

  const load = (name: Recording): Promise<AudioBuffer | null> => {
    const existing = loads.get(name);
    if (existing) return existing;
    const pending = fetch(`${import.meta.env.BASE_URL}assets/audio/${name}.mp3`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`${response.status} ${name}`);
        const buffer = await context.decodeAudioData(await response.arrayBuffer());
        if (controller.signal.aborted) return null;
        buffers.set(name, buffer);
        return buffer;
      })
      .catch(() => null);
    loads.set(name, pending);
    return pending;
  };

  const volume = (next: AudioSettings, immediate = false): void => {
    settings = next;
    const set = (node: GainNode, slider: number, trim = 1): void => {
      const value = Math.max(0, Math.min(1, slider)) ** 2 * trim;
      if (immediate) node.gain.value = value;
      else {
        node.gain.cancelScheduledValues(context.currentTime);
        node.gain.setValueAtTime(node.gain.value, context.currentTime);
        node.gain.linearRampToValueAtTime(value, context.currentTime + .026);
      }
    };
    set(master, next.muted ? 0 : next.masterVolume);
    set(sliders.field, next.sfxVolume);
    // Default 0.6 music / 0.8 ambience lands a gunfight near -24 LUFS, bed under the shots.
    set(sliders.music, next.musicEnabled === false ? 0 : next.musicVolume, 1.1);
    set(sliders.ambience, next.ambienceVolume, .94);
    set(sliders.ui, next.uiVolume);
  };

  const startScore = async (name: Stem, index: number): Promise<void> => {
    const buffer = await load(name);
    if (!buffer || controller.signal.aborted) return;
    const start = context.currentTime + .04;
    epoch ??= start;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopEnd = Math.min(SCORE_SECONDS, buffer.duration);
    source.connect(layers[index]!);
    source.start(start, (start - epoch) % SCORE_SECONDS);
  };

  const threat = (state: AlertState, reset = false): void => {
    const target = INTENSITY[state];
    const rising = target[1] + target[2] > INTENSITY[playing][1] + INTENSITY[playing][2];
    playing = state;
    const now = context.currentTime;
    const musicTime = epoch === undefined ? 0 : now - epoch;
    const wait = reset || rising ? 0 : delayUntilGrid(musicTime, BAR);
    layers.forEach((layer, index) => {
      layer.gain.cancelScheduledValues(now);
      layer.gain.setTargetAtTime(target[index]!, now + wait, rising || reset ? .18 : .55);
    });
  };

  const snapshot = (state: Snapshot): void => {
    const now = context.currentTime;
    const paused = state === 'paused';
    const planning = state === 'planning';
    fieldFilter.frequency.setTargetAtTime(paused ? 750 : planning ? 2300 : 19500, now, .09);
    field.gain.setTargetAtTime(paused ? .09 : planning ? .4 : 1, now, .08);
    ambience.gain.setTargetAtTime(paused ? .26 : planning ? .57 : 1, now, .19);
    music.gain.setTargetAtTime(paused ? .38 : planning ? .7 : 1, now, .18);
  };

  const fadeOut = (source: AudioBufferSourceNode, gain: GainNode, duration: number, wet?: GainNode): void => {
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, duration / 5);
    if (wet) {
      wet.gain.cancelScheduledValues(now);
      wet.gain.setTargetAtTime(0, now, duration / 5);
    }
    source.stop(now + duration);
  };

  const scene = (weather: WeatherType | null, ending = false): void => {
    const current = ++revision;
    const now = context.currentTime;
    for (const [source, voice] of voices) {
      if (voice.bus === 'ui' || (ending && voice.bus === 'field')) continue;
      fadeOut(source, voice.gain, ending ? .59 : .08, voice.wet);
    }
    cooldowns.clear();
    threat('unaware', true);
    snapshot('live');
    duck.gain.cancelScheduledValues(now);
    duck.gain.setTargetAtTime(ending ? .13 : 1, now, .18);
    if (bed) {
      fadeOut(bed.source, bed.gain, 1.2);
      bed = undefined;
    }
    const wet = weather === 'harbour_mist' || weather === 'lagoon_night';
    const dry = weather === 'arctic_snow' || weather === 'desert_night';
    const openTrim = !weather || ending ? .2 : dry ? .62 : wet ? 1.12 : .94;
    const tightTrim = !weather || ending ? .2 : wet ? .7 : dry ? .78 : .88;
    openIn.gain.setTargetAtTime(openTrim, now, .16);
    tightIn.gain.setTargetAtTime(tightTrim, now, .16);
    if (!weather) return;
    void load(weather).then(buffer => {
      if (current !== revision || !buffer || controller.signal.aborted) return;
      const source = context.createBufferSource();
      const gain = bus(ambience, 0);
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.onended = () => gain.disconnect();
      source.start();
      gain.gain.setTargetAtTime(1, context.currentTime, .59);
      bed = { source, gain };
    });
  };

  const play = (cue: Cue): void => {
    if (settings.muted || !settings.masterVolume || controller.signal.aborted) return;
    if (cue.bus === 'field' && !settings.sfxVolume) return;
    if (cue.bus === 'ui' && !settings.uiVolume) return;
    if (cue.bus === 'music' && (settings.musicEnabled === false || !settings.musicVolume)) return;
    if (cue.bus === 'ambience' && !settings.ambienceVolume) return;
    const key = `${cue.bus}:${cue.group ?? cue.name}`;
    const now = context.currentTime;
    const musicTime = epoch === undefined ? 0 : now - epoch;
    const grid = cue.bus === 'music' && cue.name !== 'exposed' ? delayUntilGrid(musicTime, BEAT) : 0;
    const start = now + (cue.delay ?? 0) + grid;
    if (start < (cooldowns.get(key) ?? 0)) return;
    const isMusic = cue.bus === 'music';
    const report = buffers.has('reports') ? cue.report : undefined;
    const buffer = buffers.get(isMusic ? cue.name : report ? 'reports' : 'foley');
    if (!buffer) {
      const current = revision;
      const deadline = performance.now() + (cue.report ? 180 : 320);
      const recording: Recording = isMusic ? cue.name : cue.report ? 'reports' : 'foley';
      void load(recording).then(loaded => {
        const hidden = typeof document !== 'undefined' && document.hidden;
        if (loaded && revision === current && performance.now() < deadline && !hidden) play(cue);
      });
      return;
    }
    const important = isMusic || cue.name === 'alarm' || cue.name === 'blast' || cue.bus === 'ui';
    const reserve = important ? 0 : cue.report && cue.level > .35 ? 2 : 5;
    if (voices.size >= MAX_VOICES - reserve) return;
    cooldowns.set(key, start + (cue.cooldown ?? .05));
    const source = context.createBufferSource();
    source.buffer = buffer;
    let offset = 0;
    let duration = buffer.duration;
    if (!isMusic) {
      const name = report ?? cue.name;
      const choices = report ? reports[report] : regions[cue.name];
      const previous = choices.length > 1 ? lastTake.get(name) : undefined;
      let take = Math.floor(Math.random() * (previous === undefined ? choices.length : choices.length - 1));
      if (previous !== undefined && take >= previous) take++;
      lastTake.set(name, take);
      const slice = choices[take]!;
      offset = slice[0]!;
      duration = slice[1]!;
      const spread = report ? .016 : .036;
      source.playbackRate.value = (cue.rate ?? 1) * (1 + (Math.random() * 2 - 1) * spread);
    }
    const output = bus(destinations[cue.bus], cue.level * (isMusic ? 1 : .93 + Math.random() * .07));
    let head: AudioNode = source;
    if (cue.cutoff && cue.cutoff < 15000) {
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cue.cutoff;
      filter.Q.value = .707;
      head = head.connect(filter);
    }
    if (cue.pan && context.createStereoPanner) {
      const pan = context.createStereoPanner();
      pan.pan.value = cue.pan;
      head = head.connect(pan);
    }
    head.connect(output);
    let wet: GainNode | undefined;
    if (cue.bus === 'field' && cue.send && cue.send > .02) {
      wet = bus(cue.room === 'tight' ? tightIn : openIn, cue.send);
      output.connect(wet);
    }
    voices.set(source, { gain: output, wet, bus: cue.bus });
    source.onended = () => {
      voices.delete(source);
      output.disconnect();
      wet?.disconnect();
      source.disconnect();
    };
    source.start(start, offset, duration);
    const punch = cue.report ? Math.min(1, cue.level) : 0;
    const siren = cue.name === 'alarm' || cue.name === 'blast';
    if (isMusic || cue.name === 'radio' || siren || punch > .4) {
      const dip = isMusic ? .22 : cue.name === 'radio' ? .46 : siren ? .45 : .48 + (1 - punch) * .43;
      const release = start + (cue.report ? .16 : cue.name === 'blast' ? .55 : duration * .45);
      duck.gain.cancelScheduledValues(now);
      duck.gain.setTargetAtTime(dip, start, .028);
      duck.gain.setTargetAtTime(1, release, .42);
    }
  };

  volume(initial, true);
  void load('foley');
  void load('reports');
  STEMS.forEach(startScore);
  for (const name of ['objective', 'intel', 'exposed', 'resolved', 'lost'] as const) void load(name);

  return {
    context, volume, play, scene, snapshot, threat,
    dispose() {
      controller.abort();
      voices.clear();
      buffers.clear();
      void context.close().catch(() => {});
    },
  };
}
