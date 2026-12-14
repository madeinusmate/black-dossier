import type { AlertState, SimEvent, WeatherType } from '../sim/types';
import { scoreEvents, UI_SOUNDS, type Cue, type Foley, type ListeningPoint, type UiSound } from './cues';
import { createMixer } from './mixer';

export type { UiSound } from './cues';

export interface AudioSettings {
  muted: boolean;
  masterVolume: number;
  musicVolume: number;
  /** False silences the music bus and leaves the level for the next time it is switched on. */
  musicEnabled: boolean;
  sfxVolume: number;
  ambienceVolume: number;
  uiVolume: number;
}

export const musicIsOn = (audio: AudioSettings): boolean => audio.musicEnabled && audio.musicVolume > 0;

export const withMusicToggled = (audio: AudioSettings): AudioSettings =>
  musicIsOn(audio)
    ? { ...audio, musicEnabled: false }
    : { ...audio, musicEnabled: true, musicVolume: audio.musicVolume > 0 ? audio.musicVolume : 0.6 };

export type Snapshot = 'live' | 'planning' | 'paused';

export interface TacticalAudioEngine {
  unlock: () => void;
  updateSettings: (settings: AudioSettings) => void;
  setAdaptiveMusicState: (state: AlertState) => void;
  setSnapshot: (snapshot: Snapshot) => void;
  processSimEvents: (events: readonly SimEvent[], listener: ListeningPoint, delay?: number) => void;
  playUi: (kind: UiSound) => void;
  startMission: (weather: WeatherType) => void;
  endMission: (success: boolean) => void;
  stopMission: () => void;
  dispose: () => void;
}

const DETAILS: Record<WeatherType, [Foley, Foley]> = {
  clear_night: ['owl', 'thunder'],
  harbour_mist: ['horn', 'buoy'],
  arctic_snow: ['gust', 'strain'],
  lagoon_night: ['horn', 'buoy'],
  overcast_day: ['gust', 'strain'],
  desert_night: ['gust', 'strain'],
};

export function createTacticalAudioEngine(initial: AudioSettings): TacticalAudioEngine {
  let mixer: ReturnType<typeof createMixer> | undefined;
  let settings = initial;
  let weather: WeatherType | null = null;
  let snapshot: Snapshot = 'live';
  let alert: AlertState = 'unaware';
  let nextDetail = 0;
  let detailIndex = 0;

  const visibility = (): void => {
    if (document.hidden) void mixer?.context.suspend().catch(() => {});
    else void mixer?.context.resume().catch(() => {});
  };

  const unlock = (): void => {
    if (typeof window === 'undefined' || document.hidden) return;
    if (!mixer) {
      const Context = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return;
      try {
        mixer = createMixer(new Context({ latencyHint: 'interactive' }), settings);
      } catch {
        return;
      }
      document.addEventListener('visibilitychange', visibility);
      if (weather) {
        mixer.scene(weather);
        mixer.threat(alert);
        mixer.snapshot(snapshot);
        nextDetail = mixer.context.currentTime + 7;
      }
    }
    if (mixer.context.state === 'suspended') visibility();
  };

  const play = (cue: Cue): void => {
    if (!mixer || document.hidden) return;
    mixer.play(cue);
  };

  const playUi = (kind: UiSound): void => {
    play({ name: kind, bus: 'ui', ...UI_SOUNDS[kind] });
  };

  const changeScene = (next: WeatherType | null): void => {
    weather = next;
    alert = 'unaware';
    snapshot = 'live';
    nextDetail = (mixer?.context.currentTime ?? 0) + 6 + Math.random() * 5;
    detailIndex = Math.floor(Math.random() * 2);
    mixer?.scene(next);
  };

  return {
    unlock,
    updateSettings(next) {
      settings = next;
      mixer?.volume(next);
    },
    playUi,
    startMission: changeScene,
    stopMission: () => changeScene(null),
    endMission(success) {
      if (!weather) return;
      weather = null;
      mixer?.scene(null, true);
      play({ name: success ? 'resolved' : 'lost', bus: 'music', level: .96, delay: .22 });
    },
    setSnapshot(next) {
      if (snapshot === next) return;
      if (next === 'planning' || (next === 'live' && snapshot === 'planning')) playUi('click');
      snapshot = next;
      mixer?.snapshot(next);
    },
    setAdaptiveMusicState(next) {
      if (!weather) return;
      if (alert !== next) {
        const entering = alert === 'unaware';
        alert = next;
        mixer?.threat(next);
        if (next === 'combat') play({ name: 'exposed', bus: 'music', level: .92, cooldown: 12 });
        else if (entering) play({ name: 'signal', bus: 'ui', level: .42, cooldown: 4 });
      }
      if (!mixer || snapshot !== 'live' || mixer.context.currentTime < nextDetail) return;
      nextDetail = mixer.context.currentTime + 13 + Math.random() * 17;
      if (alert === 'combat' || alert === 'searching') return;
      const name = DETAILS[weather][detailIndex++ % 2]!;
      play({ name, bus: 'ambience', level: .28, pan: (Math.random() - .5) * 1.53, rate: .88 + Math.random() * .16 });
    },
    processSimEvents(events, listener, delay = 0) {
      if (!mixer || !weather || !events.length || settings.muted) return;
      for (const cue of scoreEvents(events, listener)) play({ ...cue, delay: delay + (cue.delay ?? 0) });
    },
    dispose() {
      if (mixer) {
        document.removeEventListener('visibilitychange', visibility);
        mixer.dispose();
        mixer = undefined;
      }
      weather = null;
    },
  };
}
