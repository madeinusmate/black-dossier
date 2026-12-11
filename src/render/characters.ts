import * as THREE from 'three';
import type { EnemyArchetype, FactionId, OperativeRole } from '../sim/types';

type Headgear =
  | 'helmet'
  | 'cap'
  | 'peaked_cap'
  | 'beret'
  | 'ushanka'
  | 'watch_cap'
  | 'hood'
  | 'bare'
  | 'fedora'
  | 'field_cap'
  | 'headphones';

type WeaponKind = 'rifle' | 'smg' | 'pistol' | 'sniper' | 'lmg' | 'none' | 'harpoon' | 'carbine';
type PackKind = 'radio' | 'medic' | 'satchel' | 'backpack' | 'none';
type Extra = 'webbing' | 'armband' | 'goggles' | 'binoculars' | 'bandolier' | 'glasses' | 'scarf' | 'cape';

export interface CharacterLook {
  coat: string;
  trousers: string;
  boots: string;
  skin: string;
  hair: string;
  accent: string;
  headgear: Headgear;
  headgearColor: string;
  longCoat: boolean;
  weapon: WeaponKind;
  pack: PackKind;
  extras: Extra[];
  scale: number;
}

const FACTION_BASE: Record<FactionId, Omit<CharacterLook, 'weapon' | 'pack' | 'extras' | 'scale'>> = {
  warsaw_pact: {
    coat: '#5d5a3c',
    trousers: '#47452f',
    boots: '#1d1a16',
    skin: '#c99d7e',
    hair: '#3b2c20',
    accent: '#7d2b22',
    headgear: 'helmet',
    headgearColor: '#4a5035',
    longCoat: true,
  },
  stasi: {
    coat: '#5a6156',
    trousers: '#474d45',
    boots: '#18171a',
    skin: '#d2a586',
    hair: '#2f2620',
    accent: '#8b2a20',
    headgear: 'peaked_cap',
    headgearColor: '#4a5146',
    longCoat: true,
  },
  jade_syndicate: {
    coat: '#28313d',
    trousers: '#20242b',
    boots: '#141414',
    skin: '#d4a982',
    hair: '#151312',
    accent: '#b38a3e',
    headgear: 'cap',
    headgearColor: '#2a2c30',
    longCoat: false,
  },
  soviet_arctic: {
    coat: '#d5d9dc',
    trousers: '#bfc4c8',
    boots: '#2a2622',
    skin: '#d6a98e',
    hair: '#4a3a2c',
    accent: '#7f2a22',
    headgear: 'ushanka',
    headgearColor: '#e4e1d8',
    longCoat: true,
  },
  western_ops: {
    coat: '#4b5532',
    trousers: '#3c4430',
    boots: '#1e1a15',
    skin: '#d0a283',
    hair: '#3a2a1e',
    accent: '#4c956c',
    headgear: 'bare',
    headgearColor: '#3f5a2c',
    longCoat: false,
  },
  civilian: {
    coat: '#5f6b74',
    trousers: '#3e4246',
    boots: '#2a2018',
    skin: '#d0a283',
    hair: '#3a2a1e',
    accent: '#9aa3a8',
    headgear: 'cap',
    headgearColor: '#4a4a46',
    longCoat: false,
  },
};

export const getEnemyLook = (archetype: EnemyArchetype, faction: FactionId, seed = 0): CharacterLook => {
  const base = FACTION_BASE[faction] ?? FACTION_BASE.warsaw_pact;
  const look: CharacterLook = { ...base, weapon: 'rifle', pack: 'none', extras: [], scale: 1 };
  switch (archetype) {
    case 'officer':
      look.headgear = faction === 'jade_syndicate' ? 'fedora' : 'peaked_cap';
      look.coat = faction === 'soviet_arctic' ? '#bfc4c2' : faction === 'jade_syndicate' ? '#3a3530' : '#4b4f45';
      look.weapon = 'pistol';
      look.longCoat = true;
      look.extras = ['webbing'];
      break;
    case 'elite_soldier':
      look.coat = faction === 'soviet_arctic' ? '#e2e4e6' : faction === 'jade_syndicate' ? '#1d2126' : '#3e4234';
      look.headgear = faction === 'jade_syndicate' ? 'cap' : 'helmet';
      look.headgearColor = faction === 'soviet_arctic' ? '#eceae2' : '#353a2c';
      look.weapon = 'smg';
      look.longCoat = false;
      look.extras = ['webbing'];
      look.scale = 1.04;
      break;
    case 'sniper':
      look.weapon = 'sniper';
      look.headgear = 'hood';
      look.extras = ['cape'];
      look.longCoat = false;
      break;
    case 'radio_operator':
      look.weapon = 'pistol';
      look.pack = 'radio';
      look.headgear = 'headphones';
      look.longCoat = false;
      break;
    case 'technician':
      look.coat = faction === 'soviet_arctic' ? '#7c8790' : '#4d5a66';
      look.trousers = look.coat;
      look.headgear = 'field_cap';
      look.headgearColor = '#3c4650';
      look.weapon = 'none';
      look.pack = 'satchel';
      look.longCoat = false;
      break;
    case 'dog_handler':
      look.weapon = 'smg';
      look.longCoat = faction !== 'jade_syndicate';
      break;
    case 'driver':
      look.coat = '#3e2f22';
      look.headgear = 'cap';
      look.headgearColor = '#2e2a26';
      look.weapon = 'pistol';
      look.longCoat = false;
      break;
    case 'civilian': {
      const palettes = ['#6c5a44', '#5f6b74', '#7a6f5d', '#e2e0d8', '#4f5948'];
      look.coat = palettes[Math.abs(seed) % palettes.length]!;
      look.trousers = '#3a3834';
      look.headgear = seed % 3 === 0 ? 'fedora' : seed % 3 === 1 ? 'cap' : 'bare';
      look.headgearColor = '#3a342c';
      look.weapon = 'none';
      look.longCoat = seed % 2 === 0;
      break;
    }
    default:
      break;
  }
  return look;
};

export const getOperativeLook = (role: OperativeRole, arctic: boolean): CharacterLook => {
  const base: CharacterLook = {
    ...FACTION_BASE.western_ops,
    weapon: 'pistol',
    pack: 'none',
    extras: [],
    scale: 1,
  };
  switch (role) {
    case 'green_beret':
      return { ...base, headgear: 'beret', headgearColor: '#41602c', extras: ['webbing'], weapon: 'pistol', pack: 'backpack' };
    case 'marine':
      return {
        ...base,
        coat: '#1d2428',
        trousers: '#1a2024',
        boots: '#121416',
        skin: '#d8a888',
        hair: '#8a4a26',
        headgear: 'watch_cap',
        headgearColor: '#18191b',
        extras: ['goggles'],
        weapon: 'harpoon',
      };
    case 'sniper':
      return {
        ...base,
        coat: arctic ? '#dcdcd2' : '#8f8b6a',
        trousers: arctic ? '#cfd0c6' : '#5d5a44',
        hair: '#3a2a20',
        headgear: 'hood',
        headgearColor: arctic ? '#e4e4da' : '#7d7a5c',
        extras: ['scarf', 'cape'],
        weapon: 'sniper',
      };
    case 'sapper':
      return { ...base, coat: '#5a3b26', headgear: 'bare', hair: '#c99d80', extras: ['webbing'], weapon: 'smg', pack: 'satchel' };
    case 'spy':
      return {
        ...base,
        coat: '#b5a585',
        trousers: '#2a2830',
        boots: '#1a1418',
        skin: '#e2b89c',
        hair: '#121012',
        headgear: 'bare',
        longCoat: true,
        weapon: 'pistol',
      };
    case 'engineer':
      return {
        ...base,
        coat: '#6b6f71',
        trousers: '#5d6163',
        hair: '#d8c28a',
        headgear: 'bare',
        extras: ['glasses'],
        weapon: 'carbine',
        pack: 'satchel',
      };
    case 'radio_operator':
      return {
        ...base,
        coat: '#4e5b70',
        trousers: '#3c4350',
        skin: '#5e3c2a',
        hair: '#151110',
        headgear: 'headphones',
        headgearColor: '#2a2a2c',
        pack: 'radio',
        weapon: 'pistol',
      };
    case 'medic':
      return {
        ...base,
        coat: '#55593b',
        hair: '#d6bf86',
        headgear: 'bare',
        extras: ['armband'],
        pack: 'medic',
        weapon: 'pistol',
      };
    case 'weapons_specialist':
      return {
        ...base,
        coat: '#5d5f3a',
        hair: '#6b4a2e',
        headgear: 'bare',
        extras: ['bandolier'],
        weapon: 'lmg',
        pack: 'backpack',
        scale: 1.1,
      };
    case 'recon':
      return {
        ...base,
        coat: '#4a5a3a',
        trousers: '#3b4630',
        hair: '#141210',
        headgear: 'field_cap',
        headgearColor: '#4a5a3a',
        extras: ['binoculars'],
        weapon: 'carbine',
      };
  }
};

const geoCache = new Map<string, THREE.BufferGeometry>();
const cachedGeo = (key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry => {
  let g = geoCache.get(key);
  if (!g) {
    g = make();
    geoCache.set(key, g);
  }
  return g;
};

const capsule = (r: number, len: number): THREE.BufferGeometry =>
  cachedGeo(`cap_${r}_${len}`, () => new THREE.CapsuleGeometry(r, len, 3, 7));
const box = (x: number, y: number, z: number): THREE.BufferGeometry =>
  cachedGeo(`box_${x}_${y}_${z}`, () => new THREE.BoxGeometry(x, y, z));
const sphere = (r: number, w = 10, h = 8): THREE.BufferGeometry =>
  cachedGeo(`sph_${r}_${w}_${h}`, () => new THREE.SphereGeometry(r, w, h));
const cyl = (rt: number, rb: number, h: number, seg = 8): THREE.BufferGeometry =>
  cachedGeo(`cyl_${rt}_${rb}_${h}_${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
const dome = (r: number): THREE.BufferGeometry =>
  cachedGeo(`dome_${r}`, () => new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55));

const matCache = new Map<string, THREE.MeshStandardMaterial>();

// Characters mark their pixels with alpha 0.5 in the pixel-art render target so the post pass
// can draw sprite outlines around units only. Disabled when rendering straight to the canvas.
const unitMaskUniform = { value: 0 };
export const setUnitMaskEnabled = (enabled: boolean): void => {
  unitMaskUniform.value = enabled ? 1 : 0;
};
export const markUnitPixels = (shader: THREE.WebGLProgramParametersWithUniforms): void => {
  shader.uniforms.uUnitMask = unitMaskUniform;
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', 'uniform float uUnitMask;\nvoid main() {')
    .replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
{
  // Sprite-style top light: lit helmets and shoulders, darker flanks
  float bdTop = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
  gl_FragColor.rgb *= mix(1.0, mix(0.82, 1.38, clamp(bdTop * 0.5 + 0.5, 0.0, 1.0)), uUnitMask);
}
gl_FragColor.a = mix(gl_FragColor.a, 0.5, uUnitMask);`,
    );
};

/** Outline tag only, for painted sprites whose shading is already in the art. */
export const markUnitPixelsFlat = (shader: THREE.WebGLProgramParametersWithUniforms): void => {
  shader.uniforms.uUnitMask = unitMaskUniform;
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', 'uniform float uUnitMask;\nvoid main() {')
    .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a = mix(gl_FragColor.a, 0.5, uUnitMask);');
};

// Every character material writes stencil=1 so x-ray silhouettes skip pixels already covered by a body.
const charMat = (hex: string, roughness = 0.8, metalness = 0.05): THREE.MeshStandardMaterial => {
  const key = `${hex}_${roughness}_${metalness}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });
    m.stencilWrite = true;
    m.stencilRef = 1;
    m.stencilFunc = THREE.AlwaysStencilFunc;
    m.stencilZPass = THREE.ReplaceStencilOp;
    m.onBeforeCompile = markUnitPixels;
    matCache.set(key, m);
  }
  return m;
};

const silhouetteCache = new Map<string, THREE.MeshBasicMaterial>();
const silhouetteMat = (hex: string): THREE.MeshBasicMaterial => {
  let m = silhouetteCache.get(hex);
  if (!m) {
    m = new THREE.MeshBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      depthFunc: THREE.GreaterDepth,
    });
    m.stencilWrite = true;
    m.stencilRef = 1;
    m.stencilFunc = THREE.NotEqualStencilFunc;
    m.stencilFail = THREE.KeepStencilOp;
    m.stencilZFail = THREE.KeepStencilOp;
    m.stencilZPass = THREE.KeepStencilOp;
    silhouetteCache.set(hex, m);
  }
  return m;
};

export interface DogRig {
  root: THREE.Group;
  legs: THREE.Group[];
  tail: THREE.Group;
  head: THREE.Group;
}

export interface HumanoidRig {
  root: THREE.Group;
  body: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  foreL: THREE.Group;
  armR: THREE.Group;
  foreR: THREE.Group;
  legL: THREE.Group;
  shinL: THREE.Group;
  legR: THREE.Group;
  shinR: THREE.Group;
  weapon: THREE.Group | null;
  rope: THREE.Mesh;
  dog: DogRig | null;
  silhouettes: THREE.Mesh[];
  look: CharacterLook;
  hipHeight: number;
  pose: Record<string, number>;
}

const addMesh = (
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  parent.add(m);
  return m;
};

const buildWeapon = (kind: WeaponKind): THREE.Group | null => {
  if (kind === 'none') return null;
  const g = new THREE.Group();
  const metal = charMat('#1f2224', 0.45, 0.6);
  const wood = charMat('#5a3c24', 0.7, 0.05);
  const lengths: Record<Exclude<WeaponKind, 'none'>, number> = {
    rifle: 1.0,
    smg: 0.62,
    pistol: 0.2,
    sniper: 1.18,
    lmg: 1.08,
    harpoon: 0.92,
    carbine: 0.86,
  };
  const len = lengths[kind];
  if (kind === 'pistol') {
    addMesh(g, box(0.2, 0.05, 0.035), metal, 0.08, 0.0, 0);
    addMesh(g, box(0.05, 0.1, 0.03), wood, 0.0, -0.05, 0);
    return g;
  }
  // Barrel along +X from the hand
  addMesh(g, box(len * 0.62, 0.045, 0.04), metal, len * 0.42, 0.02, 0);
  addMesh(g, box(len * 0.42, 0.07, 0.05), kind === 'harpoon' ? metal : wood, -len * 0.05, -0.01, 0);
  if (kind === 'sniper') addMesh(g, cyl(0.028, 0.028, 0.3, 6), metal, 0.22, 0.08, 0).rotation.z = Math.PI / 2;
  if (kind === 'lmg') {
    addMesh(g, box(0.1, 0.12, 0.05), metal, 0.18, 0.1, 0);
    addMesh(g, box(0.02, 0.22, 0.02), metal, len * 0.62, -0.1, 0.05).rotation.x = 0.35;
    addMesh(g, box(0.02, 0.22, 0.02), metal, len * 0.62, -0.1, -0.05).rotation.x = -0.35;
  }
  if (kind === 'smg') addMesh(g, box(0.04, 0.16, 0.03), metal, 0.1, -0.09, 0);
  if (kind === 'harpoon') addMesh(g, cyl(0.0, 0.03, 0.14, 6), charMat('#c9ced2', 0.3, 0.8), len * 0.78, 0.02, 0).rotation.z = -Math.PI / 2;
  return g;
};

const buildHeadgear = (head: THREE.Group, look: CharacterLook): void => {
  const hg = charMat(look.headgearColor, 0.75);
  const hair = charMat(look.hair, 0.9);
  switch (look.headgear) {
    case 'helmet':
      addMesh(head, dome(0.165), hg, 0, 0.04, 0).scale.set(1.05, 0.95, 1.05);
      addMesh(head, cyl(0.19, 0.19, 0.02, 12), hg, 0, 0.035, 0);
      break;
    case 'cap':
      addMesh(head, cyl(0.135, 0.15, 0.08, 10), hg, 0, 0.1, 0);
      addMesh(head, box(0.1, 0.015, 0.2), hg, 0.12, 0.065, 0);
      break;
    case 'peaked_cap':
      addMesh(head, cyl(0.19, 0.14, 0.07, 12), hg, 0.0, 0.14, 0);
      addMesh(head, cyl(0.142, 0.142, 0.035, 12), charMat(look.accent, 0.6), 0, 0.095, 0);
      addMesh(head, box(0.1, 0.015, 0.18), charMat('#141414', 0.4), 0.12, 0.075, 0);
      break;
    case 'beret':
      addMesh(head, cyl(0.16, 0.15, 0.06, 12), hg, -0.01, 0.11, 0.03).rotation.x = -0.22;
      addMesh(head, sphere(0.02, 6, 4), charMat('#c9a227', 0.4, 0.6), 0.07, 0.12, -0.08);
      break;
    case 'ushanka':
      addMesh(head, cyl(0.17, 0.165, 0.13, 12), hg, 0, 0.1, 0);
      addMesh(head, box(0.12, 0.12, 0.03), hg, -0.01, 0.0, 0.16);
      addMesh(head, box(0.12, 0.12, 0.03), hg, -0.01, 0.0, -0.16);
      break;
    case 'watch_cap':
      addMesh(head, dome(0.15), hg, 0, 0.03, 0).scale.set(1, 1.1, 1);
      break;
    case 'hood':
      addMesh(head, sphere(0.175, 10, 8), hg, -0.02, 0.02, 0).scale.set(1.05, 1.08, 1.05);
      break;
    case 'fedora':
      addMesh(head, cyl(0.12, 0.13, 0.1, 10), hg, 0, 0.13, 0);
      addMesh(head, cyl(0.21, 0.21, 0.015, 14), hg, 0, 0.085, 0);
      break;
    case 'field_cap':
      addMesh(head, cyl(0.14, 0.15, 0.09, 10), hg, 0, 0.1, 0);
      addMesh(head, box(0.11, 0.015, 0.2), hg, 0.12, 0.06, 0);
      break;
    case 'headphones':
      addMesh(head, dome(0.135), hair, 0, 0.03, 0);
      addMesh(head, cyl(0.05, 0.05, 0.04, 8), charMat('#1b1c1e', 0.5), 0, 0, 0.14).rotation.x = Math.PI / 2;
      addMesh(head, cyl(0.05, 0.05, 0.04, 8), charMat('#1b1c1e', 0.5), 0, 0, -0.14).rotation.x = Math.PI / 2;
      break;
    case 'bare':
    default:
      addMesh(head, dome(0.138), hair, -0.01, 0.025, 0);
      break;
  }
};

const buildDog = (): DogRig => {
  const root = new THREE.Group();
  const fur = charMat('#3b2b1f', 0.9);
  const dark = charMat('#1e1610', 0.9);
  const torso = addMesh(root, capsule(0.13, 0.42), fur, 0, 0.42, 0);
  torso.rotation.z = Math.PI / 2;
  const head = new THREE.Group();
  head.position.set(0.36, 0.56, 0);
  root.add(head);
  addMesh(head, box(0.2, 0.15, 0.15), fur, 0.04, 0, 0);
  addMesh(head, box(0.12, 0.08, 0.09), dark, 0.16, -0.03, 0);
  addMesh(head, box(0.03, 0.09, 0.04), dark, -0.02, 0.1, 0.05);
  addMesh(head, box(0.03, 0.09, 0.04), dark, -0.02, 0.1, -0.05);
  const tail = new THREE.Group();
  tail.position.set(-0.32, 0.5, 0);
  root.add(tail);
  addMesh(tail, capsule(0.025, 0.2), fur, -0.08, 0.06, 0).rotation.z = 0.9;
  const legs: THREE.Group[] = [];
  for (const [lx, lz] of [
    [0.2, 0.08],
    [0.2, -0.08],
    [-0.2, 0.08],
    [-0.2, -0.08],
  ] as Array<[number, number]>) {
    const leg = new THREE.Group();
    leg.position.set(lx, 0.38, lz);
    root.add(leg);
    addMesh(leg, capsule(0.035, 0.26), dark, 0, -0.18, 0);
    legs.push(leg);
  }
  return { root, legs, tail, head };
};

export const createHumanoidRig = (
  look: CharacterLook,
  opts: { silhouetteColor?: string; withDog?: boolean } = {},
): HumanoidRig => {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  body.scale.setScalar(look.scale);

  const hipHeight = 0.94;
  const coat = charMat(look.coat);
  const trousers = charMat(look.trousers);
  const boots = charMat(look.boots, 0.6);
  const skin = charMat(look.skin, 0.75);
  const accent = charMat(look.accent, 0.6);
  const strap = charMat('#3a2e20', 0.7);

  const hips = new THREE.Group();
  hips.position.y = hipHeight;
  body.add(hips);
  addMesh(hips, box(0.24, 0.2, 0.36), trousers, 0, 0, 0);
  if (look.longCoat) {
    const skirt = addMesh(hips, cyl(0.2, 0.27, 0.52, 10), coat, 0, -0.24, 0);
    skirt.scale.set(0.8, 1, 1);
  }

  const makeLeg = (side: number): [THREE.Group, THREE.Group] => {
    const leg = new THREE.Group();
    leg.position.set(0, -0.06, side * 0.1);
    hips.add(leg);
    addMesh(leg, capsule(0.075, 0.3), trousers, 0, -0.21, 0);
    const shin = new THREE.Group();
    shin.position.y = -0.43;
    leg.add(shin);
    addMesh(shin, capsule(0.065, 0.3), trousers, 0, -0.2, 0);
    addMesh(shin, box(0.26, 0.1, 0.13), boots, 0.05, -0.43, 0);
    return [leg, shin];
  };
  const [legL, shinL] = makeLeg(-1);
  const [legR, shinR] = makeLeg(1);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);
  addMesh(torso, box(0.26, 0.5, 0.42), coat, 0, 0.27, 0);
  addMesh(torso, box(0.22, 0.12, 0.36), coat, 0, 0.55, 0);
  addMesh(torso, box(0.27, 0.05, 0.43), strap, 0, 0.04, 0);

  if (look.extras.includes('webbing')) {
    addMesh(torso, box(0.28, 0.06, 0.06), strap, 0, 0.32, 0.1).rotation.x = 0.5;
    addMesh(torso, box(0.28, 0.06, 0.06), strap, 0, 0.32, -0.1).rotation.x = -0.5;
    addMesh(torso, box(0.1, 0.1, 0.14), strap, 0.13, 0.1, 0.12);
  }
  if (look.extras.includes('bandolier')) {
    addMesh(torso, box(0.29, 0.07, 0.09), charMat('#a8862f', 0.4, 0.6), 0, 0.3, 0).rotation.x = 0.75;
    addMesh(torso, box(0.29, 0.07, 0.09), charMat('#a8862f', 0.4, 0.6), 0, 0.3, 0).rotation.x = -0.75;
  }
  if (look.extras.includes('binoculars')) {
    addMesh(torso, box(0.08, 0.1, 0.16), charMat('#1d1f1e', 0.5, 0.3), 0.15, 0.3, 0);
  }
  if (look.extras.includes('scarf')) {
    addMesh(torso, cyl(0.13, 0.15, 0.08, 10), charMat('#6b6a4c', 0.9), 0, 0.6, 0);
  }
  if (look.extras.includes('cape')) {
    const cape = addMesh(torso, box(0.06, 0.62, 0.46), charMat(look.coat === '#dcdcd2' ? '#e7e7dd' : '#6e6c4c', 0.95), -0.15, 0.24, 0);
    cape.rotation.z = -0.08;
  }

  switch (look.pack) {
    case 'radio':
      addMesh(torso, box(0.18, 0.38, 0.3), charMat('#3f4536', 0.7), -0.22, 0.3, 0);
      addMesh(torso, cyl(0.008, 0.008, 0.9, 4), charMat('#111111', 0.5), -0.24, 0.9, 0.1);
      break;
    case 'medic':
      addMesh(torso, box(0.16, 0.3, 0.3), charMat('#e8e4d8', 0.8), -0.2, 0.28, 0);
      addMesh(torso, box(0.02, 0.12, 0.04), charMat('#b3261e', 0.6), -0.29, 0.3, 0);
      addMesh(torso, box(0.02, 0.04, 0.12), charMat('#b3261e', 0.6), -0.29, 0.3, 0);
      break;
    case 'satchel':
      addMesh(torso, box(0.14, 0.22, 0.26), charMat('#5c4a2e', 0.8), -0.18, 0.15, -0.12);
      break;
    case 'backpack':
      addMesh(torso, box(0.18, 0.34, 0.32), charMat('#4b4f33', 0.85), -0.21, 0.3, 0);
      break;
    default:
      break;
  }

  const head = new THREE.Group();
  head.position.y = 0.72;
  torso.add(head);
  addMesh(head, cyl(0.06, 0.07, 0.1, 8), skin, 0, -0.08, 0);
  addMesh(head, sphere(0.125, 12, 10), skin, 0.01, 0.04, 0).scale.set(1.0, 1.08, 0.95);
  if (look.extras.includes('glasses')) addMesh(head, box(0.02, 0.03, 0.18), charMat('#c9a227', 0.3, 0.7), 0.12, 0.05, 0);
  if (look.extras.includes('goggles')) addMesh(head, box(0.06, 0.06, 0.2), charMat('#28343a', 0.2, 0.6), 0.06, 0.15, 0);
  buildHeadgear(head, look);

  const makeArm = (side: number): [THREE.Group, THREE.Group] => {
    const arm = new THREE.Group();
    arm.position.set(0, 0.52, side * 0.25);
    torso.add(arm);
    addMesh(arm, capsule(0.062, 0.2), coat, 0, -0.15, 0);
    if (side < 0 && look.extras.includes('armband')) {
      addMesh(arm, cyl(0.07, 0.07, 0.07, 8), charMat('#efece4', 0.7), 0, -0.1, 0);
      addMesh(arm, box(0.05, 0.05, 0.02), charMat('#b3261e', 0.6), 0.0, -0.1, -0.07);
    }
    const fore = new THREE.Group();
    fore.position.y = -0.3;
    arm.add(fore);
    addMesh(fore, capsule(0.055, 0.18), coat, 0, -0.13, 0);
    addMesh(fore, sphere(0.055, 8, 6), skin, 0, -0.28, 0);
    return [arm, fore];
  };
  const [armL, foreL] = makeArm(-1);
  const [armR, foreR] = makeArm(1);

  const weapon = buildWeapon(look.weapon);
  if (weapon) {
    // Weapon sits in the right hand, barrel along the forearm's forward axis
    weapon.position.set(0.02, -0.29, 0);
    weapon.rotation.z = -Math.PI / 2;
    foreR.add(weapon);
  }

  const rope = new THREE.Mesh(cyl(0.12, 0.12, 0.05, 10), accent);
  rope.material = charMat('#c8b27a', 0.9);
  rope.position.set(0, 0.0, 0);
  rope.visible = false;
  torso.add(rope);

  let dog: DogRig | null = null;
  if (opts.withDog) {
    dog = buildDog();
    dog.root.position.set(0.45, 0, 0.62);
    root.add(dog.root);
  }

  const silhouettes: THREE.Mesh[] = [];
  if (opts.silhouetteColor) {
    const sMat = silhouetteMat(opts.silhouetteColor);
    const meshes: THREE.Mesh[] = [];
    body.traverse((o) => {
      if (o instanceof THREE.Mesh) meshes.push(o);
    });
    for (const m of meshes) {
      const s = new THREE.Mesh(m.geometry, sMat);
      s.renderOrder = 30;
      s.castShadow = false;
      m.add(s);
      silhouettes.push(s);
    }
  }

  return {
    root,
    body,
    hips,
    torso,
    head,
    armL,
    foreL,
    armR,
    foreR,
    legL,
    shinL,
    legR,
    shinR,
    weapon,
    rope,
    dog,
    silhouettes,
    look,
    hipHeight,
    pose: {},
  };
};

export interface PoseInput {
  moving: boolean;
  running: boolean;
  prone: boolean;
  phase: number;
  aiming: boolean;
  working: boolean;
  carrying: boolean;
  down: 'none' | 'dead' | 'unconscious' | 'restrained';
  lookAround: number;
  recoil: number;
  time: number;
  seated?: boolean;
}

const approach = (pose: Record<string, number>, key: string, target: number, rate: number): number => {
  const cur = pose[key] ?? target;
  const next = cur + (target - cur) * rate;
  pose[key] = next;
  return next;
};

export const applyHumanoidPose = (rig: HumanoidRig, input: PoseInput, dt: number): void => {
  const rate = Math.min(1, dt * 12);
  const p = rig.pose;
  const s = Math.sin(input.phase);
  const c = Math.cos(input.phase);
  const twoHanded = rig.look.weapon !== 'pistol' && rig.look.weapon !== 'none';

  if (input.down !== 'none') {
    const lieRate = Math.min(1, dt * 6);
    rig.body.rotation.z = approach(p, 'proneZ', 0, lieRate);
    rig.body.position.x = approach(p, 'proneX', 0, lieRate);
    rig.head.rotation.z = approach(p, 'headZ', 0, lieRate);
    rig.body.rotation.x = approach(p, 'lieX', Math.PI / 2, lieRate);
    rig.body.position.y = approach(p, 'lieY', 0.13, lieRate);
    rig.hips.position.y = rig.hipHeight;
    rig.torso.rotation.z = approach(p, 'torsoZ', 0.05, rate);
    rig.legL.rotation.z = approach(p, 'legLZ', 0.15, rate);
    rig.legR.rotation.z = approach(p, 'legRZ', -0.1, rate);
    rig.legL.rotation.x = approach(p, 'legLX', -0.18, rate);
    rig.legR.rotation.x = approach(p, 'legRX', 0.12, rate);
    rig.shinL.rotation.z = approach(p, 'shinLZ', -0.3, rate);
    rig.shinR.rotation.z = approach(p, 'shinRZ', -0.1, rate);
    const restrained = input.down === 'restrained';
    rig.armL.rotation.z = approach(p, 'armLZ', restrained ? -0.6 : 1.4, rate);
    rig.armR.rotation.z = approach(p, 'armRZ', restrained ? -0.6 : -0.4, rate);
    rig.armL.rotation.x = approach(p, 'armLX', restrained ? 0.3 : -0.8, rate);
    rig.armR.rotation.x = approach(p, 'armRX', restrained ? -0.3 : 0.5, rate);
    rig.foreL.rotation.z = approach(p, 'foreLZ', 0.3, rate);
    rig.foreR.rotation.z = approach(p, 'foreRZ', 0.5, rate);
    rig.head.rotation.y = approach(p, 'headY', 0.5, rate);
    rig.rope.visible = restrained;
    if (rig.weapon) rig.weapon.visible = false;
    return;
  }

  rig.rope.visible = false;
  if (rig.weapon) rig.weapon.visible = true;
  // Prone: pitch the whole body forward onto its stomach, centred over the feet position, head raised
  const proneOn = input.prone && !input.working && !input.carrying;
  const lieRate = Math.min(1, dt * 8);
  rig.body.rotation.x = approach(p, 'lieX', 0, lieRate);
  rig.body.rotation.z = approach(p, 'proneZ', proneOn ? -Math.PI / 2 : 0, lieRate);
  rig.body.position.x = approach(p, 'proneX', proneOn ? -0.9 : 0, lieRate);
  rig.body.position.y = approach(p, 'lieY', proneOn ? 0.16 : 0, lieRate);
  rig.head.rotation.z = approach(p, 'headZ', proneOn ? 1.1 : 0, lieRate);
  rig.legL.rotation.x = approach(p, 'legLX', 0, rate);
  rig.legR.rotation.x = approach(p, 'legRX', 0, rate);
  rig.armL.rotation.x = approach(p, 'armLX', 0, rate);
  rig.armR.rotation.x = approach(p, 'armRX', 0, rate);

  let hipY = rig.hipHeight;
  let torsoLean = 0;
  let legL = 0;
  let legR = 0;
  let shinL = 0;
  let shinR = 0;
  let armL = 0.1;
  let armR = 0.1;
  let foreL = 0.2;
  let foreR = 0.2;
  let headYaw = 0;

  if (input.seated) {
    hipY = 0.5;
    legL = 1.5;
    legR = 1.5;
    shinL = -1.5;
    shinR = -1.5;
    armL = -0.5;
    armR = -0.5;
    foreL = 0.3;
    foreR = 0.3;
    torsoLean = 0.05;
  } else if (input.working) {
    hipY = 0.56;
    legL = 1.45;
    shinL = -1.95;
    legR = 0.35;
    shinR = -2.0;
    torsoLean = -0.45;
    const w = Math.sin(input.time * 9) * 0.18;
    armL = 0.9 + w;
    armR = 0.9 - w;
    foreL = 0.6;
    foreR = 0.6;
  } else if (proneOn) {
    // Elbow-and-knee crawl: elbows planted ahead, legs pushing alternately
    const amp = input.moving ? 0.35 : 0;
    legL = s * amp * 0.5;
    legR = -s * amp * 0.5;
    shinL = -0.25 - Math.max(0, s) * amp;
    shinR = -0.25 - Math.max(0, -s) * amp;
    armL = 2.45 + s * amp;
    armR = 2.45 - s * amp;
    foreL = -1.0;
    foreR = -1.0;
  } else if (input.moving) {
    const amp = input.running ? 0.82 : 0.5;
    legL = s * amp;
    legR = -s * amp;
    shinL = -Math.max(0, -Math.sin(input.phase - 0.9)) * (input.running ? 1.4 : 0.8);
    shinR = -Math.max(0, Math.sin(input.phase - 0.9)) * (input.running ? 1.4 : 0.8);
    torsoLean = input.running ? -0.22 : -0.05;
    hipY = rig.hipHeight - Math.abs(c) * (input.running ? 0.05 : 0.025);
    if (twoHanded) {
      armL = 0.6;
      armR = 0.35;
      foreL = 1.15;
      foreR = 1.0;
    } else {
      armL = -s * amp * 0.8;
      armR = s * amp * 0.8;
      foreL = input.running ? 1.2 : 0.35;
      foreR = input.running ? 1.2 : 0.35;
    }
  } else {
    const breathe = Math.sin(input.time * 1.8) * 0.015;
    hipY = rig.hipHeight + breathe * 0.2;
    torsoLean = breathe;
    if (twoHanded) {
      armL = 0.55;
      armR = 0.3;
      foreL = 1.1;
      foreR = 0.95;
    } else {
      armL = 0.05;
      armR = 0.12;
      foreL = 0.15;
      foreR = 0.3;
    }
    headYaw = input.lookAround;
  }

  if (input.aiming && !input.working) {
    // Prone aim points straight ahead along the body, which is the rig's +Y when lying down
    armR = (proneOn ? 3.05 : 1.5) - input.recoil * 0.25;
    foreR = 0.05;
    armL = twoHanded ? (proneOn ? 2.85 : 1.35) : 0.2;
    foreL = twoHanded ? 0.45 : 0.2;
    torsoLean = proneOn ? 0 : 0.02;
  }

  if (input.carrying) {
    armL = 2.6;
    armR = 2.4;
    foreL = 0.9;
    foreR = 0.9;
    torsoLean = -0.12;
  }

  rig.hips.position.y = approach(p, 'hipY', hipY, rate);
  rig.torso.rotation.z = approach(p, 'torsoZ', torsoLean, rate);
  rig.legL.rotation.z = approach(p, 'legLZ', legL, rate);
  rig.legR.rotation.z = approach(p, 'legRZ', legR, rate);
  rig.shinL.rotation.z = approach(p, 'shinLZ', shinL, rate);
  rig.shinR.rotation.z = approach(p, 'shinRZ', shinR, rate);
  rig.armL.rotation.z = approach(p, 'armLZ', armL, rate);
  rig.armR.rotation.z = approach(p, 'armRZ', armR, rate);
  rig.foreL.rotation.z = approach(p, 'foreLZ', foreL, rate);
  rig.foreR.rotation.z = approach(p, 'foreRZ', foreR, rate);
  rig.head.rotation.y = approach(p, 'headY', headYaw, Math.min(1, dt * 3));

  if (rig.dog) {
    const dogPhase = input.phase * 1.6;
    const trot = input.moving ? 0.6 : 0.0;
    rig.dog.legs.forEach((leg, i) => {
      leg.rotation.z = Math.sin(dogPhase + (i % 2 === 0 ? 0 : Math.PI) + (i > 1 ? Math.PI * 0.5 : 0)) * trot;
    });
    rig.dog.tail.rotation.y = Math.sin(input.time * (input.moving ? 6 : 3)) * 0.5;
    rig.dog.head.rotation.y = input.moving ? 0 : Math.sin(input.time * 0.9) * 0.4;
  }
};

export const setSilhouettesVisible = (rig: HumanoidRig, visible: boolean): void => {
  for (const s of rig.silhouettes) s.visible = visible;
};
