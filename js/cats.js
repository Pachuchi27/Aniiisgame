// Procedural top-down pixel cats: 10 breeds, 16 coat patterns, genetics and animations.
// Every sprite is built from 1px cells on a 32x32 grid, facing right, then rotated for 4 directions.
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

/* ================================================================== */
/*  Coat patterns                                                     */
/* ================================================================== */
function paintCoat(g, style, part, el) {
  const p = style.pal, pattern = p.pattern;
  const { cx, cy, rx, ry } = el;
  const seed = (style.genome.patternSeed + (part === 'head' ? 7919 : 0)) >>> 0;
  const rnd = mulberry32(seed);
  const inside = (px, py, prx, pry, color) => g.ellipseIfInside(px, py, prx, pry, color, cx, cy, rx, ry);
  const parity = style.genome.patternSeed & 1;

  if (pattern === 'solid') {
    const n = part === 'body' ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = 0.22 + rnd() * 0.42;
      inside(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d * 0.8, 0.85 + rnd() * 0.45, 0.65 + rnd() * 0.4, i === 0 ? p.accent : p.light);
    }
    return;
  }

  if (pattern === 'bicolor') {
    if (part === 'body') {
      const side = parity ? 1 : -1;
      // coloured saddle across the back
      inside(cx - rx * 0.04, cy - side * ry * 0.22, rx * 0.90, ry * 0.66, p.base);
      // white flank sweeping along the belly side
      inside(cx + rx * 0.06, cy + side * ry * 0.66, rx * 0.78, ry * 0.48, p.patch);
      // white chest bib
      inside(cx + rx * 0.64, cy + side * ry * 0.06, rx * 0.42, ry * 0.66, p.white);
      // small coloured patch on the white flank
      inside(cx - rx * 0.38, cy + side * ry * 0.54, rx * 0.26, ry * 0.24, p.second);
    } else {
      // white muzzle and blaze, coloured cap on one side
      inside(cx + rx * 0.60, cy, rx * 0.54, ry * 0.64, p.patch);
      inside(cx + rx * 0.36, cy + parity * ry * 0.55, rx * 0.36, ry * 0.32, p.patch);
      inside(cx + rx * 0.92, cy, rx * 0.24, ry * 0.36, p.white);
    }
    return;
  }

  if (pattern === 'calico') {
    const oy = parity ? -1 : 1;
    if (part === 'body') {
      inside(cx - rx * 0.38, cy + oy * ry * 0.34, rx * 0.50, ry * 0.48, p.mark);
      inside(cx - rx * 0.50, cy + oy * ry * 0.52, rx * 0.24, ry * 0.20, p.markLight);
      inside(cx + rx * 0.20, cy - oy * ry * 0.30, rx * 0.46, ry * 0.46, p.second);
      inside(cx - rx * 0.02, cy + oy * ry * 0.64, rx * 0.22, ry * 0.20, p.markDark);
      inside(cx + rx * 0.62, cy - oy * ry * 0.10, rx * 0.26, ry * 0.32, p.second);
    } else {
      inside(cx - rx * 0.42, cy + oy * ry * 0.26, rx * 0.44, ry * 0.42, p.mark);
      inside(cx + rx * 0.22, cy - oy * ry * 0.42, rx * 0.36, ry * 0.32, p.second);
      inside(cx - rx * 0.20, cy + oy * ry * 0.58, rx * 0.22, ry * 0.18, p.markDark);
    }
    return;
  }

  if (pattern === 'tortie') {
    const n = part === 'body' ? 8 : 4;
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.62;
      const px = cx + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d;
      const roll = rnd();
      const col = roll < 0.58 ? p.mark : roll < 0.8 ? p.second : p.markDark;
      inside(px, py, 1.0 + rnd() * 1.15, 0.75 + rnd() * 0.8, col);
    }
    if (part === 'body') inside(cx - rx * 0.05, cy - ry * 0.15, rx * 0.32, ry * 0.28, p.base);
    return;
  }

  if (pattern === 'tabby') {
    if (part === 'body') {
      for (const t of [-0.66, -0.40, -0.14, 0.12, 0.38, 0.62]) {
        const sx = cx + t * rx + (rnd() - 0.5) * 0.5;
        const h = ry * Math.sqrt(Math.max(0.05, 1 - Math.pow((sx - cx) / rx, 2))) * 0.96;
        inside(sx, cy, 0.44, h, p.mark);
      }
      inside(cx - rx * 0.04, cy - ry * 0.20, rx * 0.60, ry * 0.13, p.markLight);
    } else {
      for (const ty of [-0.44, -0.16, 0.12, 0.40]) {
        inside(cx - rx * 0.30, cy + ty * ry, rx * 0.42, 0.60, p.mark);
      }
      inside(cx + rx * 0.14, cy - ry * 0.62, rx * 0.24, 0.60, p.mark);
      inside(cx + rx * 0.14, cy + ry * 0.62, rx * 0.24, 0.60, p.mark);
      inside(cx + rx * 0.06, cy, rx * 0.22, ry * 0.18, p.markLight);
    }
    return;
  }

  if (pattern === 'spotted') {
    if (part === 'body') {
      const spots = [[-0.58, -0.36], [-0.52, 0.34], [-0.30, 0.02], [-0.06, -0.46], [-0.02, 0.42], [0.22, -0.10], [0.26, 0.42], [0.48, -0.38], [0.56, 0.26]];
      for (const [sx, sy] of spots) {
        const px = cx + sx * rx + (rnd() - 0.5) * 0.8, py = cy + sy * ry + (rnd() - 0.5) * 0.6;
        const rr = 1.0 + rnd() * 0.42;
        inside(px, py, rr, rr * 0.85, p.mark);
        inside(px - 0.1, py - 0.08, rr * 0.42, rr * 0.36, p.base);
      }
      inside(cx - rx * 0.08, cy - ry * 0.2, rx * 0.36, ry * 0.16, p.light);
    } else {
      for (const [sx, sy] of [[-0.28, -0.36], [-0.32, 0.36], [-0.02, 0.02], [-0.44, 0.02]]) {
        inside(cx + sx * rx, cy + sy * ry, 1.15 + rnd() * 0.3, 0.9 + rnd() * 0.2, p.mark);
        inside(cx + sx * rx - 0.1, cy + sy * ry - 0.1, 0.45, 0.36, p.base);
      }
    }
    return;
  }

  if (pattern === 'colorpoint') {
    if (part === 'head') {
      inside(cx + rx * 0.66, cy, rx * 0.64, ry * 0.80, p.mark);
      inside(cx + rx * 0.96, cy, rx * 0.36, ry * 0.52, p.markDark);
    } else {
      inside(cx + rx * 0.58, cy, rx * 0.36, ry * 0.56, p.second);
      inside(cx - rx * 0.70, cy, rx * 0.26, ry * 0.48, p.second);
    }
    return;
  }
}

/* ================================================================== */
/*  Ears, paws, tail, fluff                                           */
/* ================================================================== */
// Ear geometry as fractions of the head radii: [along-head, outward]. Mirrored for the lower ear.
const EAR_SHAPES = {
  pointed: { tri: [[-0.34, 0.62], [0.32, 0.76], [0.70, 1.60]], ell: [] },
  small:   { tri: [[-0.30, 0.64], [0.28, 0.74], [0.54, 1.26]], ell: [[0.09, 0.96, 0.36, 0.27]] },
  round:   { tri: [[-0.26, 0.66], [0.28, 0.76], [0.44, 1.34]], ell: [[0.08, 1.04, 0.40, 0.31]] },
  folded:  { tri: [], ell: [[0.10, 0.92, 0.40, 0.26]] },
  large:   { tri: [[-0.40, 0.58], [0.36, 0.74], [0.92, 1.86]], ell: [] },
  tufted:  { tri: [[-0.36, 0.62], [0.34, 0.78], [0.76, 1.68]], ell: [[0.07, 0.98, 0.34, 0.25]], tuft: true },
};
const INNER_EARS = {
  pointed: [[0.20, 0.88], [0.32, 1.02], [0.42, 1.16], [0.28, 1.06]],
  small:   [[0.10, 0.92], [0.22, 1.00], [0.30, 1.06]],
  round:   [[0.08, 1.00], [0.20, 1.08], [0.30, 1.02]],
  folded:  [[0.02, 0.90], [0.16, 0.92], [0.28, 0.88]],
  large:   [[0.22, 0.84], [0.38, 1.04], [0.54, 1.26], [0.68, 1.48]],
  tufted:  [[0.20, 0.90], [0.34, 1.06], [0.46, 1.22], [0.54, 1.34]],
};
const FOLD_LINES = [[0.00, 0.84], [0.14, 0.82], [0.26, 0.84]];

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
function earPoints(style, head, side) {
  const shape = EAR_SHAPES[style.earShape] || EAR_SHAPES.pointed;
  const { cx: hx, cy: hy, rx, ry } = head;
  const tilt = (style.genome.earTilt || 0) * 0.07;
  const ty = side < 0 ? -1 : 1;
  const pts = (shape.tri || []).map(([u, v], i) => [hx + (u + (i === 2 ? tilt : 0)) * rx, hy + ty * v * ry]);
  return { shape, pts, ty };
}
function drawEars(g, style, head) {
  const { cx: hx, rx, ry } = head;
  for (const side of [-1, 1]) {
    const { shape, pts, ty } = earPoints(style, head, side);
    const col = earColorFor(style, side), shade = earShadeFor(style, side);
    if (pts.length === 3) {
      g.triangle(pts[0], pts[1], pts[2], shade);
      const mx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, my = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      const inset = pts.map(([x, y]) => [x + (mx - x) * 0.24 - 0.12, y + (my - y) * 0.24 - 0.28]);
      g.triangle(inset[0], inset[1], inset[2], col);
    }
    for (const [u, v, ru, rv] of shape.ell || []) {
      const ex = hx + u * rx, ey = head.cy + ty * v * ry;
      g.ellipse(ex, ey, ru * rx, rv * ry, shade);
      g.ellipse(ex - 0.15, ey - ty * 0.28, ru * rx * 0.80, rv * ry * 0.74, col);
    }
    if (shape.tuft) {
      const tx = pts[2][0], ty2 = pts[2][1];
      g.set(Math.round(tx - 0.2), Math.round(ty2 + ty * 0.4), style.pal.accent);
      g.set(Math.round(tx + 0.5), Math.round(ty2 + ty * 0.8), style.pal.accent);
      g.set(Math.round(tx + 0.1), Math.round(ty2 + ty * 1.3), style.pal.light);
    }
  }
}
function drawInnerEars(g, style, head) {
  const inner = INNER_EARS[style.earShape] || INNER_EARS.pointed;
  const { cx: hx, cy: hy, rx, ry } = head, p = style.pal;
  for (const side of [-1, 1]) {
    const ty = side < 0 ? -1 : 1;
    for (const [u, v] of inner) {
      const x = Math.round(hx + u * rx), y = Math.round(hy + ty * v * ry);
      if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) continue;
      const i = y * SIZE + x;
      if (!g.mask[i] || g.col[i] === p.outline) continue;
      g.col[i] = p.earInner;
    }
    if (style.earShape === 'folded') {
      for (const [u, v] of FOLD_LINES) {
        const x = Math.round(hx + u * rx), y = Math.round(hy + ty * v * ry);
        if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) continue;
        const i = y * SIZE + x;
        if (g.mask[i] && g.col[i] !== p.outline) g.col[i] = p.shade;
      }
    }
  }
}

function drawPawStub(g, paw, style) {
  const p = style.pal, col = paw.color || p.paw, st = paw.stub;
  if (!st) return;
  const sx = paw.x + st.dx, sy = paw.y + st.dy;
  g.ellipse(sx, sy + 0.28, st.rx + 0.22, st.ry + 0.18, p.shade);
  g.ellipse(sx - 0.12, sy - 0.12, st.rx, st.ry, col);
}
function drawPaw(g, paw, style) {
  const p = style.pal, col = paw.color || p.paw;
  const rx = paw.rx ?? 2.1, ry = paw.ry ?? 1.3;
  g.ellipse(paw.x, paw.y + 0.32, rx + 0.2, ry + 0.12, p.shade);
  g.ellipse(paw.x - 0.08, paw.y - 0.08, rx, ry, col);
  const hi = col === p.white ? p.white : p.light;
  if (hi !== col) g.ellipseIfInside(paw.x - 0.18, paw.y - 0.32, rx * 0.62, ry * 0.42, hi, paw.x - 0.08, paw.y - 0.08, rx - 0.15, ry - 0.15);
  // soft toe notch at the front tip
  if (!paw.noToe) {
    const tx = Math.round(paw.x + rx * 0.62), ty = Math.round(paw.y + (paw.toeY || 0));
    if (tx >= 0 && ty >= 0 && tx < SIZE && ty < SIZE) {
      const i = ty * SIZE + tx;
      if (g.mask[i] && g.col[i] && g.col[i] !== p.outline) g.col[i] = p.shade;
    }
  }
}
function drawPawClaws(g, paw, style) {
  if (!paw.claws) return;
  const p = style.pal, rx = paw.rx ?? 2.1;
  const put = (px, py) => {
    if (px < 0 || py < 0 || px >= SIZE || py >= SIZE) return;
    const i = py * SIZE + px, c = g.col[i];
    if (g.mask[i] && c && c !== p.outline) g.col[i] = '#fff6e2';
  };
  put(Math.round(paw.x + rx + 0.55), Math.round(paw.y + (paw.toeY || 0)));
  if (paw.claws > 1) {
    put(Math.round(paw.x + rx + 0.15), Math.round(paw.y + (paw.toeY || 0) - 0.95));
    put(Math.round(paw.x + rx + 0.15), Math.round(paw.y + (paw.toeY || 0) + 0.95));
  }
}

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
function drawTail(g, pts, style) {
  const ts = style.tailStyle, p = style.pal;
  const samples = [];
  let total = 0; const segs = [];
  for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(l); total += l; }
  if (!total) return;
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], len = segs[i];
    const steps = Math.max(1, Math.ceil(len / 0.55));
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
    const dx = Math.sign(tip[0] - prev[0]), dy = Math.sign(tip[1] - prev[1]);
    g.ellipse(tip[0] + dx * 0.6, tip[1] + dy * 0.6, 1.0, 0.9, tailColor(style, 0.95));
  }
}

function addFluff(g, style, body, head) {
  const level = style.fluff; if (level <= 0) return;
  const s = level >= 2 ? 1 : 0.62, p = style.pal;
  const tufts = [];
  const add = (x, y, rx, ry, ix, iy) => tufts.push([x, y, rx, ry, ix, iy]);
  if (body) {
    const b = body, rx = b.rx, ry = b.ry;
    for (const side of [-1, 1]) {
      add(b.cx - rx * 0.62, b.cy + side * (ry * 0.84 + 0.15), 1.10 * s, 0.95 * s, 0, -side * 2.0);
      add(b.cx - rx * 0.24, b.cy + side * (ry * 0.93 + 0.2), 1.25 * s, 1.0 * s, 0, -side * 2.0);
      add(b.cx + rx * 0.18, b.cy + side * (ry * 0.88 + 0.15), 1.0 * s, 0.9 * s, 0, -side * 2.0);
    }
    add(b.cx - rx * 1.00, b.cy, 1.05 * s, 0.95 * s, 2.0, 0);
    add(b.cx - rx * 0.94, b.cy - ry * 0.34, 0.9 * s, 0.85 * s, 1.9, 0.4);
    add(b.cx - rx * 0.94, b.cy + ry * 0.34, 0.9 * s, 0.85 * s, 1.9, -0.4);
  }
  if (head) {
    const h = head;
    for (const side of [-1, 1]) {
      add(h.cx - h.rx * 0.40, h.cy + side * (h.ry * 0.97 + 0.1), 1.0 * s, 0.88 * s, 0, -side * 2.0);
      add(h.cx + h.rx * 0.04, h.cy + side * (h.ry * 0.95 + 0.1), 0.86 * s, 0.8 * s, 0, -side * 2.0);
    }
  }
  for (const [x, y, rx, ry, ix, iy] of tufts) {
    const sx = Math.round(x + ix), sy = Math.round(y + iy);
    if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
    const c = g.col[sy * SIZE + sx]; if (!c || c === p.outline) continue;
    g.ellipse(x, y, rx, ry, c);
  }
}
function addHairlessDetails(g, style, body, head) {
  const p = style.pal;
  const crease = (el, pts) => {
    for (const [dx, dy, r] of pts) {
      const x = el.cx + dx * el.rx, y = el.cy + dy * el.ry;
      g.ellipseIfInside(x, y, r, r * 0.6, p.shade, el.cx, el.cy, el.rx * 0.92, el.ry * 0.92);
      g.ellipseIfInside(x - 0.3, y - 0.4, r * 0.5, r * 0.35, p.light, el.cx, el.cy, el.rx * 0.92, el.ry * 0.92);
    }
  };
  if (body) crease(body, [[-0.32, -0.30, 1.15], [0.02, 0.28, 1.0], [-0.04, -0.02, 0.9], [-0.58, 0.18, 0.85]]);
  if (head) crease(head, [[-0.10, -0.36, 0.9], [-0.14, 0.36, 0.86], [0.30, -0.22, 0.7]]);
}

/* ================================================================== */
/*  Body + head volume                                                */
/* ================================================================== */
function ellipseHas(px, py, cx, cy, rx, ry) {
  if (rx <= 0 || ry <= 0) return false;
  const dx = (px - cx) / rx, dy = (py - cy) / ry;
  return dx * dx + dy * dy <= 1;
}
function bodyShapes(b) {
  const { cx, cy, rx, ry } = b;
  if (b.kind === 'curl') {
    return [
      { cx: cx - rx * 0.10, cy, rx: rx * 0.96, ry: ry * 0.96 },
      { cx: cx + rx * 0.26, cy: cy - ry * 0.14, rx: rx * 0.72, ry: ry * 0.82 },
      { cx: cx - rx * 0.30, cy: cy + ry * 0.16, rx: rx * 0.70, ry: ry * 0.80 },
    ];
  }
  if (b.kind === 'sit') {
    const h = b.haunch ?? 1.15;
    return [
      { cx: cx - rx * 0.30, cy, rx: rx * 0.78, ry: ry * 0.96 },
      { cx: cx + rx * 0.12, cy, rx: rx * 0.78, ry: ry * 0.86 },
      { cx: cx + rx * 0.46, cy, rx: rx * 0.50, ry: ry * 0.66 },
      { cx: cx - rx * 0.42, cy: cy - ry * 0.34 * h, rx: rx * 0.56, ry: ry * 0.58 },
      { cx: cx - rx * 0.42, cy: cy + ry * 0.34 * h, rx: rx * 0.56, ry: ry * 0.58 },
    ];
  }
  const h = b.haunch ?? 1;
  return [
    { cx: cx - rx * 0.38, cy, rx: rx * 0.68, ry: ry * 0.94 },
    { cx: cx - rx * 0.04, cy, rx: rx * 0.88, ry: ry * 0.90 },
    { cx: cx + rx * 0.34, cy, rx: rx * 0.54, ry: ry * 0.70 },
    { cx: cx - rx * 0.46, cy: cy - ry * 0.36 * h, rx: rx * 0.52, ry: ry * 0.58 },
    { cx: cx - rx * 0.46, cy: cy + ry * 0.36 * h, rx: rx * 0.52, ry: ry * 0.58 },
  ];
}
function drawBody(g, style, body) {
  const p = style.pal, shapes = bodyShapes(body);
  const { cx, cy, rx, ry } = body;
  const sx = -0.32, sy = -0.42, inset = -0.52;
  for (const s of shapes) g.ellipse(s.cx, s.cy, s.rx, s.ry, p.shade);
  for (const s of shapes) g.ellipse(s.cx + sx, s.cy + sy, s.rx + inset, s.ry + inset, p.base);
  const inSil = (px, py) => shapes.some(s => ellipseHas(px, py, s.cx, s.cy, s.rx, s.ry));
  const hasCore = (px, py) => shapes.some(s => ellipseHas(px, py, s.cx + sx, s.cy + sy, s.rx + inset, s.ry + inset));
  paintCoat(g, style, 'body', { cx, cy, rx: rx * 1.10, ry: ry * 1.08 });
  const x0 = Math.max(0, Math.floor(cx - rx * 1.25)), x1 = Math.min(SIZE - 1, Math.ceil(cx + rx * 1.25));
  const y0 = Math.max(0, Math.floor(cy - ry * 1.2)), y1 = Math.min(SIZE - 1, Math.ceil(cy + ry * 1.2));
  // clean shadow rim along the lower-right volume edge
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * SIZE + x; if (!g.mask[i]) continue;
    const px = x + 0.5, py = y + 0.5;
    if (inSil(px, py) && !hasCore(px, py)) g.col[i] = p.shade;
  }
  // soft dorsal light on base-coloured fur
  const lx = cx - rx * 0.08, ly = cy - ry * 0.42, lrx = rx * 0.56, lry = ry * 0.22;
  const ax0 = Math.max(0, Math.floor(lx - lrx)), ax1 = Math.min(SIZE - 1, Math.ceil(lx + lrx));
  const ay0 = Math.max(0, Math.floor(ly - lry)), ay1 = Math.min(SIZE - 1, Math.ceil(ly + lry));
  for (let y = ay0; y <= ay1; y++) for (let x = ax0; x <= ax1; x++) {
    const i = y * SIZE + x; if (!g.mask[i] || g.col[i] !== p.base) continue;
    const px = x + 0.5, py = y + 0.5;
    if (ellipseHas(px, py, lx, ly, lrx, lry) && hasCore(px, py)) g.col[i] = p.light;
  }
  // gentle haunch creases
  const crease = (fx, fy) => {
    const x = Math.round(cx + fx * rx), y = Math.round(cy + fy * ry);
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
    const i = y * SIZE + x; if (!g.mask[i] || g.col[i] === p.outline) return;
    g.col[i] = p.shade;
  };
  for (const side of [-1, 1]) {
    crease(-0.20, side * 0.70); crease(-0.12, side * 0.76); crease(-0.03, side * 0.78);
    crease(-0.30, side * 0.64);
  }
  // tail-root dimple
  crease(-0.86, -0.10); crease(-0.89, 0); crease(-0.86, 0.10);
}
function headShapes(head) {
  const { cx: hx, cy: hy, rx, ry } = head;
  return [
    { cx: hx - rx * 0.16, cy: hy - ry * 0.34, rx: rx * 0.60, ry: ry * 0.56 },
    { cx: hx - rx * 0.16, cy: hy + ry * 0.34, rx: rx * 0.60, ry: ry * 0.56 },
    { cx: hx - rx * 0.06, cy: hy, rx: rx * 0.92, ry: ry * 0.92 },
    { cx: hx + rx * 0.46, cy: hy, rx: rx * 0.52, ry: ry * 0.56 },
  ];
}
function drawHead(g, style, head) {
  const p = style.pal, { cx: hx, cy: hy, rx, ry } = head;
  const shapes = headShapes(head);
  const sx = -0.28, sy = -0.40, inset = -0.46;
  for (const s of shapes) g.ellipse(s.cx, s.cy, s.rx, s.ry, p.shade);
  for (const s of shapes) g.ellipse(s.cx + sx, s.cy + sy, s.rx + inset, s.ry + inset, p.base);
  paintCoat(g, style, 'head', { cx: hx, cy: hy, rx: rx * 1.04, ry: ry * 1.04 });
  const inSil = (px, py) => shapes.some(s => ellipseHas(px, py, s.cx, s.cy, s.rx, s.ry));
  const hasCore = (px, py) => shapes.some(s => ellipseHas(px, py, s.cx + sx, s.cy + sy, s.rx + inset, s.ry + inset));
  const x0 = Math.max(0, Math.floor(hx - rx - 2)), x1 = Math.min(SIZE - 1, Math.ceil(hx + rx + 2));
  const y0 = Math.max(0, Math.floor(hy - ry - 2)), y1 = Math.min(SIZE - 1, Math.ceil(hy + ry + 2));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * SIZE + x; if (!g.mask[i]) continue;
    const px = x + 0.5, py = y + 0.5;
    if (inSil(px, py) && !hasCore(px, py)) g.col[i] = p.shade;
  }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * SIZE + x; if (!g.mask[i] || g.col[i] !== p.base) continue;
    const px = x + 0.5, py = y + 0.5;
    if (ellipseHas(px, py, hx - rx * 0.16, hy - ry * 0.40, rx * 0.46, ry * 0.22) && hasCore(px, py)) g.col[i] = p.light;
  }
  const muzzle = p.pattern === 'colorpoint' ? p.mark : p.light;
  g.ellipseOnMask(hx + rx * 0.50, hy, rx * 0.32, ry * 0.34, muzzle);
  const chin = p.pattern === 'colorpoint' ? p.markDark : p.shade;
  g.ellipseOnMask(hx + rx * 0.18, hy + ry * 0.60, rx * 0.44, ry * 0.19, chin);
  drawEars(g, style, head);
}

/* ================================================================== */
/*  Face                                                              */
/* ================================================================== */
function pixelSafe(g, x, y, color) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
  const i = y * SIZE + x; if (!g.mask[i]) return;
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
function drawOpenEye(g, style, x, y, color) {
  const pal = style.pal;
  pixelSafe(g, x, y, '#fffdf6');
  pixelSafe(g, x + 1, y, color);
  pixelSafe(g, x, y + 1, color);
  pixelSafe(g, x + 1, y + 1, pal.eyeDark);
}
function eyeAnchors(head) {
  const { cx: hx, cy: hy, rx, ry } = head;
  const ex = Math.floor(hx + rx) - 5;
  return {
    ex,
    eyT: Math.round(hy - ry * 0.58 - 1),
    eyB: Math.round(hy + ry * 0.58 - 1),
    nx: Math.floor(hx + rx) - 2,
    ny: Math.round(hy) - 1,
  };
}
function drawFace(g, style, head, expr) {
  const pal = style.pal;
  const { ex, eyT, eyB, nx, ny } = eyeAnchors(head);
  const eyeTop = pal.eye, eyeBot = pal.eye2;
  if (expr === 'open') {
    drawOpenEye(g, style, ex, eyT, eyeTop);
    drawOpenEye(g, style, ex, eyB, eyeBot);
  } else if (expr === 'closed' || expr === 'sleep') {
    for (const ey of [eyT, eyB]) {
      const c = contrastLine(g, ex, ey + 1, pal);
      pixelSafe(g, ex, ey + 1, c); pixelSafe(g, ex + 1, ey + 1, c);
      if (expr === 'sleep') pixelSafe(g, ex - 1, ey + 2, c);
    }
  } else if (expr === 'happy' || expr === 'lick') {
    const a = contrastLine(g, ex + 1, eyT, pal);
    pixelSafe(g, ex, eyT + 1, a); pixelSafe(g, ex + 1, eyT, a); pixelSafe(g, ex + 2, eyT + 1, a);
    const b = contrastLine(g, ex + 1, eyB + 1, pal);
    pixelSafe(g, ex, eyB, b); pixelSafe(g, ex + 1, eyB + 1, b); pixelSafe(g, ex + 2, eyB, b);
  }
  // pink nose block with a soft top highlight
  pixelSafe(g, nx, ny, pal.nose); pixelSafe(g, nx + 1, ny, pal.nose);
  pixelSafe(g, nx, ny + 1, pal.nose); pixelSafe(g, nx + 1, ny + 1, pal.nose);
  pixelSafe(g, nx, ny, pal.earInner);
  // philtrum hint
  const mouth = contrastLine(g, nx, ny + 2, pal);
  pixelSafe(g, nx, ny + 2, mouth);
  if (expr === 'lick') {
    pixelSafe(g, nx - 1, ny + 2, '#ef9c9f');
    pixelSafe(g, nx - 1, ny + 3, '#e98b90');
  }
}
function whiskerStroke(g, pal, x0, y0, x1, y1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t);
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) continue;
    const i2 = y * SIZE + x, c = g.col[i2];
    if (g.mask[i2] && c && c !== pal.outline) g.col[i2] = pal.whisker;
    else if (!g.mask[i2]) { g.mask[i2] = 1; g.col[i2] = pal.outline; }
  }
}
function drawWhiskers(g, style, head) {
  const p = style.pal, { cx: hx, cy: hy, rx, ry } = head;
  const bx = Math.floor(hx + rx) - 2.4;
  for (const side of [-1, 1]) {
    const sy = hy + side * ry * 0.36;
    const fan = [
      [bx + 0.8, sy + side * ry * 0.22, bx + rx * 0.60, sy + side * ry * 0.60],
      [bx + 1.1, sy + side * ry * 0.06, bx + rx * 0.72, sy + side * ry * 0.32],
      [bx + 0.9, sy - side * ry * 0.10, bx + rx * 0.62, sy + side * ry * 0.04],
    ];
    for (const [x0, y0, x1, y1] of fan) whiskerStroke(g, p, x0, y0, x1, y1);
  }
}

/* ================================================================== */
/*  Tail layout                                                       */
/* ================================================================== */
const TAIL_TEMPLATES = {
  idle: [[0, 0], [-1.2, 0.9], [-2.2, 2.4], [-2.6, 4.3], [-1.9, 6.1], [-0.2, 7.4], [2.2, 7.9]],
  walk: [[0, 0], [-1.2, 0.9], [-2.2, 2.4], [-2.6, 4.3], [-1.9, 6.1], [-0.2, 7.4], [2.2, 7.9]],
  run: [[0, 0], [-0.6, 1.2], [-1.0, 2.8], [-1.0, 4.5], [-0.3, 6.0], [1.1, 7.0], [2.8, 7.4]],
  play: [[0, 0], [-0.6, 1.4], [-1.3, 3.1], [-1.2, 4.9], [-0.2, 6.3], [1.4, 6.9], [3.0, 6.5]],
  jump: [[0, 0], [-0.9, 1.1], [-1.9, 2.5], [-2.5, 4.1], [-2.2, 5.7], [-1.1, 6.9], [0.4, 7.4]],
  stretch: [[0, 0], [-0.8, 1.3], [-1.6, 3.0], [-1.6, 4.8], [-0.7, 6.2], [0.9, 6.9], [2.7, 6.5]],
  interact: [[0, 0], [-1.2, 1.0], [-2.1, 2.5], [-2.4, 4.3], [-1.7, 6.0], [-0.1, 7.2], [2.1, 7.7]],
};
function buildTail(style, kind, body, opts = {}) {
  const ts = style.tailStyle, S = ts.len * (style.genome.tailLen || 1), d = style.genome.tailDir || 1;
  const b = body;
  let pts;
  if (kind === 'sleep') {
    const rootX = b.cx - b.rx + 1.6, rootY = b.cy + d * (b.ry * 0.46);
    const tmpl = [[0, 0], [-1.2, 1.9], [-0.9, 3.9], [0.9, 5.5], [3.8, 6.2], [7.0, 6.0], [9.9, 4.3], [11.6, 2.0]];
    pts = tmpl.map(([x, y]) => [rootX + x * S, rootY + y * S * d * 0.92]);
  } else if (kind === 'sit' || kind === 'groom') {
    const rootX = b.cx - b.rx * 0.60, rootY = b.cy + d * (b.ry * 0.40);
    const tmpl = kind === 'groom'
      ? [[0, 0], [-0.9, 1.4], [-0.4, 3.2], [1.4, 4.5], [4.0, 5.0], [6.4, 4.4], [8.0, 3.2]]
      : [[0, 0], [-0.9, 1.5], [-0.4, 3.3], [1.4, 4.6], [4.0, 5.1], [6.6, 4.5], [8.4, 3.2]];
    pts = tmpl.map(([x, y]) => [rootX + x * S, rootY + y * S * d]);
  } else {
    const tmpl = TAIL_TEMPLATES[kind] || TAIL_TEMPLATES.idle;
    const rootX = b.cx - b.rx + 1.7, rootY = b.cy + d * (b.ry * 0.10);
    const sway = opts.tailSway || 0;
    pts = tmpl.map(([x, y], i) => {
      const k = i / (tmpl.length - 1);
      return [rootX + x * S * 0.88, rootY + y * S * d * 0.92 + sway * k * k * 1.7 * d];
    });
  }
  const minC = ts.radius + 1.4, maxC = SIZE - ts.radius - 1.4;
  return pts.map(([x, y]) => [Math.max(minC, Math.min(maxC, x)), Math.max(minC, Math.min(maxC, y))]);
}

/* ================================================================== */
/*  Pose composer                                                     */
/* ================================================================== */
const POSE_CX = 11.9, POSE_CY = 16.0, POSE_HX = 20.9, POSE_HY = 16.0;

function stubPaw(paw, cx, cy, k = 0.30) {
  return { ...paw, stub: { dx: (cx - paw.x) * k, dy: (cy - paw.y) * k, rx: (paw.rx ?? 2.1) * 0.70, ry: (paw.ry ?? 1.3) * 0.86 } };
}
function pawSet(style, cx, cy, o = {}) {
  const bRx = style.bRx, bRy = style.bRy;
  const fx = cx + bRx * (o.frontReach ?? 0.70);
  const bx = cx - bRx * (o.backReach ?? 0.34);
  const fy = bRy * (o.frontSpread ?? 0.84) + (o.frontOut ?? 0.95);
  const by = bRy * (o.backSpread ?? 0.92) + (o.backOut ?? 0.55);
  const paws = [
    { x: fx, y: cy - fy, rx: o.frontR ?? 2.05, ry: 1.28 },
    { x: fx, y: cy + fy, rx: o.frontR ?? 2.05, ry: 1.28 },
    { x: bx, y: cy - by, rx: o.backR ?? 2.5, ry: 1.34 },
    { x: bx, y: cy + by, rx: o.backR ?? 2.5, ry: 1.34 },
  ];
  return o.stubs ? paws.map(p => stubPaw(p, cx, cy, 0.3)) : paws;
}

function renderPose(style, o) {
  const { pal } = style;
  const g = new Grid();
  if (o.tail) drawTail(g, o.tail, style);
  if (o.paws) {
    for (const paw of o.paws) {
      if (!paw.top) drawPawStub(g, paw, style);
      else if (paw.stub) drawPawStub(g, paw, style);
    }
    for (const paw of o.paws) if (!paw.top) drawPaw(g, paw, style);
  }
  if (o.body) {
    drawBody(g, style, o.body);
    if (o.head) {
      const h = o.head;
      // soft cast shadow of the head over the shoulders
      g.ellipseOnMask(h.cx - h.rx - 0.15, h.cy + 0.5, h.rx * 0.44, h.ry * 0.86, pal.shade);
    }
  }
  if (o.head) drawHead(g, style, o.head);
  if (style.fluff > 0 && o.fluff !== false) addFluff(g, style, o.body, o.head);
  if (style.hairless) addHairlessDetails(g, style, o.body, o.head);
  if (o.preOutline) o.preOutline(g);
  g.outline(pal.outline);
  if (o.head) {
    drawInnerEars(g, style, o.head);
    if (o.face) drawFace(g, style, o.head, o.face);
  }
  if (o.paws) for (const paw of o.paws) if (!paw.top) drawPawClaws(g, paw, style);
  if (o.paws) {
    const topPaws = o.paws.filter(p => p.top);
    if (topPaws.length) {
      for (const paw of topPaws) drawPaw(g, paw, style);
      g.outline(pal.outline);
      for (const paw of topPaws) { drawPawClaws(g, paw, style); }
    }
  }
  if (o.head && o.whiskers !== false) drawWhiskers(g, style, o.head);
  if (o.post) o.post(g);
  return g;
}

/* ================================================================== */
/*  Poses (canonical: facing right)                                   */
/* ================================================================== */
function poseIdle(style, frame) {
  const breath = frame === 1 ? 0.2 : 0;
  const cx = POSE_CX, cy = POSE_CY, hx = POSE_HX;
  const body = { cx, cy: cy + breath * 0.22, rx: style.bRx + breath * 0.14, ry: style.bRy + breath * 0.26, kind: 'stand' };
  const head = { cx: hx, cy: cy + breath * 0.12, rx: style.hRx, ry: style.hRy + breath * 0.10 };
  const paws = pawSet(style, cx, cy);
  const tail = buildTail(style, 'idle', body, { tailSway: [0, 0.95, 0.25, -0.95][frame] });
  return renderPose(style, { body, head, paws, tail, face: frame === 3 ? 'closed' : 'open' });
}

function poseWalk(style, frame) {
  const { bRx, bRy, hRx, hRy } = style;
  const ph = frame / 4 * TAU, s = Math.sin(ph), c = Math.cos(ph);
  const cx = POSE_CX, cy = POSE_CY + c * 0.10;
  const body = { cx, cy, rx: bRx + Math.abs(s) * 0.10, ry: bRy * 0.98, kind: 'stand' };
  const head = { cx: POSE_HX + s * 0.28, cy: cy + 0.06, rx: hRx, ry: hRy };
  const fX = cx + bRx * 0.70, bX = cx - bRx * 0.34;
  const fY = bRy * 0.84 + 0.95, bkY = bRy * 0.92 + 0.58;
  const sw = s * 1.55;
  const topFwd = sw > 0, botFwd = sw < 0;
  const paws = [
    stubPaw({ x: fX + sw, y: cy - fY + (topFwd ? 0.22 : -0.04), rx: 2.1, ry: 1.25 }, cx, cy + 0.4, 0.3),
    stubPaw({ x: fX - sw, y: cy + fY - (botFwd ? 0.22 : -0.04), rx: 2.1, ry: 1.25 }, cx, cy + 0.4, 0.3),
    stubPaw({ x: bX - sw, y: cy - bkY + (botFwd ? 0.16 : -0.04), rx: 2.45, ry: 1.32 }, cx, cy, 0.3),
    stubPaw({ x: bX + sw, y: cy + bkY - (topFwd ? 0.16 : -0.04), rx: 2.45, ry: 1.32 }, cx, cy, 0.3),
  ];
  const tail = buildTail(style, 'walk', body, { tailSway: Math.sin(ph + Math.PI) * 0.95 });
  return renderPose(style, { body, head, paws, tail, face: 'open' });
}

function poseRun(style, frame) {
  const { bRx, bRy, hRx, hRy } = style;
  const stretch = frame === 0 || frame === 2;
  const f = frame === 2 ? 1.07 : 1;
  const cx = POSE_CX + (stretch ? -0.15 : 0.25);
  const cy = POSE_CY + (frame === 1 ? -0.12 : frame === 3 ? 0.12 : 0);
  const body = { cx, cy, rx: bRx * (stretch ? 1.10 * f : 0.94), ry: bRy * (stretch ? 0.85 : 1.03), kind: 'stand', haunch: stretch ? 0.82 : 1.12 };
  const head = { cx: POSE_HX + (stretch ? 0.70 + (f - 1) * 8 : -0.35), cy: cy + (stretch ? -0.12 : 0.08), rx: hRx * 0.99, ry: hRy * 0.97 };
  const reachF = stretch ? 2.0 + (f - 1) * 8 : 0.35;
  const reachB = stretch ? -1.55 : 0.25;
  const fX = cx + bRx * 0.70 + reachF, bX = cx - bRx * 0.34 + reachB;
  const fY = cy + (stretch ? bRy * 0.78 + 1.15 : bRy * 0.82 + 0.85);
  const bY = cy + (stretch ? bRy * 0.84 + 0.75 : bRy * 0.90 + 0.55);
  const paws = [
    stubPaw({ x: fX, y: 2 * cy - fY, rx: 2.05, ry: 1.22 }, cx, cy, 0.34),
    stubPaw({ x: fX, y: fY, rx: 2.05, ry: 1.22 }, cx, cy, 0.34),
    stubPaw({ x: bX, y: 2 * cy - bY, rx: 2.45, ry: 1.30 }, cx, cy, 0.34),
    stubPaw({ x: bX, y: bY, rx: 2.45, ry: 1.30 }, cx, cy, 0.34),
  ];
  const tail = buildTail(style, 'run', body, { tailSway: Math.sin(frame / 4 * TAU) * 0.9 });
  return renderPose(style, { body, head, paws, tail, face: 'open' });
}

function poseSit(style, frame) {
  const breath = frame === 1 ? 0.2 : 0;
  const cx = 11.7, cy = POSE_CY;
  const body = { cx, cy: cy + breath * 0.12, rx: style.bRx * 0.84, ry: style.bRy * 1.04 + breath * 0.28, kind: 'sit', haunch: 1.15 };
  const head = { cx: 20.0, cy: cy + breath * 0.10, rx: style.hRx * 1.02, ry: style.hRy * 1.02 + breath * 0.06 };
  const brx = body.rx, bry = body.ry;
  const fX = cx + brx * 0.92, fY = style.hRy * 0.88 + 0.35;
  const hX = cx - brx * 0.36, hY = bry * 0.98 + 0.42;
  const paws = [
    { x: fX, y: cy - fY, rx: 1.95, ry: 1.24 },
    { x: fX, y: cy + fY, rx: 1.95, ry: 1.24 },
    { x: hX, y: cy - hY, rx: 2.42, ry: 1.32 },
    { x: hX, y: cy + hY, rx: 2.42, ry: 1.32 },
  ];
  const tail = buildTail(style, 'sit', body, {});
  return renderPose(style, { body, head, paws, tail, face: frame === 3 ? 'closed' : 'open' });
}

function posePlay(style, frame) {
  const wig = [0, 0.26, 0, -0.26][frame];
  const cx = 11.6, cy = POSE_CY + wig * 0.32;
  const body = { cx, cy, rx: style.bRx * 0.97, ry: style.bRy * 0.95, kind: 'stand', haunch: 1.08 };
  const head = { cx: 20.2 + wig * 0.3, cy: 16.1 + wig * 0.45, rx: style.hRx * 1.0, ry: style.hRy * 0.98 };
  const brx = body.rx, bry = body.ry;
  const batX = [24.0, 25.2, 24.7, 24.2][frame];
  const batY = [cy - bry * 0.96 - 0.58, cy - bry * 0.98 - 0.62, cy - bry * 0.86 - 0.6, cy - bry * 0.92 - 0.58][frame];
  const bat = stubPaw({ x: batX, y: batY, rx: 2.1, ry: 1.34, top: true, toeX: 0.9 }, cx, cy - bry * 0.7, 0.34);
  const ground = stubPaw({ x: 20.2 + wig * 0.2, y: cy + bry * 0.94 + 0.9, rx: 2.05, ry: 1.28, toeX: 0.75 }, cx + brx * 0.35, cy, 0.32);
  const hindL = stubPaw({ x: cx - brx * 0.34, y: cy - bry * 0.94 - 0.55 - Math.abs(wig) * 0.1, rx: 2.45, ry: 1.32 }, cx, cy, 0.3);
  const hindR = stubPaw({ x: cx - brx * 0.34, y: cy + bry * 0.94 + 0.55 + Math.abs(wig) * 0.1, rx: 2.45, ry: 1.32 }, cx, cy, 0.3);
  const paws = [bat, ground, hindL, hindR];
  const tail = buildTail(style, 'play', body, { tailSway: Math.sin(frame / 4 * TAU + 0.5) * 0.9 });
  return renderPose(style, { body, head, paws, tail, face: frame === 1 ? 'happy' : 'open' });
}

function poseJump(style, frame) {
  const air = frame === 1;
  const cx = POSE_CX, cy = POSE_CY;
  if (!air) {
    const body = { cx, cy, rx: style.bRx * 1.0, ry: style.bRy * 0.90, kind: 'stand', haunch: 1.12 };
    const head = { cx: 20.6, cy, rx: style.hRx, ry: style.hRy * 0.98 };
    const paws = pawSet(style, cx, cy, { frontReach: 0.74, backReach: 0.36, frontSpread: 0.82, backSpread: 0.92, stubs: true });
    const tail = buildTail(style, 'idle', body, { tailSway: -0.3 });
    return renderPose(style, { body, head, paws, tail, face: 'open' });
  }
  const body = { cx, cy, rx: style.bRx * 1.10, ry: style.bRy * 0.84, kind: 'stand', haunch: 0.72 };
  const head = { cx: 21.0, cy, rx: style.hRx * 0.98, ry: style.hRy * 0.95 };
  const fY = style.bRy * 0.72 + 1.7, bY = style.bRy * 0.72 + 1.55;
  const paws = [
    stubPaw({ x: 21.0, y: cy - fY, rx: 2.15, ry: 1.3 }, cx, cy, 0.35),
    stubPaw({ x: 21.0, y: cy + fY, rx: 2.15, ry: 1.3 }, cx, cy, 0.35),
    stubPaw({ x: 6.9, y: cy - bY, rx: 2.45, ry: 1.32 }, cx, cy, 0.35),
    stubPaw({ x: 6.9, y: cy + bY, rx: 2.45, ry: 1.32 }, cx, cy, 0.35),
  ];
  const tail = buildTail(style, 'jump', body, { tailSway: 0.5 });
  return renderPose(style, { body, head, paws, tail, face: 'open' });
}

function poseGroom(style, frame) {
  const lick = frame === 1 || frame === 2;
  const cx = 11.7, cy = POSE_CY;
  const body = { cx, cy, rx: style.bRx * 0.84, ry: style.bRy * 1.04, kind: 'sit', haunch: 1.15 };
  const head = { cx: 20.0 + (lick ? 0.12 : 0), cy: cy + (lick ? 0.32 : 0), rx: style.hRx * 1.02, ry: style.hRy * 1.01 };
  const brx = body.rx, bry = body.ry;
  const hX = cx - brx * 0.36, hY = bry * 0.98 + 0.42;
  const raised = frame !== 3;
  const pawX = 23.0 + (lick ? 0.3 : 0), pawY = 16 + style.hRy * 0.82 + 0.55 - (lick ? 0.2 : 0);
  const paws = [
    { x: hX, y: cy - hY, rx: 2.42, ry: 1.32 },
    { x: hX, y: cy + hY, rx: 2.42, ry: 1.32 },
    { x: 16.6, y: cy + style.hRy * 0.88 + 0.35, rx: 1.95, ry: 1.24 },
  ];
  if (!raised) paws.push({ x: 16.6, y: cy - style.hRy * 0.88 - 0.35, rx: 1.95, ry: 1.24 });
  else paws.push(stubPaw({ x: pawX, y: pawY, rx: 1.92, ry: 1.26, top: true }, cx + 1.6, cy + style.hRy * 0.62, 0.35));
  const tail = buildTail(style, 'groom', body, {});
  const face = frame === 3 ? 'open' : (lick ? 'lick' : 'happy');
  const post = raised ? g => {
    const tx = Math.round(pawX - 1.3), ty = Math.round(pawY - 1.35);
    pixelSafe(g, tx, ty, '#f0a1a4'); pixelSafe(g, tx + 1, ty, '#e98b90');
  } : null;
  return renderPose(style, { body, head, paws, tail, face, post });
}

function poseStretch(style, frame) {
  const deep = frame === 1;
  const cx = 11.6 - (deep ? 0.15 : 0), cy = POSE_CY;
  const body = { cx, cy, rx: style.bRx * (deep ? 1.14 : 1.05), ry: style.bRy * (deep ? 0.84 : 0.92), kind: 'stand', haunch: deep ? 0.78 : 0.92 };
  const head = { cx: POSE_HX + (deep ? 0.85 : 0.45), cy: cy + (deep ? 0.22 : 0.08), rx: style.hRx * (deep ? 0.97 : 0.99), ry: style.hRy * (deep ? 0.94 : 0.97) };
  const brx = body.rx, bry = body.ry;
  const fpX = cx + brx * 0.72 + (deep ? 2.1 : 1.25);
  const fpY = deep ? style.hRy * 0.74 + 1.0 : style.hRy * 0.80 + 0.86;
  const bpX = cx - brx * 0.36, bpY = bry * 0.98 + 0.5;
  const paws = [
    stubPaw({ x: fpX, y: cy - fpY, rx: 2.15, ry: 1.28 }, cx + brx * 0.4, cy - bry * 0.5, 0.3),
    stubPaw({ x: fpX, y: cy + fpY, rx: 2.15, ry: 1.28 }, cx + brx * 0.4, cy + bry * 0.5, 0.3),
    stubPaw({ x: bpX, y: cy - bpY, rx: 2.45, ry: 1.32 }, cx, cy, 0.3),
    stubPaw({ x: bpX, y: cy + bpY, rx: 2.45, ry: 1.32 }, cx, cy, 0.3),
  ];
  const tail = buildTail(style, 'stretch', body, { tailSway: deep ? 0.6 : -0.2 });
  return renderPose(style, { body, head, paws, tail, face: deep ? 'happy' : 'closed' });
}

function poseInteract(style, frame) {
  const sniff = frame === 1;
  const cx = POSE_CX, cy = POSE_CY;
  const body = { cx, cy, rx: style.bRx, ry: style.bRy * 0.98, kind: 'stand' };
  const head = { cx: POSE_HX + (sniff ? 0.75 : 0), cy: cy + (sniff ? 0.16 : 0), rx: style.hRx, ry: style.hRy * (sniff ? 0.97 : 1) };
  const paws = pawSet(style, cx, cy, { frontOut: sniff ? 0.82 : 0.95 });
  const tail = buildTail(style, 'interact', body, { tailSway: sniff ? 0.9 : -0.3 });
  return renderPose(style, { body, head, paws, tail, face: sniff ? 'happy' : 'open' });
}

function poseEat(style, frame) {
  const bob = frame === 1 ? 0.5 : 0;
  const cx = POSE_CX, cy = POSE_CY;
  const body = { cx, cy, rx: style.bRx * 1.0, ry: style.bRy * 0.95, kind: 'stand' };
  const head = { cx: POSE_HX + bob * 0.62, cy: cy + bob * 0.5, rx: style.hRx * 0.97, ry: style.hRy * 0.94 };
  const paws = pawSet(style, cx, cy, { frontOut: 0.9 });
  const tail = buildTail(style, 'idle', body, { tailSway: frame ? 0.7 : -0.5 });
  const post = frame ? g => {
    const tx = Math.round(head.cx + head.rx * 0.56), ty = Math.round(head.cy + head.ry * 0.30);
    pixelSafe(g, tx, ty, '#ef9c9f'); pixelSafe(g, tx, ty + 1, '#e98b90');
  } : null;
  return renderPose(style, { body, head, paws, tail, face: frame ? 'lick' : 'open', post });
}

function poseScratch(style, frame) {
  const cx = POSE_CX, cy = POSE_CY;
  const body = { cx, cy, rx: style.bRx * 0.98, ry: style.bRy * 0.94, kind: 'stand', haunch: 1.08 };
  const head = { cx: POSE_HX, cy, rx: style.hRx * 0.98, ry: style.hRy * 0.97 };
  const brx = body.rx, bry = body.ry;
  const reachT = [2.2, 1.1, -0.5, 0.4][frame];
  const reachB = [-0.5, 0.4, 2.2, 1.1][frame];
  const sY = style.hRy * 0.86 + 1.1;
  const topPaw = stubPaw({ x: 20.7 + reachT, y: cy - sY, rx: 2.1, ry: 1.30, top: true, toeX: 0.9, claws: reachT > 1.4 ? 2 : 0 }, cx + brx * 0.5, cy - bry * 0.62, 0.34);
  const botPaw = stubPaw({ x: 20.7 + reachB, y: cy + sY, rx: 2.1, ry: 1.30, top: true, toeX: 0.9, claws: reachB > 1.4 ? 2 : 0 }, cx + brx * 0.5, cy + bry * 0.62, 0.34);
  const paws = [
    topPaw, botPaw,
    stubPaw({ x: cx - brx * 0.34, y: cy - bry * 0.92 - 0.55, rx: 2.45, ry: 1.32 }, cx, cy, 0.3),
    stubPaw({ x: cx - brx * 0.34, y: cy + bry * 0.92 + 0.55, rx: 2.45, ry: 1.32 }, cx, cy, 0.3),
  ];
  const tail = buildTail(style, 'play', body, { tailSway: Math.sin(frame / 4 * TAU) * 0.8 });
  return renderPose(style, { body, head, paws, tail, face: 'open' });
}

function poseSleep(style, frame) {
  const breath = frame === 1 ? 0.42 : 0;
  const bx = 12.4, by = 16.6 + (frame === 1 ? 0.08 : 0);
  const body = { cx: bx, cy: by, rx: style.bRx * 1.24, ry: style.bRy * 1.27 + breath * 0.42, kind: 'curl' };
  const head = { cx: 19.4, cy: 15.75 + (frame === 1 ? 0.16 : 0), rx: style.hRx * 0.94, ry: style.hRy * 0.94 + breath * 0.08 };
  const paws = [
    { x: 21.5, y: 20.1 + (frame === 1 ? 0.1 : 0), rx: 1.85, ry: 1.2, noToe: true },
    { x: 18.7, y: 21.9 + (frame === 1 ? 0.12 : 0), rx: 1.95, ry: 1.24, noToe: true },
  ];
  const tail = buildTail(style, 'sleep', body, {});
  return renderPose(style, { body, head, paws, tail, face: 'sleep' });
}

/* ================================================================== */
/*  Sprite sets                                                       */
/* ================================================================== */
/** Build every animation set for a genome. */
export function buildCatSprites(genome) {
  const style = styleFor(genome);
  const dirs = g => [g.toCanvas(0), g.toCanvas(1), g.toCanvas(2), g.toCanvas(3)];
  const walk = [0, 1, 2, 3].map(f => dirs(poseWalk(style, f)));
  const run = [0, 1, 2, 3].map(f => dirs(poseRun(style, f)));
  const idle = [0, 1, 2, 3].map(f => dirs(poseIdle(style, f)));
  const sit = [0, 1, 2, 3].map(f => dirs(poseSit(style, f)));
  const play = [0, 1, 2, 3].map(f => dirs(posePlay(style, f)));
  const jump = [0, 1].map(f => dirs(poseJump(style, f)));
  const groom = [0, 1, 2, 3].map(f => dirs(poseGroom(style, f)));
  const stretch = [0, 1].map(f => dirs(poseStretch(style, f)));
  const interact = [0, 1].map(f => dirs(poseInteract(style, f)));
  const eat = [0, 1].map(f => dirs(poseEat(style, f)));
  const scratch = [0, 1, 2, 3].map(f => dirs(poseScratch(style, f)));
  const sleep = [0, 1].map(f => poseSleep(style, f).toCanvas(0));
  const sleepLeft = [0, 1].map(f => poseSleep(style, f).toCanvas(2));
  return {
    walk, run, idle, sit, play, jump, groom, stretch, interact, eat, scratch, sleep, sleepLeft,
    style, breed: style.breed, coat: style.coat, genome,
  };
}

/** Lightweight sit frames for the cat cards / coat catalogue cards. */
export function buildCatPreview(genome, dir = 1) {
  const style = styleFor(genome);
  return { sit: [0, 1, 2, 3].map(f => poseSit(style, f).toCanvas(dir)), style };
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
