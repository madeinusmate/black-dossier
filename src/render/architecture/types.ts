import type * as THREE from 'three';
import type { MaterialLibrary } from '../materials';

// One study model for the dev yard. Origin is the southwest corner on the ground.
// build() must stay inside footprint and call lib.track on every geometry and material.
export interface ArchitectureElement {
  id: string;
  name: string;
  place: string;
  /** Which side of the authored model should face the starting camera. */
  front?: '+z' | '-z';
  footprint: { w: number; d: number };
  build: (lib: MaterialLibrary) => THREE.Group;
}
