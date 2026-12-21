import * as THREE from 'three';
import { getFloorZoneAt } from '../../sim/collision';
import type { WorldState } from '../../sim/types';
import type { MaterialLibrary } from '../materials';
import { Masonry } from './houses';

// Use the same zone precedence as navigation. In particular, the stair halls
// remain dry when the study and café flood around them.
export function buildTide(lib: MaterialLibrary, root: THREE.Group, world: WorldState, stone: THREE.Material) {
  const changes = world.missionDef.clock!.beats.flatMap((beat) => beat.zoneSurface ?? []);
  const water = lib.track(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { time: { value: 0 } },
      vertexShader: `
      varying vec2 p;
      void main(){
        p=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      uniform float time;
      varying vec2 p;
      void main(){
        float flow=sin(p.x*1.5+p.y*2.3+sin(p.y*3.2)+time);
        float ripples=sin(p.y*11.+p.x*5.+flow*2.+time*0.75);
        float glint=smoothstep(0.82,1.,ripples)*smoothstep(0.5,1.,flow);
        gl_FragColor=vec4(vec3(.038,.156,.165)+.025*flow+.18*glint,.52+.12*glint);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  );
  const patches = changes.map(({ zoneId, surface }) => {
    const zone = world.floorZones.find((z) => z.id === zoneId)!;
    const { x, z, w, d } = zone;
    const batch = new Masonry(),
      group = new THREE.Group();
    if (surface === 'concrete') {
      for (let row = 0; row < d; row++)
        batch.box(x + w / 2, -0.27, z + row + 0.5, w, 0.34, 0.98, row % 2 ? '#a49a86' : '#b6a992');
      for (const side of [z + 0.3, z + d - 0.3])
        for (let i = 2; i < w; i += 4) batch.box(x + i, -0.3, side, 0.32, 1.3, 0.32, '#534335');
      batch.emit(lib, group, stone);
    } else {
      for (let j = z; j < z + d; j++) {
        let start: number | undefined;
        for (let i = x; i <= x + w; i++) {
          const wet = i < x + w && getFloorZoneAt(world, i + 0.5, j + 0.5, 0)?.id === zoneId;
          if (wet && start === undefined) start = i;
          if (!wet && start !== undefined) {
            batch.face(
              [
                [start, 0, j],
                [start, 0, j + 1],
                [i, 0, j + 1],
                [i, 0, j],
              ],
              '#ffffff',
            );
            start = undefined;
          }
        }
      }
      batch.emit(lib, group, water);
      group.children.forEach((o) => {
        o.castShadow = false;
        o.renderOrder = 3;
      });
    }
    root.add(group);
    return { group, zoneId, surface };
  });
  return (w: WorldState, time: number) => {
    water.uniforms.time!.value = time;
    for (const { group, zoneId, surface } of patches) {
      group.visible = w.floorZones.find((z) => z.id === zoneId)?.surface === surface;
      if (surface === 'wade') group.position.y = 0.59 + 0.24 * THREE.MathUtils.smoothstep(w.simTimeSec, 150, 720);
    }
  };
}
