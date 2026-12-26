// Top-down pixel cat sprites, built procedurally from chunky pixel shapes.
const SIZE = 32;
const N = SIZE * SIZE;

export const PALETTES = {
  luna: {
    id: 'luna', base: '#f0eadf', light: '#fffdf8', shade: '#d4cbbf', patch: '#bbb9b8', patchDark: '#9c9a99', white: '#fbf8f2',
    paw: '#f7f2e9', tailTip: '#b7b5b4', earInner: '#e8a6a0', eye: '#83aa6c', eyeDark: '#263322', nose: '#e8a19b',
    outline: '#3d332d', whisker: '#cfc4b6', accent: '#8f8d8c',
  },
  mochi: {
    id: 'mochi', base: '#2e2b34', light: '#484452', shade: '#1f1d25', patch: '#f3eee5', patchDark: '#cfc7b9', white: '#f5f0e7',
    paw: '#f5f0e7', tailTip: '#f5f0e7', earInner: '#b98282', eye: '#f0c45c', eyeDark: '#2a2012', nose: '#d98f8b',
    outline: '#0b0a0f', whisker: '#f5f0e7', accent: '#4b4755',
  },
  canela: {
    id: 'canela', base: '#d98945', light: '#efa962', shade: '#b56830', patch: '#a85d29', patchDark: '#88481f', white: '#f6e6cf',
    paw: '#f6e6cf', tailTip: '#a85d29', earInner: '#eaa59b', eye: '#9db45c', eyeDark: '#2d381b', nose: '#d98f85',
    outline: '#4a2a17', whisker: '#f9ead7', accent: '#b86a32',
  },
};

class Grid {
  constructor() { this.mask = new Uint8Array(N); this.col = new Array(N).fill(null); }
  set(x, y, color) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
    const i = y * SIZE + x; this.mask[i] = 1; this.col[i] = color;
  }
  ellipse(cx, cy, rx, ry, color) {
    const x0 = Math.floor(cx - rx) - 1, x1 = Math.ceil(cx + rx) + 1, y0 = Math.floor(cy - ry) - 1, y1 = Math.ceil(cy + ry) + 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) this.set(x, y, color);
    }
  }
  ellipseIfInside(cx, cy, rx, ry, color, bx, by, brx, bry) {
    const x0 = Math.floor(cx - rx) - 1, x1 = Math.ceil(cx + rx) + 1, y0 = Math.floor(cy - ry) - 1, y1 = Math.ceil(cy + ry) + 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      const ex = (x + 0.5 - bx) / brx, ey = (y + 0.5 - by) / bry;
      if (dx * dx + dy * dy <= 1 && ex * ex + ey * ey <= 1) this.set(x, y, color);
    }
  }
  outline(color) {
    const add = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      if (this.mask[y * SIZE + x]) continue;
      let touch = false;
      for (let dy = -1; dy <= 1 && !touch; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE && this.mask[ny * SIZE + nx]) { touch = true; break; }
      }
      if (touch) add.push([x, y]);
    }
    for (const [x, y] of add) { const i = y * SIZE + x; this.mask[i] = 1; this.col[i] = color; }
  }
  toCanvas(rot = 0) {
    const c = document.createElement('canvas'); c.width = SIZE; c.height = SIZE;
    const ctx = c.getContext('2d');
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const col = this.col[y * SIZE + x]; if (!col) continue;
      let nx = x, ny = y;
      if (rot === 1) { nx = SIZE - 1 - y; ny = x; }
      else if (rot === 2) { nx = SIZE - 1 - x; ny = SIZE - 1 - y; }
      else if (rot === 3) { nx = y; ny = SIZE - 1 - x; }
      ctx.fillStyle = col; ctx.fillRect(nx, ny, 1, 1);
    }
    return c;
  }
}

/* ---------- shapes shared by poses ---------- */
function tail(g, pts, pal, tipStart = 0.72) {
  // sample the polyline densely and stamp a chunky 3px brush
  const segs = []; let total = 0;
  for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(l); total += l; }
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], len = segs[i];
    for (let d = 0; d <= len; d += 0.4) {
      const t = d / len, frac = (acc + d) / total;
      const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      g.ellipse(x, y, 1.35, 1.35, frac >= tipStart ? pal.tailTip : pal.base);
    }
    acc += len;
  }
  // tiny tip
  const [tx, ty] = pts[pts.length - 1]; g.set(tx, ty - 1, pal.tailTip); g.set(tx - 1, ty, pal.tailTip);
}

function body(g, cx, cy, rx, ry, pal) {
  g.ellipse(cx, cy, rx, ry, pal.shade);
  g.ellipse(cx - 0.2, cy - 0.55, rx * 0.96, ry * 0.86, pal.base);
  g.ellipse(cx - rx * 0.28, cy - ry * 0.34, rx * 0.50, ry * 0.36, pal.light);
}
function head(g, cx, cy, rx, ry, pal) {
  g.ellipse(cx, cy, rx, ry, pal.shade);
  g.ellipse(cx - 0.15, cy - 0.45, rx * 0.96, ry * 0.88, pal.base);
  g.ellipse(cx - rx * 0.25, cy - ry * 0.36, rx * 0.52, ry * 0.36, pal.light);
}
const EAR_TOP = [[-2, -7], [-1, -7], [-2, -6], [-1, -6], [0, -6], [-3, -5], [-2, -5], [-1, -5], [0, -5], [1, -5], [-2, -4], [-1, -4], [0, -4], [-1, -3]];
function ears(g, hx, hy, pal, color = null) {
  const c = color || pal.base;
  for (const [dx, dy] of EAR_TOP) {
    g.set(Math.round(hx + dx), Math.round(hy + dy), c);
    g.set(Math.round(hx + dx), Math.round(hy - dy), c);
  }
}
function innerEars(g, hx, hy, pal) {
  g.set(Math.round(hx - 1), Math.round(hy - 6), pal.earInner); g.set(Math.round(hx - 1), Math.round(hy + 6), pal.earInner);
  g.set(Math.round(hx - 2), Math.round(hy - 5), pal.earInner); g.set(Math.round(hx - 2), Math.round(hy + 5), pal.earInner);
}
function paws(g, positions, pal, color = null) {
  const c = color || pal.paw;
  for (const [x, y] of positions) g.ellipse(x, y, 2.1, 1.45, c);
}
function pawToes(g, positions, pal, color) {
  for (const [x, y] of positions) { g.set(Math.round(x), Math.round(y), color || pal.shade); }
}

function faceNormal(g, hx, hy, pal) {
  // eyes are placed as a pair along the facing axis, giving the top-down cat a readable face
  const x = Math.round(hx + 1.6), yT = Math.round(hy - 3.7), yB = Math.round(hy + 1.6);
  // top eye
  g.set(x, yT, '#fffdf6'); g.set(x + 1, yT, pal.eye); g.set(x, yT + 1, pal.eye); g.set(x + 1, yT + 1, pal.eyeDark);
  // bottom eye
  g.set(x, yB, pal.eye); g.set(x + 1, yB, pal.eyeDark); g.set(x, yB + 1, pal.eye); g.set(x + 1, yB + 1, pal.eye);
  // nose
  const nx = Math.round(hx + 4.4), ny = Math.round(hy - 0.5);
  g.set(nx, ny, pal.nose); g.set(nx, ny + 1, pal.nose);
  // whisker hints
  g.set(Math.round(hx + 1.5), Math.round(hy - 5.3), pal.whisker); g.set(Math.round(hx + 3), Math.round(hy - 5.7), pal.whisker);
  g.set(Math.round(hx + 1.5), Math.round(hy + 5.2), pal.whisker); g.set(Math.round(hx + 3), Math.round(hy + 5.6), pal.whisker);
}
function faceClosed(g, hx, hy, pal) {
  const x = Math.round(hx + 1.4), yT = Math.round(hy - 3), yB = Math.round(hy + 2);
  g.set(x, yT, pal.outline); g.set(x + 1, yT, pal.outline); g.set(x + 1, yT + 1, pal.outline);
  g.set(x, yB + 1, pal.outline); g.set(x + 1, yB + 1, pal.outline); g.set(x + 1, yB, pal.outline);
  const nx = Math.round(hx + 4.4), ny = Math.round(hy - 0.5);
  g.set(nx, ny, pal.nose); g.set(nx, ny + 1, pal.nose);
}
function faceHappy(g, hx, hy, pal) {
  const x = Math.round(hx + 1.2), yT = Math.round(hy - 3), yB = Math.round(hy + 2);
  g.set(x, yT + 1, pal.outline); g.set(x + 1, yT, pal.outline); g.set(x + 2, yT + 1, pal.outline);
  g.set(x, yB, pal.outline); g.set(x + 1, yB + 1, pal.outline); g.set(x + 2, yB, pal.outline);
  const nx = Math.round(hx + 4.4), ny = Math.round(hy - 0.5);
  g.set(nx, ny, pal.nose); g.set(nx, ny + 1, pal.nose);
  g.set(Math.round(hx + 1.5), Math.round(hy - 5.3), pal.whisker); g.set(Math.round(hx + 1.5), Math.round(hy + 5.2), pal.whisker);
}

/* ---------- fur markings ---------- */
function markings(g, pal, kind, cx, cy, rx, ry) {
  if (pal.id === 'luna') {
    // soft grey patches: one over the back, one small spot
    g.ellipseIfInside(cx - 2.2, cy - 1.6, 3.3, 2.6, pal.patch, cx, cy, rx, ry);
    g.ellipseIfInside(cx + 1.2, cy - 2.2, 2.2, 1.7, pal.patch, cx, cy, rx, ry);
    g.ellipseIfInside(cx - 3.2, cy + 1.2, 1.7, 1.2, pal.patch, cx, cy, rx, ry);
    if (kind === 'head') g.ellipseIfInside(cx - 2.4, cy - 2.4, 1.6, 1.4, pal.patch, cx, cy, rx, ry);
    g.ellipseIfInside(cx - 2.6, cy - 2.1, 1.3, 0.8, pal.patchDark, cx, cy, rx, ry);
  } else if (pal.id === 'canela') {
    // tabby stripes across the back
    for (const sx of [-3.4, -0.8, 1.8, 4.1]) {
      const half = ry * Math.sqrt(Math.max(0, 1 - (sx / rx) ** 2));
      for (let yy = -half; yy <= 0.6; yy += 0.45) g.ellipseIfInside(cx + sx, cy + yy, 0.58, 0.55, pal.patch, cx, cy, rx, ry);
    }
    if (kind === 'head') {
      g.ellipseIfInside(cx - 1.8, cy - 2.2, 1.2, 0.7, pal.patch, cx, cy, rx, ry);
      g.ellipseIfInside(cx - 1.8, cy + 1.4, 1.2, 0.7, pal.patch, cx, cy, rx, ry);
    }
  } else {
    // mochi: a soft top highlight and a few lighter flecks on the dark coat
    g.ellipseIfInside(cx - 3, cy - 1.8, 1.6, 0.8, pal.accent, cx, cy, rx, ry);
    g.ellipseIfInside(cx + 0.8, cy - 2.4, 1.1, 0.6, pal.accent, cx, cy, rx, ry);
  }
}

/* ---------- poses (canonical, facing right) ---------- */
function poseWalk(frame, pal) {
  const g = new Grid();
  const bob = frame === 1 || frame === 3 ? 0 : 0; // paws carry the motion
  const step = [1, 0, -1, 0][frame];
  const tails = [
    [[7, 17], [5, 17], [4, 16], [3, 14], [3, 12], [2, 10]],
    [[7, 17], [5, 18], [4, 18], [3, 17], [3, 15], [2, 13]],
    [[7, 17], [5, 17], [4, 15], [4, 13], [3, 11], [2, 9]],
    [[7, 17], [5, 18], [4, 17], [3, 16], [2, 14], [2, 12]],
  ];
  tail(g, tails[frame], pal);
  const cx = 12.5, cy = 15.5;
  // legs: front pair and back pair alternate
  const legPts = [[18, 10 + step * 0.6], [18, 21 - step * 0.6], [8, 10 - step * 0.6], [8, 21 + step * 0.6]];
  paws(g, legPts, pal);
  body(g, cx, cy + bob, 6.5, 4.7, pal);
  markings(g, pal, 'body', cx, cy, 6.5, 4.7);
  // pale chest tuft on the dark & orange coats
  if (pal.id !== 'luna') g.ellipseIfInside(19.1, 15.5, 1.8, 3.1, pal.white, cx, cy, 6.8, 4.9);
  const hx = 22.5, hy = 15.5;
  ears(g, hx, hy, pal);
  head(g, hx, hy, 4.6, 4.5, pal);
  if (pal.id === 'luna') markings(g, pal, 'head', hx, hy, 4.6, 4.5);
  if (pal.id === 'canela') g.ellipseIfInside(hx + 2.6, hy, 1.9, 2.3, pal.white, hx, hy, 4.6, 4.5);
  if (pal.id === 'mochi') g.ellipseIfInside(hx + 2.8, hy, 1.5, 2.0, pal.white, hx, hy, 4.6, 4.5);
  g.outline(pal.outline);
  innerEars(g, hx, hy, pal);
  // re-apply white muzzle hints + face on top
  faceNormal(g, hx, hy, pal);
  pawToes(g, legPts, pal, pal.id === 'mochi' ? pal.shade : pal.shade);
  return g;
}

function poseSit(frame, pal) {
  const g = new Grid();
  const tailPts = frame === 0
    ? [[8, 19], [6, 21], [5, 23], [8, 24], [12, 24], [16, 24], [19, 23]]
    : [[8, 19], [6, 21], [6, 23], [9, 24], [13, 24], [16, 23], [19, 22]];
  tail(g, tailPts, pal, 0.78);
  // compact rounded back
  const cx = 11.5, cy = 15.5;
  paws(g, [[21.5, 11.2], [21.5, 19.8]], pal);
  body(g, cx, cy, 5.9, 5.4, pal);
  markings(g, pal, 'body', cx, cy, 5.9, 5.4);
  if (pal.id !== 'luna') g.ellipseIfInside(17.2, 15.5, 1.9, 3.1, pal.white, cx, cy, 6.3, 5.6);
  const hx = 20.6, hy = 15.5 + (frame === 1 ? 0.25 : 0);
  ears(g, hx, hy, pal);
  head(g, hx, hy, 5.0, 4.9, pal);
  if (pal.id === 'luna') markings(g, pal, 'head', hx, hy, 5.0, 4.9);
  if (pal.id === 'canela') g.ellipseIfInside(hx + 2.8, hy, 1.9, 2.2, pal.white, hx, hy, 5.0, 4.9);
  if (pal.id === 'mochi') g.ellipseIfInside(hx + 2.9, hy, 1.5, 2.0, pal.white, hx, hy, 5.0, 4.9);
  g.outline(pal.outline);
  innerEars(g, hx, hy, pal);
  faceNormal(g, hx, hy, pal);
  pawToes(g, [[22, 11.2], [22, 19.8]], pal, pal.id === 'mochi' ? pal.shade : pal.shade);
  return g;
}

function poseSleep(frame, pal) {
  const g = new Grid();
  const breath = frame === 1 ? 0.45 : 0;
  const cy = 16.6, rx = 9.1, ry = 6.6 + breath;
  const tailPts = [[6, 18], [7, 21 + (frame ? 0.3 : 0)], [10, 23], [14, 24], [18, 24], [22, 23], [25, 21], [26, 19]];
  tail(g, tailPts, pal, 0.8);
  // body with a slightly flatter lower edge
  g.ellipse(14.6, cy + 0.2, rx, ry, pal.shade);
  g.ellipse(14.5, cy - 0.35, rx * 0.97, ry * 0.87, pal.base);
  g.ellipse(12.6, cy - ry * 0.35, rx * 0.52, ry * 0.35, pal.light);
  markings(g, pal, 'body', 14.5, cy, rx, ry);
  // head resting toward the right
  const hx = 21.2, hy = 15.4 + (frame ? 0.2 : 0);
  ears(g, hx, hy, pal);
  g.ellipse(hx, hy, 4.9, 4.5, pal.shade);
  g.ellipse(hx - 0.2, hy - 0.4, 4.6, 4.1, pal.base);
  g.ellipse(hx - 1.2, hy - 1.7, 2.4, 1.5, pal.light);
  if (pal.id === 'luna') markings(g, pal, 'head', hx, hy, 4.8, 4.3);
  if (pal.id === 'canela') g.ellipseIfInside(hx + 2.6, hy, 1.8, 2.2, pal.white, hx, hy, 4.7, 4.2);
  if (pal.id === 'mochi') g.ellipseIfInside(hx + 2.8, hy, 1.5, 2.0, pal.white, hx, hy, 4.7, 4.2);
  g.outline(pal.outline);
  innerEars(g, hx, hy, pal);
  faceClosed(g, hx, hy, pal);
  // tucked front paw under chin
  g.ellipse(hx + 0.8, hy + 3.8, 2.0, 1.3, pal.paw);
  g.set(Math.round(hx + 1.8), Math.round(hy + 4.2), pal.shade);
  return g;
}

function posePlay(frame, pal) {
  const g = new Grid();
  const sway = frame === 0 ? 0 : 1;
  tail(g, [[7, 16], [5, 16], [4 + sway * .3, 14], [4, 12], [3, 10 - sway], [2, 8 - sway]], pal, 0.74);
  const cx = 11.6, cy = 16.1, rx = 6.5, ry = 4.4;
  // back paws planted
  paws(g, [[7.6, 21.3], [12, 21.8]], pal);
  // front paws batting alternately
  const topPaw = frame === 0 ? [25.3, 11.2] : [23.2, 12.2];
  const botPaw = frame === 0 ? [23.4, 20.4] : [25.6, 20.0];
  g.ellipse(topPaw[0], topPaw[1], 2.5, 1.5, pal.paw);
  g.ellipse(botPaw[0], botPaw[1], 2.5, 1.5, pal.paw);
  body(g, cx, cy, rx, ry, pal);
  markings(g, pal, 'body', cx, cy, rx, ry);
  if (pal.id !== 'luna') g.ellipseIfInside(17.6, 16.4, 1.9, 2.9, pal.white, cx, cy, rx, ry);
  const hx = 22.4, hy = 17.0;
  ears(g, hx, hy, pal);
  head(g, hx, hy, 4.4, 4.3, pal);
  if (pal.id === 'luna') markings(g, pal, 'head', hx, hy, 4.4, 4.3);
  if (pal.id === 'canela') g.ellipseIfInside(hx + 2.7, hy, 1.8, 2.1, pal.white, hx, hy, 4.4, 4.3);
  if (pal.id === 'mochi') g.ellipseIfInside(hx + 2.8, hy, 1.4, 1.9, pal.white, hx, hy, 4.4, 4.3);
  g.outline(pal.outline);
  innerEars(g, hx, hy, pal);
  faceNormal(g, hx, hy, pal);
  g.set(Math.round(topPaw[0] + 1.3), Math.round(topPaw[1]), pal.shade);
  g.set(Math.round(botPaw[0] + 1.2), Math.round(botPaw[1]), pal.shade);
  return g;
}

function poseEat(frame, pal) {
  const g = new Grid();
  const bob = frame === 0 ? 0 : 0.7;
  tail(g, [[7, 16], [5, 16], [4, 14], [4, 12], [3, 10], [2, 8]], pal, 0.74);
  const cx = 11.2, cy = 16.2, rx = 6.6, ry = 4.4;
  paws(g, [[24.2, 10.8], [24.6, 21.2]], pal);
  body(g, cx, cy, rx, ry, pal);
  markings(g, pal, 'body', cx, cy, rx, ry);
  if (pal.id !== 'luna') g.ellipseIfInside(17.2, 16.4, 1.9, 2.9, pal.white, cx, cy, rx, ry);
  const hx = 23.0 + bob * 0.4, hy = 17.2 + bob;
  ears(g, hx, hy, pal);
  head(g, hx, hy, 4.2, 4.1, pal);
  if (pal.id === 'luna') markings(g, pal, 'head', hx, hy, 4.2, 4.1);
  if (pal.id === 'canela') g.ellipseIfInside(hx + 2.6, hy, 1.8, 2.0, pal.white, hx, hy, 4.2, 4.1);
  if (pal.id === 'mochi') g.ellipseIfInside(hx + 2.7, hy, 1.4, 1.9, pal.white, hx, hy, 4.2, 4.1);
  g.outline(pal.outline);
  innerEars(g, hx, hy, pal);
  faceHappy(g, hx, hy, pal);
  return g;
}

function poseScratch(frame, pal) {
  const g = new Grid();
  const sway = frame === 0 ? 0 : 1;
  tail(g, [[7, 16], [5, 16], [4, 14], [4, 12], [3, 10 - sway], [2, 8 - sway]], pal, 0.74);
  const cx = 12.2, cy = 15.6, rx = 6.6, ry = 4.4;
  paws(g, [[7.8, 20.8], [11.2, 21.2]], pal);
  const topPaw = frame === 0 ? [26.6, 11.4] : [24.8, 12.3];
  const botPaw = frame === 0 ? [24.8, 20.3] : [26.8, 19.8];
  g.ellipse(topPaw[0], topPaw[1], 2.5, 1.5, pal.paw);
  g.ellipse(botPaw[0], botPaw[1], 2.5, 1.5, pal.paw);
  body(g, cx, cy, rx, ry, pal);
  markings(g, pal, 'body', cx, cy, rx, ry);
  if (pal.id !== 'luna') g.ellipseIfInside(18.0, 15.8, 1.9, 2.9, pal.white, cx, cy, rx, ry);
  const hx = 22.6, hy = 16.2;
  ears(g, hx, hy, pal);
  head(g, hx, hy, 4.4, 4.3, pal);
  if (pal.id === 'luna') markings(g, pal, 'head', hx, hy, 4.4, 4.3);
  if (pal.id === 'canela') g.ellipseIfInside(hx + 2.7, hy, 1.8, 2.1, pal.white, hx, hy, 4.4, 4.3);
  if (pal.id === 'mochi') g.ellipseIfInside(hx + 2.8, hy, 1.4, 1.9, pal.white, hx, hy, 4.4, 4.3);
  g.outline(pal.outline);
  innerEars(g, hx, hy, pal);
  faceNormal(g, hx, hy, pal);
  // stretched claws catching the light
  g.set(Math.round(topPaw[0] + 2.2), Math.round(topPaw[1] - 0.6), '#fff4dc'); g.set(Math.round(botPaw[0] + 2.2), Math.round(botPaw[1] + 0.6), '#fff4dc');
  return g;
}

function poseJump(pal) {
  const g = new Grid();
  tail(g, [[7, 16], [5, 18], [3, 19], [1.6, 17.6]], pal, 0.7);
  const cx = 13.2, cy = 15.5, rx = 7.1, ry = 4.1;
  paws(g, [[8.2, 13.2], [8.2, 18.2], [17.6, 12.8], [17.6, 18.6]], pal);
  body(g, cx, cy, rx, ry, pal);
  markings(g, pal, 'body', cx, cy, rx, ry);
  if (pal.id !== 'luna') g.ellipseIfInside(18.8, 15.3, 1.8, 2.8, pal.white, cx, cy, rx, ry);
  const hx = 23.2, hy = 15.5;
  ears(g, hx, hy, pal);
  head(g, hx, hy, 4.5, 4.4, pal);
  if (pal.id === 'luna') markings(g, pal, 'head', hx, hy, 4.5, 4.4);
  if (pal.id === 'canela') g.ellipseIfInside(hx + 2.7, hy, 1.8, 2.1, pal.white, hx, hy, 4.5, 4.4);
  if (pal.id === 'mochi') g.ellipseIfInside(hx + 2.8, hy, 1.4, 1.9, pal.white, hx, hy, 4.5, 4.4);
  g.outline(pal.outline);
  innerEars(g, hx, hy, pal);
  faceNormal(g, hx, hy, pal);
  return g;
}

/** Build every sprite frame for one palette. */
export function buildCatSprites(pal) {
  const allDirs = g => [g.toCanvas(0), g.toCanvas(1), g.toCanvas(2), g.toCanvas(3)];
  const walk = [0, 1, 2, 3].map(f => allDirs(poseWalk(f, pal)));
  const idle = [0, 1].map(f => allDirs(poseSit(f, pal)));
  const play = [0, 1].map(f => allDirs(posePlay(f, pal)));
  const eat = [0, 1].map(f => allDirs(poseEat(f, pal)));
  const scratch = [0, 1].map(f => allDirs(poseScratch(f, pal)));
  const sleep = [0, 1].map(f => poseSleep(f, pal).toCanvas(0));
  const jump = allDirs(poseJump(pal));
  // also generate a half-turn sleeping frame for variety
  const sleepLeft = [0, 1].map(f => poseSleep(f, pal).toCanvas(2));
  return { walk, idle, play, eat, scratch, sleep, sleepLeft, jump, portrait: idle[0][1].toDataURL() };
}

export const DIR = { right: 0, down: 1, left: 2, up: 3 };

export function dirFromVec(dx, dy, fallback = 0) {
  if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return fallback;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 0 : 2;
  return dy >= 0 ? 1 : 3;
}
export function rotateDir(d, quarterTurns) { return ((d + quarterTurns) % 4 + 4) % 4; }

/** Draw an ellipse-ish pixel shadow under a cat. */
export function drawCatShadow(ctx, x, y, rx, ry, alpha) {
  ctx.fillStyle = `rgba(22,15,10,${alpha})`;
  const cx = Math.round(x) + 2, cy = Math.round(y) + 3;
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
    if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1) ctx.fillRect(cx + dx, cy + dy, 1, 1);
  }
}
