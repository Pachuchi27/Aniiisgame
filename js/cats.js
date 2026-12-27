// Procedural side-view pixel cats: 10 breeds, 16 coat patterns, genetics and animations.
// Sprites are built upright on a 32x32 grid: side profile (right/left), front (down) and back (up).
const SIZE = 32;
const N = SIZE * SIZE;
const TAU = Math.PI * 2;

/* ================================================================== */
/*  Breeds, coats, eyes                                               */
/* ================================================================== */
const EYE_DEFS = {
  amber: { id: 'amber', name: 'Ámbar', plural: 'ámbar', hex: '#f2b84b' },
  copper: { id: 'copper', name: 'Cobre', plural: 'cobrizos', hex: '#dd8a45' },
  green: { id: 'green', name: 'Verde', plural: 'verdes', hex: '#8fbc62' },
  blue: { id: 'blue', name: 'Azul', plural: 'azules', hex: '#7fb9e6' },
  hazel: { id: 'hazel', name: 'Avellana', plural: 'avellana', hex: '#c9a24f' },
};
export const EYES = EYE_DEFS;

export const BREEDS = [
  {
    id: 'persian', name: 'Persa', ear: 'small', tail: 'plume', fluff: 2,
    body: [6.1, 5.1], head: [5.8, 5.5], eyes: ['amber', 'copper', 'green'], defaultCoat: 'cream',
    desc: 'Cara redonda, silueta esponjosa y orejitas cortas.',
    traits: ['Pelo largo', 'Orejas pequeñas', 'Cola plumosa'],
  },
  {
    id: 'siamese', name: 'Siamés', ear: 'pointed', tail: 'sleek', fluff: 0,
    body: [6.4, 4.4], head: [5.2, 4.9], eyes: ['blue'], defaultCoat: 'colorpoint',
    desc: 'Cuerpo esbelto, maullido suave y puntos oscuros clásicos.',
    traits: ['Pelo corto', 'Orejas puntiagudas', 'Cola fina'],
  },
  {
    id: 'maine_coon', name: 'Maine Coon', ear: 'tufted', tail: 'bushy', fluff: 2, earTuft: true,
    body: [6.8, 5.3], head: [5.5, 5.2], eyes: ['green', 'amber', 'copper'], defaultCoat: 'tabby',
    desc: 'Gigante bonachón de melena abundante y cola tupida.',
    traits: ['Pelo extra largo', 'Orejas con penacho', 'Cola arbustiva'],
  },
  {
    id: 'british', name: 'Británico', ear: 'round', tail: 'plush', fluff: 1,
    body: [6.6, 5.3], head: [5.9, 5.6], eyes: ['copper', 'amber', 'blue'], defaultCoat: 'blue_gray',
    desc: 'Cuerpo redondito, cara de peluche y manto denso.',
    traits: ['Pelo denso', 'Orejas redondas', 'Cola mullida'],
  },
  {
    id: 'bengal', name: 'Bengal', ear: 'pointed', tail: 'ringed', fluff: 0,
    body: [6.7, 4.8], head: [5.3, 5.0], eyes: ['green', 'amber'], defaultCoat: 'spotted',
    desc: 'Atlético y curioso, con motas y rosetas por todo el lomo.',
    traits: ['Pelo corto', 'Orejas puntiagudas', 'Cola anillada'],
  },
  {
    id: 'ragdoll', name: 'Ragdoll', ear: 'pointed', tail: 'plume', fluff: 2,
    body: [6.6, 5.1], head: [5.5, 5.3], eyes: ['blue'], defaultCoat: 'colorpoint',
    desc: 'Pelaje sedoso, mirada azul y actitud muy relax.',
    traits: ['Pelo semilargo', 'Orejas medianas', 'Cola plumosa'],
  },
  {
    id: 'scottish_fold', name: 'Scottish Fold', ear: 'folded', tail: 'medium', fluff: 1,
    body: [6.3, 5.0], head: [5.9, 5.5], eyes: ['copper', 'amber', 'green'], defaultCoat: 'gray',
    desc: 'Orejitas dobladas y carita redonda de búho.',
    traits: ['Pelo corto denso', 'Orejas dobladas', 'Cola media'],
  },
  {
    id: 'sphynx', name: 'Esfinge', ear: 'large', tail: 'whip', fluff: -1, hairless: true,
    body: [6.3, 4.6], head: [5.5, 5.2], eyes: ['green', 'amber', 'blue'], defaultCoat: 'cream',
    desc: 'Sin pelo, orejotas enormes y piel calentita con pliegues.',
    traits: ['Sin pelo', 'Orejas grandes', 'Cola fina'],
  },
  {
    id: 'russian_blue', name: 'Azul Ruso', ear: 'pointed', tail: 'sleek', fluff: 0,
    body: [6.4, 4.7], head: [5.3, 5.0], eyes: ['green'], defaultCoat: 'blue_gray',
    desc: 'Manto gris azulado plateado y ojos esmeralda.',
    traits: ['Pelo corto', 'Orejas grandes', 'Cola fina'],
  },
  {
    id: 'domestic', name: 'Común Europeo', ear: 'pointed', tail: 'medium', fluff: 0,
    body: [6.5, 4.7], head: [5.4, 5.1], eyes: ['green', 'amber', 'copper', 'hazel'], defaultCoat: 'tabby',
    desc: 'El clásico de casa: mil colores y una personalidad única.',
    traits: ['Pelo corto', 'Orejas puntiagudas', 'Cola media'],
  },
];
export const BREED_BY_ID = Object.fromEntries(BREEDS.map(b => [b.id, b]));

const COAT_DEFAULTS = {
  pattern: 'solid',
  base: '#c9a27a', light: '#e5c39e', shade: '#9e7a56',
  mark: '#8a6748', markLight: '#b08a66', markDark: '#6d5037',
  second: '#e2c7a4', secondLight: '#f2ddc0', secondDark: '#bfa07d',
  white: '#f7f1e6', paw: '#d7b48f', tailTip: '#8a6748',
  earInner: '#e2a8a4', nose: '#d9948f', outline: '#33251b', whisker: '#f8ebd8', accent: '#b98f68',
};
const makeCoat = o => {
  const c = { ...COAT_DEFAULTS, ...o };
  c.patch = o.patch || c.mark;
  c.patchDark = o.patchDark || c.markDark;
  return c;
};

export const COATS = [
  makeCoat({
    id: 'solid_black', name: 'Negro sólido', pattern: 'solid',
    base: '#332f3b', light: '#4b4656', shade: '#221f2a', mark: '#413c4c', markLight: '#555064', markDark: '#2b2733',
    second: '#3d3848', secondLight: '#514b5e', secondDark: '#2a2632', white: '#f4efe7',
    paw: '#3f3a4a', tailTip: '#484252', earInner: '#a87f88', nose: '#c38d95', outline: '#100d15', whisker: '#ddd6e6', accent: '#5a5466',
  }),
  makeCoat({
    id: 'solid_white', name: 'Blanco sólido', pattern: 'solid',
    base: '#f3eee5', light: '#fffdf8', shade: '#d7cfc2', mark: '#e6dfd3', markLight: '#f3ede3', markDark: '#c9c0b3',
    second: '#e9e2d7', secondLight: '#f7f2ea', secondDark: '#d2c9bc', white: '#fffdf8',
    paw: '#fbf7f0', tailTip: '#e9e2d6', earInner: '#f0b2ac', nose: '#e4938f', outline: '#443a34', whisker: '#c7b9aa', accent: '#e7dfd2',
  }),
  makeCoat({
    id: 'gray', name: 'Gris', pattern: 'solid',
    base: '#8d8c93', light: '#b0aeb6', shade: '#6e6d75', mark: '#7b7a82', markLight: '#96959c', markDark: '#5c5b63',
    second: '#85848b', secondLight: '#a3a2a9', secondDark: '#64636a', white: '#f3efe8',
    paw: '#adabb3', tailTip: '#63626a', earInner: '#d7a3a6', nose: '#cb9095', outline: '#312e34', whisker: '#ede7e0', accent: '#a5a3ab',
  }),
  makeCoat({
    id: 'blue_gray', name: 'Azul grisáceo', pattern: 'solid',
    base: '#7d8fa5', light: '#a7b9cc', shade: '#5e7188', mark: '#6c7f96', markLight: '#8a9db3', markDark: '#4f6177',
    second: '#75889e', secondLight: '#95a8bc', secondDark: '#566a80', white: '#eef2f5',
    paw: '#9fb1c4', tailTip: '#55677d', earInner: '#d0a7af', nose: '#c9969e', outline: '#283341', whisker: '#e2eaf2', accent: '#95a8bc',
  }),
  makeCoat({
    id: 'orange', name: 'Naranja', pattern: 'solid',
    base: '#de8a44', light: '#f4af65', shade: '#b66a2e', mark: '#c97a3b', markLight: '#e59a54', markDark: '#9f5b25',
    second: '#d68443', secondLight: '#eba660', secondDark: '#ad652d', white: '#fcf3e5',
    paw: '#eaa15c', tailTip: '#b86c2f', earInner: '#eda49d', nose: '#dc9086', outline: '#4d2a15', whisker: '#fcebd8', accent: '#ef9c55',
  }),
  makeCoat({
    id: 'cream', name: 'Crema', pattern: 'solid',
    base: '#edddc3', light: '#fcf5e5', shade: '#cebda1', mark: '#dfcfb2', markLight: '#f1e3cb', markDark: '#c1ae90',
    second: '#e6d5b8', secondLight: '#f7ebd6', secondDark: '#ccb99a', white: '#fffaf0',
    paw: '#f5ead6', tailTip: '#d6c4a7', earInner: '#eeb4ab', nose: '#df9991', outline: '#574737', whisker: '#fff8ec', accent: '#e6d5b8',
  }),
  makeCoat({
    id: 'chocolate', name: 'Chocolate', pattern: 'solid',
    base: '#704b36', light: '#936a51', shade: '#523424', mark: '#5f3f2c', markLight: '#7d5741', markDark: '#472d1e',
    second: '#684530', secondLight: '#886049', secondDark: '#4b3020', white: '#f7eee4',
    paw: '#845b42', tailTip: '#4a2f1f', earInner: '#b4807e', nose: '#bb8283', outline: '#281810', whisker: '#e7d5c4', accent: '#80583f',
  }),
  makeCoat({
    id: 'brown', name: 'Marrón', pattern: 'solid',
    base: '#9d6c46', light: '#c08e64', shade: '#764b2d', mark: '#875935', markLight: '#a87850', markDark: '#663f24',
    second: '#94633f', secondLight: '#b38159', secondDark: '#6f482a', white: '#faf0e4',
    paw: '#b27f56', tailTip: '#6e462a', earInner: '#dfa69f', nose: '#d2948b', outline: '#362112', whisker: '#f6e6d3', accent: '#a8754d',
  }),
  makeCoat({
    id: 'black_white', name: 'Negro y blanco', pattern: 'bicolor',
    base: '#322e39', light: '#494453', shade: '#211e28', mark: '#f6f1e8', markLight: '#fffdf8', markDark: '#d3cabd',
    second: '#3d3845', secondLight: '#514b5a', secondDark: '#292530', white: '#faf6ee',
    paw: '#f7f2ea', tailTip: '#f8f3eb', earInner: '#b9868c', nose: '#dd9a99', outline: '#0f0d14', whisker: '#fffaf1', accent: '#464050',
  }),
  makeCoat({
    id: 'orange_white', name: 'Naranja y blanco', pattern: 'bicolor',
    base: '#de8a44', light: '#f4af65', shade: '#b66a2e', mark: '#fbf2e4', markLight: '#fffdf9', markDark: '#e4d6c0',
    second: '#c97a3b', secondLight: '#e59a54', secondDark: '#9f5b25', white: '#fcf5e9',
    paw: '#fbf4e8', tailTip: '#fbf3e6', earInner: '#eda49d', nose: '#dd9288', outline: '#4d2a15', whisker: '#fff5e6', accent: '#ef9c55',
  }),
  makeCoat({
    id: 'gray_white', name: 'Gris y blanco', pattern: 'bicolor',
    base: '#8e8d94', light: '#b1afb7', shade: '#6e6d75', mark: '#f6f2eb', markLight: '#fffdf9', markDark: '#d9d1c4',
    second: '#7b7a82', secondLight: '#96959c', secondDark: '#5c5b63', white: '#faf7f0',
    paw: '#f8f4ed', tailTip: '#f7f3ec', earInner: '#d8a4a7', nose: '#d3999c', outline: '#302d33', whisker: '#fdf8f0', accent: '#a5a3ab',
  }),
  makeCoat({
    id: 'calico', name: 'Carey tricolor', pattern: 'calico',
    base: '#f6f1e8', light: '#fffdf8', shade: '#d9d1c4',
    mark: '#de8a44', markLight: '#f4af65', markDark: '#b66a2e',
    second: '#3a3440', secondLight: '#514b5b', secondDark: '#26222d',
    white: '#fbf7ef', paw: '#faf6ee', tailTip: '#f8f4ec', earInner: '#edb0a9', nose: '#e19590', outline: '#3a322d', whisker: '#fff9f1', accent: '#e8dfd1',
  }),
  makeCoat({
    id: 'tortoiseshell', name: 'Carey', pattern: 'tortie',
    base: '#453634', light: '#5e4b46', shade: '#2e2424', mark: '#c97a3d', markLight: '#e39a58', markDark: '#9f5b27',
    second: '#d7b58a', secondLight: '#f0d4ad', secondDark: '#b08f68', white: '#f6efe6',
    paw: '#7a5848', tailTip: '#2a2021', earInner: '#c08d84', nose: '#b77f7d', outline: '#1d1414', whisker: '#ecd8c2', accent: '#8a5a3f',
  }),
  makeCoat({
    id: 'tabby', name: 'Atigrado', pattern: 'tabby',
    base: '#c08957', light: '#e0ab74', shade: '#98653c', mark: '#6d472b', markLight: '#8c603d', markDark: '#56351f',
    second: '#e6b57d', secondLight: '#f4cc9b', secondDark: '#c19361', white: '#f6ead8',
    paw: '#d7a06b', tailTip: '#5c3a22', earInner: '#dca49b', nose: '#c98d84', outline: '#382315', whisker: '#f7e8d5', accent: '#d59a62',
  }),
  makeCoat({
    id: 'spotted', name: 'Moteado', pattern: 'spotted',
    base: '#d59a4f', light: '#f0bd74', shade: '#ad7335', mark: '#6d4726', markLight: '#8d633b', markDark: '#4f3119',
    second: '#f3c783', secondLight: '#ffdfac', secondDark: '#b87f3e', white: '#fbf1df',
    paw: '#e3ab62', tailTip: '#593a1f', earInner: '#dca096', nose: '#c88b80', outline: '#3a2413', whisker: '#fdf0dc', accent: '#e8ac60',
  }),
  makeCoat({
    id: 'colorpoint', name: 'Colorpoint', pattern: 'colorpoint',
    base: '#eee2cd', light: '#fbf4e6', shade: '#d0c1aa', mark: '#6f5b53', markLight: '#8c766b', markDark: '#4c3e3a',
    second: '#9a8378', secondLight: '#b19b8f', secondDark: '#6f5b53', white: '#fdf9f1',
    paw: '#6f5b53', tailTip: '#4c3e3a', earInner: '#b99799', nose: '#b18d8c', outline: '#3c322d', whisker: '#fff8ec', accent: '#dccdb8',
  }),
];
export const COAT_BY_ID = Object.fromEntries(COATS.map(c => [c.id, c]));

const TAIL_STYLES = {
  plume: { radius: 2.05, taper: 'bush', len: 0.88, curl: 1.0 },
  bushy: { radius: 2.2, taper: 'bush', len: 1.0, curl: 1.05 },
  plush: { radius: 1.85, taper: 'plush', len: 0.9, curl: 1.0 },
  sleek: { radius: 1.15, taper: 'sleek', len: 1.02, curl: 1.0 },
  ringed: { radius: 1.45, taper: 'ringed', len: 0.96, curl: 1.0 },
  medium: { radius: 1.5, taper: 'medium', len: 0.9, curl: 1.0 },
  whip: { radius: 1.05, taper: 'whip', len: 1.04, curl: 1.0 },
};

/* ================================================================== */
/*  Genome: deterministic, genetically consistent cats                */
/* ================================================================== */
export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length) % arr.length];

/**
 * Build a deterministic cat genome. Only breedId / coatId / eyes etc. are needed;
 * everything else (pattern blobs, tail, subtle size, eye colour) derives from the seed.
 */
export function makeGenome(seed, opts = {}) {
  seed = (Number(seed) >>> 0) || 1;
  const rng = mulberry32((seed ^ 0x9e3779b9) >>> 0);
  const breedId = (opts.breedId && BREED_BY_ID[opts.breedId]) ? opts.breedId : pick(BREEDS, rng).id;
  const breed = BREED_BY_ID[breedId];
  const coatId = (opts.coatId && COAT_BY_ID[opts.coatId]) ? opts.coatId : (opts.coatId ? breed.defaultCoat : pick(COATS, rng).id);
  const coat = COAT_BY_ID[coatId] || COATS[0];
  const eye = (opts.eye && EYE_DEFS[opts.eye]) ? opts.eye : pick(breed.eyes, rng);
  let eye2 = (opts.eye2 && EYE_DEFS[opts.eye2]) ? opts.eye2 : eye;
  if (!opts.eye2 && coatId === 'solid_white' && rng() < 0.45) {
    const alt = breed.eyes.filter(e => e !== eye);
    if (alt.length) eye2 = pick(alt, rng);
  }
  const patternSeed = (opts.patternSeed ?? Math.floor(rng() * 1e9)) >>> 0;
  const tailLen = opts.tailLen ?? (0.9 + rng() * 0.16);
  const tailDir = opts.tailDir ?? (rng() < 0.5 ? -1 : 1);
  const earTilt = opts.earTilt ?? Math.round((rng() - 0.5) * 2);
  const sizeVar = opts.sizeVar ?? (0.96 + rng() * 0.07);
  return {
    seed, breedId, coatId, eye, eye2, patternSeed,
    tailLen: Math.round(tailLen * 100) / 100,
    tailDir: tailDir >= 0 ? 1 : -1,
    earTilt, sizeVar: Math.round(sizeVar * 1000) / 1000,
    key: `${breedId}:${coatId}:${seed}`,
  };
}

/** Build a genome deterministically from a textual key (used by the catalogue). */
export function genomeForKey(key, extra = {}) {
  return makeGenome(hashString(key), { ...extra });
}

function styleFor(genome) {
  const breed = BREED_BY_ID[genome.breedId] || BREEDS[0];
  const coat = COAT_BY_ID[genome.coatId] || COATS[0];
  const pal = {
    ...coat, id: coat.id,
    eye: (EYE_DEFS[genome.eye] || EYE_DEFS.amber).hex,
    eye2: (EYE_DEFS[genome.eye2 || genome.eye] || EYE_DEFS[genome.eye] || EYE_DEFS.amber).hex,
    eyeDark: '#211813',
  };
  return {
    genome, breed, coat, pal,
    bRx: breed.body[0] * (genome.sizeVar || 1),
    bRy: breed.body[1] * (genome.sizeVar || 1),
    hRx: breed.head[0] * (genome.sizeVar || 1),
    hRy: breed.head[1] * (genome.sizeVar || 1),
    fluff: breed.fluff,
    hairless: !!breed.hairless,
    earShape: breed.ear,
    earTuft: !!breed.earTuft,
    tailStyle: TAIL_STYLES[breed.tail] || TAIL_STYLES.medium,
  };
}

/* ================================================================== */
/*  Pixel grid + drawing primitives                                   */
/* ================================================================== */
class Grid {
  constructor() { this.mask = new Uint8Array(N); this.col = new Array(N).fill(null); }
  set(x, y, color) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
    const i = y * SIZE + x; this.mask[i] = 1; this.col[i] = color;
  }
  recolor(x, y, color) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
    const i = y * SIZE + x; if (!this.mask[i]) return;
    this.col[i] = color;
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
  ellipseOnMask(cx, cy, rx, ry, color) {
    const x0 = Math.floor(cx - rx) - 1, x1 = Math.ceil(cx + rx) + 1, y0 = Math.floor(cy - ry) - 1, y1 = Math.ceil(cy + ry) + 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) continue;
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) this.recolor(x, y, color);
    }
  }
  triangle(p1, p2, p3, color) {
    const xs = [p1[0], p2[0], p3[0]], ys = [p1[1], p2[1], p3[1]];
    const x0 = Math.floor(Math.min(...xs)) - 1, x1 = Math.ceil(Math.max(...xs)) + 1;
    const y0 = Math.floor(Math.min(...ys)) - 1, y1 = Math.ceil(Math.max(...ys)) + 1;
    const sgn = (ax, ay, bx, by, cx, cy) => (ax - cx) * (by - cy) - (bx - cx) * (ay - cy);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const d1 = sgn(px, py, p1[0], p1[1], p2[0], p2[1]);
      const d2 = sgn(px, py, p2[0], p2[1], p3[0], p3[1]);
      const d3 = sgn(px, py, p3[0], p3[1], p1[0], p1[1]);
      const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
      if (!(neg && pos)) this.set(x, y, color);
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
  toCanvas(flipX = false) {
    const c = document.createElement('canvas'); c.width = SIZE; c.height = SIZE;
    const ctx = c.getContext('2d');
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const col = this.col[y * SIZE + x]; if (!col) continue;
      ctx.fillStyle = col; ctx.fillRect(flipX ? SIZE - 1 - x : x, y, 1, 1);
    }
    return c;
  }
}

/* ================================================================== */
/*  Shared helpers                                                    */
/* ================================================================== */
/* ================================================================== */
/*  Small shared helpers                                              */
/* ================================================================== */
function ellipseHas(px, py, cx, cy, rx, ry) {
  if (rx <= 0 || ry <= 0) return false;
  const dx = (px - cx) / rx, dy = (py - cy) / ry;
  return dx * dx + dy * dy <= 1;
}
function pixelSafe(g, x, y, color) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
  const i = y * SIZE + x;
  if (!g.mask[i]) return;
  g.col[i] = color;
}
function contrastLine(g, x, y, pal) {
  x = Math.round(x); y = Math.round(y);
  let c = null;
  if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) c = g.col[y * SIZE + x];
  if (!c || c === pal.outline) return pal.whisker;
  const r = parseInt(c.slice(1, 3), 16), gr = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16);
  const lum = (r * 299 + gr * 587 + b * 114) / 1000;
  return lum < 132 ? pal.whisker : pal.eyeDark;
}
function paintTriMask(g, pts, color) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(SIZE - 1, Math.ceil(Math.max(...xs)));
  const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(SIZE - 1, Math.ceil(Math.max(...ys)));
  const [p1, p2, p3] = pts;
  const sgn = (ax, ay, bx, by, cx, cy) => (ax - cx) * (by - cy) - (bx - cx) * (ay - cy);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const d1 = sgn(px, py, p1[0], p1[1], p2[0], p2[1]);
    const d2 = sgn(px, py, p2[0], p2[1], p3[0], p3[1]);
    const d3 = sgn(px, py, p3[0], p3[1], p1[0], p1[1]);
    const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
    if (neg && pos) continue;
    const i = y * SIZE + x;
    if (!g.mask[i]) continue;
    g.col[i] = color;
  }
}
function clampTailPts(pts, style) {
  const r = style.tailStyle.radius;
  const minC = r + 1.5, maxC = SIZE - r - 1.5;
  return pts.map(([x, y]) => [Math.max(minC, Math.min(maxC, x)), Math.max(minC, Math.min(maxC, y))]);
}
/** Draw a small limb as a chain of overlapping ellipses, with a paw at the tip. */
function drawLimb(g, style, pts, r, opts = {}) {
  const p = style.pal;
  const color = opts.color || p.base;
  const pawColor = opts.pawColor || p.paw;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.ceil(len * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      g.ellipse(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r, r * 0.94, color);
    }
  }
  const [ex, ey] = pts[pts.length - 1];
  g.ellipse(ex, ey, r * 1.22, r * 0.86, pawColor);
  if (opts.claws) {
    const [px0, py0] = pts[pts.length - 2];
    const dx = Math.sign(ex - px0) || 1, dy = Math.sign(ey - py0);
    g.set(Math.round(ex + dx * (r * 1.1)), Math.round(ey + dy * 0.2), '#fff6e2');
    g.set(Math.round(ex + dx * (r * 0.9)), Math.round(ey + dy * 1.1), '#fff6e2');
  }
  return [ex, ey];
}

/* ================================================================== */
/*  Coat patterns (view-aware: side / front / back)                   */
/* ================================================================== */
function paintCoat(g, style, part, view, el, clipFn) {
  const p = style.pal, pattern = p.pattern;
  const { cx, cy, rx, ry } = el;
  const seed = (style.genome.patternSeed + (part === 'head' ? 7919 : 0)) >>> 0;
  const rnd = mulberry32(seed);
  const parity = style.genome.patternSeed & 1;
  const inClip = clipFn || (() => true);
  const put = (dx, dy, prx, pry, color) => {
    if (prx <= 0 || pry <= 0) return;
    const ex = cx + dx, ey = cy + dy;
    const x0 = Math.max(0, Math.floor(ex - prx) - 1), x1 = Math.min(SIZE - 1, Math.ceil(ex + prx) + 1);
    const y0 = Math.max(0, Math.floor(ey - pry) - 1), y1 = Math.min(SIZE - 1, Math.ceil(ey + pry) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      if (((px - ex) / prx) ** 2 + ((py - ey) / pry) ** 2 > 1) continue;
      const i = y * SIZE + x;
      if (!g.mask[i]) continue;
      if (!inClip(px, py)) continue;
      g.col[i] = color;
    }
  };
  const body = part === 'body', side = view === 'side', front = view === 'front', back = view === 'back';

  if (pattern === 'solid') {
    const n = body ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.5;
      put(Math.cos(a) * rx * d, Math.sin(a) * ry * d * 0.9,
        Math.min(rx, (side && body ? 1.7 : 1.2) + rnd() * 0.6),
        Math.min(ry, 0.85 + rnd() * 0.4), i === 0 ? p.accent : p.light);
    }
    return;
  }

  if (pattern === 'bicolor') {
    if (side) {
      if (body) {
        put(rx * 0.02, ry * 0.64, rx * 1.0, ry * 0.52, p.mark);
        put(rx * 0.60, ry * 0.16, rx * 0.44, ry * 0.86, p.mark);
        put(-rx * 0.52, ry * 0.76, rx * 0.24, ry * 0.20, p.base);
      } else {
        put(rx * 0.58, ry * 0.44, rx * 0.56, ry * 0.48, p.mark);
        put(rx * 0.42, -ry * 0.12, rx * 0.30, ry * 0.64, p.mark);
      }
    } else if (front) {
      if (body) put(0, ry * 0.34, rx * 0.60, ry * 0.82, p.mark);
      else {
        put(0, ry * 0.44, rx * 0.56, ry * 0.50, p.mark);
        put(0, -ry * 0.22, rx * 0.20, ry * 0.56, p.mark);
      }
    } else {
      if (body) put(0, ry * 0.88, rx * 0.62, ry * 0.28, p.mark);
    }
    return;
  }

  if (pattern === 'calico') {
    if (side) {
      if (body) {
        put(-rx * 0.46, -ry * 0.18, rx * 0.46, ry * 0.58, p.mark);
        put(-rx * 0.56, ry * 0.08, rx * 0.22, ry * 0.28, p.markLight);
        put(rx * 0.22, ry * 0.26, rx * 0.40, ry * 0.46, p.second);
        put(rx * 0.56, -ry * 0.24, rx * 0.28, ry * 0.34, p.mark);
        put(-rx * 0.02, ry * 0.66, rx * 0.18, ry * 0.14, p.markDark);
      } else {
        put(-rx * 0.40, -ry * 0.30, rx * 0.44, ry * 0.44, p.mark);
        put(-rx * 0.22, ry * 0.42, rx * 0.38, ry * 0.36, p.second);
        put(-rx * 0.54, ry * 0.14, rx * 0.14, ry * 0.16, p.markLight);
      }
    } else if (front) {
      const s = parity ? -1 : 1;
      if (body) {
        put(s * rx * 0.44, -ry * 0.16, rx * 0.44, ry * 0.54, p.mark);
        put(-s * rx * 0.46, ry * 0.20, rx * 0.40, ry * 0.50, p.second);
        put(0, ry * 0.78, rx * 0.30, ry * 0.18, p.markDark);
      } else {
        put(-rx * 0.36, -ry * 0.32, rx * 0.40, ry * 0.40, p.mark);
        put(rx * 0.38, ry * 0.16, rx * 0.38, ry * 0.40, p.second);
        put(-rx * 0.46, ry * 0.30, rx * 0.14, ry * 0.14, p.markLight);
      }
    } else {
      const s = parity ? -1 : 1;
      if (body) {
        put(s * rx * 0.36, -ry * 0.20, rx * 0.50, ry * 0.54, p.mark);
        put(-s * rx * 0.40, ry * 0.18, rx * 0.42, ry * 0.48, p.second);
        put(0, -ry * 0.60, rx * 0.22, ry * 0.16, p.markLight);
      } else {
        put(s * rx * 0.30, -ry * 0.28, rx * 0.44, ry * 0.44, p.mark);
        put(-s * rx * 0.30, ry * 0.24, rx * 0.38, ry * 0.38, p.second);
      }
    }
    return;
  }

  if (pattern === 'tortie') {
    const n = body ? 8 : 4;
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.62;
      const roll = rnd();
      const col = roll < 0.58 ? p.mark : roll < 0.82 ? p.second : p.markDark;
      put(Math.cos(a) * rx * d, Math.sin(a) * ry * d, 1.0 + rnd() * 0.65, 0.8 + rnd() * 0.45, col);
    }
    if (body && side) put(-rx * 0.05, -ry * 0.58, rx * 0.32, ry * 0.16, p.base);
    if (front && body) put(0, ry * 0.18, rx * 0.28, ry * 0.3, p.light);
    return;
  }

  if (pattern === 'tabby') {
    if (side) {
      if (body) {
        for (const u of [-0.74, -0.5, -0.25, 0.0, 0.26, 0.52, 0.76]) {
          put(u * rx + (rnd() - 0.5) * 0.5, 0, 0.78 + rnd() * 0.28, ry * 1.04, p.mark);
        }
        put(-rx * 0.06, -ry * 0.56, rx * 0.56, ry * 0.16, p.light);
      } else {
        put(-rx * 0.48, -ry * 0.50, 0.85, ry * 0.28, p.mark);
        put(-rx * 0.20, -ry * 0.56, 0.85, ry * 0.26, p.mark);
        put(rx * 0.06, -ry * 0.58, 0.8, ry * 0.24, p.mark);
        put(rx * 0.02, ry * 0.14, Math.max(1.0, rx * 0.13), 0.7, p.mark);
      }
    } else if (front) {
      if (body) {
        for (const v of [-0.6, -0.32, -0.04, 0.24, 0.52, 0.78]) {
          put(0, v * ry + (rnd() - 0.5) * 0.5, rx * 1.03, 0.8 + rnd() * 0.22, p.mark);
        }
      } else {
        put(-rx * 0.22, -ry * 0.52, 0.85, ry * 0.24, p.mark);
        put(0, -ry * 0.55, 0.9, ry * 0.26, p.mark);
        put(rx * 0.22, -ry * 0.52, 0.85, ry * 0.24, p.mark);
        for (const s of [-1, 1]) {
          put(s * rx * 0.66, ry * 0.06, rx * 0.18, 0.7, p.mark);
          put(s * rx * 0.60, ry * 0.30, rx * 0.16, 0.7, p.mark);
        }
      }
    } else {
      if (body) {
        for (const v of [-0.5, -0.2, 0.1, 0.4, 0.7]) {
          put(0, v * ry + (rnd() - 0.5) * 0.5, rx * 1.03, 0.8 + rnd() * 0.22, p.mark);
        }
      } else {
        put(-rx * 0.26, -ry * 0.38, 0.95, ry * 0.34, p.mark);
        put(0, -ry * 0.44, 1.0, ry * 0.38, p.mark);
        put(rx * 0.26, -ry * 0.38, 0.95, ry * 0.34, p.mark);
        put(-rx * 0.34, ry * 0.16, rx * 0.14, 0.8, p.mark);
        put(rx * 0.34, ry * 0.16, rx * 0.14, 0.8, p.mark);
      }
    }
    return;
  }

  if (pattern === 'spotted') {
    if (side) {
      if (body) {
        const spots = [[-0.66, -0.28], [-0.62, 0.34], [-0.38, -0.04], [-0.28, -0.46], [-0.18, 0.44],
          [0.10, -0.28], [0.14, 0.36], [0.42, -0.42], [0.50, 0.18], [0.70, -0.10], [0.02, 0.02]];
        for (const [u, v] of spots) {
          const dx = u * rx + (rnd() - 0.5) * 0.6, dy = v * ry + (rnd() - 0.5) * 0.5;
          put(dx, dy, 1.15 + rnd() * 0.35, 1.0 + rnd() * 0.3, p.mark);
          put(dx - 0.15, dy - 0.1, 0.62, 0.54, p.base);
        }
        put(-rx * 0.04, -ry * 0.64, rx * 0.5, ry * 0.14, p.light);
      } else {
        for (const [u, v] of [[-0.34, -0.34], [-0.36, 0.32], [-0.04, 0.0], [-0.52, 0.02]]) {
          const dx = u * rx, dy = v * ry;
          put(dx, dy, 1.15 + rnd() * 0.25, 0.92 + rnd() * 0.2, p.mark);
          put(dx - 0.14, dy - 0.1, 0.5, 0.42, p.base);
        }
      }
    } else {
      const headSpots = front
        ? [[-0.44, -0.34], [0.44, -0.34], [-0.58, 0.16], [0.58, 0.16], [0, -0.58]]
        : [[-0.3, -0.4], [0.3, -0.4], [-0.34, 0.26], [0.34, 0.26], [0, 0.1]];
      if (body) {
        const spots = [[-0.6, -0.3], [0.6, -0.26], [-0.68, 0.3], [0.64, 0.34], [-0.3, 0.02], [0.32, 0.04],
          [-0.2, -0.56], [0.24, -0.54], [-0.14, 0.58], [0.16, 0.62]];
        for (const [u, v] of spots) {
          const dx = u * rx + (rnd() - 0.5) * 0.5, dy = v * ry + (rnd() - 0.5) * 0.4;
          put(dx, dy, 1.1 + rnd() * 0.3, 0.95 + rnd() * 0.28, p.mark);
          put(dx - 0.14, dy - 0.1, 0.58, 0.5, p.base);
        }
      } else {
        for (const [u, v] of headSpots) {
          const dx = u * rx, dy = v * ry;
          put(dx, dy, 1.0 + rnd() * 0.2, 0.85 + rnd() * 0.18, p.mark);
          put(dx - 0.12, dy - 0.1, 0.44, 0.36, p.base);
        }
      }
    }
    return;
  }

  if (pattern === 'colorpoint') {
    if (side) {
      if (body) {
        put(-rx * 0.12, -ry * 0.52, rx * 0.58, ry * 0.20, p.shade);
      } else {
        put(rx * 0.60, ry * 0.08, rx * 0.58, ry * 0.78, p.mark);
        put(rx * 0.92, ry * 0.18, rx * 0.32, ry * 0.44, p.markDark);
      }
    } else if (front) {
      if (body) put(0, ry * 0.22, rx * 0.3, ry * 0.4, p.shade);
      else {
        put(0, ry * 0.12, rx * 0.66, ry * 0.64, p.mark);
        put(0, ry * 0.30, rx * 0.36, ry * 0.32, p.markDark);
      }
    } else {
      if (body) put(0, -ry * 0.12, rx * 0.52, ry * 0.40, p.shade);
      else {
        put(0, ry * 0.36, rx * 0.72, ry * 0.42, p.shade);
      }
    }
    return;
  }
}

/* ================================================================== */
/*  Fur volumes                                                       */
/* ================================================================== */
function paintBodyCluster(g, style, shapes, coatEl, view, opts = {}) {
  const p = style.pal;
  for (const s of shapes) g.ellipse(s.cx, s.cy, s.rx, s.ry, p.shade);
  for (const s of shapes) g.ellipse(s.cx - 0.3, s.cy - 0.55, s.rx - 0.58, s.ry - 0.58, p.base);
  paintCoat(g, style, 'body', view, coatEl,
    (px, py) => shapes.some(s => ellipseHas(px, py, s.cx, s.cy, s.rx, s.ry)));
  // volume: rim shadow along the bottom/right edges
  let x0 = SIZE, x1 = 0, y0 = SIZE, y1 = 0;
  for (const s of shapes) {
    x0 = Math.min(x0, Math.floor(s.cx - s.rx) - 1); x1 = Math.max(x1, Math.ceil(s.cx + s.rx) + 1);
    y0 = Math.min(y0, Math.floor(s.cy - s.ry) - 1); y1 = Math.max(y1, Math.ceil(s.cy + s.ry) + 1);
  }
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(SIZE - 1, x1); y1 = Math.min(SIZE - 1, y1);
  const sx = -0.35, sy = -0.62, inset = -0.74;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * SIZE + x; if (!g.mask[i]) continue;
    const px = x + 0.5, py = y + 0.5;
    if (!shapes.some(s => ellipseHas(px, py, s.cx, s.cy, s.rx, s.ry))) continue;
    const core = shapes.some(s => ellipseHas(px, py, s.cx + sx, s.cy + sy, s.rx + inset, s.ry + inset));
    if (!core) g.col[i] = p.shade;
  }
  // soft highlight on the back/top where the fur is base coloured
  if (opts.hi !== false) {
    const h = opts.hi || {};
    const hx = coatEl.cx + (h.dx ?? -0.08) * coatEl.rx, hy = coatEl.cy + (h.dy ?? -0.56) * coatEl.ry;
    const hrx = (h.rx ?? 0.54) * coatEl.rx, hry = (h.ry ?? 0.17) * coatEl.ry;
    const ax0 = Math.max(0, Math.floor(hx - hrx) - 1), ax1 = Math.min(SIZE - 1, Math.ceil(hx + hrx) + 1);
    const ay0 = Math.max(0, Math.floor(hy - hry) - 1), ay1 = Math.min(SIZE - 1, Math.ceil(hy + hry) + 1);
    for (let y = ay0; y <= ay1; y++) for (let x = ax0; x <= ax1; x++) {
      const i = y * SIZE + x; if (!g.mask[i] || g.col[i] !== p.base) continue;
      if (ellipseHas(x + 0.5, y + 0.5, hx, hy, hrx, hry)) g.col[i] = p.light;
    }
  }
}

function muzzleColor(p) {
  if (p.pattern === 'colorpoint' || p.pattern === 'bicolor') return p.mark;
  return p.light;
}

/* ================================================================== */
/*  Ears                                                              */
/* ================================================================== */
function earColorFor(style, side) {
  const p = style.pal, parity = style.genome.patternSeed & 1;
  if (p.pattern === 'colorpoint') return p.mark;
  if (p.pattern === 'calico') return parity === 1 ? (side < 0 ? p.mark : p.second) : (side < 0 ? p.second : p.mark);
  if (p.pattern === 'tortie') return (parity === 1) === (side < 0) ? p.markDark : p.base;
  return p.base;
}
function earShadeFor(style, side) {
  const p = style.pal;
  if (p.pattern === 'colorpoint') return p.markDark;
  if (p.pattern === 'calico') {
    const c = earColorFor(style, side);
    if (c === p.mark) return p.markDark;
    if (c === p.second) return p.secondDark;
  }
  if (p.pattern === 'tortie') return p.markDark;
  return p.shade;
}
function sideEarSpecs(style, head) {
  const { cx: hx, cy: hy, rx, ry } = head, ear = style.earShape;
  return [-1, 1].map(side => {
    const col = earColorFor(style, side), shade = earShadeFor(style, side);
    const ecx = hx + (side < 0 ? -rx * 0.48 : rx * 0.40);
    const halfW = rx * (side < 0 ? 0.35 : 0.37);
    const baseY = hy - ry * 0.50;
    let apexX = ecx + (side < 0 ? -1 : 1) * rx * 0.12, apexY;
    switch (ear) {
      case 'large': apexY = hy - ry * 1.88; break;
      case 'small': apexY = hy - ry * 1.02; break;
      case 'round': apexY = hy - ry * 0.98; break;
      case 'folded': apexY = hy - ry * 0.70; break;
      case 'tufted': apexY = hy - ry * 1.74; break;
      default: apexY = hy - ry * 1.62; break;
    }
    const pL = [ecx - halfW, baseY + ry * 0.08];
    const pR = [ecx + halfW, baseY + ry * 0.08];
    const tip = [apexX, apexY];
    return { side, col, shade, pL, pR, tip, ear, ecx, halfW, baseY, apexX, apexY, hx, hy, rx, ry };
  });
}
function frontEarSpecs(style, head) {
  const { cx: hx, cy: hy, rx, ry } = head, ear = style.earShape;
  return [-1, 1].map(side => {
    const col = earColorFor(style, side), shade = earShadeFor(style, side);
    let apexX = hx + side * rx * 0.68, apexY;
    switch (ear) {
      case 'large': apexY = hy - ry * 1.92; break;
      case 'small': apexY = hy - ry * 1.02; apexX = hx + side * rx * 0.62; break;
      case 'round': apexY = hy - ry * 0.96; apexX = hx + side * rx * 0.60; break;
      case 'folded': apexY = hy - ry * 0.70; apexX = hx + side * rx * 0.66; break;
      case 'tufted': apexY = hy - ry * 1.72; apexX = hx + side * rx * 0.72; break;
      default: apexY = hy - ry * 1.58; break;
    }
    const p1 = [hx + side * rx * 0.14, hy - ry * 0.58];
    const p2 = [hx + side * rx * 0.80, hy - ry * 0.40];
    const tip = [apexX, apexY];
    return { side, col, shade, p1, p2, tip, ear, hx, hy, rx, ry };
  });
}
function drawSideEarsBase(g, style, head) {
  const p = style.pal;
  for (const sp of sideEarSpecs(style, head)) {
    if (sp.ear === 'folded') {
      g.ellipse(sp.ecx, sp.apexY + sp.ry * 0.16, sp.halfW * 1.12, sp.ry * 0.25, sp.shade);
      g.ellipse(sp.ecx - 0.1, sp.apexY + sp.ry * 0.24, sp.halfW * 0.92, sp.ry * 0.18, sp.col);
    } else if (sp.ear === 'round') {
      g.triangle(sp.pL, sp.pR, sp.tip, sp.shade);
      g.ellipse(sp.ecx, sp.apexY + sp.ry * 0.20, sp.halfW * 1.02, sp.ry * 0.26, sp.shade);
      g.ellipse(sp.ecx, sp.apexY + sp.ry * 0.28, sp.halfW * 0.84, sp.ry * 0.19, sp.col);
    } else {
      g.triangle(sp.pL, sp.pR, sp.tip, sp.col);
      // slightly darker outer edge
      const cx0 = (sp.pL[0] + sp.pR[0] + sp.tip[0]) / 3, cy0 = (sp.pL[1] + sp.pR[1] + sp.tip[1]) / 3;
      const outer = sp.side < 0 ? sp.pL : sp.pR;
      const ep1 = [outer[0], outer[1] - 0.5];
      const ep2 = [outer[0] + (sp.side < 0 ? 0.9 : -0.9), outer[1] + 0.2];
      const ep3 = [sp.tip[0] + (cx0 - sp.tip[0]) * 0.22, sp.tip[1] + (cy0 - sp.tip[1]) * 0.22];
      g.triangle(ep1, ep2, ep3, sp.shade);
      if (sp.ear === 'tufted') {
        g.set(Math.round(sp.tip[0] + sp.side * 0.5), Math.round(sp.tip[1] - 0.5), p.accent);
        g.set(Math.round(sp.tip[0] + sp.side * 1.0), Math.round(sp.tip[1] - 0.1), p.accent);
        g.set(Math.round(sp.tip[0] - sp.side * 0.2), Math.round(sp.tip[1] - 1.1), p.light);
        g.set(Math.round(sp.tip[0]), Math.round(sp.tip[1] - 1.5), p.accent);
      }
    }
  }
}
function drawFrontEarsBase(g, style, head) {
  const p = style.pal;
  for (const sp of frontEarSpecs(style, head)) {
    if (sp.ear === 'folded') {
      const mx = (sp.p1[0] + sp.p2[0]) / 2;
      g.ellipse(mx, sp.tip[1] + sp.ry * 0.16, sp.rx * 0.36, sp.ry * 0.24, sp.shade);
      g.ellipse(mx, sp.tip[1] + sp.ry * 0.22, sp.rx * 0.29, sp.ry * 0.17, sp.col);
    } else if (sp.ear === 'round') {
      g.triangle(sp.p1, sp.p2, sp.tip, sp.shade);
      g.ellipse((sp.p2[0] + sp.tip[0]) / 2, sp.tip[1] + sp.ry * 0.22, sp.rx * 0.34, sp.ry * 0.28, sp.shade);
      g.ellipse((sp.p2[0] + sp.tip[0]) / 2 - sp.side * 0.3, sp.tip[1] + sp.ry * 0.28, sp.rx * 0.27, sp.ry * 0.21, sp.col);
    } else {
      g.triangle(sp.p1, sp.p2, sp.tip, sp.col);
      const cx0 = (sp.p1[0] + sp.p2[0] + sp.tip[0]) / 3, cy0 = (sp.p1[1] + sp.p2[1] + sp.tip[1]) / 3;
      const outer = sp.p2;
      const e1 = [outer[0], outer[1] - 0.4], e2 = [outer[0] - sp.side * 0.9, outer[1] + 0.2];
      const e3 = [sp.tip[0] + (cx0 - sp.tip[0]) * 0.22, sp.tip[1] + (cy0 - sp.tip[1]) * 0.22];
      g.triangle(e1, e2, e3, sp.shade);
      if (sp.ear === 'tufted') {
        g.set(Math.round(sp.tip[0] + sp.side * 0.4), Math.round(sp.tip[1] - 0.5), p.accent);
        g.set(Math.round(sp.tip[0] + sp.side * 0.9), Math.round(sp.tip[1] - 0.1), p.accent);
        g.set(Math.round(sp.tip[0] - sp.side * 0.2), Math.round(sp.tip[1] - 1.1), p.light);
      }
    }
  }
}
function drawSideInnerEars(g, style, head) {
  const earInner = style.pal.earInner;
  for (const sp of sideEarSpecs(style, head)) {
    if (sp.ear === 'folded') {
      const x = Math.round(sp.ecx), y = Math.round(sp.baseY - sp.ry * 0.18);
      pixelSafe(g, x - 1, y, sp.shade); pixelSafe(g, x, y + 1, sp.shade); pixelSafe(g, x + 1, y, sp.shade);
      continue;
    }
    if (sp.ear === 'round') {
      g.ellipseOnMask(sp.ecx, sp.apexY + sp.ry * 0.30, sp.halfW * 0.58, sp.ry * 0.12, earInner);
      continue;
    }
    const C = [(sp.pL[0] + sp.pR[0] + sp.tip[0]) / 3, (sp.pL[1] + sp.pR[1] + sp.tip[1]) / 3];
    const pts = [sp.pL, sp.pR, sp.tip].map(([x, y]) => [x + (C[0] - x) * 0.46, y + (C[1] - y) * 0.40 + 0.9]);
    paintTriMask(g, pts, earInner);
  }
}
function drawFrontInnerEars(g, style, head) {
  const earInner = style.pal.earInner;
  for (const sp of frontEarSpecs(style, head)) {
    if (sp.ear === 'folded') {
      const mx = Math.round((sp.p1[0] + sp.p2[0]) / 2);
      const my = Math.round(sp.tip[1] + sp.ry * 0.16);
      pixelSafe(g, mx - 1, my, sp.shade); pixelSafe(g, mx, my + 1, sp.shade); pixelSafe(g, mx + 1, my, sp.shade);
      continue;
    }
    if (sp.ear === 'round') {
      g.ellipseOnMask((sp.p2[0] + sp.tip[0]) / 2, sp.tip[1] + sp.ry * 0.30, sp.rx * 0.20, sp.ry * 0.10, earInner);
      continue;
    }
    const C = [(sp.p1[0] + sp.p2[0] + sp.tip[0]) / 3, (sp.p1[1] + sp.p2[1] + sp.tip[1]) / 3];
    const pts = [sp.p1, sp.p2, sp.tip].map(([x, y]) => [x + (C[0] - x) * 0.46, y + (C[1] - y) * 0.40 + 0.9]);
    paintTriMask(g, pts, earInner);
  }
}

/* ================================================================== */
/*  Head volume                                                       */
/* ================================================================== */
function paintHead(g, style, head, view) {
  const p = style.pal;
  const { cx, cy, rx, ry } = head;
  if (view === 'side') drawSideEarsBase(g, style, head); else drawFrontEarsBase(g, style, head);
  g.ellipse(cx, cy, rx, ry, p.shade);
  g.ellipse(cx - 0.28, cy - 0.45, rx - 0.52, ry - 0.52, p.base);
  paintCoat(g, style, 'head', view, { cx, cy, rx, ry }, (px, py) => ellipseHas(px, py, cx, cy, rx, ry));
  // rim shadow
  const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(SIZE - 1, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(SIZE - 1, Math.ceil(cy + ry + 1));
  const sx = -0.3, sy = -0.5, inset = -0.56;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * SIZE + x; if (!g.mask[i]) continue;
    const px = x + 0.5, py = y + 0.5;
    if (!ellipseHas(px, py, cx, cy, rx, ry)) continue;
    if (!ellipseHas(px, py, cx + sx, cy + sy, rx + inset, ry + inset)) g.col[i] = p.shade;
  }
  // soft crown highlight on base fur
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * SIZE + x; if (!g.mask[i] || g.col[i] !== p.base) continue;
    if (ellipseHas(x + 0.5, y + 0.5, cx - rx * 0.12, cy - ry * 0.48, rx * 0.46, ry * 0.18)) g.col[i] = p.light;
  }
  if (view === 'side') {
    const mcol = muzzleColor(p);
    g.ellipseOnMask(cx + rx * 0.74, cy + ry * 0.38, rx * 0.44, ry * 0.34, mcol);
    if (p.pattern === 'colorpoint') g.ellipseOnMask(cx + rx * 0.96, cy + ry * 0.44, rx * 0.22, ry * 0.18, p.markDark);
    g.ellipseOnMask(cx + rx * 0.42, cy + ry * 0.74, rx * 0.44, ry * 0.17,
      p.pattern === 'colorpoint' ? p.markDark : p.shade);
  } else if (view === 'front') {
    const mcol = muzzleColor(p);
    g.ellipseOnMask(cx, cy + ry * 0.44, rx * 0.44, ry * 0.34, mcol);
    g.ellipseOnMask(cx, cy + ry * 0.80, rx * 0.40, ry * 0.14,
      p.pattern === 'colorpoint' ? p.markDark : p.shade);
  } else {
    // back of the head: subtle neck shadow
    g.ellipseOnMask(cx, cy + ry * 0.72, rx * 0.68, ry * 0.22, p.shade);
  }
}

/* ================================================================== */
/*  Tails                                                              */
/* ================================================================== */
function tailRadius(style, frac) {
  const ts = style.tailStyle, base = ts.radius;
  switch (ts.taper) {
    case 'bush': return base * (0.80 + 0.24 * Math.sin(Math.PI * Math.min(1, frac * 1.05))) * (frac > 0.9 ? 0.84 : 1);
    case 'plush': return base * (0.88 + 0.14 * Math.sin(Math.PI * frac)) * (frac > 0.9 ? 0.84 : 1);
    case 'ringed': return base * (1 - 0.30 * frac) * (frac > 0.92 ? 0.8 : 1);
    case 'sleek': return base * (1 - 0.34 * frac);
    case 'whip': return base * (1 - 0.46 * frac);
    default: return base * (0.96 - 0.30 * frac);
  }
}
function tailColor(style, frac) {
  const p = style.pal, seed = style.genome.patternSeed;
  switch (p.pattern) {
    case 'colorpoint': return frac > 0.84 ? p.markDark : p.mark;
    case 'bicolor': return frac > 0.72 ? p.tailTip : p.base;
    case 'calico': {
      if (frac > 0.78) return p.tailTip;
      const band = Math.floor(frac * 7 + (seed & 3));
      return band % 3 === 0 ? p.mark : band % 3 === 1 ? p.second : p.base;
    }
    case 'tortie': {
      const band = Math.floor(frac * 8 + (seed % 5));
      return frac > 0.86 ? p.tailTip : band % 2 ? p.mark : band % 3 === 0 ? p.second : p.base;
    }
    case 'tabby': {
      const band = Math.floor(frac * 9 + (seed % 3));
      return frac > 0.86 ? p.tailTip : band % 2 ? p.mark : p.base;
    }
    case 'spotted': {
      const band = Math.floor(frac * 7 + (seed % 3));
      return frac > 0.85 ? p.tailTip : band % 2 ? p.mark : p.base;
    }
    default: return frac > 0.82 ? p.tailTip : p.base;
  }
}
function tailShadeColor(style, frac) {
  const p = style.pal;
  if (p.pattern === 'colorpoint') return p.markDark;
  if (p.pattern === 'bicolor' && frac > 0.72) return p.patchDark;
  if (p.pattern === 'calico' && frac > 0.78) return p.patchDark;
  return p.shade;
}
function drawTailOn(g, style, pts) {
  const ts = style.tailStyle;
  const samples = [];
  let total = 0; const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segs.push(l); total += l;
  }
  if (!total) return;
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], len = segs[i];
    const steps = Math.max(1, Math.ceil(len / 0.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, frac = (acc + len * t) / total;
      samples.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, frac]);
    }
    acc += len;
  }
  for (const [x, y, frac] of samples) {
    const r = tailRadius(style, frac);
    g.ellipse(x, y + 0.34, r + 0.15, r, tailShadeColor(style, frac));
  }
  for (const [x, y, frac] of samples) {
    const r = tailRadius(style, frac);
    g.ellipse(x, y - 0.08, r, r * 0.96, tailColor(style, frac));
  }
  if (ts.taper === 'bush' && style.fluff > 0) {
    const tip = pts[pts.length - 1], prev = pts[pts.length - 2];
    const dx = Math.sign(tip[0] - prev[0]) || 1, dy = Math.sign(tip[1] - prev[1]) || 0;
    g.ellipse(tip[0] + dx * 0.6, tip[1] + dy * 0.6, 1.0, 0.9, tailColor(style, 0.96));
  }
}
function tailScale(style) {
  return style.tailStyle.len * (style.genome.tailLen || 1) * 0.92;
}
/** Side view: tail curls up behind the rump while standing/walking. */
function sideTailStanding(style, body, kind, sway = 0) {
  const S = tailScale(style);
  const rootX = body.cx - body.rx * 0.84, rootY = body.cy - body.ry * 0.16;
  const T = {
    idle: [[0, 0], [-1.4, -1.0], [-2.3, -2.5], [-2.6, -4.2], [-2.0, -5.9], [-0.8, -6.8], [0.6, -7.0]],
    interact: [[0, 0], [-1.4, -1.0], [-2.4, -2.4], [-2.7, -4.1], [-2.0, -5.8], [-0.7, -6.8], [0.8, -7.1]],
    run: [[0, 0], [-1.6, -0.8], [-2.8, -2.0], [-3.2, -3.8], [-2.6, -5.4], [-1.3, -6.4], [0.1, -7.0]],
    play: [[0, 0], [-1.3, -1.2], [-2.2, -2.8], [-2.5, -4.6], [-1.9, -6.4], [-0.5, -7.4], [1.2, -7.8]],
    jump: [[0, 0], [-1.6, -0.6], [-2.7, -1.6], [-3.3, -3.1], [-3.2, -4.8], [-2.3, -6.2], [-0.9, -7.1]],
    squat: [[0, 0], [-1.5, -0.6], [-2.7, -1.7], [-3.1, -3.3], [-2.7, -4.9], [-1.6, -6.0], [-0.2, -6.5]],
    eat: [[0, 0], [-1.4, -1.0], [-2.3, -2.5], [-2.6, -4.2], [-2.0, -5.9], [-0.8, -6.8], [0.6, -7.0]],
    scratch: [[0, 0], [-1.4, -1.1], [-2.4, -2.6], [-2.6, -4.4], [-1.9, -6.1], [-0.6, -7.1], [0.9, -7.3]],
  };
  const tmpl = T[kind] || T.idle;
  const pts = tmpl.map(([x, y], i) => {
    const k = i / (tmpl.length - 1);
    return [rootX + x * S + sway * k * k * 1.1, rootY + y * S + Math.abs(sway) * k * k * 0.25];
  });
  return clampTailPts(pts, style);
}
/** Side view: tail wrapped around the paws while sitting / grooming. */
function sideTailWrapped(style, rootX, rootY, kind, sway = 0) {
  const S = tailScale(style) * 0.86;
  const T = {
    sit: [[0, 0], [1.5, 1.7], [4.0, 2.5], [6.8, 2.9], [9.8, 2.8], [12.4, 2.0], [14.0, 0.8], [14.4, -0.5]],
    groom: [[0, 0], [1.5, 1.7], [4.0, 2.5], [6.8, 2.9], [9.8, 2.8], [12.4, 2.0], [14.0, 0.8], [14.4, -0.5]],
    sleep: [[0, 0], [1.9, 1.4], [4.5, 2.0], [7.4, 1.9], [10.0, 1.2], [11.8, 0.0], [12.6, -1.4]],
  };
  const tmpl = T[kind] || T.sit;
  const pts = tmpl.map(([x, y], i) => {
    const k = i / (tmpl.length - 1);
    return [rootX + x * S + sway * k * k * 0.8, rootY + y * S + Math.abs(sway) * k * k * 0.2];
  });
  return clampTailPts(pts, style);
}
/** Upright views (front/back): tail peeks out to the side and curls up. */
function uprightTailPts(style, rootX, rootY, side, kind, sway = 0) {
  const S = tailScale(style) * 0.92;
  const T = {
    idle: [[0, 0], [1.9, 0.9], [3.8, 0.8], [5.2, -0.5], [5.6, -2.6], [4.9, -4.6], [3.5, -5.8]],
    walk: [[0, 0], [1.9, 0.9], [3.8, 0.8], [5.2, -0.5], [5.6, -2.6], [4.9, -4.6], [3.5, -5.8]],
    run: [[0, 0], [2.0, 0.6], [4.0, 0.2], [5.4, -1.3], [5.8, -3.3], [5.1, -5.1], [3.7, -6.3]],
    play: [[0, 0], [1.9, 1.0], [3.8, 0.9], [5.2, -0.4], [5.5, -2.5], [4.7, -4.4], [3.3, -5.6]],
    sit: [[0, 0], [1.8, 1.1], [3.7, 1.2], [5.1, 0.0], [5.5, -2.0], [5.0, -3.9], [3.7, -5.1]],
    jump: [[0, 0], [2.0, 0.5], [3.9, 0.0], [5.2, -1.4], [5.5, -3.4], [4.8, -5.2], [3.4, -6.3]],
    eat: [[0, 0], [1.9, 0.9], [3.8, 0.8], [5.2, -0.5], [5.6, -2.6], [4.9, -4.6], [3.5, -5.8]],
  };
  const tmpl = T[kind] || T.idle;
  const pts = tmpl.map(([x, y], i) => {
    const k = i / (tmpl.length - 1);
    return [rootX + side * x * S + sway * k * k * 0.6, rootY + y * S + sway * k * k * 1.1];
  });
  return clampTailPts(pts, style);
}

/* ================================================================== */
/*  Faces                                                              */
/* ================================================================== */
function drawOpenEye(g, style, x, y, color) {
  const pal = style.pal;
  pixelSafe(g, x, y, '#fffdf6');
  pixelSafe(g, x + 1, y, color);
  pixelSafe(g, x, y + 1, color);
  pixelSafe(g, x + 1, y + 1, pal.eyeDark);
}
function eyeCoordsSide(head) {
  const { cx: hx, cy: hy, rx, ry } = head;
  return { ex: Math.round(hx + rx * 0.30) - 1, ey: Math.round(hy - ry * 0.02) - 1 };
}
function eyeCoordsFront(head) {
  const { cx: hx, cy: hy, rx, ry } = head;
  return {
    exL: Math.round(hx - rx * 0.42) - 1,
    exR: Math.round(hx + rx * 0.42) - 1,
    ey: Math.round(hy - ry * 0.10) - 1,
  };
}
function drawEyeExpr(g, style, ex, ey, expr, mirror = false, isRight = false) {
  const pal = style.pal;
  if (expr === 'closed' || expr === 'sleep') {
    for (const k of [0, 1]) {
      const x = ex + k;
      pixelSafe(g, x, ey + 1, contrastLine(g, x, ey + 1, pal));
    }
    if (expr === 'sleep') pixelSafe(g, ex + (isRight ? 2 : -1), ey + 2, contrastLine(g, ex, ey + 1, pal));
  } else if (expr === 'happy' || expr === 'lick') {
    const a = contrastLine(g, ex + 1, ey, pal);
    pixelSafe(g, ex, ey + 1, a); pixelSafe(g, ex + 1, ey, a); pixelSafe(g, ex + 2, ey + 1, a);
  } else {
    drawOpenEye(g, style, ex, ey, expr === 'wink' ? pal.eye2 : pal.eye);
  }
}
function drawSideFace(g, style, head, expr) {
  const pal = style.pal, { cx: hx, cy: hy, rx, ry } = head;
  const { ex, ey } = eyeCoordsSide(head);
  if (expr === 'open') {
    drawOpenEye(g, style, ex, ey, pal.eye);
  } else {
    drawEyeExpr(g, style, ex, ey, expr);
  }
  const nx = Math.round(hx + rx * 0.86);
  const ny = Math.round(hy + ry * 0.22);
  // pink nose block with a soft top highlight
  pixelSafe(g, nx, ny, pal.earInner);
  pixelSafe(g, nx + 1, ny, pal.nose);
  pixelSafe(g, nx, ny, pal.nose); pixelSafe(g, nx + 1, ny, pal.nose);
  pixelSafe(g, nx, ny + 1, pal.nose); pixelSafe(g, nx + 1, ny + 1, pal.nose);
  pixelSafe(g, nx, ny, pal.earInner);
  const mouth = contrastLine(g, nx, ny + 2, pal);
  pixelSafe(g, nx, ny + 2, mouth);
  if (expr === 'lick') {
    pixelSafe(g, nx - 1, ny + 2, '#ef9c9f');
    pixelSafe(g, nx - 1, ny + 3, '#e98b90');
    pixelSafe(g, nx, ny + 3, '#ef9c9f');
  }
}
function drawFrontFace(g, style, head, expr) {
  const pal = style.pal, { cx: hx, cy: hy, rx, ry } = head;
  const { exL, exR, ey } = eyeCoordsFront(head);
  if (expr === 'open') {
    drawOpenEye(g, style, exL, ey, pal.eye);
    drawOpenEye(g, style, exR, ey, pal.eye2);
  } else if (expr === 'closed' || expr === 'sleep') {
    drawEyeExpr(g, style, exL, ey, expr, false, false);
    drawEyeExpr(g, style, exR, ey, expr, false, true);
  } else if (expr === 'happy' || expr === 'lick') {
    // both eyes ^ ^
    const a = contrastLine(g, exL + 1, ey, pal);
    pixelSafe(g, exL, ey + 1, a); pixelSafe(g, exL + 1, ey, a); pixelSafe(g, exL + 2, ey + 1, a);
    const b = contrastLine(g, exR + 1, ey, pal);
    pixelSafe(g, exR, ey + 1, b); pixelSafe(g, exR + 1, ey, b); pixelSafe(g, exR + 2, ey + 1, b);
  }
  const nx = Math.round(hx) - 1;
  const ny = Math.round(hy + ry * 0.34) - 1;
  pixelSafe(g, nx, ny, pal.nose); pixelSafe(g, nx + 1, ny, pal.nose);
  pixelSafe(g, nx, ny + 1, pal.nose); pixelSafe(g, nx + 1, ny + 1, pal.nose);
  pixelSafe(g, nx, ny, pal.earInner);
  const mouth = contrastLine(g, nx, ny + 2, pal);
  pixelSafe(g, nx, ny + 2, mouth); pixelSafe(g, nx + 1, ny + 2, mouth);
  if (expr === 'lick') {
    pixelSafe(g, nx, ny + 3, '#ef9c9f'); pixelSafe(g, nx + 1, ny + 3, '#ef9c9f');
    pixelSafe(g, nx, ny + 4, '#e98b90'); pixelSafe(g, nx + 1, ny + 4, '#e98b90');
  }
}
function whiskerStroke(g, pal, x0, y0, x1, y1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t);
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) continue;
    const i2 = y * SIZE + x, c = g.col[i2];
    if (g.mask[i2] && c && c !== pal.outline) g.col[i2] = contrastLine(g, x, y, pal);
    else if (!g.mask[i2]) { g.mask[i2] = 1; g.col[i2] = pal.outline; }
  }
}
function drawSideWhiskers(g, style, head) {
  const p = style.pal, { cx: hx, cy: hy, rx, ry } = head;
  const bx = hx + rx * 0.68, by = hy + ry * 0.46;
  const fan = [
    [bx - 0.4, by - 0.2, Math.min(SIZE - 1.5, bx + 4.4), by - 1.7],
    [bx - 0.2, by + 0.5, Math.min(SIZE - 1.5, bx + 4.8), by + 0.4],
    [bx - 0.4, by + 1.1, Math.min(SIZE - 1.5, bx + 4.0), by + 2.3],
  ];
  for (const [x0, y0, x1, y1] of fan) whiskerStroke(g, p, x0, y0, x1, y1);
}
function drawFrontWhiskers(g, style, head) {
  const p = style.pal, { cx: hx, cy: hy, rx, ry } = head;
  for (const s of [-1, 1]) {
    const bx = hx + s * rx * 0.62, by = hy + ry * 0.38;
    const reach = rx * 2.25;
    const fan = [
      [bx, by - 0.2, hx + s * reach, by - ry * 0.42],
      [bx + s * 0.3, by + 0.4, Math.max(1.5, Math.min(SIZE - 1.5, hx + s * (reach + 0.6))), by + ry * 0.10],
      [bx, by + 1.0, hx + s * (reach - 1.2), by + ry * 0.58],
    ];
    for (const [x0, y0, x1, y1] of fan) {
      if (x1 < 1 || x1 > SIZE - 2) continue;
      whiskerStroke(g, p, x0, y0, x1, y1);
    }
  }
}

/* ================================================================== */
/*  Fluff, hairless details                                           */
/* ================================================================== */
function makeTuft(g, style) {
  const p = style.pal, k = style.fluff >= 2 ? 1 : 0.66;
  return (x, y, rx, ry, ax, ay) => {
    const ix = Math.round(x + ax), iy = Math.round(y + ay);
    if (ix >= 0 && iy >= 0 && ix < SIZE && iy < SIZE) {
      const c = g.col[iy * SIZE + ix];
      if (c && c !== p.outline) g.ellipse(x, y, rx * k, ry * k, c);
    }
  };
}
function addSideFluff(g, style, o) {
  if (style.fluff <= 0) return;
  const tuft = makeTuft(g, style);
  const b = o.body, h = o.head;
  if (b) {
    if (o.curl) {
      tuft(b.cx - b.rx * 0.86, b.cy - b.ry * 0.36, 1.25, 1.15, 1.4, 0.6);
      tuft(b.cx - b.rx * 0.42, b.cy - b.ry * 0.94, 1.3, 0.95, 0, 1.5);
      tuft(b.cx + b.rx * 0.05, b.cy - b.ry * 0.98, 1.25, 0.9, 0, 1.5);
      tuft(b.cx + b.rx * 0.76, b.cy + b.ry * 0.24, 1.3, 1.1, -1.5, -0.4);
    } else {
      // chest / neck ruff
      tuft(b.cx + b.rx * 0.95, b.cy + b.ry * 0.34, 1.45, 1.15, -1.8, -0.6);
      tuft(b.cx + b.rx * 0.88, b.cy - b.ry * 0.06, 1.35, 1.1, -1.8, 0.1);
      tuft(b.cx + b.rx * 0.70, b.cy + b.ry * 0.80, 1.3, 1.0, -1.2, -1.2);
      // belly fringe
      tuft(b.cx + b.rx * 0.24, b.cy + b.ry * 0.98, 1.35, 0.9, 0, -1.6);
      tuft(b.cx - b.rx * 0.12, b.cy + b.ry * 0.97, 1.3, 0.9, 0, -1.6);
      tuft(b.cx - b.rx * 0.46, b.cy + b.ry * 0.88, 1.2, 0.9, 0, -1.5);
      // rump
      tuft(b.cx - b.rx * 0.98, b.cy - b.ry * 0.10, 1.15, 1.25, 1.5, 0);
      tuft(b.cx - b.rx * 0.86, b.cy - b.ry * 0.56, 1.05, 1.0, 1.2, 0.8);
    }
  }
  if (h) {
    if (o.curl) {
      tuft(h.cx - h.rx * 0.6, h.cy - h.ry * 0.66, 1.1, 0.95, 1.0, 1.2);
      tuft(h.cx + h.rx * 0.2, h.cy - h.ry * 0.82, 1.1, 0.9, 0, 1.3);
    } else {
      tuft(h.cx - h.rx * 0.42, h.cy + h.ry * 0.82, 1.25, 1.05, 0.4, -1.6);
      tuft(h.cx - h.rx * 0.78, h.cy + h.ry * 0.30, 1.15, 1.0, 1.2, -0.4);
      tuft(h.cx - h.rx * 0.18, h.cy + h.ry * 0.92, 1.1, 0.9, 0.2, -1.5);
    }
  }
}
function addUprightFluff(g, style, view, o) {
  if (style.fluff <= 0) return;
  const tuft = makeTuft(g, style);
  const b = o.body, h = o.head;
  if (b) {
    for (const s of [-1, 1]) {
      tuft(b.cx + s * b.rx * 0.98, b.cy + b.ry * 0.28, 1.25, 1.15, -s * 1.5, -0.2);
      tuft(b.cx + s * b.rx * 0.86, b.cy - b.ry * 0.30, 1.2, 1.05, -s * 1.4, 0.4);
      tuft(b.cx + s * b.rx * 0.62, b.cy + b.ry * 0.92, 1.2, 0.9, -s * 0.5, -1.5);
    }
    tuft(b.cx, b.cy + b.ry * 0.98, 1.35, 0.9, 0, -1.6);
  }
  if (h) {
    for (const s of [-1, 1]) {
      tuft(h.cx + s * h.rx * 0.92, h.cy + h.ry * 0.30, 1.2, 1.05, -s * 1.4, -0.1);
      tuft(h.cx + s * h.rx * 0.78, h.cy + h.ry * 0.64, 1.1, 0.95, -s * 1.0, -1.1);
    }
    if (view === 'front') tuft(h.cx, h.cy + h.ry * 0.96, 1.3, 0.95, 0, -1.5);
  }
}
function addCrease(g, style, x, y, len, vertical, sag) {
  const p = style.pal;
  for (let i = 0; i < len; i++) {
    const px = Math.round(vertical ? x : x + i);
    const py = Math.round(vertical ? y + i : y + Math.sin(i / Math.max(1, len - 1) * Math.PI) * sag);
    if (px < 0 || py < 0 || px >= SIZE || py >= SIZE) continue;
    const idx = py * SIZE + px;
    if (!g.mask[idx] || g.col[idx] === p.outline) continue;
    g.col[idx] = p.shade;
    const ly = py - 1;
    if (ly >= 0 && i === 1) {
      const li = ly * SIZE + px;
      if (g.mask[li] && g.col[li] !== p.outline) g.col[li] = p.light;
    }
  }
}
function addSideHairless(g, style, o) {
  const b = o.body, h = o.head;
  if (b) {
    addCrease(g, style, b.cx - b.rx * 0.36, b.cy - b.ry * 0.18, 4, false, 0.8);
    addCrease(g, style, b.cx - b.rx * 0.10, b.cy + b.ry * 0.16, 4, false, 0.8);
    addCrease(g, style, b.cx + b.rx * 0.20, b.cy - b.ry * 0.26, 3, false, 0.7);
    addCrease(g, style, b.cx - b.rx * 0.64, b.cy + b.ry * 0.30, 3, false, 0.7);
  }
  if (h) {
    addCrease(g, style, h.cx - h.rx * 0.40, h.cy - h.ry * 0.28, 3, false, 0.7);
    addCrease(g, style, h.cx - h.rx * 0.34, h.cy + h.ry * 0.28, 3, false, 0.6);
  }
}
function addUprightHairless(g, style, o) {
  const b = o.body, h = o.head;
  if (b) {
    for (const s of [-1, 1]) {
      addCrease(g, style, b.cx + s * b.rx * 0.30, b.cy - b.ry * 0.10, 4, false, 0.8);
      addCrease(g, style, b.cx + s * b.rx * 0.12, b.cy + b.ry * 0.35, 3, false, 0.7);
    }
  }
  if (h) {
    for (const s of [-1, 1]) addCrease(g, style, h.cx + s * h.rx * 0.34, h.cy - h.ry * 0.30, 3, false, 0.6);
    addCrease(g, style, h.cx - 1, h.cy + h.ry * 0.16, 2, false, 0.4);
  }
}

/* ================================================================== */
/*  Side-view primitives                                              */
/* ================================================================== */
const SIDE_GROUND = 28.2;

function sideFinish(g, style, o) {
  const p = style.pal;
  if (o.head) {
    if (style.fluff > 0 && o.fluff !== false) addSideFluff(g, style, o);
    if (style.hairless && o.hairless !== false) addSideHairless(g, style, o);
  }
  if (o.preOutline) o.preOutline(g);
  g.outline(p.outline);
  if (o.head) {
    if (o.ears !== false) drawSideInnerEars(g, style, o.head);
    if (o.face) drawSideFace(g, style, o.head, o.face);
    if (o.whiskers !== false) drawSideWhiskers(g, style, o.head);
  }
  if (o.post) o.post(g);
  return g;
}

function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ar = (pa >> 16) & 255, ag = (pa >> 8) & 255, ab = pa & 255;
  const br = (pb >> 16) & 255, bg = (pb >> 8) & 255, bb = pb & 255;
  const r = Math.round(ar + (br - ar) * t), g = Math.round(ag + (bg - ag) * t), bl = Math.round(ab + (bb - ab) * t);
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

function drawLimbSegment(g, x1, y1, x2, y2, r, col) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.max(1, Math.ceil(len * 2));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    g.ellipse(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r, r * 0.96, col);
  }
}

/**
 * A single side-view leg with a readable joint bend and a rounded, toed paw.
 * `bend` pulls the paw backwards/up under the body during the swing phase.
 */
function drawSideLeg(g, style, x, topY, footY, opts = {}) {
  const p = style.pal, far = !!opts.far, kind = opts.kind || 'front';
  const w = opts.width || 2.3;
  const col = far ? mixHex(p.shade, p.outline, 0.05) : p.base;
  const pc = far ? mixHex(p.paw, p.shade, 0.30) : p.paw;
  const dark = far ? mixHex(p.shade, p.outline, 0.35) : p.shade;
  const lx = x + (opts.dx || 0);
  const len = Math.max(2.4, footY - topY);
  const bend = opts.bend || 0;
  let pawX;
  if (kind === 'hind') {
    // digitigrade hind leg: haunch -> knee -> hock -> paw
    const kneeX = lx + 0.35 + bend * 0.15, kneeY = topY + len * 0.46;
    const hockX = lx - 0.5 + bend * 0.55, hockY = topY + len * 0.70;
    pawX = lx + 0.15 + bend;
    g.ellipse(lx - 0.05, topY + len * 0.20, w * 0.54 + 0.62, len * 0.30 + 0.5, col);
    drawLimbSegment(g, lx + 0.1, topY + len * 0.34, kneeX, kneeY, w * 0.36, col);
    drawLimbSegment(g, kneeX, kneeY, hockX, hockY, w * 0.32, col);
    drawLimbSegment(g, hockX, hockY, pawX, footY - 0.4, w * 0.30, col);
    g.ellipse(kneeX, kneeY, w * 0.40, w * 0.38, col);
    g.ellipse(hockX, hockY, w * 0.38, w * 0.36, col);
  } else {
    // front leg: shoulder -> elbow -> wrist -> paw
    const elbowX = lx - 0.35 + bend * 0.18, elbowY = topY + len * 0.50;
    const wristX = lx + 0.15 + bend * 0.70, wristY = topY + len * 0.80;
    pawX = lx + 0.35 + bend;
    g.ellipse(lx, topY + len * 0.18, w * 0.52 + 0.36, len * 0.25 + 0.45, col);
    drawLimbSegment(g, lx, topY + len * 0.30, elbowX, elbowY, w * 0.35, col);
    drawLimbSegment(g, elbowX, elbowY, wristX, wristY, w * 0.30, col);
    drawLimbSegment(g, wristX, wristY, pawX, footY - 0.4, w * 0.29, col);
    g.ellipse(elbowX, elbowY, w * 0.39, w * 0.37, col);
  }
  // paw block with a small toe notch
  const pawXc = pawX + (kind === 'front' ? 0.55 : 0.45);
  g.ellipse(pawXc, footY, w * 0.42 + 0.44, 0.98, pc);
  g.ellipse(pawXc - w * 0.08, footY - 0.20, w * 0.40 + 0.26, 0.76, pc);
  if (!far) {
    // soft shading along the back of the leg and the paw underside
    const lowerX = kind === 'hind' ? lx - 0.5 : lx - 0.35;
    for (let y = Math.round(topY + len * 0.58); y <= Math.round(footY - 0.2); y++) {
      const k = (y - (topY + len * 0.58)) / Math.max(1, len * 0.42);
      const sx = Math.round(lowerX + (pawX - lowerX) * k - w * 0.28);
      if (sx < 0 || y < 0 || sx >= SIZE || y >= SIZE) continue;
      const i = y * SIZE + sx;
      if (g.mask[i] && g.col[i] !== p.outline) g.col[i] = dark;
    }
    if (opts.toe !== false) {
      pixelSafe(g, pawXc + 0.9, footY + 0.45, dark);
      pixelSafe(g, pawXc - 0.2, footY + 0.95, dark);
    }
  }
  return pawXc;
}

function sideStandGeo(style, o = {}) {
  const stretch = o.stretch || 1, squash = o.squash || 1;
  const rx = style.bRx * 1.08 * stretch, ry = style.bRy * 0.88 * squash;
  const cx = 13.4 + (o.bodyDx || 0), cy = 17.0 + (o.bodyDy || 0);
  const shapes = [
    { cx: cx - rx * 0.52, cy: cy + ry * 0.06, rx: rx * 0.60, ry: ry * 0.98 },
    { cx: cx - rx * 0.02, cy, rx: rx * 0.86, ry: ry * 0.90 },
    { cx: cx + rx * 0.56, cy: cy + ry * 0.02, rx: rx * 0.52, ry: ry * 0.92 },
  ];
  const coatEl = { cx: cx - rx * 0.02, cy, rx: rx * 1.14, ry: ry * 1.0 };
  // Hind pair sits near the rump, the front pair near the chest, evenly spaced along the belly.
  const legs = {
    fh: { far: true, width: 1.65, kind: 'hind', x: cx - rx * 1.00 },
    nh: { far: false, width: 2.0, kind: 'hind', x: cx - rx * 0.28 },
    ff: { far: true, width: 1.55, kind: 'front', x: cx + rx * 0.28 },
    nf: { far: false, width: 1.95, kind: 'front', x: cx + rx * 1.00 },
  };
  return { cx, cy, rx, ry, shapes, coatEl, legs };
}

function renderSideStand(style, o = {}) {
  const g = new Grid();
  const geo = sideStandGeo(style, o);
  const { cx, cy, rx, ry, shapes, coatEl } = geo;
  const hRx = style.hRx * 0.99 * (o.headRxK || 1), hRy = style.hRy * 0.96 * (o.headRyK || 1);
  const head = {
    cx: cx + rx * 1.14 + (o.headDx || 0),
    cy: cy - ry * 1.02 - 0.15 + (o.headDy || 0),
    rx: hRx, ry: hRy,
  };
  if (o.tailKind) drawTailOn(g, style, sideTailStanding(style, { cx, cy, rx, ry }, o.tailKind, o.tailSway || 0));
  const legs = o.legs || {};
  const top = cy + ry * 0.72;
  // Far legs first, then near legs, then the torso hides their tops so every leg emerges cleanly from the body.
  for (const k of ['fh', 'ff', 'nh', 'nf']) {
    const st = legs[k] || {};
    if (st.hidden) continue;
    const d = geo.legs[k];
    drawSideLeg(g, style, d.x, top - (st.up || 0), SIDE_GROUND - (st.lift || 0), { ...d, dx: st.dx || 0, bend: st.bend || 0 });
  }
  paintBodyCluster(g, style, shapes, coatEl, 'side', { hi: { dx: -0.02, dy: -0.46, rx: 0.5, ry: 0.17 } });
  paintHead(g, style, head, 'side');
  return sideFinish(g, style, {
    body: { cx, cy, rx, ry }, head, face: o.face, curl: false,
    preOutline: o.preOutline ? g2 => o.preOutline(g2, { geo, head }) : null,
    post: o.post,
  });
}

/* ================================================================== */
/*  Side poses                                                        */
/* ================================================================== */
function poseIdle(style, frame) {
  const breath = frame === 1;
  return renderSideStand(style, {
    squash: breath ? 1.04 : 1,
    headDy: breath ? -0.15 : 0,
    face: frame === 3 ? 'closed' : 'open',
    tailKind: 'idle',
    tailSway: [0, 0.95, 0.25, -0.95][frame],
  });
}

/** Footfall tables. Index 0 is front contact and the last frames are the lifted swing. */
const WALK_GAIT = {
  dx:   [1.00, 0.71, 0.43, 0.14, -0.14, -0.43, -0.71, -1.00, -0.60, -0.15, 0.40, 0.82],
  lift: [0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.42, 0.90, 1.00, 0.45],
  bend: [0.00, -0.02, -0.04, -0.06, -0.08, -0.10, -0.12, -0.15, -0.55, -0.62, -0.35, -0.08],
};
const RUN_GAIT = {
  dx:   [1.00, 0.52, 0.02, -0.48, -0.95, -0.62, 0.05, 0.68],
  lift: [0.00, 0.00, 0.00, 0.00, 0.16, 0.78, 1.00, 0.70],
  bend: [0.00, -0.10, -0.18, -0.30, -0.48, -0.95, -0.62, -0.16],
};
/** Sample one leg from the gait table. `land` is the frame where that paw touches down. */
function gaitLeg(frame, land, gait, stride, liftH, bendH) {
  const n = gait.dx.length;
  const c = ((frame - land) % n + n) % n;
  return { dx: gait.dx[c] * stride, lift: gait.lift[c] * liftH, bend: gait.bend[c] * bendH };
}

/** Four-beat lateral walk: far hind -> far front -> near hind -> near front. */
function poseWalk(style, frame) {
  const ph = frame / WALK_GAIT.dx.length * TAU;
  const bob = 0.26 * Math.cos(ph * 2 + 0.9) - 0.1;
  return renderSideStand(style, {
    stretch: 1 + 0.012 * Math.sin(ph * 2 + 0.2),
    bodyDy: bob,
    headDx: 0.10 * Math.sin(ph * 2 + 0.9),
    headDy: -bob * 0.7 - 0.05,
    face: 'open',
    tailKind: 'idle',
    tailSway: Math.sin(ph + 0.5) * 0.85,
    legs: {
      fh: gaitLeg(frame, 0, WALK_GAIT, 0.68, 2.35, 1.2),
      ff: gaitLeg(frame, 3, WALK_GAIT, 0.68, 2.45, 1.25),
      nh: gaitLeg(frame, 6, WALK_GAIT, 0.98, 2.65, 1.4),
      nf: gaitLeg(frame, 9, WALK_GAIT, 0.98, 2.70, 1.4),
    },
  });
}

/** Bounding gallop: hind pair drives, then the front pair reaches forward. */
function poseRun(style, frame) {
  const ph = frame / 8 * TAU;
  const bound = Math.sin(ph * 2 + 0.3);
  const rise = Math.abs(Math.sin(ph - 0.35)) * 0.55;
  return renderSideStand(style, {
    stretch: 1.015 + 0.035 * bound,
    squash: 0.97 - 0.05 * bound,
    bodyDy: -0.2 - rise * 0.42,
    headDx: 0.18 + 0.25 * bound,
    headDy: -0.1 - rise * 0.12,
    face: 'open',
    tailKind: 'run',
    tailSway: Math.sin(ph + 0.6) * 1.0,
    legs: {
      fh: gaitLeg(frame, 0, RUN_GAIT, 2.05, 2.35, 1.05),
      ff: gaitLeg(frame, 4, RUN_GAIT, 2.1, 2.45, 1.05),
      nh: gaitLeg(frame, 1, RUN_GAIT, 2.45, 2.6, 1.1),
      nf: gaitLeg(frame, 5, RUN_GAIT, 2.45, 2.65, 1.0),
    },
  });
}

function poseInteract(style, frame) {
  const sniff = frame === 1;
  return renderSideStand(style, {
    headDx: sniff ? 1.05 : 0.35,
    headDy: sniff ? 0.55 : 0.05,
    bodyDx: sniff ? 0.22 : 0,
    face: sniff ? 'happy' : 'open',
    tailKind: 'interact',
    tailSway: sniff ? 0.9 : -0.3,
    legs: sniff ? { nf: { dx: 0.3, lift: 0.25 } } : {},
  });
}

function poseEat(style, frame) {
  const bob = frame === 1 ? 0.55 : 0;
  return renderSideStand(style, {
    squash: 0.97,
    bodyDy: 0.5,
    headDx: 1.15 + bob * 0.25,
    headDy: 8.4 + bob * 0.75,
    face: frame === 1 ? 'lick' : 'open',
    tailKind: 'eat',
    tailSway: frame ? 0.7 : -0.5,
    legs: { nf: { dx: 0.3 }, ff: { dx: 0.2 } },
  });
}

function poseJump(style, frame) {
  if (frame === 1) {
    return renderSideStand(style, {
      stretch: 1.06, squash: 0.86, bodyDy: -0.25,
      headDx: 0.85, headDy: -0.2,
      face: 'open', tailKind: 'jump', tailSway: 0.6,
      legs: {
        nf: { dx: 1.7, lift: 2.1 }, ff: { dx: 1.2, lift: 2.0 },
        nh: { dx: -1.4, lift: 1.6 }, fh: { dx: -1.6, lift: 1.6 },
      },
    });
  }
  return renderSideStand(style, {
    stretch: 1.03, squash: 0.95, bodyDy: 0.35,
    headDx: 0.35, headDy: 0.2,
    face: 'open', tailKind: 'jump', tailSway: -0.3,
    legs: {
      nf: { dx: -0.6, lift: 0.3 }, ff: { dx: -0.8, lift: 0.3 },
      nh: { dx: -0.7, lift: 0.2 }, fh: { dx: -0.5, lift: 0.3 },
    },
  });
}

/* ---- Sitting family (sit / groom) ---- */
function renderSideSit(style, o = {}) {
  const g = new Grid();
  const bRx = style.bRx, bRy = style.bRy;
  const breath = o.breath || 0;
  const shapes = [
    { cx: 10.7, cy: 21.7 + breath * 0.12, rx: bRx * 0.84, ry: bRy * 0.90 + breath * 0.22 },
    { cx: 14.2, cy: 18.0, rx: bRx * 0.66, ry: bRy * 1.06 + breath * 0.2 },
    { cx: 16.5, cy: 19.0, rx: bRx * 0.46, ry: bRy * 0.84 },
  ];
  const coatEl = { cx: 13.5, cy: 19.7, rx: bRx * 1.05, ry: bRy * 1.42 };
  const bodyRef = { cx: 13.2, cy: 19.6, rx: bRx * 0.95, ry: bRy * 1.32 };
  const head = {
    cx: 18.8 + (o.headDx || 0), cy: 11.8 + (o.headDy || 0),
    rx: style.hRx * 0.98, ry: style.hRy * 0.94,
  };
  // tail wrapped around the paws
  const tailPts = o.tail === false ? null : sideTailWrapped(style, 6.6, 24.9, o.tailKind || 'sit', o.tailSway || 0);
  // far legs
  drawSideLeg(g, style, 14.0, 21.6, 26.9, { far: true, width: 2.1 });
  drawSideLeg(g, style, 7.0, 24.6, 27.2, { far: true, width: 2.5 });
  paintBodyCluster(g, style, shapes, coatEl, 'side', { hi: { dx: -0.02, dy: -0.62, rx: 0.42, ry: 0.16 } });
  // near hind paw + near front leg
  drawSideLeg(g, style, 9.2, 24.7, 27.2, { width: 2.7 });
  if (!o.raisedArm) drawSideLeg(g, style, 16.2, 21.4, 27.0, { width: 2.25 });
  if (tailPts) drawTailOn(g, style, tailPts);
  paintHead(g, style, head, 'side');
  return sideFinish(g, style, {
    body: bodyRef, head, curl: true, face: o.face,
    preOutline: o.preOutline ? g2 => o.preOutline(g2, { head }) : null,
    post: o.post,
  });
}

function poseSit(style, frame) {
  return renderSideSit(style, {
    breath: frame === 1 ? 0.9 : 0,
    headDy: frame === 1 ? -0.1 : 0,
    face: frame === 3 ? 'closed' : 'open',
    tailSway: [0, 0.7, 0.2, -0.7][frame] * 0.4,
  });
}

function poseGroom(style, frame) {
  const lick = frame === 1 || frame === 2;
  const raised = frame !== 3;
  const headDx = lick ? 0.12 : 0, headDy = lick ? 0.34 : 0;
  const target = [
    [20.9, 15.6], [21.8, 16.5], [21.5, 16.0], null,
  ][frame];
  const arm = raised ? g => {
    const pts = [[17.0, 20.6], [19.4, 18.9], target];
    drawLimb(g, style, pts, 1.12, {});
    // tiny pink pad
    pixelSafe(g, target[0] - 0.4, target[1] + 0.9, '#efa5a8');
  } : null;
  const face = frame === 3 ? 'open' : (lick ? 'lick' : 'happy');
  return renderSideSit(style, {
    headDx, headDy, face, raisedArm: raised,
    preOutline: arm, tailSway: 0.25,
  });
}

/* ---- Play (batting) ---- */
function posePlay(style, frame) {
  const wig = [0, 0.26, 0, -0.26][frame];
  const batX = [24.6, 25.8, 25.1, 24.2][frame];
  const batY = [17.8, 16.9, 17.5, 18.0][frame];
  return renderSideStand(style, {
    stretch: 0.98, squash: 0.92,
    bodyDy: 0.55 + wig * 0.28,
    headDx: 0.45 + wig * 0.32,
    headDy: 1.2 + wig * 0.42,
    face: frame === 1 ? 'happy' : 'open',
    tailKind: 'play',
    tailSway: Math.sin(frame / 4 * TAU + 0.5) * 0.9,
    legs: { nf: { hidden: true } },
    preOutline: (g, { geo }) => {
      const shoulder = [geo.cx + geo.rx * 0.46, geo.cy + geo.ry * 0.02];
      drawLimb(g, style, [shoulder, [(shoulder[0] + batX) / 2, batY + 1.4], [batX, batY]], 1.18, { claws: frame === 1 });
    },
  });
}

/* ---- Stretch (play bow) ---- */
function poseStretch(style, frame) {
  const deep = frame === 1;
  const g = new Grid();
  const p = style.pal, bRx = style.bRx, bRy = style.bRy;
  const shapes = [
    { cx: 9.7, cy: deep ? 18.2 : 18.6, rx: bRx * 0.74, ry: bRy * 0.90 },
    { cx: 13.8 + (deep ? -0.1 : 0), cy: deep ? 20.3 : 19.9, rx: bRx * 0.88, ry: bRy * 0.78 },
    { cx: 17.7, cy: deep ? 22.2 : 21.7, rx: bRx * 0.58, ry: bRy * 0.58 },
  ];
  const coatEl = { cx: 13.4, cy: deep ? 20.2 : 19.8, rx: bRx * 1.16, ry: bRy * 1.02 };
  const bodyRef = { cx: 13.8, cy: deep ? 20.4 : 20.0, rx: bRx * 1.0, ry: bRy * 0.95 };
  const head = {
    cx: (deep ? 22.9 : 22.5), cy: deep ? 21.9 : 21.2,
    rx: style.hRx * 0.97, ry: style.hRy * 0.93,
  };
  // tail held high
  drawTailOn(g, style, sideTailStanding(style, { cx: 9.7, cy: 19.2, rx: bRx * 0.72, ry: bRy * 0.88 }, 'play', deep ? 0.6 : -0.2));
  // rear legs
  drawSideLeg(g, style, 7.3, 20.0, SIDE_GROUND, { far: true, width: 2.35 });
  drawSideLeg(g, style, 9.8, 19.6, SIDE_GROUND, { width: 2.6 });
  // bridge
  paintBodyCluster(g, style, shapes, coatEl, 'side', { hi: { dx: -0.04, dy: -0.52, rx: 0.46, ry: 0.16 } });
  // front legs stretched forward under the chin
  const pawY = SIDE_GROUND + (deep ? 0.2 : 0.0);
  drawLimb(g, style, [[16.8, deep ? 23.2 : 22.8], [19.6, 25.2], [22.8, pawY - 0.3]], 1.05, { color: p.shade, pawColor: p.shade });
  if (!deep) drawSideLeg(g, style, 12.4, 22.2, SIDE_GROUND, { far: true, width: 2.0 });
  paintHead(g, style, head, 'side');
  // near front leg over the top
  drawLimb(g, style, [[18.3, deep ? 23.0 : 22.6], [21.4, 25.2], [25.0, pawY - 0.4]], 1.1, {});
  return sideFinish(g, style, {
    body: bodyRef, head, curl: false, face: deep ? 'happy' : 'closed',
    preOutline: null,
  });
}

/* ---- Scratch (rearing at the post) ---- */
function poseScratch(style, frame) {
  const g = new Grid();
  const p = style.pal, bRx = style.bRx, bRy = style.bRy;
  const reachT = [2.2, 1.1, -0.5, 0.4][frame];
  const reachB = [-0.5, 0.4, 2.2, 1.1][frame];
  const shapes = [
    { cx: 11.9, cy: 21.8, rx: bRx * 0.64, ry: bRy * 0.92 },
    { cx: 14.9, cy: 17.7, rx: bRx * 0.52, ry: bRy * 1.04 },
    { cx: 16.9, cy: 15.9, rx: bRx * 0.36, ry: bRy * 0.72 },
  ];
  const coatEl = { cx: 13.7, cy: 18.6, rx: bRx * 0.95, ry: bRy * 1.34 };
  const bodyRef = { cx: 13.2, cy: 18.9, rx: bRx * 0.82, ry: bRy * 1.28 };
  const head = { cx: 19.5, cy: 11.4, rx: style.hRx * 0.97, ry: style.hRy * 0.93 };
  drawTailOn(g, style, sideTailStanding(style, { cx: 13.2, cy: 19.7, rx: bRx * 0.92, ry: bRy * 0.92 }, 'scratch', Math.sin(frame / 4 * TAU) * 0.8));
  // far arm reaching the post (behind body)
  const farTarget = [21.2 + reachB, 18.2];
  drawLimb(g, style, [[15.6, 17.0], [18.4, 17.8], farTarget], 1.05, { color: p.shade, pawColor: p.shade, claws: reachB > 1.4 });
  // hind legs planted
  drawSideLeg(g, style, 8.4, 22.6, SIDE_GROUND, { far: true, width: 2.45 });
  drawSideLeg(g, style, 10.9, 22.4, SIDE_GROUND, { width: 2.7 });
  paintBodyCluster(g, style, shapes, coatEl, 'side', { hi: { dx: 0.0, dy: -0.62, rx: 0.38, ry: 0.16 } });
  paintHead(g, style, head, 'side');
  const nearTarget = [21.6 + reachT, 14.9];
  const nearClaws = reachT > 1.4;
  return sideFinish(g, style, {
    body: bodyRef, head, curl: true, face: 'open',
    preOutline: g2 => {
      drawLimb(g2, style, [[17.4, 15.6], [19.8, 15.2], nearTarget], 1.1, { claws: nearClaws });
    },
    post: g2 => {
      if (nearClaws) { g2.set(Math.round(nearTarget[0] + 1.5), Math.round(nearTarget[1] - 0.6), '#fff6e2'); }
    },
  });
}

/* ---- Sleep (curled up, side) ---- */
function poseSleep(style, frame) {
  const g = new Grid();
  const p = style.pal, bRx = style.bRx, bRy = style.bRy;
  const breath = frame === 1 ? 0.32 : 0;
  const rx = bRx * 1.16, ry = bRy * 0.86 + breath;
  const shapes = [
    { cx: 13.2, cy: 21.5, rx: rx * 0.92, ry: ry },
    { cx: 8.9, cy: 22.0, rx: rx * 0.48, ry: ry * 0.90 },
  ];
  const coatEl = { cx: 12.6, cy: 21.4, rx: rx * 0.98, ry: ry * 1.05 };
  const bodyRef = { cx: 12.6, cy: 21.3, rx: rx * 0.92, ry: ry * 0.96 };
  const head = {
    cx: 22.2, cy: 21.2 + (frame === 1 ? 0.16 : 0),
    rx: style.hRx * 0.94, ry: style.hRy * 0.90,
  };
  paintBodyCluster(g, style, shapes, coatEl, 'side', { hi: { dx: -0.02, dy: -0.58, rx: 0.48, ry: 0.18 } });
  // tucked front paws under the chin
  g.ellipse(20.9, 25.6, 2.1, 1.3, p.paw);
  g.ellipse(18.0, 25.9, 2.0, 1.25, p.paw);
  pixelSafe(g, 22.2, 26.1, p.shade); pixelSafe(g, 19.2, 26.4, p.shade);
  // tail wrapped in front
  drawTailOn(g, style, sideTailWrapped(style, 7.6, 23.8, 'sleep', 0));
  paintHead(g, style, head, 'side');
  return sideFinish(g, style, {
    body: bodyRef, head, curl: true, face: 'sleep',
  });
}

/* ================================================================== */
/*  Upright primitives (front / back views)                            */
/* ================================================================== */
const UP_GROUND = 28.15;

function drawUpLeg(g, style, x, topY, footY, opts = {}) {
  const p = style.pal, far = !!opts.far;
  const w = opts.width || 2.4;
  const lx = x + (opts.dx || 0);
  const foot = footY - (opts.lift || 0);
  const col = far ? mixHex(p.shade, p.outline, 0.06) : p.base;
  const pc = far ? mixHex(p.paw, p.shade, 0.30) : p.paw;
  const len = Math.max(2.0, foot - topY);
  g.ellipse(lx, topY + len * 0.5, w * 0.46, len * 0.5 + 0.7, col);
  // small rounded paw with a hint of toes
  g.ellipse(lx, foot, w * 0.62, 1.14, pc);
  if (!far) {
    const sx = Math.round(lx - w * 0.42);
    for (let y = Math.round(topY + 1); y <= Math.round(foot - 0.4); y++) {
      if (sx < 0 || y < 0 || sx >= SIZE || y >= SIZE) continue;
      const i = y * SIZE + sx;
      if (g.mask[i] && g.col[i] !== p.outline) g.col[i] = p.shade;
    }
    if (opts.toe !== false) pixelSafe(g, Math.round(lx + w * 0.32), Math.round(foot + 0.3), p.shade);
  }
  return lx;
}

function uprightFinish(g, style, o) {
  const p = style.pal;
  if (style.fluff > 0) addUprightFluff(g, style, o.view, { body: o.body, head: o.head });
  if (style.hairless) addUprightHairless(g, style, { body: o.body, head: o.head });
  if (o.preOutline) o.preOutline(g);
  g.outline(p.outline);
  if (o.view === 'front') {
    drawFrontInnerEars(g, style, o.head);
    if (o.face) drawFrontFace(g, style, o.head, o.face);
    drawFrontWhiskers(g, style, o.head);
  }
  return g;
}

/**
 * Upright cat seen from the front (walking towards the viewer) or from behind.
 * o.legs = front legs (visible in front view; peeking at the sides from behind)
 * o.hind = hind legs (outer pair in front view, main pair in back view)
 */
function renderUpright(style, view, o = {}) {
  const g = new Grid(), p = style.pal;
  const sit = !!o.sit;
  const bRx = style.bRx * (o.stretch || 1);
  const bRy = style.bRy * (o.squash || 1) * (o.bulk || 1);
  const cx = 16.05 + (o.bodyDx || 0);
  const cy = (sit ? 19.95 : 19.35) + (o.bodyDy || 0);
  let shapes, coatEl;
  if (sit) {
    shapes = [
      { cx: cx - bRx * 0.48, cy: cy + bRy * 0.46, rx: bRx * 0.62, ry: bRy * 0.72 },
      { cx: cx + bRx * 0.48, cy: cy + bRy * 0.46, rx: bRx * 0.62, ry: bRy * 0.72 },
      { cx, cy: cy + bRy * 0.02, rx: bRx * 0.80, ry: bRy * 1.02 },
    ];
    coatEl = { cx, cy, rx: bRx * 0.98, ry: bRy * 1.18 };
  } else {
    shapes = [
      { cx: cx - bRx * 0.38, cy: cy + bRy * 0.04, rx: bRx * 0.68, ry: bRy * 0.96 },
      { cx: cx + bRx * 0.38, cy: cy + bRy * 0.04, rx: bRx * 0.68, ry: bRy * 0.96 },
      { cx, cy: cy - bRy * 0.04, rx: bRx * 0.84, ry: bRy * 1.0 },
    ];
    coatEl = { cx, cy, rx: bRx * 0.98, ry: bRy * 1.05 };
  }
  const bodyRef = { cx, cy, rx: bRx * 0.88, ry: bRy * 0.98 };
  const head = {
    cx: cx + (o.headDx || 0),
    cy: (sit ? 11.15 : 11.05) + (o.headDy || 0),
    rx: style.hRx * 0.99, ry: style.hRy * 0.93,
  };
  const side = o.tailSide || style.genome.tailDir || 1;
  const legSpec = k => (o.legs && o.legs[k]) || {};
  const hindSpec = k => (o.hind && o.hind[k]) || {};

  // front view: tail peeks out from behind the body
  if (view === 'front' && o.tail !== false) {
    drawTailOn(g, style, uprightTailPts(style, cx + side * bRx * 0.40, cy + bRy * 0.58, side, o.tailKind || 'idle', o.tailSway || 0));
  }
  // back view: front legs peek at the outer sides, behind the torso
  if (view === 'back') {
    for (const s of [-1, 1]) {
      const st = legSpec(s < 0 ? 'L' : 'R');
      if (st.hidden) continue;
      drawUpLeg(g, style, cx + s * bRx * 0.78, cy + bRy * 0.18, UP_GROUND, { far: true, width: 2.3, dx: st.dx || 0, lift: st.lift || 0 });
    }
  }
  // front view: outer hind legs are drawn after the torso so both pairs stay readable

  paintBodyCluster(g, style, shapes, coatEl, view, { hi: { dx: -0.04, dy: -0.58, rx: 0.5, ry: 0.17 } });

  // back view: tail rises over the rump
  if (view === 'back' && o.tail !== false) {
    const rootY = cy + bRy * (sit ? 0.48 : 0.36);
    drawTailOn(g, style, uprightTailPts(style, cx, rootY, side, o.tailKind || 'idle', o.tailSway || 0));
  }

  if (view === 'front') {
    if (sit) {
      // haunch paws peeking on both sides
      for (const s of [-1, 1]) {
        const st = hindSpec(s < 0 ? 'L' : 'R');
        if (st.hidden) continue;
        const px = cx + s * bRx * 0.84 + (st.dx || 0), py = UP_GROUND - 0.75 - (st.lift || 0);
        g.ellipse(px, py, 2.85, 1.45, p.shade);
        g.ellipse(px - 0.15, py - 0.18, 2.5, 1.2, p.paw);
        pixelSafe(g, px + s * 1.2, py + 0.5, p.shade);
      }
      // front legs
      for (const s of [-1, 1]) {
        const k = s < 0 ? 'L' : 'R', st = legSpec(k);
        if (st.hidden) continue;
        drawUpLeg(g, style, cx + s * bRx * 0.36, cy + bRy * 0.06, UP_GROUND, { width: 2.55, dx: st.dx || 0, lift: st.lift || 0 });
      }
    } else {
      // outer hind legs
      for (const s of [-1, 1]) {
        const st = hindSpec(s < 0 ? 'L' : 'R');
        if (st.hidden) continue;
        drawUpLeg(g, style, cx + s * bRx * 0.82, cy + bRy * 0.28, UP_GROUND, { width: 2.45, dx: st.dx || 0, lift: st.lift || 0 });
      }
      // front legs
      for (const s of [-1, 1]) {
        const st = legSpec(s < 0 ? 'L' : 'R');
        if (st.hidden) continue;
        drawUpLeg(g, style, cx + s * bRx * 0.36, cy + bRy * 0.16, UP_GROUND, { width: 2.4, dx: st.dx || 0, lift: st.lift || 0 });
      }
    }
  } else {
    if (sit) {
      for (const s of [-1, 1]) {
        const st = hindSpec(s < 0 ? 'L' : 'R');
        if (st.hidden) continue;
        const px = cx + s * bRx * 0.84 + (st.dx || 0), py = UP_GROUND - 0.75 - (st.lift || 0);
        g.ellipse(px, py, 2.85, 1.45, p.shade);
        g.ellipse(px - 0.15, py - 0.18, 2.5, 1.2, p.paw);
        pixelSafe(g, px + s * 1.2, py + 0.5, p.shade);
      }
    } else {
      for (const s of [-1, 1]) {
        const st = hindSpec(s < 0 ? 'L' : 'R');
        if (st.hidden) continue;
        drawUpLeg(g, style, cx + s * bRx * 0.36, cy + bRy * 0.10, UP_GROUND, { width: 2.5, dx: st.dx || 0, lift: st.lift || 0 });
      }
    }
  }

  paintHead(g, style, head, view);
  return uprightFinish(g, style, {
    view, body: bodyRef, head,
    face: view === 'front' ? (o.face || null) : null,
    preOutline: o.preOutline ? g2 => o.preOutline(g2, { head, cx, cy, bRx, bRy }) : null,
  });
}

/* ================================================================== */
/*  Upright poses                                                     */
/* ================================================================== */
function upIdle(style, view, frame) {
  const breath = frame === 1;
  return renderUpright(style, view, {
    squash: breath ? 1.035 : 1,
    headDy: breath ? -0.15 : 0,
    face: view === 'front' ? (frame === 3 ? 'closed' : 'open') : null,
    tailKind: 'idle', tailSway: [0, 0.9, 0.25, -0.9][frame],
  });
}

/** Leg phase map for the upright views so the four paws step in lateral sequence. */
function uprightLegSpecs(view, frame, ground = {}) {
  const lands = view === 'front'
    ? { fL: 9, fR: 3, hL: 6, hR: 0 }
    : { fL: 3, fR: 9, hL: 0, hR: 6 };
  const spec = (land, stride, liftH) => {
    const st = gaitLeg(frame, land, WALK_GAIT, stride, liftH, 0);
    return { dx: st.dx, lift: st.lift };
  };
  return {
    legs: {
      L: spec(lands.fL, ground.frontStride ?? 0.55, ground.frontLift ?? 1.85),
      R: spec(lands.fR, ground.frontStride ?? 0.55, ground.frontLift ?? 1.85),
    },
    hind: {
      L: spec(lands.hL, (ground.hindStride ?? 0.50) * 0.85, ground.hindLift ?? 1.75),
      R: spec(lands.hR, (ground.hindStride ?? 0.50) * 0.85, ground.hindLift ?? 1.75),
    },
  };
}

function upWalk(style, view, frame) {
  const ph = frame / WALK_GAIT.dx.length * TAU;
  const bob = Math.cos(ph * 2 + 0.9) * 0.22 - 0.08;
  const sway = Math.sin(ph) * 0.3;
  const legs = uprightLegSpecs(view, frame);
  return renderUpright(style, view, {
    stretch: 1 + Math.sin(ph * 2 + 0.2) * 0.012,
    bodyDx: sway,
    bodyDy: bob,
    headDx: -sway * 0.55 + 0.04,
    headDy: -bob * 0.6 - 0.04,
    face: view === 'front' ? 'open' : null,
    tailKind: 'idle', tailSway: Math.sin(ph + 0.5) * 0.85,
    legs: legs.legs, hind: legs.hind,
  });
}

function upRun(style, view, frame) {
  const ph = frame / 8 * TAU;
  const rise = Math.sin(ph);
  const sway = Math.sin(ph + 0.4) * 0.3;
  // Bounding gallop: front pair reaches, then the hind pair pushes off.
  const front = f => { const s = gaitLeg(frame, f, RUN_GAIT, 0.8, 2.4, 0); return { dx: s.dx, lift: s.lift }; };
  const hind = f => { const s = gaitLeg(frame, f, RUN_GAIT, 0.7, 2.3, 0); return { dx: s.dx, lift: s.lift }; };
  return renderUpright(style, view, {
    stretch: 1.02 + 0.04 * rise,
    squash: 0.93 - 0.05 * rise,
    bodyDx: sway,
    bodyDy: -0.25 - 0.5 * rise,
    headDx: -sway * 0.5 + 0.2 * rise,
    headDy: -0.15 - 0.2 * rise,
    face: view === 'front' ? 'open' : null,
    tailKind: 'run', tailSway: Math.sin(ph + 0.6) * 1.0,
    legs: { L: front(0), R: front(1) },
    hind: { L: hind(4), R: hind(5) },
  });
}

function upSit(style, view, frame) {
  return renderUpright(style, view, {
    sit: true, bulk: 1.02,
    bodyDy: frame === 1 ? -0.08 : 0,
    headDy: frame === 1 ? -0.12 : 0,
    face: view === 'front' ? (frame === 3 ? 'closed' : 'open') : null,
    tailKind: 'sit', tailSway: [0, 0.5, 0.15, -0.5][frame] * 0.5,
  });
}

function upGroom(style, view, frame) {
  const raised = frame !== 3;
  const lick = frame === 1 || frame === 2;
  const wig = [0, 0.35, -0.2, 0][frame];
  const shoulder = [16.05 - style.bRx * 0.36, 19.95 + style.bRy * 0.1 - 1.0];
  const target = view === 'front'
    ? [15.0 - style.bRx * 0.18 + wig, 13.2 - Math.abs(wig) * 0.6]
    : [16.05 - style.bRx * 0.72 + wig, 11.2 + Math.abs(wig) * 0.4];
  return renderUpright(style, view, {
    sit: true, bulk: 1.02,
    headDx: lick ? -0.2 : 0, headDy: lick ? 0.3 : 0,
    face: view === 'front' ? (frame === 3 ? 'open' : lick ? 'lick' : 'happy') : null,
    tailKind: 'sit', tailSway: 0.25,
    legs: { L: { hidden: raised } },
    preOutline: raised ? g => {
      drawLimb(g, style, [shoulder, [shoulder[0] - 0.8, 16.4], target], 1.1, {});
      pixelSafe(g, target[0] + 0.1, target[1] - 0.2, '#ef9c9f');
    } : null,
  });
}

function upPlay(style, view, frame) {
  const wig = [0, 0.28, 0, -0.28][frame];
  const bat = [[-1.2, -1.1], [-0.3, -2.0], [0.7, -1.5], [1.1, -0.6]][frame];
  const shoulder = [15.4, 19.25];
  const target = [shoulder[0] - 2.6 + bat[0] + wig, shoulder[1] - 0.8 + bat[1]];
  return renderUpright(style, view, {
    stretch: 0.98, squash: 0.92,
    bodyDy: 0.55 + wig * 0.25,
    headDx: 0.25 + wig * 0.4, headDy: 1.1 + wig * 0.35,
    face: view === 'front' ? (frame === 1 ? 'happy' : 'open') : null,
    tailKind: 'play', tailSway: Math.sin(frame / 4 * TAU + 0.5) * 1.0,
    legs: { L: { hidden: true } },
    preOutline: g => {
      const sh = [shoulder[0], shoulder[1] + 0.55 + wig * 0.25];
      drawLimb(g, style, [sh, [(sh[0] + target[0]) / 2 - 0.5, sh[1] - 1.0], target], 1.18, { claws: frame === 1 });
    },
  });
}

function upJump(style, view, frame) {
  if (frame === 1) {
    return renderUpright(style, view, {
      stretch: 1.05, squash: 0.88, bodyDy: -0.85, headDy: -0.25,
      face: view === 'front' ? 'open' : null,
      tailKind: 'jump', tailSway: 0.6,
      legs: { L: { lift: 2.0, dx: 0.4 }, R: { lift: 1.8, dx: -0.4 } },
      hind: { L: { lift: 1.9 }, R: { lift: 1.9 } },
    });
  }
  return renderUpright(style, view, {
    stretch: 0.99, squash: 0.95, bodyDy: 0.32, headDy: 0.15,
    face: view === 'front' ? 'open' : null,
    tailKind: 'jump', tailSway: -0.3,
    legs: { L: { lift: 0.2 }, R: { lift: 0.2 } },
    hind: { L: { lift: 0.2 }, R: { lift: 0.2 } },
  });
}

function upStretch(style, view, frame) {
  const deep = frame === 1;
  if (view === 'front') {
    return renderUpright(style, view, {
      stretch: 1.04, squash: deep ? 0.80 : 0.86,
      bodyDy: deep ? 1.5 : 1.0, headDy: deep ? 3.4 : 2.6,
      face: deep ? 'happy' : 'closed',
      tailKind: 'play', tailSway: deep ? 0.6 : -0.2,
      legs: { L: { dx: -1.2 }, R: { dx: 1.2 } },
      hind: { L: { dx: -0.6 }, R: { dx: 0.6 } },
    });
  }
  return renderUpright(style, view, {
    stretch: 1.02, squash: deep ? 0.86 : 0.92,
    bodyDy: deep ? 0.2 : -0.2, headDx: 0.2, headDy: deep ? 4.0 : 3.3,
    face: null, tailKind: 'play', tailSway: deep ? 0.6 : -0.2,
    legs: { L: { dx: -0.6, lift: 0.2 }, R: { dx: 0.6, lift: 0.2 } },
    hind: { L: { dx: -0.5 }, R: { dx: 0.5 } },
  });
}

function upInteract(style, view, frame) {
  const sniff = frame === 1;
  return renderUpright(style, view, {
    bodyDy: sniff ? 0.25 : 0,
    headDx: sniff ? 0.35 : 0, headDy: sniff ? 0.55 : 0.05,
    face: view === 'front' ? (sniff ? 'happy' : 'open') : null,
    tailKind: 'interact', tailSway: sniff ? 0.9 : -0.3,
    legs: sniff ? { L: { lift: 0.25, dx: 0.3 } } : {},
  });
}

function upEat(style, view, frame) {
  const bob = frame === 1 ? 0.55 : 0;
  return renderUpright(style, view, {
    squash: 0.97, bodyDy: 0.55, headDx: 0.25, headDy: 7.25 + bob * 0.75,
    face: view === 'front' ? (frame === 1 ? 'lick' : 'open') : null,
    tailKind: 'eat', tailSway: frame ? 0.7 : -0.5,
    legs: { L: { dx: 0.2 }, R: { dx: 0.2 } },
  });
}

function upScratch(style, view, frame) {
  const leftHi = [3.4, 2.2, 1.0, 1.6][frame];
  const rightHi = [1.0, 1.6, 3.4, 2.2][frame];
  const arm = (side, hi) => g => {
    const sx = 16.05 + side * style.bRx * 0.42, sy = 19.55;
    const tx = sx + side * (0.7 + hi * 0.35), ty = sy - 1.4 - hi * 1.55;
    const pts = [[sx, sy], [sx + side * (0.9 + hi * 0.3), sy - 0.8 - hi * 0.75], [tx, ty]];
    drawLimb(g, style, pts, 1.12, { claws: hi > 2.8 });
  };
  return renderUpright(style, view, {
    stretch: 0.98, squash: 1.02,
    bodyDy: frame % 2 === 1 ? -0.22 : 0.08,
    headDx: frame % 2 === 1 ? 0.25 : 0, headDy: frame % 2 === 1 ? -0.15 : 0.1,
    face: view === 'front' ? (frame === 1 ? 'happy' : 'open') : null,
    tailKind: 'scratch', tailSway: Math.sin(frame / 4 * TAU) * 0.8,
    legs: { L: { hidden: true }, R: { hidden: true } },
    preOutline: g => { arm(-1, leftHi)(g); arm(1, rightHi)(g); },
  });
}

/* ================================================================== */
/*  Sprite sets                                                       */
/* ================================================================== */
const POSE_SPECS = {
  idle: { side: poseIdle, up: upIdle, frames: 4 },
  walk: { side: poseWalk, up: upWalk, frames: 12 },
  run: { side: poseRun, up: upRun, frames: 8 },
  sit: { side: poseSit, up: upSit, frames: 4 },
  play: { side: posePlay, up: upPlay, frames: 4 },
  jump: { side: poseJump, up: upJump, frames: 2 },
  groom: { side: poseGroom, up: upGroom, frames: 4 },
  stretch: { side: poseStretch, up: upStretch, frames: 2 },
  interact: { side: poseInteract, up: upInteract, frames: 2 },
  eat: { side: poseEat, up: upEat, frames: 2 },
  scratch: { side: poseScratch, up: upScratch, frames: 4 },
};

/** Frames are indexed by DIR: [right, down/front, left, up/back]. */
function buildPoseFrames(style, name) {
  const spec = POSE_SPECS[name];
  const out = [];
  for (let f = 0; f < spec.frames; f++) {
    const side = spec.side(style, f);
    const right = side.toCanvas(false), left = side.toCanvas(true);
    const front = spec.up(style, 'front', f).toCanvas(false);
    const back = spec.up(style, 'back', f).toCanvas(false);
    out.push([right, front, left, back]);
  }
  return out;
}

/** Build every animation set for a genome. */
export function buildCatSprites(genome) {
  const style = styleFor(genome);
  const set = {};
  for (const name of Object.keys(POSE_SPECS)) set[name] = buildPoseFrames(style, name);
  const sleepGrids = [poseSleep(style, 0), poseSleep(style, 1)];
  set.sleep = sleepGrids.map(g => g.toCanvas(false));
  set.sleepLeft = sleepGrids.map(g => g.toCanvas(true));
  set.style = style; set.breed = style.breed; set.coat = style.coat; set.genome = genome;
  return set;
}

/** Lightweight sit frames for the cat cards / coat catalogue cards. */
export function buildCatPreview(genome, dir = 1) {
  const style = styleFor(genome);
  const frames = [];
  for (let f = 0; f < 4; f++) {
    if (dir === 1) frames.push(upSit(style, 'front', f).toCanvas(false));
    else if (dir === 3) frames.push(upSit(style, 'back', f).toCanvas(false));
    else frames.push(poseSit(style, f).toCanvas(dir === 2));
  }
  return { sit: frames, style };
}

/* ================================================================== */
/*  Directions, shadow, hidden peek                                   */
/* ================================================================== */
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

/** A little face peeking out from under the sofa. Draw inside a clipped region. */
export function drawHiddenPeek(ctx2, genome, animT) {
  const style = styleFor(genome), pal = style.pal;
  const cx = 107.8, cy = 188;
  const px = (x, y, c) => { ctx2.fillStyle = c; ctx2.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const ell = (ex, ey, rx, ry, col, clipHead = false) => {
    const x0 = Math.floor(ex - rx) - 1, x1 = Math.ceil(ex + rx) + 1, y0 = Math.floor(ey - ry) - 1, y1 = Math.ceil(ey + ry) + 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - ex) / rx, dy = (y + 0.5 - ey) / ry;
      if (dx * dx + dy * dy > 1) continue;
      if (clipHead) {
        const hx = (x + 0.5 - (cx + 1.0)) / 6.4, hy = (y + 0.5 - cy) / 5.5;
        if (hx * hx + hy * hy > 1) continue;
      }
      px(x, y, col);
    }
  };
  // ground shadow
  ctx2.fillStyle = 'rgba(22,15,10,.28)'; ctx2.fillRect(108, 195, 8, 2);
  // little ear tips peeking from under the sofa
  const earCol = pal.pattern === 'colorpoint' ? pal.mark : pal.base;
  const earRows = [[181, 108, 111], [182, 108, 112], [183, 109, 111], [194, 108, 111], [193, 108, 112], [192, 109, 111]];
  for (const [y, x0, x1] of earRows) { ctx2.fillStyle = pal.outline; ctx2.fillRect(x0, y, x1 - x0 + 2, 1); ctx2.fillStyle = earCol; ctx2.fillRect(x0 + 1, y, Math.max(1, x1 - x0), 1); }
  // head silhouette
  ell(cx + 1.4, cy, 7.7, 6.8, pal.outline);
  ell(cx + 1.2, cy, 6.7, 5.8, pal.shade);
  ell(cx + 1.0, cy - 0.5, 6.0, 5.1, pal.base);
  ell(cx + 0.2, cy - 2.2, 3.3, 1.8, pal.light, true);
  // coat pattern on the peeking face
  switch (pal.pattern) {
    case 'colorpoint':
      ell(cx + 3.0, cy, 3.7, 4.1, pal.mark, true); ell(cx + 4.4, cy, 2.0, 2.7, pal.markDark, true); break;
    case 'bicolor':
      ell(cx + 3.2, cy, 3.3, 3.4, pal.patch, true); break;
    case 'calico':
      ell(cx + 0.4, cy - 2.7, 2.4, 1.7, pal.second, true); ell(cx + 2.0, cy + 3.0, 1.9, 1.3, pal.mark, true); break;
    case 'tortie':
      ell(cx + 0.6, cy - 2.0, 2.1, 1.5, pal.mark, true); ell(cx + 3.0, cy + 2.8, 1.7, 1.3, pal.second, true); break;
    case 'tabby':
      for (const dy of [-2.7, 0.1, 2.9]) ell(cx + 1.2, cy + dy, 2.6, 0.55, pal.mark, true); break;
    case 'spotted':
      ell(cx + 1.2, cy - 2.3, 1.3, 1.1, pal.mark, true); ell(cx + 3.4, cy + 2.3, 1.3, 1.1, pal.mark, true); break;
    default: break;
  }
  // eyes
  const blink = Math.sin(animT * 1.7 + (genome.seed || 0) * 0.7) > 0.955;
  if (blink) {
    ctx2.fillStyle = pal.eyeDark; ctx2.fillRect(110, 185, 3, 1); ctx2.fillRect(110, 190, 3, 1);
  } else {
    ctx2.fillStyle = pal.eye; ctx2.fillRect(110, 184, 2, 2); ctx2.fillStyle = pal.eye2; ctx2.fillRect(110, 190, 2, 2);
    ctx2.fillStyle = pal.eyeDark; ctx2.fillRect(111, 185, 1, 1); ctx2.fillRect(111, 191, 1, 1);
    ctx2.fillStyle = '#fffdf5'; ctx2.fillRect(110, 184, 1, 1); ctx2.fillRect(110, 190, 1, 1);
  }
  // nose + whiskers
  ctx2.fillStyle = pal.nose; ctx2.fillRect(113, 187, 2, 2);
  ctx2.fillStyle = pal.whisker; ctx2.fillRect(115, 186, 2, 1); ctx2.fillRect(115, 190, 2, 1);
}
