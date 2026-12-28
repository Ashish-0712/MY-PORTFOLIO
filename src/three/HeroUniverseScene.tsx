import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {
  createDigitalPlanetTextures,
  createSoftGlowSprite,
} from './proceduralTextures';
import {
  createStandardRenderer,
  detectSoftwareGl,
  detectWebGlSupport,
  disposeSceneResources,
  prefersReducedMotion,
  scheduleNextFrame,
} from './webglUtils';

interface HeroUniverseSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

const _dummy = new THREE.Object3D();

function buildJavaArtifact(): THREE.Group {
  const group = new THREE.Group();
  // Stepped cup body via LatheGeometry
  const points = [
    new THREE.Vector2(0, -0.34),
    new THREE.Vector2(0.24, -0.34),
    new THREE.Vector2(0.32, 0.24),
    new THREE.Vector2(0.28, 0.24),
    new THREE.Vector2(0.22, -0.26),
    new THREE.Vector2(0, -0.26),
  ];
  const cup = new THREE.Mesh(
    new THREE.LatheGeometry(points, 24),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      metalness: 0.78,
      roughness: 0.22,
      emissive: '#0284c7',
      emissiveIntensity: 0.35,
    }),
  );
  // Handle
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.045, 12, 24, Math.PI),
    new THREE.MeshStandardMaterial({
      color: '#7dd3fc',
      metalness: 0.85,
      roughness: 0.2,
    }),
  );
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.27, -0.02, 0);
  // Saucer base
  const saucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.34, 0.06, 24),
    new THREE.MeshStandardMaterial({
      color: '#1e293b',
      metalness: 0.65,
      roughness: 0.45,
    }),
  );
  saucer.position.y = -0.38;
  // Two rising steam arcs
  const steamMat = new THREE.MeshStandardMaterial({
    color: '#22d3ee',
    emissive: '#22d3ee',
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });
  for (let i = 0; i < 2; i++) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08 + i * 0.16, 0.32, 0),
      new THREE.Vector3(-0.14 + i * 0.18, 0.48, 0.04),
      new THREE.Vector3(-0.04 + i * 0.14, 0.66, -0.03),
    ]);
    const steam = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.028, 8, false), steamMat);
    group.add(steam);
  }
  group.add(cup, handle, saucer);
  return group;
}

function buildPythonArtifact(): THREE.Group {
  const group = new THREE.Group();
  const blueCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, -0.08, 0),
    new THREE.Vector3(-0.2, 0.28, 0.12),
    new THREE.Vector3(0.18, 0.3, -0.1),
    new THREE.Vector3(0.32, 0.04, 0.06),
  ]);
  const violetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, 0.08, 0),
    new THREE.Vector3(0.2, -0.28, -0.12),
    new THREE.Vector3(-0.18, -0.3, 0.1),
    new THREE.Vector3(-0.32, -0.04, -0.06),
  ]);
  const matA = new THREE.MeshStandardMaterial({
    color: '#3b82f6',
    emissive: '#1d4ed8',
    emissiveIntensity: 0.65,
    metalness: 0.65,
    roughness: 0.22,
  });
  const matB = new THREE.MeshStandardMaterial({
    color: '#a78bfa',
    emissive: '#7c3aed',
    emissiveIntensity: 0.65,
    metalness: 0.65,
    roughness: 0.22,
  });
  const strandA = new THREE.Mesh(new THREE.TubeGeometry(blueCurve, 28, 0.11, 12, false), matA);
  const strandB = new THREE.Mesh(new THREE.TubeGeometry(violetCurve, 28, 0.11, 12, false), matB);
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 0),
    new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#22d3ee',
      emissiveIntensity: 1.1,
      roughness: 0.15,
      metalness: 0.9,
    }),
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.018, 8, 40),
    new THREE.MeshBasicMaterial({color: '#60a5fa', transparent: true, opacity: 0.45}),
  );
  ring.rotation.x = Math.PI / 3;
  group.add(strandA, strandB, core, ring);
  return group;
}

function buildNeuralArtifact(): THREE.Group {
  const group = new THREE.Group();
  const nodes: THREE.Vector3[] = [
    new THREE.Vector3(0, 0.42, 0),
    new THREE.Vector3(0.4, 0.14, 0.2),
    new THREE.Vector3(-0.38, 0.16, 0.22),
    new THREE.Vector3(0.24, -0.32, 0.28),
    new THREE.Vector3(-0.26, -0.3, 0.24),
    new THREE.Vector3(0.28, 0.2, -0.3),
    new THREE.Vector3(-0.28, -0.14, -0.32),
    new THREE.Vector3(0, 0, 0),
  ];
  const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: '#22d3ee',
    emissive: '#22d3ee',
    emissiveIntensity: 1.25,
    roughness: 0.15,
    metalness: 0.6,
  });
  nodes.forEach((p, idx) => {
    const m = new THREE.Mesh(nodeGeo, nodeMat);
    m.position.copy(p);
    if (idx === nodes.length - 1) m.scale.setScalar(1.35);
    group.add(m);
  });

  const linePositions: number[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].distanceTo(nodes[j]) < 0.72) {
        linePositions.push(
          nodes[i].x,
          nodes[i].y,
          nodes[i].z,
          nodes[j].x,
          nodes[j].y,
          nodes[j].z,
        );
      }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(linePositions, 3),
  );
  const lines = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({
      color: '#a78bfa',
      transparent: true,
      opacity: 0.85,
    }),
  );
  const halo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.54, 1),
    new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    }),
  );
  group.add(lines, halo);
  return group;
}

function buildDatabaseArtifact(): THREE.Group {
  const group = new THREE.Group();
  const discGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.14, 28);
  const ringGeo = new THREE.TorusGeometry(0.365, 0.018, 10, 32);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    metalness: 0.82,
    roughness: 0.28,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#38bdf8',
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });
  for (let i = 0; i < 3; i++) {
    const y = (i - 1) * 0.23;
    const disc = new THREE.Mesh(discGeo, bodyMat);
    disc.position.y = y;
    const r = new THREE.Mesh(ringGeo, glowMat);
    r.rotation.x = Math.PI / 2;
    r.position.y = y + 0.07;
    group.add(disc, r);
  }
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24),
    new THREE.MeshStandardMaterial({
      color: '#8b5cf6',
      emissive: '#7c3aed',
      emissiveIntensity: 0.8,
      metalness: 0.5,
      roughness: 0.3,
    }),
  );
  cap.position.y = 0.32;
  group.add(cap);
  return group;
}

export function HeroUniverseScene({scrollProgressRef}: HeroUniverseSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    if (!detectWebGlSupport()) {
      setFallback(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = prefersReducedMotion();
    const renderer = createStandardRenderer(isSoftwareGl, false);
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setClearColor('#040711', 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#040711', 0.022);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 160);
    camera.position.set(0, 0.65, 11.2);

    // Balanced warm/cool three-point lighting
    const hemi = new THREE.HemisphereLight('#60a5fa', '#0b1021', 0.9);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight('#f0f9ff', 2.6);
    keyLight.position.set(8, 7, 9);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#8b5cf6', 2.2);
    rimLight.position.set(-9, -2, -6);
    scene.add(rimLight);
    const cyanPoint = new THREE.PointLight('#22d3ee', 28, 30, 1.8);
    cyanPoint.position.set(-4, 3, 5);
    scene.add(cyanPoint);

    // Planet textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() || 4;
    const planetTex = createDigitalPlanetTextures(maxAniso);

    const universeGroup = new THREE.Group();
    scene.add(universeGroup);

    // Shift planet slightly right on wide desktop screens so hero copy stays crystal clear
    const applyLayoutOffset = (w: number) => {
      universeGroup.position.x = w >= 1024 ? 2.55 : 0;
      universeGroup.position.y = w >= 1024 ? 0.05 : -0.3;
      const scale = w >= 1280 ? 1.04 : w >= 1024 ? 0.94 : 0.72;
      universeGroup.scale.setScalar(scale);
    };
    applyLayoutOffset(width);

    // Central digital planet core + wireframe shell + atmosphere Fresnel glow
    const planetCore = new THREE.Mesh(
      new THREE.SphereGeometry(2.05, 48, 48),
      new THREE.MeshPhysicalMaterial({
        map: planetTex.map,
        emissive: '#1d4ed8',
        emissiveMap: planetTex.emissiveMap,
        emissiveIntensity: 1.5,
        roughnessMap: planetTex.roughnessMap,
        roughness: 0.42,
        metalness: 0.58,
        clearcoat: 0.75,
        clearcoatRoughness: 0.2,
      }),
    );
    const planetLattice = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.14, 2),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        wireframe: true,
        transparent: true,
        opacity: 0.14,
      }),
    );

    const atmosphereMat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: {value: new THREE.Color('#22d3ee')},
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(vNormal, normalize(vViewPosition))), 3.1);
          gl_FragColor = vec4(glowColor, fresnel * 0.72);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    });
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.38, 40, 40),
      atmosphereMat,
    );

    const haloSprite = createSoftGlowSprite('#2563eb');
    haloSprite.scale.set(9.2, 9.2, 1);
    haloSprite.position.set(0, 0, -1.8);

    universeGroup.add(planetCore, planetLattice, atmosphere, haloSprite);

    // Three tilted luminous orbital rings
    const ringConfigs = [
      {radius: 3.35, tube: 0.022, color: '#22d3ee', rx: 1.24, ry: 0.25},
      {radius: 4.15, tube: 0.018, color: '#818cf8', rx: 1.08, ry: -0.34},
      {radius: 4.9, tube: 0.012, color: '#3b82f6', rx: 1.38, ry: 0.14},
    ];
    const orbitRingGroups: THREE.Group[] = [];
    for (const cfg of ringConfigs) {
      const rg = new THREE.Group();
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.radius, cfg.tube, 14, 128),
        new THREE.MeshStandardMaterial({
          color: cfg.color,
          emissive: cfg.color,
          emissiveIntensity: 1.05,
          metalness: 0.8,
          roughness: 0.2,
          transparent: true,
          opacity: 0.78,
        }),
      );
      ring.rotation.x = cfg.rx;
      ring.rotation.y = cfg.ry;
      rg.add(ring);
      universeGroup.add(rg);
      orbitRingGroups.push(rg);
    }

    // Orbiting composite tech artifacts (Java, Python, Neural Network, Database)
    const artifactSpecs = [
      {
        mesh: buildJavaArtifact(),
        radius: 3.45,
        speed: 0.26,
        phase: 0.2,
        yAmp: 0.45,
      },
      {
        mesh: buildPythonArtifact(),
        radius: 4.1,
        speed: -0.22,
        phase: 1.9,
        yAmp: 0.55,
      },
      {
        mesh: buildNeuralArtifact(),
        radius: 3.7,
        speed: 0.2,
        phase: 3.5,
        yAmp: 0.5,
      },
      {
        mesh: buildDatabaseArtifact(),
        radius: 4.5,
        speed: -0.18,
        phase: 5.0,
        yAmp: 0.35,
      },
    ];
    artifactSpecs.forEach((a) => universeGroup.add(a.mesh));

    // Instanced orbiting code-shard particles around the planet
    const shardCount = 96;
    const shardGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
    const shardMat = new THREE.MeshStandardMaterial({
      color: '#bae6fd',
      emissive: '#38bdf8',
      emissiveIntensity: 1.15,
      metalness: 0.8,
      roughness: 0.2,
    });
    const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
    const shardData: Array<{
      radius: number;
      angle: number;
      speed: number;
      y: number;
      scale: number;
    }> = [];
    for (let i = 0; i < shardCount; i++) {
      shardData.push({
        radius: 2.8 + (i % 9) * 0.34 + Math.random() * 0.16,
        angle: (i / shardCount) * Math.PI * 2,
        speed: (0.1 + (i % 5) * 0.04) * (i % 2 === 0 ? 1 : -1),
        y: (Math.sin(i * 1.9) * 1.8),
        scale: 0.65 + (i % 4) * 0.32,
      });
    }
    shards.frustumCulled = false;
    universeGroup.add(shards);

    // Deep space starfield
    const starCount = 900;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#e0f2fe'),
      new THREE.Color('#93c5fd'),
      new THREE.Color('#c4b5fd'),
      new THREE.Color('#67e8f9'),
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 18 + Math.random() * 58;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);
      const col = palette[i % palette.length];
      starColors[i * 3] = col.r;
      starColors[i * 3 + 1] = col.g;
      starColors[i * 3 + 2] = col.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starField = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 0.14,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    scene.add(starField);

    // Mouse parallax target
    const pointerTarget = {x: 0, y: 0};
    const pointerCurrent = {x: 0, y: 0};
    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, {passive: true});

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      applyLayoutOffset(w);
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

    const updateFrame = (dt: number) => {
      if (!reducedMotion) {
        elapsed += dt;
      }

      pointerCurrent.x = THREE.MathUtils.damp(
        pointerCurrent.x,
        pointerTarget.x,
        3.2,
        dt,
      );
      pointerCurrent.y = THREE.MathUtils.damp(
        pointerCurrent.y,
        pointerTarget.y,
        3.2,
        dt,
      );

      // Scroll-driven cinematic travel into the universe
      const scrollT = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
      const targetCamZ = THREE.MathUtils.lerp(11.2, 4.9, scrollT);
      const targetCamY =
        THREE.MathUtils.lerp(0.65, 0.25, scrollT) + pointerCurrent.y * 0.45;
      const targetCamX = pointerCurrent.x * 0.72;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        targetCamX,
        3.0,
        dt,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        targetCamY,
        3.0,
        dt,
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        targetCamZ,
        3.0,
        dt,
      );
      camera.lookAt(universeGroup.position.x * 0.3, 0, 0);

      planetCore.rotation.y = elapsed * 0.14;
      planetLattice.rotation.y = -elapsed * 0.08;
      planetLattice.rotation.x = Math.sin(elapsed * 0.12) * 0.12;
      starField.rotation.y = elapsed * 0.015;

      orbitRingGroups.forEach((rg, idx) => {
        rg.rotation.y = elapsed * (0.08 + idx * 0.03) * (idx % 2 === 0 ? 1 : -1);
      });

      artifactSpecs.forEach((a, i) => {
        const ang = a.phase + elapsed * a.speed;
        a.mesh.position.set(
          Math.cos(ang) * a.radius,
          Math.sin(elapsed * 0.8 + i * 1.4) * a.yAmp,
          Math.sin(ang) * a.radius * 0.78,
        );
        a.mesh.rotation.y = elapsed * 0.6 + i;
        a.mesh.rotation.x = Math.sin(elapsed * 0.45 + i) * 0.2;
      });

      for (let i = 0; i < shardCount; i++) {
        const s = shardData[i];
        const ang = s.angle + elapsed * s.speed;
        _dummy.position.set(
          Math.cos(ang) * s.radius,
          s.y + Math.sin(elapsed + i) * 0.18,
          Math.sin(ang) * s.radius,
        );
        _dummy.rotation.set(elapsed * 0.5 + i, elapsed * 0.7 + i, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        shards.setMatrixAt(i, _dummy.matrix);
      }
      shards.instanceMatrix.needsUpdate = true;
    };

    const tick = () => {
      if (state.cancelled) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      updateFrame(dt);
      renderer.render(scene, camera);
      scheduleNextFrame(renderer, isSoftwareGl, tick, state);
    };

    tick();

    return () => {
      state.cancelled = true;
      window.cancelAnimationFrame(state.rafId);
      window.clearTimeout(state.timerId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      envTex.dispose();
      planetTex.map.dispose();
      planetTex.emissiveMap.dispose();
      planetTex.roughnessMap.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (fallback) {
    return (
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_72%_46%,rgba(37,99,235,0.28),rgba(8,13,29,0.92)_42%,#040711_78%)]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 h-full w-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
