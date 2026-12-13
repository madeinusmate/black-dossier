import type { AlertState, SimEvent, Vec3, WeatherType } from '../sim/types';

export interface AudioSettings {
  muted: boolean;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
}

export type UiSound = 'click' | 'type' | 'stamp' | 'paper' | 'radio';

export interface TacticalAudioEngine {
  unlock: () => void;
  updateSettings: (settings: AudioSettings) => void;
  setAdaptiveMusicState: (state: AlertState) => void;
  processSimEvents: (events: SimEvent[], listenerPos: Vec3) => void;
  playUi: (kind: UiSound) => void;
  playUiClick: () => void;
  startMission: (weather: WeatherType) => void;
  stopMission: () => void;
  stopMusic: () => void;
  dispose: () => void;
}

// D minor progression: Dm – Bb – Gm – A (MIDI note numbers)
const CHORDS: number[][] = [
  [50, 53, 57],
  [46, 50, 53],
  [43, 46, 50],
  [45, 49, 52],
];
const BASS = [38, 34, 31, 33];
const midiToHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

export const createTacticalAudioEngine = (initial: AudioSettings): TacticalAudioEngine => {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let musicBus: GainNode | null = null;
  let sfxBus: GainNode | null = null;
  let ambientBus: GainNode | null = null;
  let reverbSend: GainNode | null = null;
  let noiseBuffer: AudioBuffer | null = null;
  let settings: AudioSettings = { ...initial };
  let musicState: AlertState = 'unaware';
  let schedulerTimer: number | null = null;
  let nextBeatTime = 0;
  let beatIndex = 0;
  const layerGains: Record<'pad' | 'pulse' | 'drums' | 'combat', GainNode | null> = {
    pad: null,
    pulse: null,
    drums: null,
    combat: null,
  };
  let ambientNodes: AudioNode[] = [];
  let ambientTimers: number[] = [];
  let lastFootstep = 0;

  const applyGains = (): void => {
    if (!ctx || !master || !musicBus || !sfxBus || !ambientBus) return;
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(settings.muted ? 0 : settings.masterVolume, now, 0.05);
    musicBus.gain.setTargetAtTime(settings.musicVolume * 0.42, now, 0.1);
    sfxBus.gain.setTargetAtTime(settings.sfxVolume * 0.8, now, 0.05);
    ambientBus.gain.setTargetAtTime(settings.sfxVolume * 0.55, now, 0.2);
  };

  const buildImpulse = (c: AudioContext, seconds: number, decay: number): AudioBuffer => {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  };

  const ensureContext = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      master = ctx.createGain();
      master.connect(ctx.destination);
      musicBus = ctx.createGain();
      sfxBus = ctx.createGain();
      ambientBus = ctx.createGain();
      const convolver = ctx.createConvolver();
      convolver.buffer = buildImpulse(ctx, 2.4, 2.6);
      reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.5;
      reverbSend.connect(convolver);
      convolver.connect(master);
      musicBus.connect(master);
      sfxBus.connect(master);
      ambientBus.connect(master);
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const nd = noiseBuffer.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      for (const key of Object.keys(layerGains) as Array<keyof typeof layerGains>) {
        const g = ctx.createGain();
        g.gain.value = key === 'pad' ? 1 : 0;
        g.connect(musicBus);
        layerGains[key] = g;
      }
      applyGains();
      startScheduler();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };

  const panner = (pan: number, dest: AudioNode): AudioNode => {
    if (!ctx || typeof ctx.createStereoPanner !== 'function') return dest;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(dest);
    return p;
  };

  const tone = (
    freq: number,
    start: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    dest: AudioNode,
    opts: { endFreq?: number; attack?: number; filter?: number; detune?: number } = {},
  ): void => {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (opts.detune) osc.detune.value = opts.detune;
    if (opts.endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), start + dur);
    const g = ctx.createGain();
    const attack = opts.attack ?? 0.01;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    let node: AudioNode = osc;
    if (opts.filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = opts.filter;
      osc.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(dest);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  };

  const noise = (
    start: number,
    dur: number,
    vol: number,
    dest: AudioNode,
    opts: { type?: BiquadFilterType; freq?: number; q?: number; endFreq?: number; decay?: number } = {},
  ): void => {
    if (!ctx || !noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = dur > 1.9;
    const f = ctx.createBiquadFilter();
    f.type = opts.type ?? 'lowpass';
    f.frequency.setValueAtTime(opts.freq ?? 2000, start);
    if (opts.endFreq) f.frequency.exponentialRampToValueAtTime(opts.endFreq, start + dur);
    f.Q.value = opts.q ?? 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur * (opts.decay ?? 1));
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(start, Math.random() * 1.5);
    src.stop(start + dur + 0.05);
  };

  // ---------- Adaptive score ----------
  const LAYER_TARGETS: Record<AlertState, Record<keyof typeof layerGains, number>> = {
    unaware: { pad: 1, pulse: 0, drums: 0, combat: 0 },
    suspicious: { pad: 0.9, pulse: 0.7, drums: 0, combat: 0 },
    investigating: { pad: 0.85, pulse: 1, drums: 0.2, combat: 0 },
    searching: { pad: 0.7, pulse: 1, drums: 0.9, combat: 0 },
    combat: { pad: 0.5, pulse: 0.6, drums: 1, combat: 1 },
  };

  const scheduleBeat = (t: number, beat: number): void => {
    if (!ctx) return;
    const bar = Math.floor(beat / 4);
    const chordIdx = Math.floor(bar / 2) % CHORDS.length;
    const chord = CHORDS[chordIdx]!;
    const beatInBar = beat % 4;
    const spb = 60 / (musicState === 'combat' ? 112 : musicState === 'searching' ? 96 : 76);
    const pad = layerGains.pad!;
    const pulse = layerGains.pulse!;
    const drums = layerGains.drums!;
    const combat = layerGains.combat!;

    if (beat % 8 === 0) {
      for (const note of chord) {
        tone(midiToHz(note), t, spb * 8.2, 'sawtooth', 0.045, pad, { attack: spb * 1.5, filter: 900, detune: -6 });
        tone(midiToHz(note), t, spb * 8.2, 'sawtooth', 0.045, pad, { attack: spb * 1.5, filter: 900, detune: 7 });
      }
      tone(midiToHz(BASS[chordIdx]!), t, spb * 8, 'sine', 0.12, pad, { attack: spb });
    }
    // Pulse ostinato: muted low plucks on eighth notes
    for (let half = 0; half < 2; half++) {
      const tt = t + half * spb * 0.5;
      tone(midiToHz(BASS[chordIdx]! + 12), tt, spb * 0.35, 'triangle', half === 0 ? 0.11 : 0.07, pulse, { filter: 700 });
    }
    // Drums: timpani on 1 and 3, soft ticks on off-beats
    if (beatInBar === 0 || beatInBar === 2) {
      tone(midiToHz(BASS[chordIdx]!), t, spb * 0.9, 'sine', 0.32, drums, { endFreq: midiToHz(BASS[chordIdx]!) * 0.7 });
      noise(t, 0.18, 0.08, drums, { type: 'lowpass', freq: 400 });
    } else {
      noise(t, 0.06, 0.05, drums, { type: 'highpass', freq: 5000 });
    }
    // Combat: snare rolls and brass stabs
    noise(t + spb * 0.5, 0.12, 0.12, combat, { type: 'bandpass', freq: 1800, q: 0.9 });
    if (beatInBar === 3) {
      noise(t + spb * 0.75, 0.1, 0.1, combat, { type: 'bandpass', freq: 2200 });
    }
    if (beatInBar === 0) {
      for (const note of chord) tone(midiToHz(note + 12), t, spb * 0.6, 'sawtooth', 0.06, combat, { filter: 1800, attack: 0.02 });
    }
  };

  const startScheduler = (): void => {
    if (schedulerTimer !== null || typeof window === 'undefined') return;
    schedulerTimer = window.setInterval(() => {
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const target = LAYER_TARGETS[musicState];
      for (const key of Object.keys(layerGains) as Array<keyof typeof layerGains>) {
        layerGains[key]?.gain.setTargetAtTime(target[key], now, 1.2);
      }
      if (nextBeatTime < now) nextBeatTime = now + 0.05;
      while (nextBeatTime < now + 0.25) {
        scheduleBeat(nextBeatTime, beatIndex);
        const spb = 60 / (musicState === 'combat' ? 112 : musicState === 'searching' ? 96 : 76);
        nextBeatTime += spb;
        beatIndex += 1;
      }
    }, 90);
  };

  // ---------- Ambient beds ----------
  const stopAmbient = (): void => {
    ambientTimers.forEach((id) => window.clearInterval(id));
    ambientTimers = [];
    for (const n of ambientNodes) {
      try {
        (n as AudioScheduledSourceNode).stop?.();
      } catch {
        /* already stopped */
      }
      n.disconnect();
    }
    ambientNodes = [];
  };

  const loopNoise = (vol: number, type: BiquadFilterType, freq: number, lfoRate: number, lfoDepth: number): void => {
    if (!ctx || !noiseBuffer || !ambientBus) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = vol;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = lfoRate;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = lfoDepth;
    lfo.connect(lfoGain);
    lfoGain.connect(f.frequency);
    src.connect(f);
    f.connect(g);
    g.connect(ambientBus);
    src.start();
    lfo.start();
    ambientNodes.push(src, f, g, lfo, lfoGain);
  };

  const every = (ms: number, chance: number, fn: () => void): void => {
    ambientTimers.push(
      window.setInterval(() => {
        if (ctx && ctx.state === 'running' && Math.random() < chance) fn();
      }, ms),
    );
  };

  const startMission = (weather: WeatherType): void => {
    const c = ensureContext();
    if (!c || !ambientBus) return;
    stopAmbient();
    musicState = 'unaware';
    const bus = ambientBus;
    if (weather === 'arctic_snow') {
      loopNoise(0.22, 'bandpass', 520, 0.07, 320);
      loopNoise(0.09, 'highpass', 2600, 0.13, 900);
      every(3800, 0.5, () => {
        const t = c.currentTime;
        noise(t, 2.4, 0.16, bus, { type: 'bandpass', freq: 380, endFreq: 900, q: 1.4 });
      });
    } else if (weather === 'lagoon_night') {
      loopNoise(0.2, 'lowpass', 280, 0.14, 140);
      every(2200, 0.6, () => {
        const t = c.currentTime;
        noise(t, 1.6, 0.2, bus, { type: 'bandpass', freq: 180, endFreq: 90, q: 0.6 });
      });
    } else if (weather === 'overcast_day') {
      loopNoise(0.06, 'bandpass', 740, 0.08, 180);
      every(1600, 0.4, () => {
        const t = c.currentTime;
        const pan = panner(Math.random() * 1.2 - 0.6, bus);
        tone(220, t, 0.4, 'triangle', 0.02, pan, { filter: 900 });
      });
    } else if (weather === 'desert_night') {
      loopNoise(0.12, 'bandpass', 360, 0.05, 90);
      every(5000, 0.45, () => {
        const t = c.currentTime;
        noise(t, 3.2, 0.12, bus, { type: 'highpass', freq: 600, endFreq: 1400, q: 0.4 });
      });
    } else if (weather === 'harbour_mist') {
      loopNoise(0.16, 'lowpass', 420, 0.11, 220);
      every(2600, 0.45, () => {
        const t = c.currentTime;
        const pan = panner(Math.random() * 1.6 - 0.8, bus);
        tone(1900, t, 0.22, 'sine', 0.03, pan, { endFreq: 1100 });
        tone(1700, t + 0.25, 0.3, 'sine', 0.025, pan, { endFreq: 900 });
      });
      every(14000, 0.35, () => {
        const t = c.currentTime;
        tone(72, t, 2.8, 'sawtooth', 0.05, bus, { attack: 0.4, filter: 320 });
        tone(108, t, 2.8, 'sawtooth', 0.03, bus, { attack: 0.4, filter: 320 });
      });
    } else {
      loopNoise(0.08, 'lowpass', 260, 0.05, 80);
      every(900, 0.55, () => {
        const t = c.currentTime;
        const pan = panner(Math.random() * 1.4 - 0.7, bus);
        for (let i = 0; i < 3; i++) tone(4300, t + i * 0.06, 0.035, 'square', 0.006, pan, { filter: 6000 });
      });
      every(9000, 0.3, () => {
        const t = c.currentTime;
        const pan = panner(Math.random() > 0.5 ? 0.7 : -0.7, bus);
        noise(t, 0.16, 0.05, pan, { type: 'bandpass', freq: 700, q: 2 });
        noise(t + 0.24, 0.14, 0.04, pan, { type: 'bandpass', freq: 650, q: 2 });
      });
    }
  };

  // ---------- Simulation-driven sound effects ----------
  const spatial = (pos: Vec3 | undefined, listener: Vec3): { pan: number; atten: number } => {
    if (!pos) return { pan: 0, atten: 1 };
    const dx = pos.x - listener.x;
    const dz = pos.z - listener.z;
    const dist = Math.hypot(dx, dz);
    return { pan: Math.max(-0.9, Math.min(0.9, (dx - dz) / 26)), atten: Math.max(0.12, 1 - dist / 48) };
  };

  const playFootstep = (t: number, note: string, atten: number, out: AudioNode): void => {
    const running = note.endsWith(':run');
    const surface = running ? note.slice(0, -4) : note;
    const vol = (running ? 0.15 : 0.1) * atten;
    if (surface === 'snow') {
      noise(t, 0.04, vol * 0.85, out, { type: 'highpass', freq: 1500, q: 0.55 });
      noise(t, 0.055, vol * 0.4, out, { type: 'bandpass', freq: 280, q: 0.7 });
      return;
    }
    if (surface === 'ice') {
      noise(t, 0.012, vol * 1.35, out, { type: 'highpass', freq: 2400, q: 0.7 });
      tone(1040, t, 0.04, 'triangle', vol * 0.32, out, { endFreq: 380, filter: 2600 });
      return;
    }
    if (surface === 'water') {
      noise(t, 0.1, vol * 1.2, out, { type: 'lowpass', freq: 860, endFreq: 240 });
      noise(t + 0.02, 0.06, vol * 0.45, out, { type: 'bandpass', freq: 1500, q: 0.5 });
      return;
    }
    if (surface === 'wood' || surface === 'interior') {
      tone(172, t, 0.07, 'triangle', vol * 0.6, out, { endFreq: 86, filter: 720 });
      noise(t, 0.028, vol * 0.45, out, { type: 'bandpass', freq: 220, q: 1.5 });
      return;
    }
    if (surface === 'metal' || surface === 'roof') {
      tone(1520, t, 0.05, 'sine', vol * 0.3, out, { endFreq: 620, filter: 3400 });
      noise(t, 0.012, vol * 0.75, out, { type: 'highpass', freq: 2600 });
      return;
    }
    if (surface === 'concrete' || surface === 'asphalt' || surface === 'cobble') {
      noise(t, 0.018, vol * 1.2, out, { type: 'bandpass', freq: 1180, q: 1.15 });
      tone(98, t, 0.028, 'sine', vol * 0.32, out, { endFreq: 48 });
      return;
    }
    if (surface === 'dirt') {
      noise(t, 0.04, vol * 0.9, out, { type: 'lowpass', freq: 460 });
      tone(66, t, 0.04, 'sine', vol * 0.28, out, { endFreq: 38 });
      return;
    }
    noise(t, 0.045, vol * 0.7, out, { type: 'lowpass', freq: 340 });
    tone(56, t, 0.04, 'sine', vol * 0.26, out, { endFreq: 34 });
  };

  const processSimEvents = (events: SimEvent[], listener: Vec3): void => {
    if (!ctx || !sfxBus || !reverbSend || settings.muted || events.length === 0) return;
    const t = ctx.currentTime;
    let closestFoot: SimEvent | null = null;
    let closestFootDist = Infinity;
    for (const ev of events) {
      if (ev.type !== 'sound' || ev.category !== 'footstep' || !ev.pos) continue;
      const dist = Math.hypot(ev.pos.x - listener.x, ev.pos.z - listener.z);
      if (dist < closestFootDist) {
        closestFootDist = dist;
        closestFoot = ev;
      }
    }
    for (const ev of events) {
      const { pan, atten } = spatial(ev.pos, listener);
      const out = panner(pan, sfxBus);
      switch (ev.type) {
        case 'shot':
          if (ev.category === 'gunshot_suppressed') {
            // A mechanical click and a short muffled puff, with almost no outdoor tail
            noise(t, 0.012, 0.32 * atten, out, { type: 'highpass', freq: 2800, q: 0.7 });
            noise(t, 0.055, 0.14 * atten, out, { type: 'bandpass', freq: 880, q: 1.1 });
            tone(180, t, 0.04, 'triangle', 0.05 * atten, out, { endFreq: 90 });
          } else {
            // Crack, body, then a short slap off the nearest wall
            noise(t, 0.016, 0.9 * atten, out, { type: 'highpass', freq: 1600, q: 0.55 });
            noise(t, 0.08, 0.42 * atten, out, { type: 'bandpass', freq: 380, q: 0.65, endFreq: 160 });
            tone(92, t, 0.11, 'sine', 0.28 * atten, out, { endFreq: 38, attack: 0.003 });
            noise(t + 0.085, 0.14, 0.16 * atten, reverbSend, { type: 'bandpass', freq: 640, q: 0.7 });
            noise(t + 0.1, 0.18, 0.1 * atten, out, { type: 'lowpass', freq: 820, endFreq: 220 });
          }
          break;
        case 'hit':
          noise(t, 0.035, 0.26 * atten, out, { type: 'lowpass', freq: 480 });
          tone(130, t, 0.06, 'sine', 0.14 * atten, out, { endFreq: 55 });
          break;
        case 'explosion':
          noise(t, 1.4, 0.9 * atten, out, { type: 'lowpass', freq: 1400, endFreq: 90 });
          noise(t, 2.2, 0.5 * atten, reverbSend, { type: 'lowpass', freq: 900, endFreq: 70 });
          tone(70, t, 1.2, 'sine', 0.75 * atten, out, { endFreq: 25 });
          break;
        case 'alarm':
          for (let i = 0; i < 4; i++) {
            tone(520, t + i * 0.8, 0.4, 'sawtooth', 0.12, sfxBus, { endFreq: 880, filter: 2400 });
            tone(880, t + i * 0.8 + 0.4, 0.4, 'sawtooth', 0.12, sfxBus, { endFreq: 520, filter: 2400 });
          }
          break;
        case 'takedown':
          noise(t, 0.16, 0.3 * atten, out, { type: 'lowpass', freq: 600 });
          tone(110, t, 0.14, 'sine', 0.25 * atten, out, { endFreq: 55 });
          break;
        case 'death':
          tone(90, t, 0.3, 'sine', 0.2 * atten, out, { endFreq: 40 });
          break;
        case 'door': {
          // Latch click, then a short wooden motion. Text is the only open/close cue; without it, one creak.
          const cue = (ev.text ?? '').toLowerCase();
          const closing = cue.includes('clos');
          const opening = !closing && cue.includes('open');
          noise(t, 0.009, 0.26 * atten, out, { type: 'highpass', freq: 3000, q: 0.55 });
          if (closing) {
            noise(t + 0.01, 0.05, 0.24 * atten, out, { type: 'lowpass', freq: 210 });
            tone(68, t + 0.008, 0.055, 'sine', 0.1 * atten, out, { endFreq: 34, attack: 0.002 });
          } else if (opening) {
            noise(t + 0.012, 0.16, 0.15 * atten, out, { type: 'bandpass', freq: 190, q: 1.15, endFreq: 680 });
            tone(56, t + 0.014, 0.15, 'triangle', 0.065 * atten, out, { endFreq: 148, filter: 500, attack: 0.01 });
          } else {
            noise(t + 0.012, 0.14, 0.17 * atten, out, { type: 'bandpass', freq: 560, q: 1.7, endFreq: 200 });
            tone(96, t + 0.018, 0.11, 'triangle', 0.05 * atten, out, { endFreq: 54, filter: 340, attack: 0.005 });
          }
          break;
        }
        case 'feedback':
          if ((ev.text ?? '').toLowerCase().includes('locked')) {
            // Dull metal knock. Dry and quiet — no reverb send.
            noise(t, 0.014, 0.055 * atten, out, { type: 'bandpass', freq: 680, q: 1.6 });
            tone(210, t, 0.028, 'triangle', 0.022 * atten, out, { endFreq: 90, filter: 520, attack: 0.001 });
          }
          break;
        case 'switch':
          noise(t, 0.03, 0.25 * atten, out, { type: 'highpass', freq: 2500 });
          tone(90, t + 0.02, 0.2, 'sine', 0.12 * atten, out, { endFreq: 60 });
          break;
        case 'sound':
          if (ev.category === 'footstep') {
            if (ev === closestFoot && t - lastFootstep > 0.12) {
              lastFootstep = t;
              playFootstep(t, ev.text ?? 'grass', atten, out);
            }
          } else if (ev.category === 'distraction') {
            if (ev.text === 'lure') {
              noise(t, 0.045, 0.16 * atten, out, { type: 'highpass', freq: 1400 });
              tone(920, t, 0.07, 'square', 0.035 * atten, out, { endFreq: 180, filter: 2200 });
              tone(480, t + 0.06, 0.08, 'triangle', 0.028 * atten, out, { endFreq: 120 });
              noise(t + 0.09, 0.04, 0.07 * atten, out, { type: 'bandpass', freq: 1600, q: 2 });
            } else if (ev.text === 'smoke') {
              noise(t, 0.16, 0.1 * atten, out, { type: 'bandpass', freq: 500, endFreq: 160, q: 0.8 });
              noise(t + 0.04, 0.45, 0.05 * atten, out, { type: 'lowpass', freq: 800, endFreq: 240 });
            } else {
              tone(1500, t, 0.05, 'square', 0.05 * atten, out, { filter: 3000 });
              tone(1100, t + 0.09, 0.05, 'square', 0.035 * atten, out, { filter: 3000 });
            }
          } else if (ev.category === 'sabotage') {
            noise(t, 0.3, 0.12 * atten, out, { type: 'bandpass', freq: 3000, q: 3 });
          } else if (ev.category === 'engine') {
            noise(t, 0.2, 0.18 * atten, out, { type: 'lowpass', freq: 160, endFreq: 70 });
            tone(58, t, 0.18, 'sawtooth', 0.035 * atten, out, { endFreq: 42, filter: 220 });
          } else if (ev.category === 'impact') {
            noise(t, 0.04, 0.2 * atten, out, { type: 'highpass', freq: 1800 });
            tone(2600, t + 0.01, 0.16, 'sine', 0.045 * atten, out, { endFreq: 900 });
          }
          break;
        case 'objective':
        case 'extract':
          tone(midiToHz(74), t, 0.25, 'triangle', 0.16, sfxBus);
          tone(midiToHz(78), t + 0.16, 0.25, 'triangle', 0.16, sfxBus);
          tone(midiToHz(81), t + 0.32, 0.5, 'triangle', 0.18, sfxBus);
          break;
        case 'radio':
        case 'intel':
          noise(t, 0.22, 0.08, sfxBus, { type: 'bandpass', freq: 2400, q: 0.6 });
          tone(1200, t + 0.22, 0.08, 'sine', 0.06, sfxBus);
          break;
        case 'alert_change':
          if (ev.alertState === 'combat') {
            tone(midiToHz(62), t, 0.45, 'sawtooth', 0.08, sfxBus, { filter: 1600 });
            tone(midiToHz(63), t, 0.45, 'sawtooth', 0.08, sfxBus, { filter: 1600 });
          } else if (ev.alertState === 'suspicious') {
            tone(midiToHz(69), t, 0.5, 'sine', 0.05 * atten, out, { attack: 0.1 });
          }
          break;
        default:
          break;
      }
    }
  };

  const playUi = (kind: UiSound): void => {
    const c = ensureContext();
    if (!c || !sfxBus || settings.muted) return;
    const t = c.currentTime;
    switch (kind) {
      case 'click':
        noise(t, 0.025, 0.12, sfxBus, { type: 'highpass', freq: 3000 });
        break;
      case 'type':
        noise(t, 0.03, 0.2, sfxBus, { type: 'highpass', freq: 2200 });
        tone(140, t, 0.05, 'square', 0.04, sfxBus, { filter: 600 });
        break;
      case 'stamp':
        tone(70, t, 0.25, 'sine', 0.5, sfxBus, { endFreq: 40 });
        noise(t, 0.12, 0.3, sfxBus, { type: 'lowpass', freq: 1200 });
        break;
      case 'paper':
        noise(t, 0.35, 0.08, sfxBus, { type: 'bandpass', freq: 3500, endFreq: 1500, q: 0.8 });
        break;
      case 'radio':
        noise(t, 0.3, 0.08, sfxBus, { type: 'bandpass', freq: 2000, q: 0.5 });
        tone(1000, t + 0.3, 0.1, 'sine', 0.05, sfxBus);
        break;
    }
  };

  return {
    unlock: () => {
      ensureContext();
    },
    updateSettings: (next) => {
      settings = { ...next };
      applyGains();
    },
    setAdaptiveMusicState: (state) => {
      musicState = state;
    },
    processSimEvents,
    playUi,
    playUiClick: () => playUi('click'),
    startMission,
    stopMission: () => {
      stopAmbient();
      musicState = 'unaware';
    },
    stopMusic: () => {
      musicState = 'unaware';
    },
    dispose: () => {
      stopAmbient();
      if (schedulerTimer !== null) {
        window.clearInterval(schedulerTimer);
        schedulerTimer = null;
      }
      ctx?.close().catch(() => {});
      ctx = null;
    },
  };
};
