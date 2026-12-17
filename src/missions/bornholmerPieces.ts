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
 * Bornholmer catalog in compound-local metres. The seal, the barrier gap and
 * the vent stay clear of the shells.
 */
export const bornholmerPieces = (): ArchitecturePlacement[] => [
  piece('p62-border-grounds', -164, 105, 3.2, 'full'),
  piece('p58-boesebruecke', -138, 103, 3.2, 'full'),
  piece('p60-wall-slabs', -112, 102, 3.2, 'full'),
  piece('p61-floodlight-mast', -90, 104, 3.2, 'full'),
  piece('p59-barrier-arm', -71, 101.5, 3.2, 'full'),
  piece('p379-tank-ditch', -53.9, 101.6, 3.2, 'full'),
  piece('p360-vehicle-trench', -39.3, 100.3, 3.2, 'full'),
  piece('p358-dog-run', -36.9, 107.9, 3.2, 'full'),
  piece('p359-fence-pair', -74.4, 111.6, 3.2, 'full'),
  piece('p380-halt-line', -62.8, 111.6, 3.2, 'full'),
  piece('p361-dragon-teeth', -117.6, 111.8, 3.2, 'full'),
  piece('p356-raked-strip', -51.8, 111.8, 3.2, 'full'),
  piece('p57-panel-tower', -106.5, 113, 3.2, 'full'),
  piece('p364-trabant-row', -148.4, 116.8, 3.2, 'full'),
  piece('p363-loudspeaker-mast', -29.1, 100.4, 3.2, 'full'),
  piece('p385-white-crossing-line', -140.9, 113.8, 3.2, 'full'),
  piece('p365-west-stair', -133.4, 115.3, 3.2, 'full'),
  piece('p384-searchlight-pair', -42.1, 113.3, 3.2, 'full'),
  piece('p370-asphalt-blob', -33.7, 113.7, 3.2, 'full'),
  piece('p371-cut-rails', -97.2, 114.9, 3.2, 'full'),
  piece('p357-tripwire-run', -87.2, 114.7, 3.2, 'full'),
  piece('p373-cable-conduit', -171.4, 116.4, 3.2, 'full'),
  piece('p376-generator-trailer', -162.6, 116.8, 3.2, 'full'),
  piece('p372-two-faces-of-the-wall', -155.3, 116.9, 3.2, 'full'),
  piece('p377-spare-arms', -126.2, 116.8, 3.2, 'full'),
  piece('p366-passport-window', -127.6, 112.7, 1.1, 'low'),
  piece('p368-flower-trough', -117.8, 116.6, 3.2, 'full'),
  piece('p369-sector-board', -78.4, 117.3, 3.2, 'full'),
  piece('p375-cigarette-pile', -72.5, 117.8, 1.1, 'low'),
  piece('p381-stand-off-rail', -66.8, 117.3, 1.1, 'low'),
  piece('p367-stamp-desk', -61.6, 117.7, 1.1, 'low'),
  piece('p374-kennel', -57, 118.1, 1.1, 'low'),
  piece('p362-border-telephone', -52.2, 117.9, 1.1, 'low'),
  piece('p382-crowd-barriers', -47.6, 117.8, 1.1, 'low'),
  piece('p383-west-phone-box', -28.1, 112.3, 1.1, 'low'),
  piece('p378-corner-mirror', -28.3, 115.6, 1.1, 'low'),
];
