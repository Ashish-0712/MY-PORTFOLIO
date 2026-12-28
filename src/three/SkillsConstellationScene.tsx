import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {
  SKILL_CATEGORIES,
  SKILLS,
  type SkillCategory,
  type SkillNode,
} from '../data/portfolioData';
import {
  createLabelSprite,
  createSkillPlanetTexture,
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

interface SkillsConstellationSceneProps {
  activeCategory: SkillCategory | 'All';
  selectedSkill: SkillNode | null;
  onSelectSkill: (skill: SkillNode | null) => void;
  resetSignal: number;
}

const _targetVec = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const DEFAULT_CAM_POS = new THREE.Vector3(0, 12.2, 23.5);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

export function SkillsConstellationScene({
  activeCategory,
  selectedSkill,
  onSelectSkill,
  resetSignal,
}: SkillsConstellationSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  const activeCategoryRef = useRef(activeCategory);
  const selectedSkillRef = useRef(selectedSkill);
  const onSelectSkillRef = useRef(onSelectSkill);
  const resetCamRef = useRef(false);

  useEffect(() => {
    activeCategoryRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    selectedSkillRef.current = selectedSkill;
  }, [selectedSkill]);

  useEffect(() => {
    onSelectSkillRef.current = onSelectSkill;
  }, [onSelectSkill]);

  useEffect(() => {
    resetCamRef.current = true;
  }, [resetSignal]);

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
    const width = container.clientWidth || 960;
    const height = container.clientHeight || 560;
    renderer.setSize(width, height);
    renderer.setClearColor('#050916', 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#050916', 0.015);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 140);
    camera.position.copy(DEFAULT_CAM_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 36;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.minPolarAngle = Math.PI * 0.14;

    let userInteracting = false;
    let manualFocusUntil = 0;
    const onControlStart = () => {
      userInteracting = true;
      manualFocusUntil = performance.now() + 900;
    };
    const onControlEnd = () => {
      userInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Lighting
    scene.add(new THREE.HemisphereLight('#93c5fd', '#0b1024', 1.1));
    const coreLight = new THREE.PointLight('#60a5fa', 65, 50, 1.4);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);
    const rimLight = new THREE.DirectionalLight('#a78bfa', 1.8);
    rimLight.position.set(-12, 10, -10);
    scene.add(rimLight);
    const keyLight = new THREE.DirectionalLight('#e0f2fe', 1.3);
    keyLight.position.set(12, 16, 12);
    scene.add(keyLight);

    // Central Solar Core (composite 3-part assembly)
    const coreGroup = new THREE.Group();
    const sunSphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.45, 3),
      new THREE.MeshPhysicalMaterial({
        color: '#2563eb',
        emissive: '#38bdf8',
        emissiveIntensity: 1.45,
        metalness: 0.35,
        roughness: 0.18,
        clearcoat: 1,
      }),
    );
    const sunCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.78, 1),
      new THREE.MeshBasicMaterial({
        color: '#7dd3fc',
        wireframe: true,
        transparent: true,
        opacity: 0.32,
      }),
    );
    const sunHalo = createSoftGlowSprite('#38bdf8');
    sunHalo.scale.set(6.2, 6.2, 1);
    coreGroup.add(sunSphere, sunCage, sunHalo);
    scene.add(coreGroup);

    // Orbital category rings
    const ringGroups = SKILL_CATEGORIES.map((cat) => {
      const g = new THREE.Group();
      g.rotation.x = cat.tiltX;
      g.rotation.z = cat.tiltZ;
      const track = new THREE.Mesh(
        new THREE.TorusGeometry(cat.orbitRadius, 0.018, 10, 128),
        new THREE.MeshBasicMaterial({
          color: cat.color,
          transparent: true,
          opacity: 0.28,
        }),
      );
      track.rotation.x = Math.PI / 2;
      g.add(track);
      scene.add(g);
      return {group: g, track, cat};
    });

    // Build interactive skill planet nodes
    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() || 4;
    const hitProxies: THREE.Mesh[] = [];
    const skillEntities: Array<{
      skill: SkillNode;
      pivot: THREE.Group;
      planetGroup: THREE.Group;
      mesh: THREE.Mesh;
      label: THREE.Sprite;
      angle: number;
      radius: number;
      speed: number;
      ringMat?: THREE.MeshBasicMaterial;
    }> = [];

    SKILLS.forEach((skill, idx) => {
      const catInfo = ringGroups[skill.ringIndex];
      const pivot = new THREE.Group();
      const planetGroup = new THREE.Group();

      const tex = createSkillPlanetTexture(skill.color, idx, maxAniso);
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(skill.size, 28, 28),
        new THREE.MeshStandardMaterial({
          map: tex,
          color: '#ffffff',
          emissive: skill.color,
          emissiveIntensity: 0.55,
          metalness: 0.42,
          roughness: 0.34,
          transparent: true,
          opacity: 1,
        }),
      );
      planetGroup.add(mesh);

      let ringMat: THREE.MeshBasicMaterial | undefined;
      if (skill.hasRing) {
        ringMat = new THREE.MeshBasicMaterial({
          color: skill.color,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
        });
        const planetRing = new THREE.Mesh(
          new THREE.RingGeometry(skill.size * 1.32, skill.size * 1.62, 36),
          ringMat,
        );
        planetRing.rotation.x = Math.PI * 0.42;
        planetGroup.add(planetRing);
      }

      // Generous invisible click sphere for effortless raycasting
      const proxy = new THREE.Mesh(
        new THREE.SphereGeometry(skill.size * 1.65, 12, 12),
        new THREE.MeshBasicMaterial({visible: false}),
      );
      proxy.userData.skill = skill;
      planetGroup.add(proxy);
      hitProxies.push(proxy);

      // Clean floating label sprite
      const label = createLabelSprite(skill.name, skill.color, 22);
      label.position.y = skill.size + 0.54;
      planetGroup.add(label);

      pivot.add(planetGroup);
      catInfo.group.add(pivot);

      skillEntities.push({
        skill,
        pivot,
        planetGroup,
        mesh,
        label,
        angle: skill.orbitAngle,
        radius: catInfo.cat.orbitRadius,
        speed: catInfo.cat.orbitSpeed,
        ringMat,
      });
    });

    // Subtle background starfield
    const starCount = 520;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 24 + Math.random() * 44;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
          color: '#cbd5e1',
          size: 0.14,
          transparent: true,
          opacity: 0.58,
          depthWrite: false,
        }),
      ),
    );

    // Raycasting for hover & click selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = {x: 0, y: 0};
    let hoveredSkillId: string | null = null;
    let lastHoverCheck = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = {x: e.clientX, y: e.clientY};
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Ignore drags
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const hitSkill = hits[0].object.userData.skill as SkillNode | undefined;
        if (hitSkill) {
          onSelectSkillRef.current(hitSkill);
          resetCamRef.current = false;
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const hitSkill = hits[0].object.userData.skill as SkillNode;
        hoveredSkillId = hitSkill.id;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredSkillId = null;
        renderer.domElement.style.cursor = 'grab';
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 560;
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

      const selected = selectedSkillRef.current;
      const catFilter = activeCategoryRef.current;

      // Pause orbital motion when inspecting a selected planet so zoom stays steady
      if (!reducedMotion && !selected) {
        elapsed += dt;
      }

      coreGroup.rotation.y += dt * 0.22;
      sunCage.rotation.x -= dt * 0.14;

      ringGroups.forEach(({track, cat}) => {
        const active = catFilter === 'All' || catFilter === cat.key;
        (track.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.damp(
          (track.material as THREE.MeshBasicMaterial).opacity,
          active ? 0.34 : 0.08,
          6,
          dt,
        );
      });

      let selectedEntity: (typeof skillEntities)[number] | undefined;

      skillEntities.forEach((entity) => {
        const isCatActive =
          catFilter === 'All' || entity.skill.category === catFilter;
        const isSelected = selected?.id === entity.skill.id;
        const isHovered = hoveredSkillId === entity.skill.id;
        if (isSelected) selectedEntity = entity;

        const a = entity.angle + elapsed * entity.speed;
        entity.planetGroup.position.set(
          Math.cos(a) * entity.radius,
          0,
          Math.sin(a) * entity.radius,
        );
        entity.mesh.rotation.y += dt * (isSelected ? 0.65 : 0.35);

        const targetScale = isSelected ? 1.48 : isHovered ? 1.24 : 1.0;
        const s = THREE.MathUtils.damp(entity.mesh.scale.x, targetScale, 8, dt);
        entity.mesh.scale.setScalar(s);

        const mat = entity.mesh.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = THREE.MathUtils.damp(
          mat.emissiveIntensity,
          isSelected ? 1.25 : isCatActive ? 0.55 : 0.12,
          7,
          dt,
        );
        mat.opacity = THREE.MathUtils.damp(
          mat.opacity,
          isCatActive || isSelected ? 1 : 0.28,
          7,
          dt,
        );

        if (entity.ringMat) {
          entity.ringMat.opacity = isCatActive || isSelected ? 0.8 : 0.12;
        }
        (entity.label.material as THREE.SpriteMaterial).opacity =
          isSelected ? 1 : isCatActive ? (isHovered ? 1 : 0.82) : 0.15;
      });

      // Camera smooth zoom into selected planet or reset overview
      if (selectedEntity && !userInteracting && now > manualFocusUntil) {
        selectedEntity.planetGroup.getWorldPosition(_targetVec);
        const dirLen = Math.hypot(_targetVec.x, _targetVec.z) || 1;
        _desiredCamPos.set(
          _targetVec.x + (_targetVec.x / dirLen) * 3.8 + 1.2,
          _targetVec.y + 1.85,
          _targetVec.z + (_targetVec.z / dirLen) * 3.8 + 2.2,
        );
        controls.target.lerp(_targetVec, 1 - Math.exp(-4.2 * dt));
        camera.position.lerp(_desiredCamPos, 1 - Math.exp(-3.4 * dt));
      } else if (resetCamRef.current) {
        controls.target.lerp(DEFAULT_TARGET, 1 - Math.exp(-4.2 * dt));
        camera.position.lerp(DEFAULT_CAM_POS, 1 - Math.exp(-3.6 * dt));
        if (camera.position.distanceTo(DEFAULT_CAM_POS) < 0.08) {
          resetCamRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      scheduleNextFrame(renderer, isSoftwareGl, tick, state);
    };

    tick();

    return () => {
      state.cancelled = true;
      window.cancelAnimationFrame(state.rafId);
      window.clearTimeout(state.timerId);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', onResize);
      envTex.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#050916] px-6 text-center text-sm text-slate-300">
        Interactive 3D view requires WebGL. Use the technology index below to inspect every skill.
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="relative h-full w-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label="Interactive 3D solar system displaying Thummala Ashish's technical skills"
    />
  );
}
