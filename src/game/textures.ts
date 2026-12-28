import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, anisotropy));
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Authentic Delhi University red-brick texture with warm mortar lines */
export function createBrickTexture(
  anisotropy: number,
  baseHex = '#9E3B2E',
  repeatX = 3,
  repeatY = 2,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#E6DAC8'; // subtle cream mortar
  ctx.fillRect(0, 0, 256, 256);

  const brickH = 16;
  const brickW = 42;
  const base = new THREE.Color(baseHex);
  const col = new THREE.Color();

  for (let row = 0; row < 256 / brickH; row++) {
    const offset = row % 2 === 0 ? 0 : -brickW / 2;
    for (let x = offset; x < 256; x += brickW) {
      const shade = 0.88 + ((row * 31 + x * 17) % 24) / 100;
      col.copy(base).multiplyScalar(shade);
      ctx.fillStyle = `#${col.getHexString()}`;
      ctx.fillRect(x + 1.5, row * brickH + 1.5, brickW - 3, brickH - 3);
    }
  }
  return finalizeTexture(c, anisotropy, repeatX, repeatY);
}

/** Lush mowed grass campus lawn texture */
export function createGrassTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#6FB45A';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle mowed stripes
  ctx.fillStyle = '#65A852';
  for (let x = 0; x < 512; x += 64) {
    ctx.fillRect(x, 0, 32, 512);
  }

  // Soft blade noise speckles
  for (let i = 0; i < 650; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 86, 36, 0.14)' : 'rgba(182, 232, 138, 0.16)';
    ctx.fillRect(x, y, 3, 5);
  }

  return finalizeTexture(c, anisotropy, 16, 12);
}

/** Warm Delhi sandstone paving stone texture */
export function createSandstoneTexture(anisotropy: number, repeatX = 4, repeatY = 2): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#CFC0A5';
  ctx.fillRect(0, 0, 256, 256);

  const size = 64;
  for (let y = 0; y < 256; y += size) {
    for (let x = 0; x < 256; x += size) {
      const alt = ((x / size) + (y / size)) % 2 === 0;
      ctx.fillStyle = alt ? '#EFE4CE' : '#E7DAC0';
      ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
    }
  }
  return finalizeTexture(c, anisotropy, repeatX, repeatY);
}

/** Basketball court surface texture */
export function createCourtTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#C96A3B';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 220);

  // Center line & circle
  ctx.beginPath();
  ctx.moveTo(256, 18);
  ctx.lineTo(256, 238);
  ctx.stroke();

  ctx.fillStyle = '#1D4ED8';
  ctx.beginPath();
  ctx.arc(256, 128, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Keys
  ctx.fillRect(18, 84, 88, 88);
  ctx.strokeRect(18, 84, 88, 88);
  ctx.fillRect(406, 84, 88, 88);
  ctx.strokeRect(406, 84, 88, 88);

  // 3-point arcs
  ctx.beginPath();
  ctx.arc(54, 128, 84, -Math.PI / 2.2, Math.PI / 2.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(458, 128, 84, Math.PI / 2 + Math.PI / 22, -Math.PI / 2 - Math.PI / 22);
  ctx.stroke();

  return finalizeTexture(c, anisotropy);
}

/** Soft radial ground contact shadow texture */
export function createShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  g.addColorStop(0, 'rgba(15, 28, 18, 0.5)');
  g.addColorStop(0.55, 'rgba(15, 28, 18, 0.22)');
  g.addColorStop(1, 'rgba(15, 28, 18, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp architectural building signboard canvas texture */
export function createSignTexture(
  label: string,
  accentHex: string,
  anisotropy: number,
  subtitle?: string,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 128);
  // Crisp cream backing with accent frame
  ctx.fillStyle = '#FFFDF8';
  ctx.fillRect(0, 0, 512, 128);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 112, 512, 16);
  ctx.fillRect(0, 0, 14, 128);
  ctx.fillRect(498, 0, 14, 128);

  ctx.fillStyle = '#1E293B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 42px "Outfit", system-ui, sans-serif';
  ctx.fillText(label.toUpperCase(), 256, subtitle ? 54 : 65, 456);

  if (subtitle) {
    ctx.fillStyle = accentHex;
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 90, 440);
  }

  return finalizeTexture(c, anisotropy);
}

/** Crisp floating head nameplate badge texture (transparent background) */
export function createNameplateTexture(
  label: string,
  bgHex: string,
  borderHex: string,
  textHex: string,
  subtitle?: string,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 128);
  ctx.clearRect(0, 0, 512, 128);

  const safeLabel = (label || 'Student').trim().slice(0, 18) || 'Student';
  const rx = 28;
  const ry = subtitle ? 10 : 20;
  const rw = 512 - rx * 2;
  const rh = subtitle ? 108 : 88;
  const rad = 28;

  // Soft drop shadow
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.roundRect(rx, ry + 5, rw, rh, rad);
  ctx.fill();
  ctx.restore();

  // Badge body
  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, rad);
  ctx.fill();

  // Crisp accent border
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(rx + 4, ry + 4, rw - 8, rh - 8, rad - 3);
  ctx.stroke();

  ctx.fillStyle = textHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = subtitle
    ? '800 44px "Outfit", system-ui, sans-serif'
    : '800 48px "Outfit", system-ui, sans-serif';
  ctx.fillText(safeLabel, 256, subtitle ? 48 : 65, rw - 44);

  if (subtitle) {
    ctx.fillStyle = borderHex;
    ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(subtitle.toUpperCase(), 256, 89, rw - 44);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
