import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { spatialize } from '../src/audio/cues';
import { spriteDirection } from '../src/render/characterSprites';
import {
  ISO_OFFSET,
  ISO_VIEW_QUATERNION,
  ISO_YAW_BASE,
  fillIsoOffset,
  fillViewQuaternion,
  screenBasis,
} from '../src/render/isoCamera';

describe('map rotation', () => {
  it('keeps the authored view on the +X +Z diagonal', () => {
    const offset = fillIsoOffset(ISO_YAW_BASE, new THREE.Vector3());
    expect(offset.x).toBeCloseTo(ISO_OFFSET.x, 8);
    expect(offset.y).toBeCloseTo(ISO_OFFSET.y, 8);
    expect(offset.z).toBeCloseTo(ISO_OFFSET.z, 8);
    expect(offset.x).toBeGreaterThan(0);
    expect(offset.z).toBeGreaterThan(0);
    const facing = fillViewQuaternion(ISO_YAW_BASE, new THREE.Quaternion());
    expect(Math.abs(facing.dot(ISO_VIEW_QUATERNION))).toBeCloseTo(1, 6);
  });

  it('orbits the camera the opposite way from a clockwise map turn', () => {
    const authored = fillIsoOffset(ISO_YAW_BASE, new THREE.Vector3());
    const clockwise = fillIsoOffset(ISO_YAW_BASE - Math.PI / 2, new THREE.Vector3());
    expect(authored.z).toBeGreaterThan(0);
    expect(clockwise.x).toBeGreaterThan(0);
    expect(clockwise.z).toBeLessThan(0);
    expect(clockwise.y).toBeCloseTo(authored.y, 6);
  });

  it('keeps pan axes unit length and square to each other at all four views', () => {
    for (let quarter = 0; quarter < 4; quarter += 1) {
      const yaw = ISO_YAW_BASE - quarter * (Math.PI / 2);
      const basis = screenBasis(yaw);
      expect(Math.hypot(basis.rightX, basis.rightZ)).toBeCloseTo(1, 6);
      expect(Math.hypot(basis.upX, basis.upZ)).toBeCloseTo(1, 6);
      expect(basis.rightX * basis.upX + basis.rightZ * basis.upZ).toBeCloseTo(0, 6);
    }
    const base = screenBasis(ISO_YAW_BASE);
    expect(base.rightX).toBeCloseTo(Math.SQRT1_2, 8);
    expect(base.rightZ).toBeCloseTo(-Math.SQRT1_2, 8);
    expect(base.upX).toBeCloseTo(-Math.SQRT1_2, 8);
    expect(base.upZ).toBeCloseTo(-Math.SQRT1_2, 8);
  });

  it('puts a figure facing the camera on the front row at every view', () => {
    for (let quarter = 0; quarter < 4; quarter += 1) {
      const yaw = ISO_YAW_BASE - quarter * (Math.PI / 2);
      expect(spriteDirection(yaw, yaw)).toEqual({ row: 0, mirrored: false });
      expect(spriteDirection(yaw + Math.PI, yaw).row).toBe(4);
    }
  });

  it('keeps the default stereo image and swings it with the view', () => {
    const listener = { x: 10, y: 0, z: 10 };
    const event = { type: 'hit' as const, pos: { x: 14, y: 0, z: 10 } };
    const authored = spatialize(event, listener);
    const explicit = spatialize(event, { ...listener, yaw: ISO_YAW_BASE });
    expect(explicit.pan).toBeCloseTo(authored.pan!, 6);
    expect(authored.pan).toBeGreaterThan(0);
    const turned = spatialize(event, { ...listener, yaw: ISO_YAW_BASE - Math.PI / 2 });
    expect(turned.pan!).toBeLessThan(0);
  });
});
