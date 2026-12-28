import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createCodeScreenTexture, createSoftGlowSprite} from './proceduralTextures';
import {
  createStandardRenderer,
  detectSoftwareGl,
  detectWebGlSupport,
  disposeSceneResources,
  prefersReducedMotion,
  scheduleNextFrame,
} from './webglUtils';

interface ProjectShowcaseSceneProps {
  variant: 'heart' | 'ecommerce' | 'workspace';
  hovered?: boolean;
}

function buildHeartModel(): {
  group: THREE.Group;
  pulseTargets: THREE.Object3D[];
  orbiters: THREE.Object3D[];
} {
  const group = new THREE.Group();

  // Extruded heart silhouette with bevels
  const shape = new THREE.Shape();
  shape.moveTo(0, -1.05);
  shape.bezierCurveTo(0.85, -0.45, 1.38, 0.25, 0.96, 0.85);
  shape.bezierCurveTo(0.65, 1.25, 0.14, 1.05, 0, 0.62);
  shape.bezierCurveTo(-0.14, 1.05, -0.65, 1.25, -0.96, 0.85);
  shape.bezierCurveTo(-1.38, 0.25, -0.85, -0.45, 0, -1.05);

  const heartGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.24,
    bevelSize: 0.18,
    bevelSegments: 6,
    curveSegments: 28,
  });
  heartGeo.center();

  const heartMesh = new THREE.Mesh(
    heartGeo,
    new THREE.MeshPhysicalMaterial({
      color: '#0e7490',
      emissive: '#06b6d4',
      emissiveIntensity: 0.72,
      metalness: 0.35,
      roughness: 0.22,
      clearcoat: 1,
      transparent: true,
      opacity: 0.9,
    }),
  );

  const heartWire = new THREE.Mesh(
    heartGeo,
    new THREE.MeshBasicMaterial({
      color: '#67e8f9',
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    }),
  );
  heartWire.scale.setScalar(1.06);

  // Subtle vascular tubes on top
  const vesselMat = new THREE.MeshStandardMaterial({
    color: '#818cf8',
    emissive: '#6366f1',
    emissiveIntensity: 0.6,
    metalness: 0.65,
    roughness: 0.28,
  });
  const aortaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.72, 0),
    new THREE.Vector3(-0.22, 1.18, 0.08),
    new THREE.Vector3(0.08, 1.32, 0),
  ]);
  const aorta = new THREE.Mesh(
    new THREE.TubeGeometry(aortaCurve, 20, 0.11, 10, false),
    vesselMat,
  );
  const pulseRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.022, 12, 80),
    new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      transparent: true,
      opacity: 0.75,
    }),
  );
  pulseRing.rotation.x = Math.PI * 0.42;

  // Orbiting neural data nodes
  const orbiters: THREE.Object3D[] = [];
  const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: '#a78bfa',
    emissive: '#8b5cf6',
    emissiveIntensity: 1.0,
    roughness: 0.2,
    metalness: 0.7,
  });
  for (let i = 0; i < 6; i++) {
    const n = new THREE.Mesh(nodeGeo, nodeMat);
    group.add(n);
    orbiters.push(n);
  }

  const glow = createSoftGlowSprite('#22d3ee');
  glow.scale.set(4.6, 4.6, 1);
  glow.position.z = -1.2;

  group.add(glow, heartMesh, heartWire, aorta, pulseRing);
  return {group, pulseTargets: [heartMesh, heartWire], orbiters};
}

function buildEcommerceModel(): {
  group: THREE.Group;
  bars: THREE.Mesh[];
  cubes: THREE.Object3D[];
} {
  const group = new THREE.Group();

  // Holographic analytics base platform
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.32, 0.14, 36),
    new THREE.MeshStandardMaterial({
      color: '#0f172a',
      metalness: 0.85,
      roughness: 0.3,
    }),
  );
  base.position.y = -0.95;

  const baseRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.18, 0.025, 10, 64),
    new THREE.MeshBasicMaterial({color: '#60a5fa', transparent: true, opacity: 0.7}),
  );
  baseRim.rotation.x = Math.PI / 2;
  baseRim.position.y = -0.88;

  // 6 floating revenue bar columns
  const barHeights = [0.65, 1.05, 0.82, 1.48, 1.24, 1.82];
  const barColors = ['#22d3ee', '#38bdf8', '#60a5fa', '#818cf8', '#a78bfa', '#38bdf8'];
  const bars: THREE.Mesh[] = [];
  barHeights.forEach((h, i) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, h, 0.32),
      new THREE.MeshPhysicalMaterial({
        color: barColors[i],
        emissive: barColors[i],
        emissiveIntensity: 0.55,
        metalness: 0.55,
        roughness: 0.22,
        clearcoat: 0.9,
      }),
    );
    bar.position.set(-1.15 + i * 0.46, -0.86 + h / 2, (i % 2 === 0 ? 0.18 : -0.18));
    bar.userData.baseHeight = h;
    group.add(bar);
    bars.push(bar);
  });

  // Rising trend curve tube above the bars
  const trendCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.25, -0.05, 0.4),
    new THREE.Vector3(-0.6, 0.45, 0.4),
    new THREE.Vector3(0.05, 0.32, 0.4),
    new THREE.Vector3(0.7, 0.96, 0.4),
    new THREE.Vector3(1.25, 1.22, 0.4),
  ]);
  const trendLine = new THREE.Mesh(
    new THREE.TubeGeometry(trendCurve, 28, 0.036, 8, false),
    new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#38bdf8',
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),
  );

  // Orbiting product parcel cubes
  const cubes: THREE.Object3D[] = [];
  const cubeGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
  const cubeMat = new THREE.MeshStandardMaterial({
    color: '#93c5fd',
    emissive: '#3b82f6',
    emissiveIntensity: 0.55,
    metalness: 0.72,
    roughness: 0.24,
  });
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(cubeGeo, cubeMat);
    group.add(c);
    cubes.push(c);
  }

  group.add(base, baseRim, trendLine);
  return {group, bars, cubes};
}

function buildWorkspaceModel(): {
  group: THREE.Group;
  floatingPanels: THREE.Object3D[];
} {
  const group = new THREE.Group();

  // Architectural plinth & minimalist desk
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.14, 2.4),
    new THREE.MeshStandardMaterial({
      color: '#0f172a',
      metalness: 0.75,
      roughness: 0.38,
    }),
  );
  plinth.position.y = -0.98;

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.1, 1.5),
    new THREE.MeshStandardMaterial({
      color: '#1e293b',
      metalness: 0.5,
      roughness: 0.42,
    }),
  );
  deskTop.position.set(0, -0.18, 0);

  const legMat = new THREE.MeshStandardMaterial({
    color: '#334155',
    metalness: 0.85,
    roughness: 0.26,
  });
  const legGeo = new THREE.BoxGeometry(0.1, 0.76, 1.25);
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-1.25, -0.58, 0);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(1.25, -0.58, 0);

  // Dual monitors with procedural code screen textures
  const screenTexMain = createCodeScreenTexture('#38bdf8');
  const screenTexSide = createCodeScreenTexture('#a78bfa');

  const monitorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.96, 0.06),
    new THREE.MeshStandardMaterial({
      color: '#090f20',
      metalness: 0.8,
      roughness: 0.25,
    }),
  );
  monitorFrame.position.set(-0.22, 0.56, -0.28);

  const monitorScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.44, 0.84),
    new THREE.MeshBasicMaterial({map: screenTexMain}),
  );
  monitorScreen.position.set(-0.22, 0.56, -0.245);

  const standNeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.36, 0.08),
    legMat,
  );
  standNeck.position.set(-0.22, 0.04, -0.3);

  const sidePanelGroup = new THREE.Group();
  const sideFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.62, 0.05),
    new THREE.MeshStandardMaterial({
      color: '#1e1b4b',
      metalness: 0.75,
      roughness: 0.28,
    }),
  );
  const sideScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.54),
    new THREE.MeshBasicMaterial({map: screenTexSide}),
  );
  sideScreen.position.z = 0.028;
  sidePanelGroup.add(sideFrame, sideScreen);
  sidePanelGroup.position.set(0.98, 0.42, -0.05);
  sidePanelGroup.rotation.y = -0.38;

  // Compact tower chassis + keyboard slab
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.72, 0.62),
    new THREE.MeshStandardMaterial({
      color: '#0b1224',
      metalness: 0.78,
      roughness: 0.26,
    }),
  );
  tower.position.set(1.06, 0.22, -0.45);
  const towerStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.54, 0.03),
    new THREE.MeshBasicMaterial({color: '#22d3ee'}),
  );
  towerStrip.position.set(0.88, 0.22, -0.14);

  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.04, 0.34),
    new THREE.MeshStandardMaterial({
      color: '#334155',
      metalness: 0.6,
      roughness: 0.36,
    }),
  );
  keyboard.position.set(-0.22, -0.11, 0.34);

  // Floating glass UI card above monitor
  const floatCard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.38),
    new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    }),
  );
  floatCard.position.set(-1.18, 0.96, 0.22);
  floatCard.rotation.y = 0.32;

  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(3.84, 0.025, 2.44),
    new THREE.MeshBasicMaterial({color: '#818cf8', transparent: true, opacity: 0.55}),
  );
  rim.position.y = -0.9;

  group.add(
    plinth,
    rim,
    deskTop,
    leftLeg,
    rightLeg,
    monitorFrame,
    monitorScreen,
    standNeck,
    sidePanelGroup,
    tower,
    towerStrip,
    keyboard,
    floatCard,
  );
  return {group, floatingPanels: [sidePanelGroup, floatCard]};
}

export function ProjectShowcaseScene({
  variant,
  hovered = false,
}: ProjectShowcaseSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(hovered);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    if (!detectWebGlSupport()) {
      setFallback(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = prefersReducedMotion();
    const renderer = createStandardRenderer(isSoftwareGl, true);
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 320;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 0.9, 5.4);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight('#93c5fd', '#080d1d', 1.2));
    const keyLight = new THREE.DirectionalLight('#f8fafc', 2.4);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#8b5cf6', 2.0);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    let heartData: ReturnType<typeof buildHeartModel> | undefined;
    let ecomData: ReturnType<typeof buildEcommerceModel> | undefined;
    let workData: ReturnType<typeof buildWorkspaceModel> | undefined;

    if (variant === 'heart') {
      heartData = buildHeartModel();
      root.add(heartData.group);
    } else if (variant === 'ecommerce') {
      ecomData = buildEcommerceModel();
      root.add(ecomData.group);
      camera.position.set(0, 1.3, 5.8);
      camera.lookAt(0, 0.05, 0);
    } else {
      workData = buildWorkspaceModel();
      root.add(workData.group);
      camera.position.set(0.35, 1.45, 5.6);
      camera.lookAt(0, 0.05, 0);
    }

    const onResize = () => {
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const state = {cancelled: false, rafId: 0, timerId: 0};
    let prev = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (state.cancelled) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!reducedMotion) {
        elapsed += dt * (hoveredRef.current ? 1.65 : 1.0);
      }

      root.rotation.y = Math.sin(elapsed * 0.42) * 0.45 + elapsed * 0.14;

      if (heartData) {
        const beat = 1 + Math.pow(Math.sin(elapsed * 2.8), 6) * 0.1;
        heartData.pulseTargets.forEach((t, i) => {
          t.scale.setScalar(i === 0 ? beat : beat * 1.06);
        });
        heartData.orbiters.forEach((o, i) => {
          const ang = elapsed * 0.9 + (i / heartData!.orbiters.length) * Math.PI * 2;
          o.position.set(
            Math.cos(ang) * 1.72,
            Math.sin(elapsed * 1.4 + i) * 0.36,
            Math.sin(ang) * 1.35,
          );
          o.rotation.y = elapsed + i;
        });
      }

      if (ecomData) {
        ecomData.bars.forEach((bar, i) => {
          const baseH = bar.userData.baseHeight as number;
          const pulse = 1 + Math.sin(elapsed * 1.5 + i * 0.7) * 0.12;
          bar.scale.y = pulse;
          bar.position.y = -0.86 + (baseH * pulse) / 2;
        });
        ecomData.cubes.forEach((cube, i) => {
          const ang = elapsed * 0.7 + (i / ecomData!.cubes.length) * Math.PI * 2;
          cube.position.set(
            Math.cos(ang) * 1.85,
            0.3 + Math.sin(elapsed * 1.6 + i) * 0.38,
            Math.sin(ang) * 1.85,
          );
          cube.rotation.set(elapsed * 0.8 + i, elapsed * 0.6, 0);
        });
      }

      if (workData) {
        workData.floatingPanels[0].position.y =
          0.42 + Math.sin(elapsed * 1.2) * 0.08;
        workData.floatingPanels[1].position.y =
          0.96 + Math.cos(elapsed * 1.4) * 0.1;
      }

      renderer.render(scene, camera);
      scheduleNextFrame(renderer, isSoftwareGl, tick, state);
    };

    tick();

    return () => {
      state.cancelled = true;
      window.cancelAnimationFrame(state.rafId);
      window.clearTimeout(state.timerId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      envTex.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  if (fallback) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.2),rgba(8,13,29,0.95))] text-xs text-slate-300">
        Interactive 3D preview unavailable
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-full w-full"
      aria-label={`Interactive 3D preview for ${variant} project`}
    />
  );
}
