import type { ArchitecturePlacement } from '../sim/types';

const piece = (
  id: string,
  x: number,
  z: number,
  collisionRadius: number,
  vision: ArchitecturePlacement['vision'],
): ArchitecturePlacement => ({
  id,
  elementId: id,
  x,
  z,
  rotation: 0,
  floor: 0,
  collisionRadius,
  vision,
  visionRadius: vision === 'none' ? 0 : Math.min(collisionRadius, 2.6),
});

// Positions are local to the compound origin. Keep approach lanes clear.
export const moscowPieces = (): ArchitecturePlacement[] => [
  // May Day viewing line along the north kerb
  piece('p81-bleachers', 48.5, 14.5, 3.2, 'full'),
  piece('p464-bleacher-numbers', 53.5, 7, 1.1, 'low'),
  piece('p485-carnation-trough', 41, 7, 1.1, 'low'),
  piece('p466-confetti', 62.5, 14, 1.1, 'low'),
  piece('p465-crowd-rail', 50, 2, 1.1, 'low'),
  piece('p483-reviewing-stand', 100, 15, 1.1, 'low'),
  piece('p484-microphone-cluster', 100, 11, 0, 'none'),
  piece('p481-baton-stand', 94.5, 10, 1.1, 'low'),
  piece('p463-horn-cluster', 106, 15, 1.1, 'low'),
  piece('p486-banner-board', 96, 5.5, 1.1, 'low'),
  piece('p461-portrait-frame', 93, 15, 1.1, 'low'),
  piece('p480-parade-kerb', 130, 15, 1.1, 'low'),
  piece('p462-roof-flag', 133, 11, 1.1, 'low'),
  piece('p479-bronze-rail', 123.5, 11, 1.1, 'low'),
  // Civic frontage and the metro on the south side
  piece('p78-stalinist-portico', 24, 57, 3.2, 'full'),
  piece('p492-pigeon-spikes', 54, 53, 1.1, 'low'),
  piece('p467-volga', 54, 58, 1.1, 'low'),
  piece('p80-metro-pavilion', 124.5, 53.5, 3.2, 'full'),
  piece('p478-escalator-slot', 114.5, 53, 1.1, 'low'),
  piece('p477-metro-m', 110, 58, 1.1, 'low'),
  piece('p482-militia-booth', 109.5, 52, 1.1, 'low'),
  piece('p493-washed-avenue', 148, 68, 3.2, 'full'),
  piece('p468-pobeda', 148, 59, 1.1, 'low'),
  piece('p490-steam-manhole', 148, 78, 1.1, 'low'),
  // Trolley junction and workers flats on the west lane
  piece('p82-trolley-wires', -23, 23, 3.2, 'full'),
  piece('p487-trolley-frog', -23, 8.5, 1.1, 'low'),
  piece('p488-trolleybus', -23, 37, 3.2, 'full'),
  piece('p83-granite-avenue', -49, 23, 3.2, 'full'),
  piece('p79-panel-wing', -7, 75, 3.2, 'full'),
  piece('p470-side-court', -7, 85, 1.1, 'low'),
  piece('p474-court-slide', -7, 66.5, 1.1, 'low'),
  piece('p475-court-line', -15.5, 67, 1.1, 'low'),
  piece('p471-panel-canopy', 3.5, 75, 1.1, 'low'),
  piece('p472-panel-joint', -0.5, 68, 0, 'none'),
  piece('p491-tv-aerials', -19.5, 75, 1.1, 'low'),
  piece('p495-one-lit-window', -7, 61, 1.1, 'low'),
  // Freight yard and engine shop siding
  piece('p469-bread-truck', 84, 110, 1.1, 'low'),
  piece('p473-radiator-pipe', 77, 110, 1.1, 'low'),
  piece('p476-coal-box', 84, 105, 1.1, 'low'),
  piece('p489-broken-slab', 181.5, 167, 3.2, 'full'),
  piece('p494-hydrant-and-hose', 168, 167, 1.1, 'low'),
];
