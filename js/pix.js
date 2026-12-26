// Small pixel-art helpers shared by the room art and the cat sprites.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function shade(hex, amt) {
  const [r, g, b] = hexToRgb(hex);
  const f = v => clamp(Math.round(v + amt), 0, 255).toString(16).padStart(2, '0');
  return `#${f(r)}${f(g)}${f(b)}`;
}

/** Crisp, un-antialiased rounded-corner rectangle (r = 1..3). */
export function pRound(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (r <= 0) { ctx.fillRect(x, y, w, h); return; }
  for (let j = 0; j < h; j++) {
    let inset = 0;
    if (j < r) inset = r - 1 - Math.floor(Math.sqrt(Math.max(0, r * r - (r - j - 0.5) ** 2)) + 0.35);
    if (j >= h - r) { const k = h - 1 - j; inset = Math.max(inset, r - 1 - Math.floor(Math.sqrt(Math.max(0, r * r - (r - k - 0.5) ** 2)) + 0.35)); }
    inset = Math.max(0, Math.min(r - 1, inset));
    // simplified pixel rounding: cut only the very corner pixel(s)
    if (j === 0 || j === h - 1) ctx.fillRect(x + 1, y + j, w - 2, 1);
    else if ((j === 1 || j === h - 2) && r >= 3) ctx.fillRect(x + 0, y + j, w, 1);
    else ctx.fillRect(x, y + j, w, 1);
    if (j === 0 || j === h - 1) { /* corners removed */ }
  }
  // for small radii, the 1px corner cut is the classic pixel look
}

export function pFrame(ctx, x, y, w, h, r, fill, edge, edgeW = 1) {
  pRound(ctx, x, y, w, h, r, edge);
  if (edgeW * 2 < w && edgeW * 2 < h) pRound(ctx, x + edgeW, y + edgeW, w - edgeW * 2, h - edgeW * 2, Math.max(0, r - 1), fill);
}

/** Filled pixel ellipse, optionally only over a mask region. */
export function pEllipse(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx), y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) ctx.fillRect(x, y, 1, 1);
    }
  }
}
export function pEllipseOutline(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  const seen = new Set();
  const x0 = Math.floor(cx - rx) - 1, x1 = Math.ceil(cx + rx) + 1, y0 = Math.floor(cy - ry) - 1, y1 = Math.ceil(cy + ry) + 1;
  const inside = (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!inside(x, y)) continue;
    const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
    if (edge) ctx.fillRect(x, y, 1, 1);
  }
}

export function pLine(ctx, x0, y0, x1, y1, color, thick = 1) {
  ctx.fillStyle = color;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 4000; guard++) {
    ctx.fillRect(x0, y0, thick, thick);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

export const GLYPHS = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '101111101101101', O: '010101101101010', P: '110101110100100',
  Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100110101010', 7: '111001010010010',
  8: '010101010101010', 9: '010101011001110',
  '!': '010010010000010', '?': '110001010000010', '.': '000000000000010', "'": '010010000000000',
  '-': '000000111000000', ' ': '000000000000000', '♥': '010111111010000', '♪': '001011001010111', 'Z': '111001010100111',
  'Ñ': '010111101101101', '¡': '010000010010010', 'z': '000111001010111', 'm': '000101111111101', 'w': '000101111111101',
  'Á': '010101111101101', 'É': '111100110100111', 'Í': '111010010010111', 'Ó': '010101101101010', 'Ú': '101101101101111',
  '…': '000000000000111', '·': '000000010000000',
};

/** Draw tiny 3x5 pixel lettering. Returns the width used. */
export function pText(ctx, text, x, y, color, scale = 1, spacing = 1) {
  ctx.fillStyle = color;
  let cx = Math.round(x);
  for (const raw of String(text)) {
    const ch = raw.toUpperCase();
    const g = GLYPHS[ch] || GLYPHS['?'];
    let i = 0;
    for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++, i++) {
      if (g[i] === '1') ctx.fillRect(cx + col * scale, Math.round(y) + row * scale, scale, scale);
    }
    cx += (3 + spacing) * scale;
  }
  return cx - x - spacing * scale;
}
export function pTextWidth(text, scale = 1, spacing = 1) {
  return String(text).length * (3 + spacing) * scale - spacing * scale;
}

/** Paint a classic pixel heart into a small mask. */
export function pHeart(ctx, x, y, color, size = 5) {
  const map = size >= 5 ? ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'] : ['.X.X.', 'XXXXX', '.XXX.', '..X..'];
  ctx.fillStyle = color;
  for (let j = 0; j < map.length; j++) for (let i = 0; i < map[j].length; i++) if (map[j][i] === 'X') ctx.fillRect(x + i, y + j, 1, 1);
}

/** Generate a canvas from a draw callback. */
export function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  if (draw) draw(ctx, w, h);
  return c;
}
