import { mulberry32, pRound, pEllipse, pLine, pText } from './pix.js';

/* ================================================================== */
/*  L-shaped cream sectional sofa                                     */
/* ================================================================== */
function whiteCushion(ctx, cx, cy, rx, ry) {
  const inside = (x, y) => Math.abs((x - cx) / rx) ** 2.6 + Math.abs((y - cy) / ry) ** 2.6 <= 1;
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    if (x < 0 && y < 0) continue;
    const edge = !inside(x, y) && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1));
    if (edge) { ctx.fillStyle = '#b3a695'; ctx.fillRect(x, y, 1, 1); continue; }
    if (!inside(x, y)) continue;
    // shading: puffy, lighter top-left, darker rim + bottom-right
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const rim = !inside(x + 1, y) || !inside(x, y + 1) ? .16 : 0;
    const rimTL = (!inside(x - 1, y) || !inside(x, y - 1)) ? .07 : 0;
    let col = '#f1ebe1';
    if (rim) col = '#d3c8b8';
    else if (nx > .45 && ny > .15) col = '#dfd6c8';
    else if (ny < -.42 || nx < -.5) col = '#fbf8f2';
    else if (rimTL) col = '#f7f3eb';
    // tufted dimple in the middle
    const d2 = (x - cx) ** 2 + (y - cy) ** 2;
    if (d2 <= 1.6) col = '#c2b5a3';
    else if (d2 <= 5 && nx < 0 && ny < 0) col = '#e4dbce';
    // soft seam lines around the dimple
    if (Math.abs(d2 - 13) < 1.6 && (x + y) % 3 !== 0) col = '#e0d7ca';
    ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1);
  }
}

function geoPillowBlack(ctx, cx, cy, r) {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = Math.abs(dx) + Math.abs(dy);
    if (d > r) continue;
    let col;
    if (d === r) col = '#161415';
    else if (d === r - 1) col = (dx <= 0 && dy <= 0) ? '#3c383b' : '#262326';
    else if (d === r - 2) col = '#e9e2d6';
    else if (d >= r - 4) col = (dx + dy < -2) ? '#302c2f' : '#1e1c1f';
    else if (d === r - 5) col = '#f1ebe0';
    else if (d <= 2) col = '#e3dbcf';
    else col = '#1d1a1d';
    ctx.fillStyle = col; ctx.fillRect(cx + dx, cy + dy, 1, 1);
  }
  // corner tassels
  for (const [sx, sy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    ctx.fillStyle = '#141213'; ctx.fillRect(cx + sx * (r + 1), cy + sy * (r + 1), 1, 1);
  }
}

function geoPillowWhite(ctx, cx, cy, r) {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = Math.abs(dx) + Math.abs(dy);
    if (d > r) continue;
    let col;
    if (d === r) col = '#a99c8a';
    else if (d === r - 1) col = (dx + dy < 0) ? '#faf6ee' : '#d6ccbd';
    else if (d >= r - 3) col = '#201d1e';
    else if (d === r - 4) col = '#f0e9de';
    else if (d <= 1) col = '#201d1e';
    else if (d === 2 || d === 3) col = '#ece4d8';
    else col = '#f3ede3';
    ctx.fillStyle = col; ctx.fillRect(cx + dx, cy + dy, 1, 1);
  }
  for (const [sx, sy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    ctx.fillStyle = '#b8ab99'; ctx.fillRect(cx + sx * (r + 1), cy + sy * (r + 1), 1, 1);
  }
}

function typoPillow(ctx, cx, cy) {
  const x = cx - 13, y = cy - 7, w = 26, h = 14;
  ctx.fillStyle = 'rgba(82,66,48,.20)'; ctx.fillRect(x + 2, y + 2, w, h);
  pRound(ctx, x, y, w, h, 3, '#9e907b');
  pRound(ctx, x + 1, y + 1, w - 2, h - 2, 2, '#e8dbc6');
  ctx.fillStyle = '#f5ecdc'; ctx.fillRect(x + 3, y + 2, w - 6, 1);
  ctx.fillStyle = '#cdbda4'; ctx.fillRect(x + 3, y + h - 3, w - 6, 1);
  // stitched inner border
  ctx.fillStyle = '#b6a68f'; ctx.fillRect(x + 3, y + 3, 1, h - 6); ctx.fillRect(x + w - 4, y + 3, 1, h - 6);
  // little corner tassels
  ctx.fillStyle = '#7f705d'; ctx.fillRect(x - 1, y + 2, 2, 2); ctx.fillRect(x + w - 1, y + 2, 2, 2); ctx.fillRect(x - 1, y + h - 4, 2, 2); ctx.fillRect(x + w - 1, y + h - 4, 2, 2);
  const tw = 15;
  pText(ctx, 'MEOW', x + Math.round((w - tw) / 2), y + 4, '#2a2521', 1, 1);
  ctx.fillStyle = '#7d6c58'; ctx.fillRect(cx - 2, y + h - 4, 4, 1);
}

function drawSofa(ctx) {
  const OUT = '#7b6d5d', DARK = '#a99b88', BACK = '#d6ccbc', BACK_HI = '#efe8dc', BACK_LO = '#c2b6a4', SEAT = '#ede6da';
  // silhouette: vertical block + horizontal return
  pRound(ctx, 40, 90, 68, 156, 3, OUT);
  pRound(ctx, 40, 90, 178, 62, 3, OUT);
  pRound(ctx, 41, 91, 66, 154, 2, DARK);
  pRound(ctx, 41, 91, 176, 60, 2, DARK);

  // ---- backrests ----
  const back = (x, y, w, h) => {
    pRound(ctx, x, y, w, h, 1, BACK);
    ctx.fillStyle = BACK_HI; ctx.fillRect(x + 2, y + 1, w - 4, 1);
    ctx.fillStyle = BACK_LO; ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
    // fabric weave specks
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    for (let i = 0; i < w; i += 7) ctx.fillRect(x + 3 + (i % 5), y + 3 + (i % 3), 2, 1);
    ctx.fillStyle = 'rgba(120,104,84,.20)';
    for (let i = 0; i < w; i += 9) ctx.fillRect(x + 4 + (i % 4), y + h - 4 - (i % 2), 2, 1);
  };
  // vertical backrest along the left side
  back(43, 93, 13, 127);
  for (let sy = 150; sy < 220; sy += 27) { ctx.fillStyle = '#b3a694'; ctx.fillRect(44, sy, 11, 1); }
  // top backrest (horizontal return)
  back(56, 93, 160, 13);
  for (let sx = 142; sx < 212; sx += 34) { ctx.fillStyle = '#b3a694'; ctx.fillRect(sx, 94, 1, 11); }
  // rounded corner blend
  pRound(ctx, 43, 93, 13, 13, 2, BACK);
  ctx.fillStyle = BACK_HI; ctx.fillRect(45, 94, 9, 1); ctx.fillRect(44, 95, 1, 8);
  ctx.fillStyle = '#b9ac9a'; ctx.fillRect(55, 95, 1, 10); ctx.fillRect(45, 105, 10, 1);

  // ---- armrests ----
  // bottom armrest of vertical section
  pRound(ctx, 43, 234, 63, 11, 2, '#ded5c6');
  ctx.fillStyle = '#f3ede3'; ctx.fillRect(45, 235, 58, 1);
  ctx.fillStyle = '#bfb2a0'; ctx.fillRect(44, 243, 60, 1);
  ctx.fillStyle = '#c9bdac'; ctx.fillRect(44, 236, 1, 6); ctx.fillRect(104, 236, 1, 6);
  // right armrest of horizontal return
  pRound(ctx, 206, 107, 11, 44, 2, '#ded5c6');
  ctx.fillStyle = '#f3ede3'; ctx.fillRect(207, 108, 1, 40);
  ctx.fillStyle = '#f1ebe1'; ctx.fillRect(208, 108, 6, 1);
  ctx.fillStyle = '#bfb2a0'; ctx.fillRect(207, 149, 8, 1); ctx.fillRect(215, 109, 1, 40);
  ctx.fillStyle = '#c5b9a8'; ctx.fillRect(214, 126, 1, 3);

  // ---- seat cushions ----
  const seat = (x, y, w, h) => {
    pRound(ctx, x, y, w, h, 3, '#9c8f7b');                 // seam
    pRound(ctx, x + 1, y + 1, w - 2, h - 2, 2, SEAT);
    ctx.fillStyle = 'rgba(255,253,247,.75)'; ctx.fillRect(x + 3, y + 2, w - 6, 1); ctx.fillRect(x + 2, y + 3, 2, h - 7);
    ctx.fillStyle = 'rgba(175,160,140,.62)'; ctx.fillRect(x + 3, y + h - 3, w - 6, 1); ctx.fillRect(x + w - 2, y + 4, 1, h - 8);
    // inner piping
    ctx.fillStyle = 'rgba(202,189,170,.55)'; ctx.fillRect(x + 5, y + 5, w - 10, 1); ctx.fillRect(x + 5, y + h - 6, w - 10, 1);
    ctx.fillRect(x + 5, y + 5, 1, h - 10); ctx.fillRect(x + w - 6, y + 5, 1, h - 10);
    // cozy creases
    ctx.fillStyle = 'rgba(190,176,156,.42)'; ctx.fillRect(x + Math.round(w * .32), y + 7, 1, 5); ctx.fillRect(x + Math.round(w * .66), y + h - 12, 1, 5);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x + Math.round(w * .32) + 1, y + 8, 1, 3); ctx.fillRect(x + Math.round(w * .66) - 1, y + h - 11, 1, 3);
  };
  seat(57, 107, 48, 43);     // corner
  seat(57, 152, 48, 35);     // vertical B
  seat(57, 189, 48, 44);     // vertical C
  seat(107, 107, 34, 43);    // horizontal D
  seat(143, 107, 35, 43);    // horizontal E
  seat(180, 107, 25, 43);    // horizontal F

  // button tufts on seats
  const tuft = (x, y) => { ctx.fillStyle = '#c1b4a1'; ctx.fillRect(x, y, 2, 1); ctx.fillStyle = '#faf6ee'; ctx.fillRect(x, y - 1, 2, 1); };
  tuft(79, 128); tuft(80, 169); tuft(80, 208); tuft(123, 128); tuft(159, 128);

  // ---- cushions & pillows ----
  whiteCushion(ctx, 124, 126, 13, 10);
  geoPillowBlack(ctx, 160, 127, 10);
  typoPillow(ctx, 82, 132);
  geoPillowWhite(ctx, 82, 174, 9);
  whiteCushion(ctx, 81, 203, 11, 8);
  // narrow bolster on the right end
  for (let dy = -9; dy <= 9; dy++) for (let dx = -5; dx <= 5; dx++) {
    if (Math.abs(dx / 5) ** 2.2 + Math.abs(dy / 9) ** 3 > 1) continue;
    const edge = Math.abs(dx / 5) ** 2.2 + Math.abs(dy / 9) ** 3 > .62;
    ctx.fillStyle = edge ? (dx < 0 ? '#d4c9b9' : '#f5f0e7') : (dx < 0 ? '#fbf8f2' : '#ebe4d9');
    ctx.fillRect(191 + dx, 128 + dy, 1, 1);
  }
  ctx.fillStyle = '#b5a895'; ctx.fillRect(191, 128, 1, 1); ctx.fillStyle = '#f7f2e9'; ctx.fillRect(190, 127, 1, 1);
  // piping shadow under bolster
  ctx.fillStyle = 'rgba(122,106,86,.35)'; ctx.fillRect(195, 138, 5, 1);

  // ---- black throw blanket on the end of the chaise ----
  const by0 = 214;
  // soft shadow under blanket
  ctx.fillStyle = 'rgba(50,40,30,.25)'; ctx.fillRect(58, 219, 55, 26);
  // blanket silhouette with wavy top and draping right edge
  const bcols = [];
  for (let x = 56; x <= 112; x++) {
    const top = by0 + 3 + Math.round(Math.sin((x - 56) * .36) * 1.6 + Math.cos((x - 56) * .13) * 1.2);
    const bot = 240 + ((x > 104) ? (x - 104) : 0) - Math.round(Math.sin((x - 56) * .28) * 1.2);
    bcols.push([x, top, bot]);
  }
  // outline first
  for (const [x, top, bot] of bcols) { ctx.fillStyle = '#121112'; ctx.fillRect(x, top - 1, 1, bot - top + 3); }
  ctx.fillStyle = '#121112'; ctx.fillRect(54, 221, 2, 20); ctx.fillRect(113, 236, 2, 8);
  // fill
  for (const [x, top, bot] of bcols) {
    const t = (x - 56) / 56;
    let col = '#242224';
    if (t < .12) col = '#1c1b1d';
    if (t > .82) col = '#2d2b2e';
    ctx.fillStyle = col; ctx.fillRect(x, top, 1, bot - top);
  }
  // folds: wavy vertical highlights and shadow troughs
  for (const [fx, w, col] of [[65, 2, '#3a373a'], [74, 2, '#302e31'], [86, 3, '#3d3a3e'], [97, 2, '#343134'], [106, 2, '#454146']]) {
    for (let y = by0 + 3; y < 239; y++) {
      const off = Math.round(Math.sin(y * .31 + fx * .2) * 1.3);
      ctx.fillStyle = col; ctx.fillRect(fx + off, y, w, 1);
    }
  }
  for (const [fx, col] of [[70, '#141315'], [80, '#161517'], [92, '#151416'], [102, '#171618']]) {
    for (let y = by0 + 5; y < 240; y++) { const off = Math.round(Math.cos(y * .27 + fx) * 1.2); ctx.fillStyle = col; ctx.fillRect(fx + off, y, 1, 1); }
  }
  // woven texture
  ctx.fillStyle = 'rgba(255,255,255,.08)';
  for (let y = 221; y < 239; y += 3) for (let x = 58 + ((y / 3) % 2) * 2; x < 110; x += 4) ctx.fillRect(x, y, 1, 1);
  // top hem highlight
  for (const [x, top] of bcols) { ctx.fillStyle = '#555055'; if ((x - 56) % 3 === 0) ctx.fillRect(x, top + 1, 2, 1); }
  // cream fringe along the bottom and the drape
  for (let x = 58; x < 111; x += 3) {
    const bot = 240 + ((x > 104) ? (x - 104) : 0) - Math.round(Math.sin((x - 56) * .28) * 1.2);
    ctx.fillStyle = (x % 2) ? '#e7dcc8' : '#c9bca6'; ctx.fillRect(x, bot + 1, 1, 2 + ((x / 3) % 2));
    ctx.fillStyle = 'rgba(20,18,18,.3)'; ctx.fillRect(x + 1, bot + 1, 1, 1);
  }
  for (let y = 225; y < 242; y += 3) { ctx.fillStyle = (y % 2) ? '#e7dcc8' : '#c9bca6'; ctx.fillRect(112, y, 2, 1); }
  // one corner peeking over the frame edge, with tip
  ctx.fillStyle = '#201e20'; ctx.fillRect(113, 239, 2, 5); ctx.fillStyle = '#e7dcc8'; ctx.fillRect(115, 241, 1, 2);
}

/* ================================================================== */
/*  Coffee table: black frame, pale top, wood tray, cup & trinkets    */
/* ================================================================== */
function drawCup(ctx, cx, cy) {
  // saucer
  ctx.fillStyle = 'rgba(105,92,78,.28)'; ctx.fillRect(cx - 8, cy - 5, 17, 13);
  pEllipse(ctx, cx + 1, cy + 1, 8.5, 8, '#b8ad9e');
  pEllipse(ctx, cx, cy, 8, 7.5, '#f4efe6');
  pEllipseOutline(ctx, cx, cy, 8, 7.5, '#d5cabb');
  // handle
  pEllipse(ctx, cx + 6.5, cy + 0.5, 3.4, 3, '#f8f4ed');
  pEllipse(ctx, cx + 6.5, cy + 0.5, 1.8, 1.6, '#704a31');
  // cup body
  pEllipse(ctx, cx, cy, 6, 5.6, '#faf7f1');
  pEllipse(ctx, cx, cy, 5, 4.7, '#e3d9cb');
  pEllipse(ctx, cx, cy, 4.6, 4.3, '#f7f3ec');
  // coffee
  pEllipse(ctx, cx, cy, 3.6, 3.3, '#3f2617');
  pEllipse(ctx, cx - .4, cy - .4, 2.5, 2.3, '#5a3620');
  // latte heart
  ctx.fillStyle = '#e7c79a'; ctx.fillRect(cx - 2, cy - 1, 1, 1); ctx.fillRect(cx + 1, cy - 1, 1, 1); ctx.fillRect(cx - 2, cy, 4, 1); ctx.fillRect(cx - 1, cy + 1, 2, 1);
}
function pEllipseOutline(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  const inside = (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
  for (let y = Math.floor(cy - ry) - 1; y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx) - 1; x <= cx + rx + 1; x++) {
    if (inside(x, y) && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1))) ctx.fillRect(x, y, 1, 1);
  }
}

function drawTray(ctx) {
  const x = 245, y = 151, w = 54, h = 35;
  ctx.fillStyle = 'rgba(58,40,25,.28)'; ctx.fillRect(x + 2, y + 2, w, h);
  pRound(ctx, x, y, w, h, 2, '#4a2e1b');
  pRound(ctx, x + 1, y + 1, w - 2, h - 2, 1, '#9a6842');
  ctx.fillStyle = '#bd8960'; ctx.fillRect(x + 2, y + 1, w - 4, 1); ctx.fillRect(x + 1, y + 2, 1, h - 4);
  ctx.fillStyle = '#75492c'; ctx.fillRect(x + 2, y + h - 2, w - 4, 1); ctx.fillRect(x + w - 2, y + 2, 1, h - 4);
  // inner tray floor
  pRound(ctx, x + 3, y + 3, w - 6, h - 6, 1, '#6e452a');
  ctx.fillStyle = '#815231'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
  // wood grain
  const rng = mulberry32(77);
  for (let i = 0; i < 16; i++) {
    const gy = y + 5 + Math.floor(rng() * (h - 10)), gx = x + 5 + Math.floor(rng() * (w - 18));
    ctx.fillStyle = rng() > .5 ? 'rgba(48,28,14,.35)' : 'rgba(214,162,114,.3)'; ctx.fillRect(gx, gy, 4 + Math.floor(rng() * 9), 1);
  }
  // cutout handles
  ctx.fillStyle = '#3a2314'; ctx.fillRect(x - 1, y + 14, 2, 7); ctx.fillRect(x + w - 1, y + 14, 2, 7);
  ctx.fillStyle = '#c08c61'; ctx.fillRect(x - 1, y + 13, 2, 1); ctx.fillRect(x + w - 1, y + 13, 2, 1);
  drawCup(ctx, 262, 168);
  // tiny potted succulent
  const sx = 285, sy = 166;
  ctx.fillStyle = 'rgba(30,20,12,.3)'; ctx.fillRect(sx - 4, sy - 2, 9, 9);
  pEllipse(ctx, sx, sy, 4.2, 4.2, '#c8bca9');
  pEllipse(ctx, sx, sy, 3.5, 3.5, '#f1ece2');
  pEllipse(ctx, sx, sy, 2.5, 2.5, '#6b4f39');
  // rosette leaves
  const leaves = [[-2, -1, '#5f8353'], [1, -2, '#7da36b'], [2, 1, '#557a4a'], [-1, 2, '#6f9760'], [0, 0, '#97b881']];
  for (const [dx, dy, col] of leaves) { ctx.fillStyle = col; ctx.fillRect(sx + dx, sy + dy, 2, 2); }
  ctx.fillStyle = '#bfd3a5'; ctx.fillRect(sx, sy, 1, 1);
  // little sugar cubes + golden spoon
  ctx.fillStyle = '#a98756'; ctx.fillRect(286, 178, 10, 1); ctx.fillRect(294, 177, 3, 3);
  ctx.fillStyle = '#f2e7d3'; ctx.fillRect(279, 176, 3, 3); ctx.fillRect(282, 176, 3, 3);
  ctx.fillStyle = '#d6c8b1'; ctx.fillRect(279, 178, 6, 1);
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(280, 176, 1, 1); ctx.fillRect(282, 176, 1, 1);
}

function drawTable(ctx) {
  // black under-frame with tiny feet peeking
  ctx.fillStyle = '#0e0d0d'; ctx.fillRect(238, 198, 6, 6); ctx.fillRect(334, 198, 6, 6); ctx.fillRect(238, 138, 6, 5); ctx.fillRect(334, 138, 6, 5);
  pRound(ctx, 232, 140, 114, 62, 2, '#111010');
  // bevel on frame
  ctx.fillStyle = '#3a3431'; ctx.fillRect(234, 140, 110, 1); ctx.fillRect(233, 142, 1, 56);
  ctx.fillStyle = '#262220'; ctx.fillRect(234, 201, 110, 1); ctx.fillRect(345, 141, 1, 60);
  // pale top
  pRound(ctx, 236, 143, 106, 56, 1, '#b7aa97');
  pRound(ctx, 237, 143, 104, 54, 1, '#ece5d9');
  ctx.fillStyle = '#faf7f0'; ctx.fillRect(240, 144, 98, 1); ctx.fillRect(238, 145, 1, 48);
  ctx.fillStyle = '#d3c8b8'; ctx.fillRect(240, 195, 98, 1); ctx.fillRect(339, 146, 1, 48);
  ctx.fillStyle = '#e1d8ca'; ctx.fillRect(240, 147, 98, 44);
  // soft stone/wood grain on the pale surface
  const rng = mulberry32(88);
  for (let i = 0; i < 24; i++) {
    const gx = 244 + Math.floor(rng() * 86), gy = 148 + Math.floor(rng() * 43), len = 3 + Math.floor(rng() * 8);
    ctx.fillStyle = rng() > .5 ? 'rgba(190,176,157,.35)' : 'rgba(255,255,255,.42)'; ctx.fillRect(gx, gy, len, 1);
  }
  // cut corners detail on top slab
  ctx.fillStyle = '#b7aa97'; ctx.fillRect(237, 143, 1, 1); ctx.fillRect(340, 143, 1, 1); ctx.fillRect(237, 195, 1, 1); ctx.fillRect(340, 195, 1, 1);

  drawTray(ctx);

  // stack of books (top-right)
  ctx.fillStyle = 'rgba(70,56,40,.22)'; ctx.fillRect(309, 155, 26, 15);
  pRound(ctx, 306, 152, 27, 15, 1, '#161516');
  ctx.fillStyle = '#3b383a'; ctx.fillRect(307, 153, 25, 1);
  ctx.fillStyle = '#d9d0c2'; ctx.fillRect(308, 165, 23, 1); ctx.fillStyle = '#a99d8d'; ctx.fillRect(308, 166, 23, 1);
  // top beige book
  pRound(ctx, 308, 153, 24, 12, 1, '#7c6a58');
  pRound(ctx, 309, 153, 22, 11, 1, '#e3d3bd');
  ctx.fillStyle = '#f4e9da'; ctx.fillRect(310, 154, 20, 1);
  ctx.fillStyle = '#b3a18a'; ctx.fillRect(311, 158, 8, 1); ctx.fillRect(311, 160, 5, 1);
  ctx.fillStyle = '#c7b39a'; ctx.fillRect(326, 155, 4, 7);
  ctx.fillStyle = '#8e7c68'; ctx.fillRect(327, 157, 2, 1); ctx.fillRect(327, 159, 2, 1);
  // small matte black bowl near the right corner
  ctx.fillStyle = 'rgba(50,40,30,.22)'; ctx.fillRect(329, 185, 10, 8);
  pEllipse(ctx, 334, 189, 5, 4.8, '#141213');
  pEllipse(ctx, 334, 188.5, 4, 3.8, '#282526');
  pEllipse(ctx, 334, 188.5, 2.4, 2.2, '#0f0e0e');
  ctx.fillStyle = '#5c5551'; ctx.fillRect(331, 186, 2, 1);
  ctx.fillStyle = '#c9a46c'; ctx.fillRect(335, 189, 2, 1);
}

/* ================================================================== */
/*  Dresser: warm wood, four drawers, black lamp, vase, plant         */
/* ================================================================== */
function drawDresser(ctx) {
  // body
  pRound(ctx, 348, 56, 96, 48, 2, '#3d281a');
  // top surface
  ctx.fillStyle = '#4d3322'; ctx.fillRect(349, 57, 94, 34);
  pRound(ctx, 350, 58, 92, 32, 1, '#8f5e3b');
  ctx.fillStyle = '#ab7750'; ctx.fillRect(352, 58, 88, 1); ctx.fillRect(350, 59, 1, 30);
  ctx.fillStyle = '#754a2e'; ctx.fillRect(352, 88, 88, 2); ctx.fillRect(440, 60, 1, 28);
  ctx.fillStyle = '#9b6944'; ctx.fillRect(352, 61, 88, 27);
  // grain
  const rng = mulberry32(303);
  for (let i = 0; i < 22; i++) {
    const gx = 352 + Math.floor(rng() * 76), gy = 61 + Math.floor(rng() * 26), len = 4 + Math.floor(rng() * 10);
    ctx.fillStyle = rng() > .5 ? 'rgba(88,54,30,.30)' : 'rgba(200,147,101,.26)'; ctx.fillRect(gx, gy, len, 1);
  }
  // four drawers strip (front)
  ctx.fillStyle = '#362317'; ctx.fillRect(349, 91, 94, 12);
  for (let i = 0; i < 4; i++) {
    const dx = 350 + i * 23, dw = 22;
    pRound(ctx, dx, 92, dw, 10, 1, '#3f2a1b');
    ctx.fillStyle = '#8d5d3a'; ctx.fillRect(dx + 1, 92, dw - 2, 8);
    ctx.fillStyle = '#a26f49'; ctx.fillRect(dx + 2, 93, dw - 4, 1);
    ctx.fillStyle = '#6d472c'; ctx.fillRect(dx + 2, 99, dw - 4, 1);
    ctx.fillStyle = 'rgba(60,38,22,.28)'; ctx.fillRect(dx + 3, 96, dw - 6, 1);
    // brass knob
    ctx.fillStyle = '#4c301d'; ctx.fillRect(dx + 9, 95, 4, 3);
    ctx.fillStyle = '#e0b366'; ctx.fillRect(dx + 10, 95, 2, 2);
    ctx.fillStyle = '#fff0c2'; ctx.fillRect(dx + 10, 95, 1, 1);
  }
  // side edge shadow & leg hints
  ctx.fillStyle = '#2a1a10'; ctx.fillRect(347, 102, 3, 2); ctx.fillRect(442, 102, 3, 2);

  // ---- warm glow of the lamp ----
  const g = ctx.createRadialGradient(364, 75, 2, 364, 75, 26);
  g.addColorStop(0, 'rgba(255,212,133,.50)'); g.addColorStop(.45, 'rgba(255,198,112,.18)'); g.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = g; ctx.fillRect(338, 49, 52, 52);

  // ---- black table lamp ----
  ctx.fillStyle = 'rgba(30,18,10,.35)'; ctx.fillRect(358, 79, 16, 7);
  // shade: scalloped matte black disc
  pEllipse(ctx, 364, 75, 10.5, 10.2, '#0f0e0e');
  for (let a = 0; a < 16; a++) { const ang = a / 16 * Math.PI * 2; ctx.fillStyle = '#0f0e0e'; ctx.fillRect(Math.round(364 + Math.cos(ang) * 10), Math.round(75 + Math.sin(ang) * 9.7), 2, 2); }
  pEllipse(ctx, 364, 75, 9.2, 9, '#242122');
  pEllipse(ctx, 363.5, 74.5, 7.5, 7.3, '#2e2a2a');
  pEllipse(ctx, 364, 75, 5.2, 5, '#1a1818');
  pEllipse(ctx, 364, 75, 3.2, 3.1, '#ffd68d');
  pEllipse(ctx, 364, 75, 1.8, 1.8, '#fff2cb');
  // specular arc + finial
  ctx.fillStyle = '#5a5452'; ctx.fillRect(359, 68, 4, 1); ctx.fillRect(357, 69, 2, 1); ctx.fillRect(356, 71, 1, 2);
  ctx.fillStyle = '#cdb07a'; ctx.fillRect(363, 75, 2, 1);
  // little base peeking out toward the room
  ctx.fillStyle = '#1a1716'; ctx.fillRect(361, 84, 6, 2); ctx.fillStyle = '#c9a25f'; ctx.fillRect(363, 86, 2, 1);

  // ---- white vase with green sprigs ----
  ctx.fillStyle = 'rgba(30,18,10,.28)'; ctx.fillRect(384, 78, 10, 5);
  // stems and leaves first
  pLine(ctx, 389, 75, 392, 65, '#55734b', 1);
  pLine(ctx, 389, 75, 396, 68, '#628356', 1);
  pLine(ctx, 388, 75, 385, 67, '#6b8e5a', 1);
  const leaf = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, 2, 1); ctx.fillRect(x + 1, y + 1, 1, 1); };
  leaf(391, 65, '#8fb07a'); leaf(394, 67, '#719564'); leaf(395, 69, '#a2c08d'); leaf(385, 66, '#7fa06c'); leaf(387, 69, '#93b27d');
  // vase body
  pEllipse(ctx, 389, 77, 5.5, 5.3, '#b8ad9d');
  pEllipse(ctx, 388.5, 76.5, 4.8, 4.7, '#f2ede4');
  pEllipse(ctx, 389, 76.5, 3, 3.2, '#d7cdbf');
  pEllipse(ctx, 389, 76.5, 1.8, 2, '#8a7d6c');
  ctx.fillStyle = '#fffdf8'; ctx.fillRect(385, 73, 2, 2); ctx.fillRect(386, 72, 1, 1);
  ctx.fillStyle = '#d0c4b3'; ctx.fillRect(391, 79, 2, 1);
  ctx.fillStyle = '#6aa06a'; ctx.fillRect(388, 75, 1, 1);

  // ---- lush green plant ----
  ctx.fillStyle = 'rgba(30,18,10,.28)'; ctx.fillRect(408, 77, 14, 8);
  // pot peeking under leaves
  pEllipse(ctx, 413, 78, 5, 4.6, '#5a3a25');
  pEllipse(ctx, 413, 78, 4, 3.7, '#e6d7c0');
  pEllipse(ctx, 413, 78, 2.4, 2.2, '#3f2e20');
  // leaves as chunky pixel ovals in several greens
  const leaves = [
    [413, 68, 4.4, 3.2, '#5f8a54'], [407, 73, 4.8, 3.4, '#4f7b47'], [419, 73, 4.8, 3.4, '#6f9a61'], [408, 80, 4.6, 3.2, '#66905a'],
    [419, 80, 4.4, 3.2, '#557f4b'], [413, 84, 3.4, 2.2, '#78a369'], [413, 75, 5.4, 4.6, '#7da86d'], [414, 71, 3.4, 2.8, '#92b881'],
  ];
  for (const [lx, ly, rx, ry, col] of leaves) pEllipse(ctx, lx, ly, rx, ry, col);
  // leaf veins and highlights
  ctx.fillStyle = '#b6d29f'; ctx.fillRect(412, 73, 2, 1); ctx.fillRect(410, 74, 1, 2); ctx.fillRect(414, 69, 2, 1); ctx.fillRect(406, 72, 2, 1);
  ctx.fillStyle = '#3f663a'; ctx.fillRect(413, 75, 1, 5); ctx.fillRect(409, 76, 3, 1); ctx.fillRect(415, 78, 3, 1); ctx.fillRect(411, 79, 2, 1);
  ctx.fillStyle = '#c7dfb0'; ctx.fillRect(418, 72, 2, 1); ctx.fillRect(408, 79, 2, 1);
  // tiny white flowers?
  ctx.fillStyle = '#f4efe2'; ctx.fillRect(420, 74, 1, 2); ctx.fillRect(419, 75, 3, 1);

  // ---- small ornaments: brass tray with rings + candle ----
  ctx.fillStyle = 'rgba(30,18,10,.25)'; ctx.fillRect(430, 80, 12, 6);
  pEllipse(ctx, 434, 78, 5, 4.5, '#4b2f1c');
  pEllipse(ctx, 434, 78, 4, 3.5, '#c9a15e');
  pEllipse(ctx, 434, 78, 2.2, 1.8, '#6a4a2c');
  ctx.fillStyle = '#fff0c2'; ctx.fillRect(432, 76, 2, 1);
  // tiny candle
  ctx.fillStyle = '#171514'; ctx.fillRect(439, 76, 3, 4);
  ctx.fillStyle = '#f0e3cd'; ctx.fillRect(440, 75, 1, 1);
  ctx.fillStyle = '#ffd17c'; ctx.fillRect(440, 74, 1, 1);
}

/* ================================================================== */
/*  Cat bowls on a little woven mat (bottom-right)                    */
/* ================================================================== */
function drawBowls(ctx) {
  const x = 394, y = 258, w = 50, h = 27;
  // mat
  ctx.fillStyle = 'rgba(38,26,16,.18)'; ctx.fillRect(x + 2, y + 2, w, h);
  pRound(ctx, x, y, w, h, 3, '#8f8170');
  pRound(ctx, x + 1, y + 1, w - 2, h - 2, 2, '#dfd2bd');
  ctx.fillStyle = '#c8b9a3'; ctx.fillRect(x + 3, y + 4, w - 6, 1); ctx.fillRect(x + 3, y + h - 5, w - 6, 1);
  for (let i = 0; i < w - 8; i += 4) { ctx.fillStyle = i % 8 ? '#ede3d3' : '#b6a68f'; ctx.fillRect(x + 4 + i, y + 3, 2, 1); ctx.fillRect(x + 4 + ((i + 2) % (w - 8)), y + h - 4, 2, 1); }
  // tiny embroidered paw in the middle
  ctx.fillStyle = '#9c8a73'; ctx.fillRect(x + 24, y + 13, 2, 2); ctx.fillRect(x + 22, y + 11, 1, 1); ctx.fillRect(x + 24, y + 10, 1, 1); ctx.fillRect(x + 26, y + 11, 1, 1);

  // food bowl (left, cream with black rim)
  ctx.fillStyle = 'rgba(40,28,18,.28)'; ctx.fillRect(400, 272, 16, 9);
  pEllipse(ctx, 407, 270, 8.2, 7.6, '#231f1c');
  pEllipse(ctx, 407, 270, 7.2, 6.6, '#f0e7d8');
  pEllipse(ctx, 407, 269.5, 5.8, 5.2, '#cfc3b1');
  pEllipse(ctx, 407, 269.5, 4.8, 4.2, '#6d4a30');
  // kibble
  const kib = [[-3, -2, '#b67f46'], [-1, -3, '#8e5c33'], [1, -2, '#c89257'], [3, 0, '#a36e3e'], [-2, 1, '#956136'], [0, 0, '#d3a064'], [2, 2, '#a26b3b'], [-3, 2, '#c08a50'], [0, 3, '#8d5a31'], [-1, -1, '#e0b479'], [3, -3, '#b57e48']];
  for (const [dx, dy, col] of kib) { ctx.fillStyle = col; ctx.fillRect(407 + dx, 269 + dy, 2, 2); }
  ctx.fillStyle = '#fff4dd'; ctx.fillRect(403, 265, 2, 1);
  ctx.fillStyle = '#1f1b19'; ctx.fillRect(413, 268, 1, 4);

  // water bowl (right, pale blue-grey)
  ctx.fillStyle = 'rgba(40,28,18,.28)'; ctx.fillRect(422, 272, 16, 9);
  pEllipse(ctx, 429, 270, 8.2, 7.6, '#7f8d92');
  pEllipse(ctx, 429, 270, 7.2, 6.6, '#dfe7e7');
  pEllipse(ctx, 429, 269.5, 5.8, 5.2, '#aebfc4');
  pEllipse(ctx, 429, 269.5, 4.8, 4.2, '#87aab8');
  // water glints
  pEllipse(ctx, 428, 269, 3.6, 3.1, '#a4c4cf');
  ctx.fillStyle = '#e7f4f6'; ctx.fillRect(426, 267, 3, 1); ctx.fillRect(431, 271, 2, 1);
  ctx.fillStyle = '#5d7c88'; ctx.fillRect(427, 272, 3, 1);
  ctx.fillStyle = '#f6fbfb'; ctx.fillRect(424, 265, 2, 1);
  // little fish biscuit on the mat edge
  ctx.fillStyle = '#d9a55e'; ctx.fillRect(396, 272, 3, 2); ctx.fillRect(399, 271, 1, 4); ctx.fillStyle = '#8d5c31'; ctx.fillRect(396, 273, 3, 1);
}

/* ================================================================== */
export function drawFurniture(ctx) {
  drawSofa(ctx);
  drawTable(ctx);
  drawDresser(ctx);
  drawBowls(ctx);
}

/** Warm overlay after furniture; kept gentle so pixel colours stay clean. */
export function drawDresserGlow(ctx) {
  const g = ctx.createRadialGradient(364, 75, 1, 364, 75, 30);
  g.addColorStop(0, 'rgba(255,214,140,.20)'); g.addColorStop(.5, 'rgba(255,203,124,.07)'); g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(332, 43, 64, 64); ctx.restore();
}
