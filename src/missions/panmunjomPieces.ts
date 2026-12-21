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
export const panmunjomPieces = (): ArchitecturePlacement[] => [
  // Negotiation ground north of the chalk
  piece('p92-conference-marquee', 89, 5, 3.2, 'full'),
  piece('p547-four-poles', 88, 17, 0, 'none'),
  piece('p548-camp-speaker', 78.5, 16, 0, 'none'),
  piece('p531-flag-table', 88.5, 25, 0, 'none'),
  piece('p532-name-plates', 79.5, 27, 0, 'none'),
  piece('p533-document-case', 81.5, 21.5, 0, 'none'),
  piece('p535-insignia-rock', 114.5, 33, 0, 'none'),
  piece('p546-gravel-circle', 107, 33, 0, 'none'),
  // West paddy and trench approach
  piece('p544-irrigation-gate', -34, 148.5, 0, 'none'),
  piece('p543-paddy-bridge', -35.5, 154, 0, 'none'),
  piece('p545-pine-wall', -23.5, 147, 2.1, 'low'),
  piece('p536-latrine-screen', 12, 109, 0, 'none'),
  piece('p560-duckboard-end', 3.5, 109, 0, 'none'),
  piece('p558-gravel-footprints', 3, 113, 0, 'none'),
  piece('p540-concertina', -3, 78, 0, 'none'),
  piece('p542-fighting-hole', -3, 74, 0, 'none'),
  piece('p541-sandbag-u', -3, 82.5, 0, 'none'),
  // Canvas shelters and the rear convoy track
  piece('p559-tent-stove-pipe', 53, 112, 0, 'none'),
  piece('p554-coffee-urn', 53, 108.5, 0, 'none'),
  piece('p537-lister-bag', 57.5, 112, 0, 'none'),
  piece('p538-immersion-heater', 52.5, 115.5, 0, 'none'),
  piece('p93-gp-tent', 62.5, 133, 3.2, 'full'),
  piece('p94-duckboards', 51.5, 146.5, 2.6, 'low'),
  piece('p556-mud-scrape', 59.5, 124.5, 0, 'none'),
  piece('p96-camp-grounds', 93, 97.5, 3.2, 'full'),
  piece('p551-camp-generator', 90, 111.5, 0, 'none'),
  piece('p539-jerry-row', 95, 111, 0, 'none'),
  piece('p555-burn-barrel', 83, 111, 0, 'none'),
  piece('p557-ash-tin', 78.5, 102, 0, 'none'),
  // Liaison post, creek crossing and evacuation bend
  piece('p549-field-wire', 148, 81.5, 0, 'none'),
  piece('p550-wire-spool', 148.5, 86, 0, 'none'),
  piece('p95-painted-rocks', 150, 95.5, 2.4, 'low'),
  piece('p552-ambulance', 219, 69, 0, 'none'),
  piece('p553-stretcher', 219, 65.5, 0, 'none'),
  piece('p534-star-jeep', 224, 65, 0, 'none'),
];
