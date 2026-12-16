import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ArchitectureElement } from '../render/architecture/types';
import { createMaterialLibrary } from '../render/materials';

const modules = import.meta.glob('../render/architecture/elements/*.ts', { eager: true }) as Record<
  string,
  { element?: ArchitectureElement }
>;

const loadElements = (): ArchitectureElement[] => {
  const seen = new Set<string>();
  const elements: ArchitectureElement[] = [];
  for (const mod of Object.values(modules)) {
    const element = mod.element;
    if (!element || seen.has(element.id)) continue;
    seen.add(element.id);
    elements.push(element);
  }
  return elements.sort((a, b) => a.id.localeCompare(b.id));
};

export const ArchitectureYard = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const elements = useMemo(loadElements, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const lib = createMaterialLibrary(8);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#8d97a1');
    scene.fog = new THREE.Fog('#8d97a1', 80, 420);
    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 800);
    camera.position.set(40, 28, 56);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2, 0);
    controls.update();

    scene.add(new THREE.HemisphereLight('#d5e2ef', '#6a5a42', 1.15));
    const sun = new THREE.DirectionalLight('#fff4e0', 1.6);
    sun.position.set(40, 60, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    scene.add(sun);

    const cols = 10;
    const pitch = 32;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(cols * pitch + 40, Math.ceil(elements.length / cols) * pitch + 40),
      lib.standard('concrete', { tint: '#9aa098', roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.position.set(((cols - 1) * pitch) / 2, 0, ((Math.ceil(Math.max(elements.length, 1) / cols) - 1) * pitch) / 2);
    scene.add(ground);

    const roots: THREE.Group[] = [];
    elements.forEach((element, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      let model: THREE.Group;
      try {
        model = element.build(lib);
      } catch (error) {
        console.error(element.id, error);
        return;
      }
      model.position.set(col * pitch, 0, row * pitch);
      model.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
      });
      scene.add(model);
      roots.push(model);
    });

    let frame = 0;
    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      controls.update();
      renderer.render(scene, camera);
    };
    draw();
    const onResize = (): void => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      roots.forEach((root) => scene.remove(root));
      ground.geometry.dispose();
      lib.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, [elements]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', width: '100%', height: '100%', background: '#121416' }}>
      <aside style={{ overflow: 'auto', color: '#e6e1d6', padding: 16, font: '13px/1.4 ui-sans-serif, system-ui' }}>
        <div style={{ letterSpacing: '0.14em', fontSize: 11, opacity: 0.7 }}>DEV ONLY</div>
        <h1 style={{ fontSize: 18, margin: '8px 0' }}>Architecture yard</h1>
        <p style={{ opacity: 0.8 }}>{elements.length} elements. Orbit to compare silhouettes. Nothing here ships in a production build.</p>
        <ol>
          {elements.map((element) => (
            <li key={element.id} style={{ marginBottom: 8 }}>
              <strong>{element.name}</strong>
              <div style={{ opacity: 0.7 }}>{element.place}</div>
            </li>
          ))}
        </ol>
      </aside>
      <div ref={mountRef} style={{ minWidth: 0, minHeight: 0 }} />
    </div>
  );
};
