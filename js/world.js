// Navigation, cat state machine, needs and autonomous behaviour.
import { HOTSPOTS, HIDE } from './art.js';

export const BASE_DECAY = { energia: 0.16, juego: 0.20, carino: 0.14, comida: 0.22 };
export const NEED_KEYS = ['energia', 'juego', 'carino', 'comida'];

export const ACT_DUR = { sofa_sleep: 26, rug_rest: 16, hide: 7.5, table: 5.6, table_play: 6.6, dresser: 6.6, dresser_play: 7.6, scratch: 4.2, eat: 4.8, friend: 2.6 };
const ACT_STATE = { sofa_sleep: 'sleep', rug_rest: 'rest', hide: 'hide', table: 'table', table_play: 'table_play', dresser: 'dresser', dresser_play: 'dresser_play', scratch: 'scratch', eat: 'eat', friend: 'friend' };
const ACT_FACE = { table: 1, table_play: 2, dresser: 1, dresser_play: 2, eat: 0, scratch: 2 };
const ACTION_MISSIONS = {
  sofa_sleep: ['sofa_sleep'], rug_rest: ['rug'], hide: ['hide'], table: ['table'], table_play: ['table', 'tray'],
  dresser: ['dresser'], dresser_play: ['dresser', 'vase'], scratch: ['scratch'], eat: ['eat'],
};

export const SURF = {
  sofa: { dismount: [[132, 160], [172, 160], [118, 177], [84, 253]] },
  table: { dismount: [[288, 209], [354, 180], [300, 131], [224, 180]] },
  dresser: { dismount: [[388, 112], [340, 84], [416, 112]] },
};
const APPROACH = {
  sofa_sleep: [[132, 160], [172, 160], [118, 177], [84, 253]],
  hide: [[HIDE.approach.x, HIDE.approach.y]],
  scratch: [[48, 253], [82, 276]],
  table: [[288, 209], [354, 180], [300, 131], [224, 180]],
  table_play: [[288, 209], [354, 180], [300, 131], [224, 180]],
  dresser: [[388, 112], [340, 84], [416, 112]],
  dresser_play: [[388, 112], [340, 84], [416, 112]],
};
const WANDER_POINTS = [[256, 122], [322, 120], [402, 160], [414, 222], [252, 264], [352, 254], [342, 130], [224, 262], [166, 264], [376, 236], [292, 112]];
const RUG_POINTS = [[286, 232], [260, 238], [312, 226], [240, 248]];
const NEAR_SURFACE = ['sleep', 'rest', 'table', 'table_play', 'dresser', 'dresser_play', 'scratch'];

/* ---------------- navigation grid ---------------- */
const NAV = { x0: 14, y0: 54, x1: 446, y1: 286, cell: 4 };
NAV.cols = Math.floor((NAV.x1 - NAV.x0) / NAV.cell);
NAV.rows = Math.floor((NAV.y1 - NAV.y0) / NAV.cell);
const BLOCK_RECTS = [
  [37, 87, 74, 162], [37, 87, 184, 68],       // sofa L (inflated)
  [229, 137, 120, 68],                         // coffee table
  [345, 53, 102, 54],                          // dresser
  [391, 255, 56, 33],                          // bowls
  [21, 261, 54, 29],                           // scratch board
];
function inBlocked(x, y) {
  for (const [rx, ry, rw, rh] of BLOCK_RECTS) if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return true;
  return false;
}
export function pointWalkable(x, y) {
  return x >= NAV.x0 && x <= NAV.x1 && y >= NAV.y0 && y <= NAV.y1 && !inBlocked(x, y);
}
const cellCenter = (gx, gy) => [NAV.x0 + gx * NAV.cell + NAV.cell / 2, NAV.y0 + gy * NAV.cell + NAV.cell / 2];
const BLOCKED = new Uint8Array(NAV.cols * NAV.rows);
for (let gy = 0; gy < NAV.rows; gy++) for (let gx = 0; gx < NAV.cols; gx++) {
  const [cx, cy] = cellCenter(gx, gy);
  if (inBlocked(cx, cy)) BLOCKED[gy * NAV.cols + gx] = 1;
}
function nearestCell(x, y) {
  let gx = clampInt(Math.floor((x - NAV.x0) / NAV.cell), 0, NAV.cols - 1);
  let gy = clampInt(Math.floor((y - NAV.y0) / NAV.cell), 0, NAV.rows - 1);
  if (!BLOCKED[gy * NAV.cols + gx]) return [gx, gy];
  let best = null, bestD = Infinity;
  for (let r = 1; r <= 28; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const nx = gx + dx, ny = gy + dy;
      if (nx < 0 || ny < 0 || nx >= NAV.cols || ny >= NAV.rows || BLOCKED[ny * NAV.cols + nx]) continue;
      const [cx, cy] = cellCenter(nx, ny); const d = (cx - x) ** 2 + (cy - y) ** 2;
      if (d < bestD) { bestD = d; best = [nx, ny]; }
    }
    if (best) return best;
  }
  return [gx, gy];
}
const clampInt = (v, a, b) => Math.max(a, Math.min(b, v));

export function lineClear(x1, y1, x2, y2) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(1, Math.ceil(dist / 1.2));
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    if (!pointWalkable(x, y)) return false;
  }
  return true;
}

class MinHeap {
  constructor() { this.a = []; }
  push(node, f) { this.a.push([f, node]); let i = this.a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (this.a[p][0] <= this.a[i][0]) break; [this.a[p], this.a[i]] = [this.a[i], this.a[p]]; i = p; } }
  pop() { const a = this.a; if (!a.length) return null; const top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { let l = i * 2 + 1, r = l + 1, m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top[1]; }
  get size() { return this.a.length; }
}

/** A* on a 4px grid + line-of-sight smoothing. Returns [[x,y], ...] ending at the exact goal when possible. */
export function findPath(sx, sy, tx, ty) {
  const [sgx, sgy] = nearestCell(sx, sy), [ggx, ggy] = nearestCell(tx, ty);
  const start = sgy * NAV.cols + sgx, goal = ggy * NAV.cols + ggx;
  const total = NAV.cols * NAV.rows;
  const gScore = new Float32Array(total).fill(Infinity), came = new Int32Array(total).fill(-1), closed = new Uint8Array(total);
  const heap = new MinHeap();
  gScore[start] = 0; heap.push(start, 0);
  while (heap.size) {
    const cur = heap.pop(); if (closed[cur]) continue; closed[cur] = 1;
    if (cur === goal) break;
    const cx = cur % NAV.cols, cy = (cur - cx) / NAV.cols;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= NAV.cols || ny >= NAV.rows) continue;
      const ni = ny * NAV.cols + nx; if (BLOCKED[ni] || closed[ni]) continue;
      const ng = gScore[cur] + 1; if (ng < gScore[ni]) { gScore[ni] = ng; came[ni] = cur; heap.push(ni, ng + Math.abs(nx - ggx) + Math.abs(ny - ggy)); }
    }
  }
  const cells = [];
  if (start === goal) cells.push(start);
  else if (came[goal] !== -1) { let cur = goal; while (cur !== -1) { cells.push(cur); if (cur === start) break; cur = came[cur]; } cells.reverse(); }
  else cells.push(start);
  const raw = cells.map(i => { const cx = i % NAV.cols, cy = (i - cx) / NAV.cols; return cellCenter(cx, cy); });
  // string pulling
  const out = [raw[0]]; let i = 0;
  while (i < raw.length - 1) {
    let j = raw.length - 1;
    while (j > i + 1 && !lineClear(raw[i][0], raw[i][1], raw[j][0], raw[j][1])) j--;
    out.push(raw[j]); i = j;
  }
  // exact goal if reachable by a straight walk
  const last = out[out.length - 1];
  if (Math.hypot(last[0] - tx, last[1] - ty) > 0.6 && pointWalkable(tx, ty) && lineClear(last[0], last[1], tx, ty)) {
    out.push([tx, ty]);
  } else if (Math.hypot(last[0] - tx, last[1] - ty) <= 0.6) { out[out.length - 1] = [tx, ty]; }
  return out;
}

const nearestPoint = (list, x, y) => {
  let best = list[0], bd = Infinity;
  for (const p of list) { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; best = p; } }
  return best;
};

/* ---------------- cats ---------------- */
export function createCat(def, start) {
  return {
    id: def.id, name: def.name, trait: def.trait, genome: def.genome, needs: { ...def.needs },
    x: start.x, y: start.y, surface: start.surface || 'floor', facing: start.facing ?? 1,
    state: start.state || 'idle', action: start.action || null, actionTime: 0, actionMax: start.actionMax || 0,
    steps: [], step: null, pending: null, auto: false, idleTimer: start.idleTimer ?? (3 + Math.random() * 3),
    hidden: false, hopZ: 0, walkPhase: Math.random(), petFlash: 0, zzzTimer: 0.4 + Math.random() * 0.8, fxTimer: 0.2 + Math.random() * 0.4,
    wantPetsTimer: 2 + Math.random() * 4, seed: Math.random(),
    micro: null, microTime: 0, microTimer: 2 + Math.random() * 4, friendId: null, greeted: false,
  };
}

function buildPlan(cat, hs) {
  const steps = []; let curX = cat.x, curY = cat.y;
  if (cat.hidden) {
    steps.push({ type: 'walk', points: [[HIDE.approach.x, HIDE.approach.y]], toSurface: 'floor', speed: 62 });
    curX = HIDE.approach.x; curY = HIDE.approach.y;
  } else if (cat.surface !== 'floor') {
    if (hs.surface === cat.surface) {
      steps.push({ type: 'hop', x: hs.target.x, y: hs.target.y, toSurface: cat.surface, dur: 0.32, arc: 4 });
      return steps;
    }
    const dp = nearestPoint(SURF[cat.surface].dismount, curX, curY);
    steps.push({ type: 'hop', x: dp[0], y: dp[1], toSurface: 'floor', dur: 0.46, arc: 7 });
    curX = dp[0]; curY = dp[1];
  }
  const act = hs.act, target = hs.target;
  if (act === 'eat' || act === 'rug_rest' || act === 'friend') {
    const path = findPath(curX, curY, target.x, target.y);
    if (Math.hypot(path[0][0] - curX, path[0][1] - curY) < 14) path[0] = [curX, curY];
    else path.unshift([curX, curY]);
    steps.push({ type: 'walk', points: path, toSurface: 'floor' });
  } else {
    const ap = nearestPoint(APPROACH[act] || APPROACH.dresser, curX, curY);
    const path = findPath(curX, curY, ap[0], ap[1]);
    if (Math.hypot(path[0][0] - curX, path[0][1] - curY) < 14) path[0] = [curX, curY];
    else path.unshift([curX, curY]);
    steps.push({ type: 'walk', points: path, toSurface: 'floor' });
    if (act === 'hide') {
      steps.push({ type: 'walk', points: [[target.x, target.y]], toSurface: 'floor', speed: 62, hideAtEnd: true });
    } else {
      steps.push({ type: 'hop', x: target.x, y: target.y, toSurface: hs.surface, dur: hs.surface === 'floor' ? 0.32 : 0.44, arc: hs.surface === 'floor' ? 4 : 9 });
    }
  }
  return steps;
}

/** Give a cat an order. Returns true if a plan was assigned. */
export function orderCat(game, cat, hs, opts = {}) {
  cat.steps = buildPlan(cat, hs);
  cat.step = null; cat.pending = hs; cat.state = 'move'; cat.action = null; cat.actionTime = 0; cat.hopZ = 0;
  cat.auto = !!opts.auto; cat.walkPhase = 0;
  cat.micro = null; cat.microTime = 0;
  // A hidden cat stays hidden (drawn as a peek under the sofa) until its first walk step starts.
  if (!cat.hidden) cat.hidden = false;
  return true;
}

function stepPoints(cat) {
  const s = cat.step;
  if (!s) { cat.petFlash = Math.max(0, cat.petFlash); return; }
  const speed = s.speed || (cat.auto ? 46 : 68);
  if (s.type === 'walk') {
    let budget = speed * 0.016;
    let left = budget;
    while (left > 0 && s.idx < s.points.length) {
      const [tx, ty] = s.points[s.idx]; const dx = tx - cat.x, dy = ty - cat.y; const d = Math.hypot(dx, dy);
      if (d <= 0.001) { s.idx++; continue; }
      cat.facing = dirFrom(dx, dy, cat.facing);
      if (d <= left) { cat.x = tx; cat.y = ty; left -= d; s.idx++; }
      else { cat.x += dx / d * left; cat.y += dy / d * left; left = 0; }
    }
    cat.walkPhase += speed * 0.016 / 9;
    if (s.idx >= s.points.length) completeStep(cat, s);
  } else {
    s.t = Math.min(1, (s.t || 0) + 0.016 / s.dur);
    const e = s.t;
    cat.x = s.fromX + (s.x - s.fromX) * e; cat.y = s.fromY + (s.y - s.fromY) * e;
    cat.hopZ = Math.sin(Math.PI * e) * s.arc;
    if (e >= 1) { cat.hopZ = 0; cat.x = s.x; cat.y = s.y; completeStep(cat, s); }
  }
}

function dirFrom(dx, dy, fallback) {
  if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return fallback;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 0 : 2;
  return dy >= 0 ? 1 : 3;
}

function beginStep(cat) {
  const s = cat.steps.shift(); if (!s) return false;
  s.idx = 0; s.t = 0;
  if (s.type === 'hop') {
    s.fromX = cat.x; s.fromY = cat.y;
    cat.facing = dirFrom(s.x - s.fromX, s.y - s.fromY, cat.facing);
    if (s.toSurface) cat.surface = s.toSurface;
  } else {
    if (cat.hidden) cat.hidden = false;
    if (s.points.length > 0) {
      const dx = s.points[0][0] - cat.x, dy = s.points[0][1] - cat.y;
      if (Math.hypot(dx, dy) > 0.5) s.points = [[cat.x, cat.y], ...s.points];
    }
    s.idx = 1;
    if (s.points.length === 1) { completeStep(cat, s); return !!cat.step; }
    if (s.toSurface) cat.surface = s.toSurface;
  }
  cat.step = s;
  return true;
}

function completeStep(cat, s) {
  cat.step = null; cat.hopZ = 0;
  if (s.type === 'walk') { const last = s.points[s.points.length - 1]; cat.x = last[0]; cat.y = last[1]; }
  if (s.toSurface) cat.surface = s.toSurface;
  if (s.hideAtEnd) cat.hidden = true;
}

function arrive(cat, game) {
  if (cat.pending) { startAction(cat, game, cat.pending); return; }
  cat.state = 'idle'; cat.action = null; cat.actionTime = 0; cat.auto = false;
  cat.idleTimer = 2.2 + Math.random() * 2.6;
}

function startAction(cat, game, hs) {
  const act = hs.act;
  cat.pending = null; cat.steps = []; cat.step = null; cat.hopZ = 0;
  cat.action = act; cat.actionTime = 0; cat.actionMax = ACT_DUR[act] || 6;
  cat.state = ACT_STATE[act] || 'idle';
  if (ACT_FACE[act] !== undefined) cat.facing = ACT_FACE[act];
  if (act === 'friend') {
    cat.friendId = hs.friendId ?? null; cat.greeted = false;
    const f = game.cats.find(o => o.id === cat.friendId);
    if (f) { const dx = f.x - cat.x, dy = f.y - cat.y; if (Math.hypot(dx, dy) > 1) cat.facing = dirFrom(dx, dy, cat.facing); }
  }
  if (act === 'hide') cat.hidden = true;
  cat.fxTimer = 0.15; cat.zzzTimer = 0.6;
  for (const m of (ACTION_MISSIONS[act] || [])) game.onMission(m, cat);
  if (game.onActionStart) game.onActionStart(cat, act);
}

export function finishAction(cat, game) {
  const st = cat.state;
  cat.action = null; cat.actionTime = 0; cat.pending = null; cat.friendId = null; cat.greeted = false;
  if (st === 'hide') {
    cat.hidden = false; cat.surface = 'floor'; cat.state = 'move'; cat.step = null; cat.hopZ = 0;
    cat.steps = [{ type: 'walk', points: [[HIDE.approach.x, HIDE.approach.y]], toSurface: 'floor', speed: 64 }];
    cat.auto = false;
  } else if (st === 'table' || st === 'table_play' || st === 'dresser' || st === 'dresser_play') {
    const dp = nearestPoint(SURF[cat.surface].dismount, cat.x, cat.y);
    cat.state = 'move'; cat.step = null; cat.hopZ = 0;
    cat.steps = [{ type: 'hop', x: dp[0], y: dp[1], toSurface: 'floor', dur: 0.44, arc: 7 }];
    cat.auto = false;
  } else {
    cat.state = 'idle'; cat.idleTimer = 2.3 + Math.random() * 2.4; cat.auto = false;
    if (game.bubble) game.bubble(cat, st === 'eat' ? 'ÑAM!' : st === 'scratch' ? 'LISTO' : 'MIAU');
  }
  if (game.onActionEnd) game.onActionEnd(cat, st);
}

const clampNeed = v => Math.max(0, Math.min(100, v));

function updateAction(cat, game, dt) {
  const t = cat.actionTime; cat.actionTime += dt;
  const n = cat.needs;
  let rate = null, done = false;
  switch (cat.state) {
    case 'sleep':
      rate = { energia: 2.61, juego: 0.18, carino: 0.24, comida: 0.16 };
      cat.zzzTimer -= dt;
      if (cat.zzzTimer <= 0) { cat.zzzTimer = 1.5 + Math.random() * 1.4; if (game.zzz) game.zzz(cat); }
      if ((t > 4.5 && n.energia >= 99.3) || cat.actionTime > cat.actionMax) done = true;
      break;
    case 'rest':
      rate = { energia: 1.31, juego: 0.18, carino: 0.36, comida: 0.16 };
      cat.zzzTimer -= dt;
      if (cat.zzzTimer <= 0) { cat.zzzTimer = 2.0 + Math.random() * 1.5; if (game.zzz) game.zzz(cat, true); }
      if ((t > 5 && n.energia >= 99.3) || cat.actionTime > cat.actionMax) done = true;
      break;
    case 'hide':
      rate = { energia: 0.12, juego: 1.8, carino: 0.49, comida: 0.16 };
      if (t > 0.9 && !cat.hideSaid && game.bubble) { cat.hideSaid = true; game.bubble(cat, 'SHHH'); }
      if (cat.actionTime > cat.actionMax) done = true;
      break;
    case 'table': case 'table_play':
      rate = { energia: 0.08, juego: 4.1, carino: 0.59, comida: 0.12 };
      cat.fxTimer -= dt;
      if (cat.fxTimer <= 0) { cat.fxTimer = cat.state === 'table_play' ? 0.5 : 0.8; if (game.actionSparkle) game.actionSparkle(cat, cat.state); }
      if (cat.actionTime > cat.actionMax) done = true;
      break;
    case 'dresser': case 'dresser_play':
      rate = { energia: 0.08, juego: 4.0, carino: 0.56, comida: 0.12 };
      cat.fxTimer -= dt;
      if (cat.fxTimer <= 0) { cat.fxTimer = cat.state === 'dresser_play' ? 0.55 : 0.85; if (game.actionSparkle) game.actionSparkle(cat, cat.state); }
      if (cat.actionTime > cat.actionMax) done = true;
      break;
    case 'scratch':
      rate = { energia: 0.10, juego: 4.5, carino: 0.64, comida: 0.14 };
      cat.fxTimer -= dt;
      if (cat.fxTimer <= 0) { cat.fxTimer = 0.26; if (game.scratchFx) game.scratchFx(cat); }
      if (cat.actionTime > 2.4 && !cat.scratched && game.onScratchDone) { cat.scratched = true; game.onScratchDone(cat); }
      if (cat.actionTime > cat.actionMax) done = true;
      break;
    case 'eat':
      rate = { energia: 0.21, juego: 0.16, carino: 0.69, comida: 10.22 };
      cat.fxTimer -= dt;
      if (cat.fxTimer <= 0) { cat.fxTimer = 0.38; if (game.eatFx) game.eatFx(cat); }
      if ((t > 1.3 && n.comida >= 99.3) || cat.actionTime > cat.actionMax) done = true;
      break;
    case 'friend': {
      rate = { energia: 0.06, juego: 1.0, carino: 1.5, comida: 0.05 };
      const f = game.cats.find(o => o.id === cat.friendId);
      if (f) { const dx = f.x - cat.x, dy = f.y - cat.y; if (Math.hypot(dx, dy) > 2) cat.facing = dirFrom(dx, dy, cat.facing); }
      if (t > 0.45 && !cat.greeted && game.bubble) { cat.greeted = true; game.bubble(cat, Math.random() < 0.5 ? 'MRRR?' : 'MIAU'); }
      if (cat.actionTime > cat.actionMax) done = true;
      break;
    }
  }
  if (rate) for (const k of NEED_KEYS) n[k] = clampNeed(n[k] + rate[k] * dt);
  if (done) finishAction(cat, game);
}

/* ---------------- autonomous life ---------------- */
function spotBusy(game, cat, hs) {
  for (const o of game.cats) {
    if (o === cat) continue;
    if (hs.act === 'hide' && (o.state === 'hide' || o.pending?.act === 'hide')) return true;
    if (o.surface === hs.surface && NEAR_SURFACE.includes(o.state) && Math.hypot(o.x - hs.target.x, o.y - hs.target.y) < 24) return true;
    if (Math.hypot(o.x - hs.target.x, o.y - hs.target.y) < 22 && ['move', 'idle'].includes(o.state)) return true;
  }
  return false;
}

function chooseAuto(cat, game) {
  const n = cat.needs, opts = [];
  const add = (kind, weight, id) => opts.push({ kind, weight, id });
  if (n.comida < 36) add('hs', 7, 'eat');
  if (n.energia < 44) { add('hs', 4, 'sofa_sleep'); add('hs', 2.5, 'chaise'); add('hs', 2.5, 'rug'); }
  if (n.juego < 44) { add('hs', 3.5, 'scratch'); add('hs', 3, 'table'); add('hs', 2.2, 'dresser'); add('hs', 3, 'hide'); }
  if (cat.surface === 'floor') {
    const friend = game.cats.find(o => o !== cat && !o.hidden && o.surface === 'floor' && o.state === 'idle' && !o.micro && Math.hypot(o.x - cat.x, o.y - cat.y) < 115);
    if (friend) add('friend', 1.25, friend.id);
  }
  if (cat.surface !== 'floor') add('dismount', 2.4, null);
  else {
    add('wander', 1.6, null);
    if (Math.random() < 0.25) add('wander', 1.2, null);
  }
  // weighted shuffle: try candidates until one has a free spot
  while (opts.length) {
    let total = opts.reduce((s, o) => s + o.weight, 0), r = Math.random() * total, pick = opts[0];
    for (const o of opts) { r -= o.weight; if (r <= 0) { pick = o; break; } }
    opts.splice(opts.indexOf(pick), 1);
    if (pick.kind === 'wander') { if (autoWander(cat, game)) return true; continue; }
    if (pick.kind === 'friend') { if (autoFriend(cat, game, pick.id)) return true; continue; }
    if (pick.kind === 'dismount') { if (autoDismount(cat)) return true; continue; }
    if (pick.id === 'rug') {
      const base = game.hotspot('rug'); const pt = RUG_POINTS[Math.floor(Math.random() * RUG_POINTS.length)];
      const hs = { ...base, target: { ...base.target, x: pt[0], y: pt[1] } };
      if (spotBusy(game, cat, hs)) continue;
      orderCat(game, cat, hs, { auto: true }); return true;
    }
    const hs = game.hotspot(pick.id);
    if (!hs || spotBusy(game, cat, hs)) continue;
    orderCat(game, cat, hs, { auto: true }); return true;
  }
  cat.idleTimer = 1.5 + Math.random() * 2.5;
  return false;
}

/** Walk over to another floor cat and sniff/greet it. */
function autoFriend(cat, game, friendId) {
  const f = game.cats.find(o => o.id === friendId);
  if (!f || f.hidden || f.surface !== 'floor' || f.state !== 'idle' || Math.hypot(f.x - cat.x, f.y - cat.y) > 135) return false;
  const away = Math.atan2(cat.y - f.y, cat.x - f.x);
  let ap = null;
  for (const off of [0, 0.55, -0.55, 1.15, -1.15, 1.8, -1.8, 2.5, -2.5, Math.PI]) {
    const x = f.x + Math.cos(away + off) * 19, y = f.y + Math.sin(away + off) * 19;
    if (pointWalkable(x, y)) { ap = [x, y]; break; }
  }
  if (!ap) return false;
  const pseudo = {
    act: 'friend', label: `saludar a ${f.name}`, surface: 'floor',
    target: { x: ap[0], y: ap[1] }, friendId: f.id,
    hint: `Va a olisquear a ${f.name}.`,
  };
  orderCat(game, cat, pseudo, { auto: true });
  return true;
}

/** Little personality pose while resting between orders: sit, groom, stretch or sniff a neighbour. */
function startMicro(cat, game) {
  const near = game.cats.find(o => o !== cat && !o.hidden && o.state === 'idle' && Math.hypot(o.x - cat.x, o.y - cat.y) < 38);
  if (near && Math.random() < 0.55) {
    const dx = near.x - cat.x, dy = near.y - cat.y;
    if (Math.hypot(dx, dy) > 1.5) cat.facing = dirFrom(dx, dy, cat.facing);
    cat.micro = 'interact'; cat.microTime = 1.8 + Math.random() * 0.6;
    return;
  }
  const sleepy = cat.trait === 'Dormilona' || cat.needs.energia < 35;
  const energetic = cat.trait === 'Juguetona';
  const r = Math.random();
  if (r < (sleepy ? 0.48 : 0.3)) { cat.micro = 'sit'; cat.microTime = 2.4 + Math.random() * 1.6; }
  else if (r < (energetic ? 0.68 : 0.62)) { cat.micro = 'groom'; cat.microTime = 2.1 + Math.random() * 1.3; }
  else { cat.micro = 'stretch'; cat.microTime = 1.5 + Math.random() * 0.8; }
}

/** Hop down from a raised surface (sofa, table, dresser) before wandering off. */
function autoDismount(cat) {
  const pts = SURF[cat.surface]?.dismount; if (!pts) return false;
  const dp = pts[Math.floor(Math.random() * pts.length)];
  cat.steps = [{ type: 'hop', x: dp[0], y: dp[1], toSurface: 'floor', dur: 0.44, arc: 7 }];
  cat.step = null; cat.pending = null; cat.state = 'move'; cat.action = null; cat.auto = true;
  cat.hidden = false; cat.walkPhase = 0;
  return true;
}

function autoWander(cat, game) {
  const cands = WANDER_POINTS.filter(p => !game.cats.some(o => o !== cat && Math.hypot(o.x - p[0], o.y - p[1]) < 26));
  if (!cands.length) return false;
  const p = cands[Math.floor(Math.random() * cands.length)];
  const path = findPath(cat.x, cat.y, p[0], p[1]);
  if (Math.hypot(path[0][0] - cat.x, path[0][1] - cat.y) < 14) path[0] = [cat.x, cat.y]; else path.unshift([cat.x, cat.y]);
  cat.steps = [{ type: 'walk', points: path, toSurface: 'floor' }];
  cat.step = null; cat.pending = null; cat.state = 'move'; cat.action = null; cat.auto = true; cat.hidden = false; cat.walkPhase = 0;
  return true;
}

/** Advance one cat by dt. game must expose: cats, hotspot(id), onMission, onActionStart/End, bubble, zzz, sfx, actionSparkle, scratchFx, eatFx. */
export function updateCat(game, cat, dt) {
  cat.petFlash = Math.max(0, cat.petFlash - dt);
  // gentle needs decay for everyone
  const dec = cat.state === 'hide' ? 0.5 : 1;
  for (const k of NEED_KEYS) cat.needs[k] = clampNeed(cat.needs[k] - BASE_DECAY[k] * dt * dec);

  if (['sleep', 'rest', 'hide', 'table', 'table_play', 'dresser', 'dresser_play', 'scratch', 'eat', 'friend'].includes(cat.state)) {
    updateAction(cat, game, dt);
    // falling asleep on the job cancels a surface action if energy runs out? (needs are gently balanced, no forced interrupt)
    return;
  }
  if (cat.state === 'move') {
    if (!cat.step) {
      if (!cat.steps.length) { arrive(cat, game); return; }
      // beginStep may immediately complete a zero-length walk; loop is bounded by queue length
      let guard = 0;
      while (!cat.step && cat.steps.length && guard++ < 8) beginStep(cat);
      if (!cat.step) { arrive(cat, game); return; }
    }
    stepPoints(cat);
    if (cat.state === 'move' && !cat.step) {
      if (cat.steps.length) { let guard = 0; while (!cat.step && cat.steps.length && guard++ < 8) beginStep(cat); if (!cat.step) arrive(cat, game); }
      else arrive(cat, game);
    }
    return;
  }
  // idle
  cat.wantPetsTimer -= dt;
  if (cat.needs.carino < 32 && cat.wantPetsTimer <= 0) {
    cat.wantPetsTimer = 6 + Math.random() * 5;
    if (game.bubble) game.bubble(cat, 'MIMOS?');
  }
  if (cat.micro) {
    cat.microTime -= dt;
    if (cat.microTime <= 0) {
      cat.micro = null; cat.microTimer = 2.6 + Math.random() * 4.5;
    } else if (cat.micro === 'interact') {
      const near = game.cats.find(o => o !== cat && !o.hidden && Math.hypot(o.x - cat.x, o.y - cat.y) < 52);
      if (near) { const dx = near.x - cat.x, dy = near.y - cat.y; if (Math.hypot(dx, dy) > 1.5) cat.facing = dirFrom(dx, dy, cat.facing); }
    }
    return;
  }
  cat.microTimer -= dt;
  if (cat.microTimer <= 0) { startMicro(cat, game); return; }
  cat.idleTimer -= dt;
  if (cat.idleTimer <= 0) chooseAuto(cat, game);
}
