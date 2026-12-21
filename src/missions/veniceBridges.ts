// Half lengths include the stepped approaches. Both the walking surface and
// bridge masonry use this profile so feet stay on the crown of each crossing.
export const crossCanal = [36, 112, 186, 285, 372, 405, 485, 558];
export const veniceBridges = [
  ...crossCanal.map((x) => ({ x, z: 122, alongX: false, run: 8, width: 6, crown: 1.65 })),
  { x: 246, z: 142, alongX: true, run: 17, width: 8, crown: 2.14 },
  { x: 246, z: 241, alongX: true, run: 15, width: 16, crown: 2.6 },
  { x: 242, z: 313, alongX: true, run: 16, width: 7, crown: 2.14 },
];
export type VeniceBridge = (typeof veniceBridges)[number];
export const bridgeHeight = (b: VeniceBridge, u: number) =>
  0.46 + (b.crown - 0.46) * (1 - Math.pow(Math.min(1, Math.abs(u) / b.run), 1.65));
