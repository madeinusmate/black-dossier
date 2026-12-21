import type { ArchitecturePlacement } from '../sim/types';

const piece = (
  id: string,
  x: number,
  z: number,
  collisionRadius: number,
  vision: ArchitecturePlacement['vision'],
  rotation = 0,
): ArchitecturePlacement => ({
  id,
  elementId: id,
  x,
  z,
  rotation,
  floor: 0,
  collisionRadius,
  vision,
  visionRadius: vision === 'none' ? 0 : Math.min(collisionRadius, 2.6),
});

// Positions are local to the compound origin. Keep approach lanes clear.
export const bratskPieces = (): ArchitecturePlacement[] => [
  // Angara works along the east edge of the apron
  piece('p85-intake-tower', 157.5, 4, 3.2, 'full'),
  piece('p84-dam-face', 132, -7, 3.2, 'full'),
  piece('p508-crest-rail', 145, 23, 1.1, 'low'),
  piece('p87-penstock', 129, 84, 3.2, 'full'),
  piece('p88-cofferdam-cells', 181, 82, 3.2, 'full'),
  piece('p507-spillway-notch', 148, 67.5, 3.2, 'full'),
  piece('p521-staff-gauge', 150, 82, 1.1, 'low'),
  piece('p522-log-boom', 164, 108, 3.2, 'full', Math.PI / 2),
  // Gantry approach and hoist
  piece('p509-gantry-crane', 194, -48, 1.1, 'low'),
  piece('p90-cableway-pylon', 94, -15, 3.2, 'full'),
  piece('p529-cable-tray', 116.5, -19, 1.1, 'low'),
  piece('p526-arc-lamp', 117, -23.5, 1.1, 'low'),
  piece('p89-formwork', 39, -10, 3.2, 'full'),
  piece('p501-formwork-stack', 39, 1, 1.1, 'low'),
  piece('p500-rebar-mat', 39, -21, 1.1, 'low'),
  piece('p503-vibrator-cable', 45, -20, 1.1, 'low'),
  piece('p502-tie-buckets', 33.5, -20, 1.1, 'low'),
  piece('p510-concrete-skip', 45, 0, 1.1, 'low'),
  // Concrete works and the signals cabin
  piece('p496-batch-plant', 20, 54, 3.2, 'full'),
  piece('p497-aggregate-cones', 20, 41, 3.2, 'full'),
  piece('p498-cement-silo', 21.5, 65, 3.2, 'full'),
  piece('p504-cure-burlap', 6.5, 54, 1.1, 'low'),
  piece('p519-rainbow-puddle', 49, 87, 1.1, 'low'),
  piece('p530-cement-footprints', 49, 82, 1.1, 'low'),
  piece('p527-welding-screen', 56, 87, 1.1, 'low'),
  piece('p528-oxygen-bottles', 43, 86, 1.1, 'low'),
  piece('p506-gallery-mouth', 85.5, 99.5, 1.1, 'low'),
  piece('p505-lime-seepage', 83, 93, 1.1, 'low'),
  piece('p523-blast-siren', 90, 91, 1.1, 'low'),
  piece('p91-dam-grounds', 56, 113, 3.2, 'full'),
  piece('p499-dump-truck', 32, 110, 1.1, 'low'),
  // Crew quarters between the west and downstream roads
  piece('p86-timber-barracks', -55, 66, 3.2, 'full'),
  piece('p514-june-laundry', -55, 78.5, 1.1, 'low'),
  piece('p513-bunk-light', -55, 54, 1.1, 'low'),
  piece('p512-mudroom', -41, 66, 1.1, 'low'),
  piece('p511-boot-wash', -61, 54.5, 1.1, 'low'),
  piece('p517-corduroy-road', -104, 152, 1.1, 'low'),
  piece('p518-culvert', -104, 159.5, 1.1, 'low'),
  piece('p516-stump-field', -104, 144, 3.2, 'full'),
  piece('p515-birch-stand', -94.5, 152.5, 1.1, 'low'),
  // Blasting stores and survey benchmark
  piece('p525-powder-magazine', 305, 208, 3.2, 'full'),
  piece('p524-blasting-mat', 305, 199.5, 1.1, 'low'),
  piece('p520-benchmark', 323.5, 267, 1.1, 'low'),
];
