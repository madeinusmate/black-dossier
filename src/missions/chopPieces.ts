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
export const chopPieces = (): ArchitecturePlacement[] => [
  // European gauge, service shed and turntable
  piece('p432-turntable', -48, 34, 3.2, 'full'),
  piece('p70-bogie-shed', -48, 18, 3.2, 'full'),
  piece('p74-inspection-pit', -29, 34, 3.2, 'full'),
  piece('p427-jack-row', -21, 26.5, 3.2, 'full'),
  piece('p426-loose-bogie', -16.5, 33, 1.1, 'low'),
  piece('p428-wheelset-rack', -15, 38.5, 3.2, 'full'),
  piece('p460-coupling-rack', -12, 29, 1.1, 'low'),
  piece('p431-weighbridge', -53, 64, 3.2, 'full'),
  piece('p430-scale-house', -53, 74, 3.2, 'full'),
  piece('p458-hydrant-puddle', -53, 56, 1.1, 'low'),
  piece('p446-seal-desk', -47.5, 56, 1.1, 'low'),
  piece('p447-chalk-board', -57.5, 57, 0, 'none'),
  piece('p445-rail-gate', -6, 77, 3.2, 'full'),
  piece('p72-border-hut', -6, 70, 1.1, 'low'),
  piece('p459-gauge-sign', -6, 84, 3.2, 'full'),
  // Freight consist south of the approach rail
  piece('p451-timber-wagon', -90, 57, 3.2, 'full'),
  piece('p449-cattle-wagon', -73, 57, 3.2, 'full'),
  piece('p452-tarped-wagon', -64.5, 46, 3.2, 'full'),
  piece('p448-brake-van', -37.5, 57, 3.2, 'full'),
  piece('p429-two-buffer-stops', -22, 58, 3.2, 'full'),
  // Switch road from the semaphore gantry
  piece('p73-semaphore-gantry', 288, -118, 3.2, 'full'),
  piece('p437-semaphore-wires', 288, -125.5, 3.2, 'full'),
  piece('p75-point-lever', 264, -85, 3.2, 'full'),
  piece('p438-point-rodding', 261, -75.5, 3.2, 'full'),
  piece('p444-mile-post', 264, -92.5, 1.1, 'low'),
  piece('p454-catch-siding', 204, 17, 3.2, 'full'),
  piece('p453-derail', 204, 23, 1.1, 'low'),
  piece('p456-weedy-siding', 204, 10.5, 3.2, 'full'),
  // Pit tools outside the wagon path
  piece('p439-gang-trolley', 75, 86.5, 3.2, 'full'),
  piece('p441-rail-stack', 72.5, 91.5, 3.2, 'full'),
  piece('p442-fishplate-keg', 69.5, 82, 1.1, 'low'),
  piece('p440-sleeper-crib', 83.5, 81.5, 1.1, 'low'),
  piece('p455-ballast-forks', 64, 82, 1.1, 'low'),
  piece('p457-shed-floodlight', 126, 1, 3.2, 'full'),
  piece('p443-pole-lanterns', 126, -5, 3.2, 'full'),
  // Broad gauge coal and water service
  piece('p77-yard-grounds', 188, 68.5, 3.2, 'full'),
  piece('p435-coaling-stage', 188, 54, 3.2, 'full'),
  piece('p433-ash-hoist', 188, 85, 3.2, 'full'),
  piece('p71-water-tower', 217, 72, 3.2, 'full'),
  piece('p434-water-crane', 217, 63, 3.2, 'full'),
  piece('p436-sand-dryer', 208.5, 72, 1.1, 'low'),
  piece('p450-tank-wagon', 242, 87, 3.2, 'full'),
  piece('p76-two-wagons', 260, 87, 3.2, 'full'),
];
