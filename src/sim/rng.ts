export interface SeededRng {
  next: () => number;
  range: (min: number, max: number) => number;
  int: (min: number, max: number) => number;
  getState: () => number;
  setState: (state: number) => void;
}

export const createRng = (initialSeed: number): SeededRng => {
  let state = (initialSeed >>> 0) || 0x1a2b3c4d;

  const next = (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const range = (min: number, max: number): number => min + (max - min) * next();

  const int = (min: number, max: number): number =>
    Math.floor(range(min, max + 1));

  const getState = (): number => state >>> 0;

  const setState = (s: number): void => {
    state = (s >>> 0) || 0x1a2b3c4d;
  };

  return { next, range, int, getState, setState };
};
