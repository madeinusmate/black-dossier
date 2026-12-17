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

/**
 * Panmunjom catalog in compound-local metres. The conference tents, the chalk
 * and the latrine stay clear so the folio is still reached the same way.
 * Large shells stand in the open ground north of the wire.
 */
export const panmunjomPieces = (): ArchitecturePlacement[] => [
  piece('p96-camp-grounds', -70, -65, 3.2, 'full'),
  piece('p92-conference-marquee', -44, -68, 3.2, 'full'),
  piece('p95-painted-rocks', -21, -69, 2.4, 'low'),
  piece('p93-gp-tent', -70.75, -45, 3.2, 'full'),
  piece('p94-duckboards', -45, -43, 2.6, 'low'),
  piece('p545-pine-wall', -22.9, -48.65, 2.1, 'low'),
  piece('p531-flag-table', 40.7, 52.8, 0, 'none'),
  piece('p533-document-case', 47.1, 50.9, 0, 'none'),
  piece('p532-name-plates', 39.3, 59.35, 0, 'none'),
  piece('p535-insignia-rock', 47.7, 57.4, 0, 'none'),
  piece('p548-camp-speaker', 37.95, 63.25, 0, 'none'),
  piece('p536-latrine-screen', 34.2, 79.95, 0, 'none'),
  piece('p537-lister-bag', 33.3, 87.3, 0, 'none'),
  piece('p538-immersion-heater', 39.1, 86.9, 0, 'none'),
  piece('p541-sandbag-u', 34.5, 94.25, 0, 'none'),
  piece('p542-fighting-hole', 34.15, 101.95, 0, 'none'),
  piece('p556-mud-scrape', 34.4, 109.95, 0, 'none'),
  piece('p558-gravel-footprints', 82.2, 79.7, 0, 'none'),
  piece('p559-tent-stove-pipe', 80.2, 87.7, 0, 'none'),
  piece('p560-duckboard-end', 81.5, 95.4, 0, 'none'),
  piece('p554-coffee-urn', 91.2, 78.95, 0, 'none'),
  piece('p544-irrigation-gate', 92.3, 88, 0, 'none'),
  piece('p546-gravel-circle', 44.2, 116.2, 0, 'none'),
  piece('p547-four-poles', 55.8, 113.85, 0, 'none'),
  piece('p549-field-wire', 69.2, 113.4, 0, 'none'),
  piece('p543-paddy-bridge', 80.1, 114.4, 0, 'none'),
  piece('p540-concertina', 89, 113.2, 0, 'none'),
  piece('p552-ambulance', 98.35, 113.75, 0, 'none'),
  piece('p534-star-jeep', 106.15, 113.25, 0, 'none'),
  piece('p551-camp-generator', 112.6, 113.45, 0, 'none'),
  piece('p550-wire-spool', 118.5, 113.4, 0, 'none'),
  piece('p539-jerry-row', 123.65, 112.75, 0, 'none'),
  piece('p555-burn-barrel', 128.1, 113.1, 0, 'none'),
  piece('p553-stretcher', 132.6, 112.9, 0, 'none'),
  piece('p557-ash-tin', 136.85, 112.75, 0, 'none'),
];
