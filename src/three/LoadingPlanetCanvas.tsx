import {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {
  createStandardRenderer,
  detectSoftwareGl,
  detectWebGlSupport,
  disposeSceneResources,
  scheduleNextFrame,
} from './webglUtils';

export function LoadingPlanetCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !detectWebGlSupport()) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStandardRenderer(isSoftwareGl, true);
    const width = container.clientWidth || 180;
    const height = container.clientHeight || 180;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0.4, 5.2);

    scene.add(new THREE.HemisphereLight('#60a5fa', '#080d1d', 1.4));
    const keyLight = new THREE.DirectionalLight('#e0f2fe', 2.4);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);

    const planetGroup = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 2),
      new THREE.MeshStandardMaterial({
        color: '#0d1b3e',
        metalness: 0.72,
        roughness: 0.28,
        emissive: '#1e3a8a',
        emissiveIntensity: 0.45,
      }),
    );
    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.22, 1),
      new THREE.MeshBasicMaterial({
        color: '#22d3ee',
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      }),
    );
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.025, 12, 64),
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#38bdf8',
        emissiveIntensity: 1.1,
        roughness: 0.2,
        metalness: 0.8,
      }),
    );
    ring1.rotation.x = Math.PI * 0.38;
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.016, 12, 64),
      new THREE.MeshStandardMaterial({
        color: '#a78bfa',
        emissive: '#8b5cf6',
        emissiveIntensity: 0.9,
        roughness: 0.3,
        metalness: 0.7,
      }),
    );
    ring2.rotation.x = -Math.PI * 0.32;
    ring2.rotation.y = Math.PI * 0.18;

    planetGroup.add(core, wire, ring1, ring2);
    scene.add(planetGroup);

    const state = {cancelled: false, rafId: 0, timerId: 0};
    let prev = performance.now();

    const tick = () => {
      if (state.cancelled) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      planetGroup.rotation.y += dt * 0.85;
      ring1.rotation.z += dt * 0.55;
      ring2.rotation.z -= dt * 0.42;
      renderer.render(scene, camera);
      scheduleNextFrame(renderer, isSoftwareGl, tick, state);
    };

    tick();

    return () => {
      state.cancelled = true;
      window.cancelAnimationFrame(state.rafId);
      window.clearTimeout(state.timerId);
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative h-44 w-44 flex items-center justify-center"
      aria-hidden="true"
    />
  );
}
