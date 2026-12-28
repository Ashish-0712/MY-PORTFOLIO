import * as THREE from 'three';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createDigitalPlanetTextures(maxAnisotropy = 4): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 512;
  const rand = seededRandom(42);

  // Albedo canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;

  const grad = cCtx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#0a142d');
  grad.addColorStop(0.5, '#071127');
  grad.addColorStop(1, '#091124');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, width, height);

  // Subtle continental noise blobs
  for (let i = 0; i < 65; i++) {
    const x = rand() * width;
    const y = 60 + rand() * (height - 120);
    const rx = 24 + rand() * 88;
    const ry = 16 + rand() * 52;
    const g = cCtx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(30, 64, 175, 0.34)' : 'rgba(15, 23, 42, 0.5)');
    g.addColorStop(1, 'rgba(7, 17, 39, 0)');
    cCtx.save();
    cCtx.translate(x, y);
    cCtx.scale(1, ry / rx);
    cCtx.beginPath();
    cCtx.arc(0, 0, rx, 0, Math.PI * 2);
    cCtx.fillStyle = g;
    cCtx.fill();
    cCtx.restore();
  }

  // Emissive digital circuit lattice canvas
  const emCanvas = document.createElement('canvas');
  emCanvas.width = width;
  emCanvas.height = height;
  const eCtx = emCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  // Latitude & longitude glowing grid
  cCtx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  cCtx.lineWidth = 1;
  eCtx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
  eCtx.lineWidth = 1.1;

  for (let lat = 1; lat < 12; lat++) {
    const y = (lat / 12) * height;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(width, y);
    cCtx.stroke();
    eCtx.beginPath();
    eCtx.moveTo(0, y);
    eCtx.lineTo(width, y);
    eCtx.stroke();
  }
  for (let lon = 0; lon < 24; lon++) {
    const x = (lon / 24) * width;
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, height);
    cCtx.stroke();
    eCtx.beginPath();
    eCtx.moveTo(x, 0);
    eCtx.lineTo(x, height);
    eCtx.stroke();
  }

  // Glowing data arcs & city hubs
  const hubs: Array<{x: number; y: number; color: string}> = [];
  for (let i = 0; i < 42; i++) {
    const x = rand() * width;
    const y = 70 + rand() * (height - 140);
    const color =
      i % 3 === 0 ? '#22d3ee' : i % 3 === 1 ? '#60a5fa' : '#a78bfa';
    hubs.push({x, y, color});

    const glow = eCtx.createRadialGradient(x, y, 0, x, y, 14);
    glow.addColorStop(0, color);
    glow.addColorStop(0.35, color + '88');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    eCtx.fillStyle = glow;
    eCtx.beginPath();
    eCtx.arc(x, y, 14, 0, Math.PI * 2);
    eCtx.fill();

    cCtx.fillStyle = color;
    cCtx.beginPath();
    cCtx.arc(x, y, 2.2, 0, Math.PI * 2);
    cCtx.fill();
  }

  for (let i = 0; i < hubs.length; i++) {
    const a = hubs[i];
    const b = hubs[(i + 1 + Math.floor(rand() * 4)) % hubs.length];
    if (Math.abs(a.x - b.x) < 280) {
      eCtx.strokeStyle = a.color + '88';
      eCtx.lineWidth = 1.4;
      eCtx.beginPath();
      eCtx.moveTo(a.x, a.y);
      eCtx.quadraticCurveTo(
        (a.x + b.x) * 0.5,
        (a.y + b.y) * 0.5 - 24,
        b.x,
        b.y,
      );
      eCtx.stroke();
    }
  }

  // Roughness canvas (oceans glossy, grid bands metallic/matte contrast)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = width;
  rCanvas.height = height;
  const rCtx = rCanvas.getContext('2d')!;
  rCtx.fillStyle = '#404040';
  rCtx.fillRect(0, 0, width, height);
  for (let i = 0; i < 60; i++) {
    rCtx.fillStyle = i % 2 === 0 ? '#787878' : '#262626';
    rCtx.beginPath();
    rCtx.ellipse(
      rand() * width,
      60 + rand() * (height - 120),
      20 + rand() * 55,
      12 + rand() * 28,
      0,
      0,
      Math.PI * 2,
    );
    rCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;

  return {map, emissiveMap, roughnessMap};
}

export function createSkillPlanetTexture(
  hexColor: string,
  seed: number,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(seed * 17 + 7);

  ctx.fillStyle = '#091024';
  ctx.fillRect(0, 0, size, size / 2);

  // Atmospheric horizontal bands
  for (let y = 0; y < size / 2; y += 6) {
    const alpha = 0.08 + rand() * 0.28;
    ctx.fillStyle = hexColor;
    ctx.globalAlpha = alpha;
    ctx.fillRect(0, y, size, 3 + rand() * 5);
  }
  ctx.globalAlpha = 1;

  // Bright orbital stripe
  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, hexColor + 'aa');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, size / 4 - 4, size, 8);

  // Subtle surface speckles
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(4,7,17,0.45)';
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * (size / 2), 4 + rand() * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createLabelSprite(
  text: string,
  accentHex: string,
  fontSize = 26,
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const font = `600 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.font = font;
  const textWidth = ctx.measureText(text).width;
  const padX = 24;
  const padY = 12;
  canvas.width = Math.min(512, Math.ceil(textWidth + padX * 2));
  canvas.height = Math.ceil(fontSize + padY * 2);

  // Soft dark rounded backdrop for legibility
  const r = canvas.height / 2;
  ctx.fillStyle = 'rgba(4, 7, 17, 0.84)';
  ctx.beginPath();
  ctx.roundRect(2, 2, canvas.width - 4, canvas.height - 4, r);
  ctx.fill();
  ctx.strokeStyle = accentHex + 'aa';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = font;
  ctx.fillStyle = '#f1f5f9';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  const aspect = canvas.width / canvas.height;
  sprite.scale.set(aspect * 0.56, 0.56, 1);
  return sprite;
}

export function createCodeScreenTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#050915';
  ctx.fillRect(0, 0, 512, 320);

  // Window header bar
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 28);
  ctx.fillStyle = accentHex;
  ctx.fillRect(16, 11, 44, 6);

  // Code lines
  const lines = [
    [24, 58, 120, '#38bdf8'],
    [154, 58, 180, '#cbd5e1'],
    [44, 82, 220, '#a78bfa'],
    [44, 106, 150, '#22d3ee'],
    [44, 130, 290, '#64748b'],
    [24, 162, 160, '#60a5fa'],
    [44, 186, 210, '#e2e8f0'],
    [44, 210, 110, '#a78bfa'],
    [44, 234, 260, '#38bdf8'],
    [24, 266, 95, '#64748b'],
  ] as const;

  for (const [x, y, w, c] of lines) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, 7);
  }

  // Mini side chart
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  ctx.strokeRect(364, 56, 124, 120);
  const bars = [44, 72, 58, 92, 82];
  bars.forEach((h, i) => {
    ctx.fillStyle = i % 2 === 0 ? accentHex : '#818cf8';
    ctx.fillRect(378 + i * 21, 168 - h, 14, h);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSoftGlowSprite(hexColor: string): THREE.Sprite {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, hexColor);
  grad.addColorStop(0.28, hexColor + '99');
  grad.addColorStop(0.65, hexColor + '22');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Sprite(material);
}
