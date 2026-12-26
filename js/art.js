import { clamp, mulberry32, rgba, pRound, pFrame, pEllipse, pLine, pText, makeCanvas } from './pix.js';
import { drawFurniture, drawDresserGlow } from './furniture.js';

export const W = 480, H = 300;
export const ROOM = { x0: 8, y0: 48, x1: 448, y1: 291 };

/** Interactive areas of the living room. Topmost entries win the hit test. */
export const HOTSPOTS = [
  { id: 'vase', label: 'Florero', action: 'Jugar con el florero', icon: 'vase', rect: [380, 63, 21, 25], act: 'dresser_play', target: { surface: 'dresser', x: 397, y: 84 }, surface: 'dresser', gear: 'juego', hint: 'Un manotazo y el florero baila.' },
  { id: 'dresser', label: 'Cómoda', action: 'Subir a la cómoda', icon: 'dresser', rect: [348, 56, 96, 48], act: 'dresser', target: { surface: 'dresser', x: 386, y: 84 }, surface: 'dresser', gear: 'juego', hint: 'El mirador más curioso de la casa.' },
  { id: 'tray', label: 'Bandeja de madera', action: 'Jugar con la taza', icon: 'cup', rect: [244, 151, 56, 37], act: 'table_play', target: { surface: 'table', x: 307, y: 172 }, surface: 'table', gear: 'juego', hint: 'La taza de café es su juguete favorito.' },
  { id: 'table', label: 'Mesa ratona', action: 'Saltar a la mesa', icon: 'table', rect: [232, 140, 114, 62], act: 'table', target: { surface: 'table', x: 322, y: 181 }, surface: 'table', gear: 'juego', hint: 'Un salto y a explorar la mesa.' },
  { id: 'sofa_sleep', label: 'Cojines del sofá', action: 'Dormir en el sofá', icon: 'sofa', rect: [108, 105, 100, 46], act: 'sofa_sleep', target: { surface: 'sofa', x: 130, y: 134 }, surface: 'sofa', gear: 'energia', hint: 'La siesta más mimosa de la casa.' },
  { id: 'chaise', label: 'Chaise longue', action: 'Dormir en el sofá', icon: 'sofa', rect: [57, 153, 48, 60], act: 'sofa_sleep', target: { surface: 'sofa', x: 81, y: 173 }, surface: 'sofa', gear: 'energia', hint: 'Un rincón suave para recargar energía.' },
  { id: 'under_sofa', label: 'Bajo el sofá', action: 'Esconderse bajo el sofá', icon: 'hide', rect: [98, 155, 18, 78], act: 'hide', target: { surface: 'hidden', x: 84, y: 188 }, surface: 'hidden', gear: 'juego', hint: 'Su escondite secreto. Shhh…' },
  { id: 'rug', label: 'Alfombra', action: 'Descansar en la alfombra', icon: 'rug', rect: [224, 204, 120, 56], act: 'rug_rest', target: { surface: 'floor', x: 286, y: 232 }, surface: 'floor', gear: 'energia', hint: 'Suave, gris y perfecta para estirarse.' },
  { id: 'bowls', label: 'Cuenco de comida', action: 'Comer algo rico', icon: 'bowl', rect: [394, 255, 54, 33], act: 'eat', target: { surface: 'floor', x: 385, y: 272 }, surface: 'floor', gear: 'comida', hint: 'Croquetas crujientes recién servidas.' },
  { id: 'scratch', label: 'Rascador de sisal', action: 'Afilar las uñas', icon: 'scratch', rect: [22, 261, 52, 28], act: 'scratch', target: { surface: 'floor', x: 48, y: 275 }, surface: 'floor', gear: 'juego', hint: 'Aquí sí se puede rascar. Todo lo demás, no.' },
];

export const SOFA_RECT = [40, 90, 178, 156];
export const TABLE_RECT = [232, 140, 114, 62];
export const DRESSER_RECT = [348, 56, 96, 48];
export const RUG_RECT = [22, 82, 324, 178];
export const BOWLS_RECT = [394, 258, 50, 27];
export const SCRATCH_RECT = [24, 264, 48, 23];
export const HIDE = { approach: { x: 110, y: 253 }, spot: { x: 84, y: 188 } };

/* ------------------------------------------------------------------ */
/*  Floor: light oak herringbone, painted pixel by pixel              */
/* ------------------------------------------------------------------ */
const FLOOR_PALETTE = [[218, 187, 143], [223, 194, 152], [212, 179, 133], [228, 201, 162], [215, 183, 138], [221, 191, 147], [208, 174, 128], [226, 198, 157]];
const SEAM_RGB = [139, 111, 80];

function hash2(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) + 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0);
}
const mod4 = v => ((v % 4) + 4) % 4;

function buildFloor() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H), d = img.data;
  // 2:1 herringbone planks in a diagonal lattice: every cell is assigned to a plank
  // whose direction depends on (i + j) mod 4, so neighbouring planks interlock in V shapes.
  const L = 9, S = L * Math.SQRT2;
  for (let y = 48; y < 291; y++) {
    for (let x = 8; x < 448; x++) {
      const px = x + 0.5, py = y + 0.5;
      const u = (px + py) / S, v = (px - py) / S;
      const i = Math.floor(u), j = Math.floor(v);
      const c = mod4(i + j);
      let orient, si, sj, along, across;
      if (c < 2) { orient = 0; si = c === 0 ? i : i - 1; sj = j; along = u - si; across = v - j; }
      else { orient = 1; si = i; sj = c === 2 ? j : j - 1; along = v - sj; across = u - i; }
      // `along` covers two cells (0..2): split it into a 0..1 coordinate down the plank
      const al = along * 0.5;
      const h = hash2(si, sj, orient + 3);
      let col = FLOOR_PALETTE[h % FLOOR_PALETTE.length];
      let r = col[0], g = col[1], b = col[2];
      const seamA = 0.022, seamC = 0.07;
      if (al < seamA || al > 1 - seamA || across < seamC || across > 1 - seamC) {
        // dark seam where planks meet
        const t = 0.68;
        r = r * (1 - t) + SEAM_RGB[0] * t; g = g * (1 - t) + SEAM_RGB[1] * t; b = b * (1 - t) + SEAM_RGB[2] * t;
      } else {
        // soft bevel: catch light on one long edge, shade the other
        if (across < 0.17) { r += 7; g += 6; b += 5; }
        else if (across > 0.83) { r -= 9; g -= 8; b -= 7; }
        if (al < 0.03) { r += 4; g += 3; b += 2; }
        else if (al > 0.955) { r -= 8; g -= 7; b -= 6; }
        // long wood grain streaks unique per plank
        const ga = (h >>> 8 & 255) / 255;
        const line1 = 0.28 + ga * 0.2, line2 = 0.58 + ((h >>> 16 & 255) / 255) * 0.2;
        const segPhase = ((h >>> 4 & 63) / 64) * 2;
        const seg = (al * 2 + segPhase) % 1;
        if ((Math.abs(across - line1) < 0.04 && seg < 0.66) || (Math.abs(across - line2) < 0.034 && seg > 0.3 && seg < 0.88)) { r -= 13; g -= 12; b -= 10; }
        // occasional fine pore
        const pore = hash2(x, y, h & 255) & 15;
        if (pore === 0) { r -= 9; g -= 8; b -= 7; } else if (pore === 1) { r += 5; g += 4; b += 3; }
      }
      const n = ((h >>> 24) & 3) - 1.5;
      r = clamp(r + n, 0, 255); g = clamp(g + n, 0, 255); b = clamp(b + n, 0, 255);
      const idx = (y * W + x) * 4;
      d[idx] = r; d[idx + 1] = g; d[idx + 2] = b; d[idx + 3] = 255;
    }
  }
  // warm glow variations baked on the wood (gentle pools of light near the lamp side)
  for (let y = 48; y < 291; y++) for (let x = 8; x < 448; x++) {
    const idx = (y * W + x) * 4;
    const dl = Math.hypot(x - 386, y - 128) / 140;
    const warm = clamp(1 - dl, 0, 1) * 9;
    d[idx] = clamp(d[idx] + warm, 0, 255); d[idx + 1] = clamp(d[idx + 1] + warm * 0.72, 0, 255); d[idx + 2] = clamp(d[idx + 2] + warm * 0.3, 0, 255);
  }
  ctx.putImageData(img, 0, 0);
  // crisp inner border around the parquet
  ctx.fillStyle = 'rgba(52,34,20,.35)'; ctx.fillRect(8, 48, 440, 2); ctx.fillRect(8, 48, 2, 243); ctx.fillRect(446, 48, 2, 243);
  ctx.fillStyle = 'rgba(255,246,226,.18)'; ctx.fillRect(10, 50, 438, 1);
  return c;
}

/* ------------------------------------------------------------------ */
/*  Top feature wall, slats, abstract art, sconces                    */
/* ------------------------------------------------------------------ */
function drawSconce(ctx, cx, cy) {
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 26);
  g.addColorStop(0, 'rgba(255,213,139,.50)'); g.addColorStop(.35, 'rgba(255,196,112,.22)'); g.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - 28, cy - 28, 56, 56);
  // little back plate
  ctx.fillStyle = '#151210'; ctx.fillRect(cx - 9, cy - 3, 18, 6); ctx.fillRect(cx - 3, cy - 9, 6, 18);
  // shade seen from above (round, matte black) with a warm glowing rim
  pEllipse(ctx, cx, cy, 8, 8, '#141110');
  pEllipse(ctx, cx, cy, 6.6, 6.6, '#252120');
  pEllipse(ctx, cx - 0.5, cy - 0.6, 4.6, 4.6, '#1a1716');
  pEllipse(ctx, cx, cy, 3.1, 3.1, '#ffdf9d');
  pEllipse(ctx, cx, cy, 1.9, 1.9, '#fff2c9');
  ctx.fillStyle = '#4a4340'; ctx.fillRect(cx - 5, cy - 5, 2, 1); ctx.fillRect(cx - 6, cy - 4, 1, 2);
  ctx.fillStyle = '#6a5c4f'; ctx.fillRect(cx - 1, cy - 9, 2, 1); ctx.fillRect(cx - 1, cy + 8, 2, 1);
}

function drawPainting(ctx, x, y, w, h) {
  // drop shadow
  ctx.fillStyle = 'rgba(12,8,5,.32)'; ctx.fillRect(x + 2, y + 3, w, h);
  // black frame with warm bevel
  ctx.fillStyle = '#12100f'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#3a322c'; ctx.fillRect(x + 1, y + 1, w - 2, 1); ctx.fillRect(x + 1, y + 1, 1, h - 2);
  ctx.fillStyle = '#060505'; ctx.fillRect(x + 1, y + h - 2, w - 2, 1); ctx.fillRect(x + w - 2, y + 1, 1, h - 2);
  // thin gilded inner lip
  const ix = x + 3, iy = y + 3, iw = w - 6, ih = h - 6;
  ctx.fillStyle = '#b59867'; ctx.fillRect(ix, iy, iw, ih);
  ctx.fillStyle = '#7b6543'; ctx.fillRect(ix, iy + ih - 1, iw, 1);
  const cx = ix + 1, cy = iy + 1, cw = iw - 2, ch = ih - 2;
  // canvas
  ctx.fillStyle = '#f2ede3'; ctx.fillRect(cx, cy, cw, ch);
  ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, cw, ch); ctx.clip();
  // soft grey wash on the right
  ctx.fillStyle = '#dedbd5'; ctx.fillRect(cx + cw - 46, cy, 46, ch);
  pEllipse(ctx, cx + cw - 23, cy + 12, 29, 18, '#d2cfc9');
  // beige block on the left
  ctx.fillStyle = '#e2d1b8'; ctx.fillRect(cx, cy, 26, ch);
  ctx.fillStyle = '#d6c3a7'; ctx.fillRect(cx + 19, cy, 7, ch);
  ctx.fillStyle = '#c8b598'; ctx.fillRect(cx + 4, cy + 4, 12, 1); ctx.fillRect(cx + 7, cy + ch - 6, 9, 1);
  // big black organic brush stroke
  pEllipse(ctx, cx + 44, cy + 13, 13, 9, '#1c1a19');
  pEllipse(ctx, cx + 54, cy + 11, 10, 6, '#1c1a19');
  pEllipse(ctx, cx + 62, cy + 12, 7, 3.5, '#1c1a19');
  ctx.fillStyle = '#1c1a19'; ctx.fillRect(cx + 68, cy + 10, 13, 3); ctx.fillRect(cx + 78, cy + 9, 8, 2);
  pEllipse(ctx, cx + 37, cy + 17, 5, 6, '#1c1a19');
  // black ink dots
  pEllipse(ctx, cx + 88, cy + 6, 2, 2, '#1c1a19'); pEllipse(ctx, cx + 95, cy + 13, 1.6, 1.6, '#1c1a19'); pEllipse(ctx, cx + 85, cy + 20, 1.4, 1.4, '#1c1a19');
  // grey arc
  ctx.strokeStyle = '#868482'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + 101, cy + 12, 12, Math.PI * 0.62, Math.PI * 1.45); ctx.stroke();
  ctx.strokeStyle = '#b1afac'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx + 96, cy + 17, 8, Math.PI * 0.2, Math.PI * 0.95); ctx.stroke();
  // ochre + charcoal accents
  pEllipse(ctx, cx + 113, cy + 21, 4.5, 4.5, '#d2a96f');
  pEllipse(ctx, cx + 113, cy + 21, 2, 2, '#b4864d');
  ctx.fillStyle = '#585553'; ctx.fillRect(cx + 94, cy + 5, 9, 4); ctx.fillStyle = '#3c3937'; ctx.fillRect(cx + 98, cy + 5, 5, 4);
  // thin diagonal ink line
  pLine(ctx, cx + 66, cy + ch - 3, cx + 82, cy + 3, '#23201e', 1);
  // small white cutout inside black blob
  ctx.fillStyle = '#f2ede3'; ctx.fillRect(cx + 52, cy + 15, 2, 1); ctx.fillRect(cx + 57, cy + 13, 1, 2);
  ctx.restore();
  // glass glint
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(cx + 1, cy + 1, cw - 2, 1);
}

function drawWalls(ctx) {
  // dark outer shell
  ctx.fillStyle = '#120f0c'; ctx.fillRect(0, 0, W, H);
  // ---------------- top feature wall ----------------
  ctx.fillStyle = '#d9cebd'; ctx.fillRect(3, 3, W - 6, 42);
  // subtle plaster dither
  const rng = mulberry32(11);
  for (let i = 0; i < 260; i++) {
    const x = 4 + Math.floor(rng() * 470), y = 4 + Math.floor(rng() * 38);
    ctx.fillStyle = i % 3 ? 'rgba(255,255,255,.07)' : 'rgba(100,80,60,.07)'; ctx.fillRect(x, y, 1 + (i % 3 === 0 ? 1 : 0), 1);
  }
  ctx.fillStyle = '#f0e7da'; ctx.fillRect(3, 3, W - 6, 1);
  // slat feature panel
  const px = 82, py = 6, pw = 304, ph = 36;
  ctx.fillStyle = '#23170f'; ctx.fillRect(px - 2, py - 1, pw + 4, ph + 2);
  ctx.fillStyle = '#4a3121'; ctx.fillRect(px - 1, py, pw + 2, 1);
  const slatCols = ['#6f4a31', '#835a3b', '#583a28', '#765038', '#4b3224', '#8b6041', '#64432e', '#7c5438'];
  const srng = mulberry32(23);
  let slat = 0;
  for (let sx = px; sx < px + pw; sx += 5, slat++) {
    const w = Math.min(5, px + pw - sx);
    ctx.fillStyle = slatCols[(slat * 3 + Math.floor(slat / 2)) % slatCols.length]; ctx.fillRect(sx, py + 1, Math.max(1, w - 1), ph - 2);
    ctx.fillStyle = 'rgba(255,220,180,.14)'; ctx.fillRect(sx + 1, py + 2, 1, ph - 4);
    ctx.fillStyle = '#2c1c12'; ctx.fillRect(sx + w - 1, py + 1, 1, ph - 2);
    // wood grain flecks along the slat
    for (let k = 0; k < 3; k++) {
      const gy = py + 3 + Math.floor(srng() * (ph - 7)), gh = 1 + Math.floor(srng() * 3);
      ctx.fillStyle = srng() > .5 ? 'rgba(40,24,14,.35)' : 'rgba(226,180,130,.20)';
      ctx.fillRect(sx + 1 + Math.floor(srng() * 2), gy, 1, gh);
    }
  }
  // panel frame edges
  ctx.fillStyle = '#2a1b12'; ctx.fillRect(px - 2, py - 1, pw + 4, 1); ctx.fillRect(px - 2, py + ph, pw + 4, 1);
  ctx.fillStyle = '#19110c'; ctx.fillRect(px - 2, py + ph + 1, pw + 4, 1);
  ctx.fillStyle = '#b78d62'; ctx.fillRect(px - 1, py - 2, pw + 2, 1);
  // sconces + artwork
  drawSconce(ctx, 144, 23);
  drawSconce(ctx, 334, 23);
  drawPainting(ctx, 172, 7, 134, 33);
  // wall base trim + wall shadow on parquet
  ctx.fillStyle = '#3c2c20'; ctx.fillRect(3, 44, W - 6, 2);
  ctx.fillStyle = '#221810'; ctx.fillRect(3, 46, W - 6, 2);
  ctx.fillStyle = '#5d4836'; ctx.fillRect(8, 44, 440, 1);
  ctx.fillStyle = 'rgba(30,20,12,.22)'; ctx.fillRect(8, 48, 440, 3);
  ctx.fillStyle = 'rgba(30,20,12,.10)'; ctx.fillRect(8, 51, 440, 2);

  // ---------------- left wall (wooden trim) ----------------
  ctx.fillStyle = '#3c2c21'; ctx.fillRect(3, 48, 5, 243);
  ctx.fillStyle = '#5f4836'; ctx.fillRect(6, 48, 2, 243);
  ctx.fillStyle = '#1c140f'; ctx.fillRect(2, 6, 1, 288);
  ctx.fillStyle = '#0c0907'; ctx.fillRect(0, 0, 3, H);

  // ---------------- bottom wall (wooden trim) ----------------
  ctx.fillStyle = '#0d0a08'; ctx.fillRect(0, 297, W, 3);
  ctx.fillStyle = '#2f2219'; ctx.fillRect(0, 294, W, 3);
  ctx.fillStyle = '#5a4331'; ctx.fillRect(8, 291, 440, 1);
  ctx.fillStyle = '#453223'; ctx.fillRect(8, 292, 440, 2);
  ctx.fillStyle = '#221811'; ctx.fillRect(8, 294, 440, 1);
  ctx.fillStyle = 'rgba(20,13,8,.28)'; ctx.fillRect(8, 288, 440, 2); ctx.fillRect(8, 286, 440, 1);

  // ---------------- right wall: warm plaster + heart plaque ----------------
  ctx.fillStyle = '#e4dacb'; ctx.fillRect(448, 45, 28, 247);
  const rr = mulberry32(31);
  for (let i = 0; i < 130; i++) {
    const x = 450 + Math.floor(rr() * 24), y = 47 + Math.floor(rr() * 242);
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(120,98,76,.07)'; ctx.fillRect(x, y, 1, 1);
  }
  ctx.fillStyle = '#f2eadf'; ctx.fillRect(452, 46, 1, 245);
  ctx.fillStyle = '#c3b6a4'; ctx.fillRect(474, 45, 2, 247);
  ctx.fillStyle = '#9e917f'; ctx.fillRect(448, 45, 2, 247);
  ctx.fillStyle = '#6f6254'; ctx.fillRect(449, 45, 1, 247);
  ctx.fillStyle = '#15110e'; ctx.fillRect(476, 0, 4, H);
  ctx.fillStyle = '#2d221b'; ctx.fillRect(474, 3, 2, 294);
  // little plinth near the bottom of the right wall
  ctx.fillStyle = 'rgba(80,64,48,.22)'; ctx.fillRect(452, 277, 22, 1);
  // floor shadow hugging the right wall
  ctx.fillStyle = 'rgba(34,24,16,.24)'; ctx.fillRect(444, 48, 4, 243);
  ctx.fillStyle = 'rgba(34,24,16,.12)'; ctx.fillRect(441, 48, 3, 243);

  // plaque: geometric black & white heart
  const hx = 452, hy = 116, hw = 22, hh = 24;
  ctx.fillStyle = 'rgba(70,54,40,.28)'; ctx.fillRect(hx + 2, hy + 2, hw, hh);
  ctx.fillStyle = '#141211'; ctx.fillRect(hx, hy, hw, hh);
  ctx.fillStyle = '#3a332d'; ctx.fillRect(hx + 1, hy + 1, hw - 2, 1); ctx.fillRect(hx + 1, hy + 1, 1, hh - 2);
  ctx.fillStyle = '#f3ede3'; ctx.fillRect(hx + 3, hy + 3, hw - 6, hh - 6);
  ctx.fillStyle = '#d8cfc2'; ctx.fillRect(hx + 3, hy + hh - 4, hw - 6, 1);
  const heart = ['.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'];
  const ox = hx + 6, oy = hy + 7;
  const isH = (c, r) => r >= 0 && r < heart.length && c >= 0 && c < 9 && heart[r][c] === 'X';
  for (let r = 0; r < heart.length; r++) for (let c = 0; c < 9; c++) {
    if (!isH(c, r)) continue;
    let col;
    if (c <= 4) col = '#1b1817';
    else {
      const interior = isH(c - 1, r) && isH(c + 1, r) && isH(c, r - 1) && isH(c, r + 1);
      if (!interior) col = '#1b1817';
      else if ((r === 4 && c >= 6) || (r === 5 && c >= 6)) col = '#8f8b86';
      else col = '#fbf8f2';
    }
    ctx.fillStyle = col; ctx.fillRect(ox + c, oy + r, 1, 1);
  }
  // tiny hanger and two minimal wall studs
  ctx.fillStyle = '#8d7a63'; ctx.fillRect(hx + 10, hy - 3, 2, 3);
  ctx.fillStyle = '#2a211a'; ctx.fillRect(hx + 5, hy + hh + 6, 3, 3); ctx.fillRect(hx + 14, hy + hh + 6, 3, 3);
  ctx.fillStyle = '#c9bca8'; ctx.fillRect(hx + 6, hy + hh + 7, 1, 1); ctx.fillRect(hx + 15, hy + hh + 7, 1, 1);
  // small wall text: three tiny black dashes
  ctx.fillStyle = '#8f8171'; ctx.fillRect(hx + 8, hy + hh + 14, 6, 1);
}

/* ------------------------------------------------------------------ */
/*  Rug: big, light grey, irregular darker blotches, textured edges   */
/* ------------------------------------------------------------------ */
function drawRug(ctx) {
  const [rx, ry, rw, rh] = RUG_RECT;
  // fringe: top & bottom
  const fr = mulberry32(404);
  for (let x = rx + 5; x < rx + rw - 4; x += 3) {
    const c = (x % 2) ? '#ded9d0' : '#b8b4ac';
    ctx.fillStyle = c; ctx.fillRect(x, ry - 3, 2, 3); ctx.fillRect(x + 1, ry + rh, 2, 3);
    if (fr() > .7) { ctx.fillStyle = 'rgba(80,74,66,.35)'; ctx.fillRect(x, ry - 1, 2, 1); }
  }
  for (let y = ry + 6; y < ry + rh - 5; y += 3) {
    const c = (y % 2) ? '#ded9d0' : '#b6b2aa';
    ctx.fillStyle = c; ctx.fillRect(rx - 4, y, 4, 2); ctx.fillRect(rx + rw, y + 1, 4, 2);
  }
  // base + border
  ctx.fillStyle = 'rgba(30,22,15,.18)'; ctx.fillRect(rx + 3, ry + rh, rw - 2, 2);
  pRound(ctx, rx, ry, rw, rh, 3, '#97938c');
  pRound(ctx, rx + 1, ry + 1, rw - 2, rh - 2, 2, '#dcd8d0');
  pRound(ctx, rx + 2, ry + 2, rw - 4, rh - 4, 2, '#c9c5be');
  // slightly darker woven border line
  ctx.strokeStyle = '#b3afa7'; ctx.lineWidth = 1; ctx.strokeRect(rx + 6.5, ry + 6.5, rw - 13, rh - 13);
  ctx.strokeStyle = '#e2ded6'; ctx.lineWidth = 1; ctx.strokeRect(rx + 8.5, ry + 8.5, rw - 17, rh - 17);
  ctx.strokeStyle = '#a5a199'; ctx.lineWidth = 1; ctx.strokeRect(rx + 11.5, ry + 11.5, rw - 23, rh - 23);

  // textured inner field with clipped abstract blotches
  ctx.save();
  ctx.beginPath(); ctx.rect(rx + 13, ry + 13, rw - 26, rh - 26); ctx.clip();
  ctx.fillStyle = '#c8c5be'; ctx.fillRect(rx + 13, ry + 13, rw - 26, rh - 26);
  const rng = mulberry32(2024);
  // woven pixel noise
  for (let y = ry + 13; y < ry + rh - 13; y += 2) for (let x = rx + 13 + ((y / 2) % 2); x < rx + rw - 13; x += 2) {
    const v = rng();
    if (v < .16) { ctx.fillStyle = 'rgba(255,255,255,.11)'; ctx.fillRect(x, y, 1, 1); }
    else if (v > .84) { ctx.fillStyle = 'rgba(60,56,52,.10)'; ctx.fillRect(x, y, 1, 1); }
  }
  const blob = (cx, cy, ax, ay, col, seed) => {
    const r = mulberry32(seed);
    ctx.fillStyle = col;
    pEllipse(ctx, cx, cy, ax, ay, col);
    for (let k = 0; k < 9; k++) {
      const ang = r() * Math.PI * 2, d = .55 + r() * .36;
      pEllipse(ctx, cx + Math.cos(ang) * ax * d, cy + Math.sin(ang) * ay * d, ax * (.22 + r() * .28), ay * (.25 + r() * .35), col);
    }
  };
  // large, soft, irregular darker patches
  blob(160, 238, 46, 15, '#b4b1aa', 61);
  blob(294, 236, 52, 17, '#aeaba4', 62);
  blob(310, 118, 36, 13, '#b2afa8', 63);
  blob(88, 104, 34, 12, '#b8b5ae', 64);
  blob(224, 200, 36, 12, '#aaa7a0', 65);
  // layered inner shapes for depth
  blob(150, 235, 24, 6, '#a5a29b', 66);
  blob(306, 240, 27, 7, '#a09d96', 67);
  blob(322, 116, 18, 6, '#a8a59e', 68);
  // light sun-bleached shapes
  blob(202, 247, 21, 5, '#d4d1c9', 69);
  blob(262, 214, 24, 7, '#d1cec7', 70);
  blob(124, 202, 13, 9, '#d2cfc7', 71);
  blob(82, 246, 22, 6, '#d0cdc5', 72);
  // thin, irregular charcoal strokes
  const stroke = (pts, col, thick = 1) => { for (let i = 0; i < pts.length - 1; i++) pLine(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col, thick); };
  stroke([[256, 231], [266, 224], [278, 230], [290, 224], [303, 229], [316, 222], [330, 226]], '#96938c', 1);
  stroke([[262, 234], [272, 228], [283, 234], [296, 228], [307, 233], [319, 227], [331, 231]], '#918e87', 1);
  stroke([[238, 246], [250, 250], [263, 245], [276, 250], [290, 245], [304, 250], [318, 246], [332, 250]], '#9a9790', 1);
  stroke([[292, 111], [302, 116], [312, 110], [323, 116], [334, 111]], '#98958e', 1);
  stroke([[236, 190], [244, 196], [252, 190], [260, 197], [268, 191]], '#9d9a93', 1);
  stroke([[132, 230], [142, 236], [154, 231], [166, 237], [178, 231]], '#99968f', 1);
  // charcoal flecks and cream flecks
  for (let i = 0; i < 130; i++) {
    const x = rx + 14 + Math.floor(rng() * (rw - 28)), y = ry + 14 + Math.floor(rng() * (rh - 28));
    ctx.fillStyle = i % 3 ? 'rgba(104,101,95,.45)' : 'rgba(238,234,226,.5)';
    const len = i % 7 === 0 ? 2 : 1; ctx.fillRect(x, y, len, 1);
  }
  ctx.restore();
  // fine highlight + inner edge stitch
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(rx + 4, ry + 2, rw - 8, 1);
  ctx.fillStyle = 'rgba(64,58,52,.22)'; ctx.fillRect(rx + 4, ry + rh - 3, rw - 8, 1); ctx.fillRect(rx + rw - 3, ry + 4, 1, rh - 8);
  // bound edge pixel details
  for (let y = ry + 6; y < ry + rh - 4; y += 5) {
    ctx.fillStyle = '#a39f97'; ctx.fillRect(rx + 1, y, 1, 2); ctx.fillRect(rx + rw - 2, y + 2, 1, 2);
  }
}

/* ------------------------------------------------------------------ */
/*  Sisal scratching board (thin, lives with the floor layer)         */
/* ------------------------------------------------------------------ */
function drawScratchBoard(ctx) {
  const [x, y, w, h] = SCRATCH_RECT;
  ctx.fillStyle = 'rgba(24,16,10,.24)'; ctx.fillRect(x + 2, y + 2, w, h);
  ctx.fillStyle = '#442c1d'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#8e603d'; ctx.fillRect(x + 1, y + 1, w - 2, 1); ctx.fillRect(x + 1, y + 1, 1, h - 2);
  ctx.fillStyle = '#2a1a10'; ctx.fillRect(x + 1, y + h - 2, w - 2, 1); ctx.fillRect(x + w - 2, y + 1, 1, h - 2);
  ctx.fillStyle = '#5d3e28'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  // sisal rope wrap: alternating warm bands with twisted dashes
  for (let ry = y + 3; ry < y + h - 3; ry++) {
    const base = (ry - y) % 4 === 0 ? '#c39a65' : (ry - y) % 4 === 2 ? '#b88d59' : '#c9a16d';
    ctx.fillStyle = base; ctx.fillRect(x + 3, ry, w - 6, 1);
    const off = ((ry - y) >> 1) % 2 ? 0 : 2;
    for (let sx = x + 4 + off; sx < x + w - 5; sx += 4) {
      ctx.fillStyle = 'rgba(90,58,30,.55)'; ctx.fillRect(sx, ry, 2, 1);
      ctx.fillStyle = 'rgba(255,234,196,.35)'; ctx.fillRect(sx + 1, ry, 1, 1);
    }
    ctx.fillStyle = 'rgba(60,38,20,.35)'; ctx.fillRect(x + 3, ry, 1, 1); ctx.fillRect(x + w - 4, ry, 1, 1);
  }
  // frame corners with little dark pegs
  for (const [kx, ky] of [[x + 2, y + 2], [x + w - 5, y + 2], [x + 2, y + h - 5], [x + w - 5, y + h - 5]]) {
    ctx.fillStyle = '#362116'; ctx.fillRect(kx, ky, 3, 3); ctx.fillStyle = '#a37147'; ctx.fillRect(kx, ky, 1, 1);
  }
  // a couple of soft scratch marks already earned
  pLine(ctx, x + 14, y + 7, x + 20, y + 12, 'rgba(255,238,204,.6)', 1);
  pLine(ctx, x + 18, y + 6, x + 23, y + 11, 'rgba(255,238,204,.4)', 1);
  pLine(ctx, x + 32, y + 13, x + 37, y + 17, 'rgba(255,238,204,.45)', 1);
  // tiny "sisal" fibers poking out at the edges
  ctx.fillStyle = '#d8b581';
  ctx.fillRect(x + 6, y - 1, 1, 1); ctx.fillRect(x + 12, y - 1, 1, 1); ctx.fillRect(x + 31, y + h, 1, 1); ctx.fillRect(x + 40, y + h, 1, 1);
}

/* ------------------------------------------------------------------ */
/*  Static shadows under all furniture                                */
/* ------------------------------------------------------------------ */
function drawFloorShadows(ctx) {
  const soft = (x, y, w, h) => { ctx.fillStyle = 'rgba(38,26,16,.10)'; ctx.fillRect(x, y, w, h); };
  const mid = (x, y, w, h) => { ctx.fillStyle = 'rgba(28,18,11,.16)'; ctx.fillRect(x, y, w, h); };
  // sofa (L-shape)
  mid(44, 94, 68, 156); mid(44, 94, 178, 62);
  soft(46, 97, 68, 156); soft(46, 97, 178, 62);
  // coffee table
  mid(236, 144, 114, 62); soft(239, 147, 114, 62);
  // dresser
  mid(352, 60, 96, 48); soft(355, 63, 96, 48);
  // bowls
  soft(398, 263, 50, 28); mid(400, 266, 46, 26);
  // little rug shadow under its bottom edge
  ctx.fillStyle = 'rgba(30,22,14,.13)'; ctx.fillRect(30, 262, 310, 2);
}

/* ------------------------------------------------------------------ */
/*  Assembly                                                          */
/* ------------------------------------------------------------------ */
export function buildArt() {
  const base = makeCanvas(W, H, (ctx) => {
    drawWalls(ctx);
    ctx.drawImage(buildFloor(), 0, 0);
    // pedestal / border highlight just inside the room
    ctx.fillStyle = 'rgba(255,246,226,.14)'; ctx.fillRect(10, 49, 436, 1);
    drawRug(ctx);
    drawScratchBoard(ctx);
    drawFloorShadows(ctx);
    // soft warm light pools fallen on the floor
    const warmFloor = (cx, cy, r, a) => {
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
      g.addColorStop(0, `rgba(255,214,150,${a})`); g.addColorStop(1, 'rgba(255,214,150,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    };
    warmFloor(364, 116, 70, .10);
    warmFloor(144, 70, 46, .07);
    warmFloor(334, 70, 46, .07);
  });

  const furniture = makeCanvas(W, H, (ctx) => drawFurniture(ctx));

  return { base, furniture };
}

/** Subtle warm overlay drawn over the furniture. */
export function drawLights(ctx) {
  drawDresserGlow(ctx);
}
