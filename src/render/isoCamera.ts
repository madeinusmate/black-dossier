import * as THREE from 'three';

export const ISO_DIST = 62;
export const ISO_ELEVATION = THREE.MathUtils.degToRad(38);
export const ISO_OFFSET = new THREE.Vector3(
  Math.cos(ISO_ELEVATION) * ISO_DIST * Math.SQRT1_2,
  Math.sin(ISO_ELEVATION) * ISO_DIST,
  Math.cos(ISO_ELEVATION) * ISO_DIST * Math.SQRT1_2,
);

/** Orientation shared by the fixed tactical camera and every painted billboard (+Z faces the viewer). */
export const ISO_VIEW_QUATERNION = (() => {
  const probe = new THREE.Object3D();
  probe.lookAt(ISO_OFFSET);
  return probe.quaternion.clone();
})();
