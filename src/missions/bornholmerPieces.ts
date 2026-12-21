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
export const bornholmerPieces = (): ArchitecturePlacement[] => [
  // East crowd lanes and passport counters
  piece('p363-loudspeaker-mast', 145, 38, 3.2, 'full'),
  piece('p382-crowd-barriers', 151, 38, 1.1, 'low'),
  piece('p381-stand-off-rail', 138.5, 38, 1.1, 'low'),
  piece('p369-sector-board', 145, 31, 3.2, 'full'),
  piece('p378-corner-mirror', 150, 34.5, 1.1, 'low'),
  piece('p364-trabant-row', 131, 75.5, 3.2, 'full'),
  piece('p366-passport-window', 124.5, 75, 1.1, 'low'),
  piece('p367-stamp-desk', 137, 75, 1.1, 'low'),
  piece('p375-cigarette-pile', 125, 79.5, 1.1, 'low'),
  piece('p362-border-telephone', 137, 79, 1.1, 'low'),
  piece('p376-generator-trailer', 102, 80, 3.2, 'full'),
  piece('p373-cable-conduit', 106.5, 84.5, 3.2, 'full'),
  piece('p377-spare-arms', 99, 76, 3.2, 'full'),
  // Border strip flanking the live barrier
  piece('p60-wall-slabs', 49, 15, 3.2, 'full', Math.PI / 2),
  piece('p358-dog-run', 59, 15, 3.2, 'full', Math.PI / 2),
  piece('p374-kennel', 39.5, 15, 1.1, 'low'),
  piece('p357-tripwire-run', 36.5, 19.5, 3.2, 'full'),
  piece('p57-panel-tower', 76, -3, 3.2, 'full'),
  piece('p61-floodlight-mast', 76, -16, 3.2, 'full'),
  piece('p384-searchlight-pair', 76, 4.5, 3.2, 'full'),
  piece('p379-tank-ditch', 47, 99, 3.2, 'full', Math.PI / 2),
  piece('p359-fence-pair', 58, 99, 3.2, 'full', Math.PI / 2),
  piece('p356-raked-strip', 36, 99, 3.2, 'full', Math.PI / 2),
  piece('p361-dragon-teeth', 53, 110.5, 3.2, 'full'),
  piece('p360-vehicle-trench', 86, 114, 3.2, 'full'),
  piece('p62-border-grounds', 82, 129, 3.2, 'full'),
  // Bridge approaches and the west tram stop
  piece('p58-boesebruecke', -9.5, 36.5, 3.2, 'full'),
  piece('p365-west-stair', 7.5, 39.5, 3.2, 'full'),
  piece('p371-cut-rails', -10.5, 47, 3.2, 'full'),
  piece('p59-barrier-arm', -6, 78, 3.2, 'full'),
  piece('p380-halt-line', -6, 88.5, 3.2, 'full'),
  piece('p385-white-crossing-line', -10.5, 68, 3.2, 'full'),
  piece('p372-two-faces-of-the-wall', -93, 65, 3.2, 'full'),
  piece('p370-asphalt-blob', -93, 70.5, 3.2, 'full'),
  piece('p383-west-phone-box', -156, 65, 1.1, 'low'),
  piece('p368-flower-trough', -156, 68.5, 3.2, 'full'),
];
