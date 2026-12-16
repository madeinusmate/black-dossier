import * as THREE from 'three';

/**
 * Pull-back along the isometric axis. An orthographic view does not grow with
 * this distance; it only keeps a fully zoomed-out mission in front of the near plane.
 */
export const ISO_DIST = 120;
/** Camera distance the fog bands were painted at. Fog slides with the camera so close zoom is unchanged. */
export const ISO_FOG_BASELINE = 62;
export const ISO_ELEVATION = THREE.MathUtils.degToRad(38);
/** Azimuth of the authored view. The camera sits in the +X +Z quadrant. */
export const ISO_YAW_BASE = Math.PI / 4;

const lookTarget = new THREE.Vector3();
const lookProbe = new THREE.Object3D();

/** Camera offset for a yaw around Y. Quarter steps are ISO_YAW_BASE + n * π/2. */
export const fillIsoOffset = (yaw: number, out: THREE.Vector3): THREE.Vector3 =>
  out.set(
    Math.cos(ISO_ELEVATION) * ISO_DIST * Math.cos(yaw),
    Math.sin(ISO_ELEVATION) * ISO_DIST,
    Math.cos(ISO_ELEVATION) * ISO_DIST * Math.sin(yaw),
  );

/** Billboard orientation for a yaw. +Z faces the viewer, matching a non-camera lookAt. */
export const fillViewQuaternion = (yaw: number, out: THREE.Quaternion): THREE.Quaternion => {
  lookTarget.set(Math.cos(ISO_ELEVATION) * Math.cos(yaw), Math.sin(ISO_ELEVATION), Math.cos(ISO_ELEVATION) * Math.sin(yaw));
  lookProbe.position.set(0, 0, 0);
  lookProbe.up.set(0, 1, 0);
  lookProbe.quaternion.identity();
  lookProbe.lookAt(lookTarget);
  return out.copy(lookProbe.quaternion);
};

export const ISO_OFFSET = fillIsoOffset(ISO_YAW_BASE, new THREE.Vector3());

/** Orientation shared by the tactical camera and every painted billboard at the authored yaw. */
export const ISO_VIEW_QUATERNION = fillViewQuaternion(ISO_YAW_BASE, new THREE.Quaternion());

export interface ScreenBasis {
  /** Screen-right, on the ground. */
  rightX: number;
  rightZ: number;
  /** Toward the top of the screen, on the ground. */
  upX: number;
  upZ: number;
}

export const screenBasis = (yaw: number): ScreenBasis => ({
  rightX: Math.sin(yaw),
  rightZ: -Math.cos(yaw),
  upX: -Math.cos(yaw),
  upZ: -Math.sin(yaw),
});
