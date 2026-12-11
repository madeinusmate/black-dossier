import * as THREE from 'three';

/**
 * Pull-back along the fixed isometric axis. An orthographic view does not grow with
 * this distance; it only keeps a fully zoomed-out mission in front of the near plane.
 */
export const ISO_DIST = 120;
/** Camera distance the fog bands were painted at. Fog slides with the camera so close zoom is unchanged. */
export const ISO_FOG_BASELINE = 62;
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
