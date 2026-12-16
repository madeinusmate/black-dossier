import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

type Pole = { ox: number; oz: number };

const clusterPoles = (count: number, spread: number): Pole[] => {
  const poles: Pole[] = [];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (count % 2) * 0.2;
    const r = spread * (0.78 + (i % 3) * 0.12);
    poles.push({ ox: Math.cos(a) * r, oz: Math.sin(a) * r });
  }
  return poles;
};

export const element: ArchitectureElement = {
  id: 'p53-bricole',
  name: 'Bricole',
  place: 'Venice',
  footprint: { w: 20, d: 12 },
  build: (lib: MaterialLibrary): THREE.Group => {
    const group = new THREE.Group();
    const wood = lib.color('#3a322a', { roughness: 0.78 });
    const wet = lib.color('#2a2622', { roughness: 0.7 });
    const pale = lib.color('#c2b49a', { roughness: 0.62 });
    const iron = lib.color('#5a554c', { roughness: 0.42, metalness: 0.55 });
    const rope = lib.color('#6d583c', { roughness: 0.9 });

    const waterMat = lib.track(new THREE.MeshStandardMaterial({ color: '#6e8c86', transparent: true, opacity: 0.72, roughness: 0.15 }));
    const waterGeo = lib.track(new THREE.PlaneGeometry(19.2, 11.2));
    waterGeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(10, 0.82, 6);
    group.add(water);

    const addCluster = (cx: number, cz: number, count: number, spread: number, height: number, yaw: number, biasX: number, biasZ: number): void => {
      const poles = clusterPoles(count, spread);
      const meetY = height * 0.84;
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      const tops: Array<{ x: number; y: number; z: number }> = [];
      for (const p of poles) {
        const ox = p.ox * cos - p.oz * sin;
        const oz = p.ox * sin + p.oz * cos;
        const base = new THREE.Vector3(cx + ox, 0.1, cz + oz);
        const top = new THREE.Vector3(cx + biasX, meetY, cz + biasZ);
        const dir = top.clone().sub(base);
        const len = dir.length();
        const unit = dir.clone().normalize();
        const geo = lib.track(new THREE.CylinderGeometry(0.055, 0.09, len, 6));
        const mesh = new THREE.Mesh(geo, wood);
        mesh.position.copy(base).addScaledVector(unit, len / 2);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
        group.add(mesh);
        const wetH = Math.min(0.9, len * 0.22);
        const wetGeo = lib.track(new THREE.CylinderGeometry(0.07, 0.09, wetH, 6));
        const wetMesh = new THREE.Mesh(wetGeo, wet);
        wetMesh.position.copy(base).addScaledVector(unit, wetH / 2);
        wetMesh.quaternion.copy(mesh.quaternion);
        group.add(wetMesh);
        const tipLen = 0.32;
        const tipGeo = lib.track(new THREE.CylinderGeometry(0.045, 0.055, tipLen, 6));
        const tip = new THREE.Mesh(tipGeo, pale);
        tip.position.copy(top).addScaledVector(unit, tipLen * 0.45);
        tip.quaternion.copy(mesh.quaternion);
        group.add(tip);
        tops.push({ x: top.x, y: top.y, z: top.z });
      }
      let ax = 0;
      let ay = 0;
      let az = 0;
      for (const t of tops) {
        ax += t.x;
        ay += t.y;
        az += t.z;
      }
      ax /= tops.length;
      ay /= tops.length;
      az /= tops.length;
      const ringR = 0.12 + count * 0.018;
      const ironGeo = lib.track(new THREE.TorusGeometry(ringR, 0.028, 6, 14));
      ironGeo.rotateX(Math.PI / 2);
      const band = new THREE.Mesh(ironGeo, iron);
      band.position.set(ax, ay, az);
      group.add(band);
      const ropeGeo = lib.track(new THREE.TorusGeometry(ringR + 0.04, 0.016, 5, 14));
      ropeGeo.rotateX(Math.PI / 2);
      const lash = new THREE.Mesh(ropeGeo, rope);
      lash.position.set(ax, ay - 0.18, az);
      group.add(lash);
    };

    addCluster(3.4, 3.6, 3, 0.46, 3.55, 0.25, 0.18, 0.06);
    addCluster(8.2, 8.15, 5, 0.52, 4.2, -0.45, -0.12, 0.16);
    addCluster(13.3, 3.15, 4, 0.44, 3.3, 0.7, 0.28, -0.1);
    addCluster(17.6, 7.7, 3, 0.5, 3.85, -0.85, -0.22, 0.2);
    addCluster(10.6, 5.2, 6, 0.4, 3.7, 0.15, 0.05, -0.18);

    return group;
  },
};
