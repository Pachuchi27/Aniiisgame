import { W, H, HOTSPOTS, HIDE, buildArt, drawLights } from './art.js';
import {
  BREEDS, BREED_BY_ID, COATS, COAT_BY_ID, EYES, makeGenome, buildCatSprites, buildCatPreview,
  drawCatShadow, drawHiddenPeek as drawHiddenPeekSprite,
} from './cats.js';
import { clamp, pRound, pHeart, pText, pTextWidth } from './pix.js';
import { SFX, iconSvg, MISSION_POOL } from './icons.js';
import { createCat, orderCat, updateCat, NEED_KEYS, ACT_DUR } from './world.js';

/* ================================================================== */
/*  DOM + static assets                                               */
/* ================================================================== */
const $ = id => document.getElementById(id);
const stage = $('stage'), canvas = $('game'), ctx = canvas.getContext('2d');
const stageWrap = document.querySelector('.stage-wrap');
const tooltip = $('tooltip'), tipIcon = $('tip-icon'), tipTitle = $('tip-title'), tipSub = $('tip-sub');
const catCardsEl = $('cat-cards'), missionListEl = $('mission-list'), missionCountEl = $('mission-count');
const toastsEl = $('toasts'), pauseOverlay = $('pause-overlay');
const btnPet = $('btn-pet'), btnZones = $('btn-zones'), btnSound = $('btn-sound'), btnPause = $('btn-pause'), btnResume = $('btn-resume');
const selPortrait = $('selected-portrait'), selName = $('sel-name'), selStatus = $('sel-status'), hintText = $('hint-text');
const levelLabel = $('level-label'), xpFill = $('xp-fill'), scoreEl = $('score'), moodEl = $('mood');
const footnote = document.querySelector('.footnote');
const selectedCatEl = document.querySelector('.selected-cat');
const btnGatoteca = $('btn-gatoteca'), gatotecaEl = $('gatoteca'), gatotecaCanvas = $('gatoteca-canvas');
const gBreed = $('gatoteca-breed'), gDesc = $('gatoteca-desc'), gTraits = $('gatoteca-traits'), gCoat = $('gatoteca-coat'), gEye = $('gatoteca-eye');
const gBreeds = $('gatoteca-breeds'), gCoats = $('gatoteca-coats'), gEyes = $('gatoteca-eyes');
ctx.imageSmoothingEnabled = false;

const art = buildArt();
const sprites = {};
const HS_BY_ID = Object.fromEntries(HOTSPOTS.map(h => [h.id, h]));

const NEED_ICONS = {
  energia: '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M9 1h3L9 7h3l-5 8 1-6H5z" fill="currentColor"/></svg>',
  juego: '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M5 2h2v3H5zm4 0h2v3H9zM2 6h3v3H2zm9 0h3v3h-3zM5 10h6v4H9v-1H7v1H5z" fill="currentColor"/></svg>',
  carino: '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M2 5h1V3h4v2h2V3h4v2h1v5h-1v2h-2v2H7v-2H5v-2H3V8H2z" fill="currentColor"/></svg>',
  comida: '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M2 7h12v2h-1v3h-2v2H5v-2H3V9H2zm4-3h4v1H6zm1-2h2v1H7z" fill="currentColor"/></svg>',
};
const NEED_LABEL = { energia: 'Energía', juego: 'Juego', carino: 'Cariño', comida: 'Comida' };

/* ================================================================== */
/*  Game state                                                        */
/* ================================================================== */
const game = {
  paused: false, zones: false, selectedId: 'luna', time: 0,
  score: 0, xp: 0, level: 1, hoverCat: null, hoverSpot: null, hoverKey: '',
  cats: [], particles: [], bubbles: [], markers: [], rings: [], toastId: 0,
  hotspot(id) { return HS_BY_ID[id]; },
};
const xpForLevel = lvl => 35 + (lvl - 1) * 22;

const CAT_DEFS = [
  {
    id: 'luna', name: 'Luna', trait: 'Dormilona',
    genome: makeGenome(7301, { breedId: 'ragdoll', coatId: 'colorpoint', eye: 'blue', patternSeed: 1207 }),
    needs: { energia: 46, juego: 40, carino: 52, comida: 44 },
  },
  {
    id: 'mochi', name: 'Mochi', trait: 'Juguetona',
    genome: makeGenome(7302, { breedId: 'scottish_fold', coatId: 'black_white', eye: 'amber', patternSeed: 2241 }),
    needs: { energia: 76, juego: 30, carino: 46, comida: 56 },
  },
  {
    id: 'canela', name: 'Canela', trait: 'Mimosa',
    genome: makeGenome(7303, { breedId: 'bengal', coatId: 'spotted', eye: 'green', patternSeed: 3389 }),
    needs: { energia: 63, juego: 49, carino: 34, comida: 71 },
  },
];
for (const def of CAT_DEFS) sprites[def.id] = buildCatSprites(def.genome);
const breedOf = cat => BREED_BY_ID[cat.genome.breedId] || BREEDS[0];
const coatOf = cat => COAT_BY_ID[cat.genome.coatId] || COATS[0];
const eyeOf = cat => EYES[cat.genome.eye] || EYES.amber;
const genomeLine = cat => `${breedOf(cat).name} · ${coatOf(cat).name} · ojos ${eyeOf(cat).plural}`;
const STARTS = {
  luna: { x: 130, y: 134, surface: 'sofa', facing: 1, state: 'sleep', action: 'sofa_sleep', actionMax: ACT_DUR.sofa_sleep },
  mochi: { x: 296, y: 234, surface: 'floor', facing: 2, state: 'idle', idleTimer: 5.5 },
  canela: { x: 404, y: 182, surface: 'floor', facing: 2, state: 'idle', idleTimer: 8 },
};
for (const def of CAT_DEFS) game.cats.push(createCat(def, STARTS[def.id]));
const catById = id => game.cats.find(c => c.id === id);
const selectedCat = () => catById(game.selectedId) || game.cats[0];

/* ================================================================== */
/*  Missions                                                          */
/* ================================================================== */
let missionUid = 0, history = [];
const makeMission = def => ({ ...def, uid: ++missionUid, done: false, fresh: true });
const missionById = defId => MISSION_POOL.find(m => m.id === defId);
let activeMissions = [makeMission(missionById('sofa_sleep')), makeMission(missionById('eat')), makeMission(missionById('pet'))];
let missionTimers = [];

function pickNextMission() {
  const activeIds = activeMissions.map(m => m.id);
  let pool = MISSION_POOL.filter(m => !activeIds.includes(m.id) && !history.includes(m.id));
  if (!pool.length) pool = MISSION_POOL.filter(m => !activeIds.includes(m.id));
  if (!pool.length) pool = MISSION_POOL.slice();
  const def = pool[Math.floor(Math.random() * pool.length)];
  history.push(def.id); if (history.length > 4) history.shift();
  return makeMission(def);
}

function checkLevelUp() {
  let leveled = false, guard = 0;
  while (game.xp >= xpForLevel(game.level) && guard++ < 20) {
    game.xp -= xpForLevel(game.level); game.level++; leveled = true;
    SFX.play('levelup');
    showToast(`<span class="t-ico">★</span> <span>¡Nivel <b>${game.level}</b>! El hogar es más feliz</span>`, 'good');
    game.cats.forEach(c => { c.needs.carino = clamp(c.needs.carino + 10, 0, 100); });
    burstAt(244, 262, 'sparkle', 22);
  }
  return leveled;
}

game.onMission = (defId, cat) => {
  const m = activeMissions.find(x => x.id === defId && !x.done);
  if (!m) return;
  m.done = true; m.who = cat.name;
  game.score += m.reward; game.xp += m.reward;
  renderMissions();
  SFX.play('mission');
  showToast(`<span class="t-ico">${iconSvg(m.icon)}</span> <span>Misión cumplida: <b>+${m.reward}</b> pezcados</span>`, 'good');
  if (cat && !cat.hidden) burstAt(cat.x, cat.y - 12, 'sparkle', 8);
  checkLevelUp();
  updateHeader();
  const timer = setTimeout(() => {
    const idx = activeMissions.findIndex(x => x.uid === m.uid);
    if (idx !== -1) { activeMissions[idx] = pickNextMission(); renderMissions(); }
  }, 1150);
  missionTimers.push(timer);
};

/* ================================================================== */
/*  UI: header, cat cards, missions, toasts                           */
/* ================================================================== */
function updateHeader() {
  levelLabel.textContent = `Nivel ${game.level}`;
  const need = xpForLevel(game.level);
  xpFill.style.width = `${clamp(Math.round(game.xp / need * 100), 0, 100)}%`;
  scoreEl.textContent = game.score;
  const avg = game.cats.reduce((s, c) => s + NEED_KEYS.reduce((a, k) => a + c.needs[k], 0) / 4, 0) / game.cats.length;
  moodEl.textContent = `${Math.round(avg)}%`;
}

function statusFor(cat) {
  if (cat.state === 'idle' && cat.micro) {
    if (cat.micro === 'sit') return 'Sentadita mirando el living';
    if (cat.micro === 'groom') return 'Acicalándose el pelito';
    if (cat.micro === 'stretch') return 'Estirando patitas';
    if (cat.micro === 'interact') return 'Olisqueando a su compi';
  }
  switch (cat.state) {
    case 'sleep': return 'Durmiendo en el sofá';
    case 'rest': return 'Descansando en la alfombra';
    case 'hide': return 'Escondida bajo el sofá';
    case 'friend': { const f = cat.friendId ? catById(cat.friendId) : null; return f ? `Olisqueando a ${f.name}` : 'Saludando a su compi'; }
    case 'table': return 'Saltando en la mesa';
    case 'table_play': return 'Jugando con la taza';
    case 'dresser': return 'Explorando la cómoda';
    case 'dresser_play': return 'Jugando con el florero';
    case 'scratch': return 'Afila sus uñitas';
    case 'eat': return 'Ñam ñam, comiendo';
    case 'move':
      if (cat.pending?.act === 'friend') { const f = cat.pending.friendId ? catById(cat.pending.friendId) : null; return `Yendo a saludar a ${f ? f.name : 'su compi'}`; }
      if (cat.pending) return `Yendo a ${cat.pending.label.toLowerCase()}`;
      if (cat.auto) return 'Paseando por el living';
      if (cat.surface === 'floor' && cat.step?.toSurface === 'floor' && cat.x > 90 && cat.x < 104) return 'Saliendo de su escondite';
      return 'En camino';
    default:
      if (cat.needs.carino < 32) return 'Pide mimos ♥';
      if (cat.needs.comida < 30) return 'Le rugen las tripas';
      if (cat.needs.energia < 28) return 'Tiene mucho sueño';
      if (cat.needs.juego < 28) return 'Quiere jugar ya';
      return 'Tranquila en casa';
  }
}

function buildCatCards() {
  catCardsEl.innerHTML = '';
  for (const cat of game.cats) {
    const sp = sprites[cat.id];
    const breed = breedOf(cat), coat = coatOf(cat), eye = eyeOf(cat);
    const card = document.createElement('button');
    card.type = 'button'; card.className = 'cat-card'; card.dataset.id = cat.id;
    card.setAttribute('aria-pressed', 'false');
    card.title = `${cat.name}: ${breed.name} · ${coat.name} · ojos ${eye.plural}`;
    card.innerHTML = `
      <canvas class="cat-avatar" width="32" height="32" aria-hidden="true"></canvas>
      <div class="cat-main">
        <div class="cat-top"><span class="cat-name">${cat.name}</span><span class="cat-trait">${cat.trait}</span></div>
        <div class="cat-breed"><b>${breed.name}</b><i>·</i><span>${coat.name}</span></div>
        <div class="cat-status"><i class="mood-dot"></i><span class="status-text"></span></div>
      </div>
      <div class="cat-needs">
        ${NEED_KEYS.map(k => `<div class="need ${k}" data-need="${k}" title="${NEED_LABEL[k]}"><span class="n-ico">${NEED_ICONS[k]}</span><div class="bar"><i></i></div></div>`).join('')}
      </div>`;
    const av = card.querySelector('.cat-avatar').getContext('2d'); av.imageSmoothingEnabled = false; av.drawImage(sp.idle[0][1], 0, 0);
    card.addEventListener('click', () => { SFX.unlock(); selectCat(cat.id, true); });
    catCardsEl.appendChild(card);
  }
}

const cardRefs = {};
function refreshCatCards(force = false) {
  for (const cat of game.cats) {
    const card = catCardsEl.querySelector(`.cat-card[data-id="${cat.id}"]`); if (!card) continue;
    const sel = cat.id === game.selectedId;
    if (force || card.classList.contains('is-selected') !== sel) {
      card.classList.toggle('is-selected', sel); card.setAttribute('aria-pressed', String(sel));
    }
    const st = statusFor(cat), statusEl = card.querySelector('.cat-status'), stText = card.querySelector('.status-text');
    const mood = NEED_KEYS.reduce((a, k) => a + cat.needs[k], 0) / 4;
    const cls = mood < 35 ? 'low' : mood < 58 ? 'mid' : '';
    if (stText.textContent !== st) stText.textContent = st;
    if (force || statusEl.dataset.s !== st) { statusEl.dataset.s = st; statusEl.classList.toggle('low', cls === 'low'); statusEl.classList.toggle('mid', cls === 'mid'); }
    for (const k of NEED_KEYS) {
      const need = card.querySelector(`.need[data-need="${k}"]`); if (!need) continue;
      const v = Math.round(cat.needs[k]);
      const bar = need.querySelector('.bar i'); bar.style.width = `${clamp(v, 0, 100)}%`;
      if (force || need.dataset.v !== String(v)) { need.dataset.v = v; need.classList.toggle('is-low', v < 25); }
    }
  }
}

function renderMissions() {
  missionListEl.innerHTML = '';
  for (const m of activeMissions) {
    const el = document.createElement('div');
    el.className = `mission${m.done ? ' done' : ''}${m.fresh && !m.done ? ' enter' : ''}`; m.fresh = false;
    el.innerHTML = `
      <span class="m-ico">${iconSvg(m.icon)}</span>
      <span class="m-text">${m.text}</span>
      <span class="m-reward">+${m.reward}</span>
      <span class="m-check" aria-hidden="true"></span>`;
    missionListEl.appendChild(el);
  }
  const done = activeMissions.filter(m => m.done).length;
  missionCountEl.textContent = `${done}/3`;
}

function showToast(html, cls = '') {
  const el = document.createElement('div'); el.className = `toast ${cls}`; el.innerHTML = html;
  toastsEl.appendChild(el);
  while (toastsEl.children.length > 3) toastsEl.firstElementChild.remove();
  setTimeout(() => el.remove(), 3600);
}

let hintTimer = 0;
function setHint(msg, hold = 5) {
  hintText.textContent = msg; hintTimer = hold;
}
function defaultHint() {
  const c = selectedCat();
  return game.zones
    ? 'Zonas visibles: haz clic en una zona para ordenar una actividad a ' + c.name + '.'
    : `Elige un gatito y haz clic en un objeto del living para darle una orden.`;
}

function drawPortrait(cat) {
  const p = selPortrait.getContext('2d'); p.imageSmoothingEnabled = false;
  p.clearRect(0, 0, 32, 32);
  const sp = sprites[cat.id];
  p.drawImage(cat.state === 'sleep' || cat.state === 'rest' ? sp.sleep[0] : sp.idle[0][1], 0, 0);
}

function refreshSelected(force = false) {
  const c = selectedCat();
  if (force) { drawPortrait(c); if (selectedCatEl) selectedCatEl.title = `${c.name}: ${genomeLine(c)}`; }
  if (force || selName.textContent !== c.name) selName.textContent = c.name;
  const st = statusFor(c);
  if (selStatus.textContent !== st) selStatus.textContent = st;
}

/* ================================================================== */
/*  Gatoteca: breed, coat and eye archive                             */
/* ================================================================== */
const gatoteca = {
  open: false, breedId: BREEDS[0].id, coatId: COATS[0].id, eye: BREEDS[0].eyes[0],
  spriteSet: null, lastFocus: null,
};
const SHOWCASE = ['idle', 'walk', 'run', 'sit', 'play', 'groom', 'stretch', 'jump', 'interact', 'sleep', 'eat', 'scratch'];

function gatotecaGenome() {
  const bi = Math.max(0, BREEDS.findIndex(b => b.id === gatoteca.breedId));
  const ci = Math.max(0, COATS.findIndex(c => c.id === gatoteca.coatId));
  const seed = 5100 + bi * 101 + ci * 17;
  return makeGenome(seed, { breedId: gatoteca.breedId, coatId: gatoteca.coatId, eye: gatoteca.eye, patternSeed: 900 + bi * 131 + ci * 29 });
}
function updateGatoteca(rebuild = false) {
  const breed = BREED_BY_ID[gatoteca.breedId] || BREEDS[0];
  const coat = COAT_BY_ID[gatoteca.coatId] || COATS[0];
  if (!breed.eyes.includes(gatoteca.eye)) gatoteca.eye = breed.eyes[0];
  const eye = EYES[gatoteca.eye] || EYES.amber;
  gBreed.textContent = breed.name;
  gDesc.textContent = breed.desc;
  gTraits.innerHTML = breed.traits.map(t => `<span>${t}</span>`).join('');
  gCoat.textContent = coat.name;
  gEye.innerHTML = `<i class="eye-swatch" style="background:${eye.hex}"></i>Ojos ${eye.plural}`;
  for (const btn of gBreeds.querySelectorAll('[data-breed]')) btn.setAttribute('aria-pressed', String(btn.dataset.breed === breed.id));
  for (const btn of gCoats.querySelectorAll('[data-coat]')) btn.setAttribute('aria-pressed', String(btn.dataset.coat === coat.id));
  gEyes.innerHTML = breed.eyes.map(id => {
    const e = EYES[id] || EYES.amber;
    return `<button class="chip" type="button" data-eye="${id}" aria-pressed="${id === gatoteca.eye}"><i class="eye-swatch" style="background:${e.hex}"></i>${e.name}</button>`;
  }).join('');
  if (rebuild || !gatoteca.spriteSet) gatoteca.spriteSet = buildCatSprites(gatotecaGenome());
}
function initGatoteca() {
  gBreeds.innerHTML = BREEDS.map(b => `<button class="chip" type="button" data-breed="${b.id}" aria-pressed="false">${b.name}</button>`).join('');
  gCoats.innerHTML = COATS.map(c => `<button class="chip" type="button" data-coat="${c.id}" aria-pressed="false"><i class="swatch" style="background:${c.base}"></i>${c.name}</button>`).join('');
  $('gatoteca-breed-count').textContent = `${BREEDS.length} razas`;
  $('gatoteca-coat-count').textContent = `${COATS.length} pelajes`;
  gBreeds.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-breed]'); if (!btn) return;
    gatoteca.breedId = btn.dataset.breed;
    gatoteca.eye = (BREED_BY_ID[gatoteca.breedId] || BREEDS[0]).eyes[0];
    SFX.unlock(); SFX.play('toggle'); updateGatoteca(true);
  });
  gCoats.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-coat]'); if (!btn) return;
    gatoteca.coatId = btn.dataset.coat;
    SFX.unlock(); SFX.play('toggle'); updateGatoteca(true);
  });
  gEyes.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-eye]'); if (!btn) return;
    gatoteca.eye = btn.dataset.eye;
    SFX.unlock(); SFX.play('toggle'); updateGatoteca(true);
  });
  updateGatoteca(true);
  btnGatoteca.addEventListener('click', openGatoteca);
  $('gatoteca-close').addEventListener('click', closeGatoteca);
  gatotecaEl.addEventListener('pointerdown', ev => { if (ev.target.closest('[data-gatoteca-close]')) closeGatoteca(); });
}
function openGatoteca() {
  if (gatoteca.open) return;
  const g = selectedCat().genome;
  gatoteca.breedId = g.breedId; gatoteca.coatId = g.coatId; gatoteca.eye = g.eye;
  gatoteca.open = true; gatoteca.lastFocus = document.activeElement;
  updateGatoteca(true);
  gatotecaEl.hidden = false; document.body.classList.add('modal-open');
  SFX.unlock(); SFX.play('toggle');
  hideTooltip();
  $('gatoteca-close').focus();
}
function closeGatoteca() {
  if (!gatoteca.open) return;
  gatoteca.open = false; gatotecaEl.hidden = true; document.body.classList.remove('modal-open');
  SFX.play('toggle');
  const prev = gatoteca.lastFocus; gatoteca.lastFocus = null;
  // restore focus after the closing click/pointer event finishes
  if (prev && prev.focus) setTimeout(() => { if (!gatoteca.open) prev.focus(); }, 0);
}
function drawGatotecaPreview(animT) {
  const set = gatoteca.spriteSet; if (!set) return;
  const c = gatotecaCanvas.getContext('2d'); c.imageSmoothingEnabled = false;
  c.fillStyle = '#3f3228'; c.fillRect(0, 0, 128, 128);
  // tiny pixel rug so the cat feels at home
  c.fillStyle = 'rgba(20,14,10,.35)'; c.fillRect(20, 98, 88, 14);
  c.fillStyle = '#554336'; c.fillRect(24, 94, 80, 14);
  c.fillStyle = '#6a5544'; c.fillRect(28, 96, 72, 10);
  c.fillStyle = 'rgba(255,236,203,.14)'; c.fillRect(32, 97, 64, 2);
  const segDur = 1.7, t = (animT + 0.2) % (SHOWCASE.length * segDur), idx = Math.floor(t / segDur), local = t - idx * segDur;
  const pose = SHOWCASE[idx];
  let spr;
  if (pose === 'sleep') spr = set.sleep[Math.floor(local * 1.2) % 2];
  else {
    const frames = set[pose] || set.idle;
    const fps = pose === 'idle' || pose === 'sit' ? 1.5 : pose === 'run' ? 11 : pose === 'walk' ? 8 : (pose === 'stretch' || pose === 'interact') ? 2.4 : pose === 'jump' ? 5 : 5;
    spr = frames[Math.floor(local * fps) % frames.length][0];
  }
  c.drawImage(spr, 0, 0, 32, 32, 0, 0, 128, 128);
}

/* ---------- tooltip ---------- */
function showTooltip(kind, title, sub, iconName, ev) {
  tooltip.hidden = false;
  tooltip.classList.toggle('cat', kind === 'cat');
  tipIcon.innerHTML = iconSvg(iconName);
  if (tipTitle.textContent !== title) tipTitle.textContent = title;
  if (tipSub.textContent !== sub) tipSub.textContent = sub;
  const sr = stage.getBoundingClientRect(), tr = tooltip.getBoundingClientRect();
  const sc = sr.width / W, sy = sr.height / H;
  const wx = (ev.clientX - sr.left) / sc, wy = (ev.clientY - sr.top) / sy;
  let left = wx * sc + 14, top = wy * sy + 16;
  if (left + tr.width > sr.width - 6) left = wx * sc - tr.width - 12;
  if (top + tr.height > sr.height - 6) top = wy * sy - tr.height - 12;
  tooltip.style.left = `${Math.max(4, left)}px`; tooltip.style.top = `${Math.max(4, top)}px`;
}
function hideTooltip() { tooltip.hidden = true; }

/* ================================================================== */
/*  Selection + petting                                               */
/* ================================================================== */
let lastCanvasCatClick = { id: null, t: 0 };
function selectCat(id, announce = false) {
  if (game.selectedId === id) { refreshCatCards(true); refreshSelected(true); return; }
  game.selectedId = id; SFX.play('select');
  refreshCatCards(true); refreshSelected(true);
  if (announce) setHint(`${catById(id).name} está lista. Haz clic en un objeto o pulsa «Acariciar».`);
  updateHoverFromLast();
}

let lastPetAt = 0;
function petSelected(fromTouch = false) {
  if (game.paused) return;
  const cat = selectedCat(); const now = performance.now();
  if (now - lastPetAt < 320) return; lastPetAt = now;
  SFX.unlock();
  cat.needs.carino = clamp(cat.needs.carino + 12, 0, 100);
  cat.petFlash = 0.55;
  cat.micro = null; cat.microTime = 0; cat.microTimer = 3 + Math.random() * 3;
  game.onMission('pet', cat);
  if (cat.state === 'idle') cat.idleTimer = Math.max(cat.idleTimer, 3.5);
  if (cat.wantPetsTimer < 2) cat.wantPetsTimer = 6;
  const px = cat.hidden ? 110 : cat.x, py = cat.hidden ? 176 : cat.y - 12;
  for (let i = 0; i < 6; i++) game.particles.push({ type: 'heart', x: px + (Math.random() - 0.5) * 14, y: py + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 12, vy: -16 - Math.random() * 14, t: 0, life: 0.8 + Math.random() * 0.5, col: i % 3 ? '#e58d7c' : '#f0b6a6', size: 1 });
  showBubble(cat, 'PURR', 1.1);
  SFX.play('pet');
  setHint(`Acariciaste a ${cat.name}. Su cariño sube +12 ♥`, 3.5);
  refreshSelected(true); refreshCatCards(true); updateHeader();
}

/* ================================================================== */
/*  Particles, bubbles and action feedback                            */
/* ================================================================== */
function particle(type, x, y, opts = {}) {
  if (game.particles.length > 140) return;
  game.particles.push({ type, x, y, vx: opts.vx ?? 0, vy: opts.vy ?? 0, t: 0, life: opts.life ?? 0.8, col: opts.col || '#f0e3cc', size: opts.size || 1, text: opts.text || '', grav: opts.grav ?? 0, wob: opts.wob ?? 0, seed: Math.random() * 6.28 });
}
function burstAt(x, y, type = 'sparkle', n = 8) {
  const cols = ['#f5e8cc', '#e7b96f', '#fff7e8'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 10 + Math.random() * 26;
    particle(type, x + (Math.random() - .5) * 8, y + (Math.random() - .5) * 6, { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, life: 0.55 + Math.random() * 0.5, col: cols[i % cols.length], size: type === 'sparkle' ? 1 : 1, grav: type === 'confetti' ? 30 : 8 });
  }
}
function showBubble(cat, text, life = 1.25) {
  if (!text) return;
  const ex = game.bubbles.find(b => b.cat === cat);
  if (ex) { ex.text = text; ex.t = 0; ex.life = life; return; }
  if (game.bubbles.length > 4) game.bubbles.shift();
  game.bubbles.push({ cat, text, t: 0, life });
}
function addMarker(hs, cat) {
  const hidden = hs.act === 'hide';
  const x = hidden ? HIDE.approach.x : hs.target.x;
  const y = hidden ? HIDE.approach.y : hs.target.y;
  game.markers.push({ x, y, t: 0, life: 1.25, col: cat.id === 'mochi' ? '#f0e7d6' : '#ffe2a8' });
}

game.bubble = (cat, text, life = 1.2) => showBubble(cat, text, life);
game.zzz = (cat, light = false) => {
  particle('zzz', cat.x + 6 + Math.random() * 4, cat.y - 11, { vx: 5 + Math.random() * 4, vy: -9 - Math.random() * 4, life: 1.8 + Math.random() * 0.5, col: light ? '#d7cbbb' : '#f4e6c8', size: 1, text: Math.random() < 0.35 ? 'Z' : 'z', wob: 0.6 });
};
game.actionSparkle = (cat, state) => {
  const tables = { table: [cat.x - 5 + Math.random() * 14, cat.y - 12], table_play: [264 + Math.random() * 10, 161 + Math.random() * 6], dresser: [cat.x - 8 + Math.random() * 16, cat.y - 13], dresser_play: [388 + Math.random() * 8, 71 + Math.random() * 6] };
  const [x, y] = tables[state] || [cat.x, cat.y - 12];
  if (state === 'table_play' || state === 'dresser_play') {
    particle('note', x, y, { vx: (Math.random() - .5) * 10, vy: -12 - Math.random() * 8, life: 1.0 + Math.random() * 0.4, col: Math.random() < .5 ? '#ffd48a' : '#f2e5cf', text: Math.random() < .5 ? '♪' : '♥', wob: 1.1 });
  } else {
    particle('sparkle', x, y, { vx: (Math.random() - .5) * 14, vy: -8 - Math.random() * 10, life: 0.55 + Math.random() * 0.3, col: Math.random() < .5 ? '#ffe1a4' : '#fff7e8' });
  }
};
game.scratchFx = (cat) => {
  const x = cat.x - 11, y = cat.y + 1;
  for (let i = 0; i < 2; i++) particle('fiber', x + (Math.random() - .5) * 5, y + (Math.random() - .5) * 10, { vx: -16 - Math.random() * 22, vy: -8 + Math.random() * 16, life: 0.35 + Math.random() * 0.3, col: Math.random() < .5 ? '#e2c496' : '#b58d5e', grav: 42, size: 1 });
  particle('claw', x - 1, y - 4 + Math.random() * 8, { vx: -10, vy: -6, life: 0.24, col: '#fff6e2' });
  if (Math.random() < 0.55) SFX.play('scratch');
};
game.eatFx = (cat) => {
  const bx = 400 + Math.random() * 10, by = 264 + Math.random() * 4;
  for (let i = 0; i < 2; i++) particle('crumb', bx, by, { vx: -8 + Math.random() * 10, vy: -8 - Math.random() * 8, life: 0.45 + Math.random() * 0.25, col: Math.random() < .5 ? '#c99358' : '#9b6a3c', grav: 70 });
  if (Math.random() < 0.5) particle('heart', cat.x + 10, cat.y - 9, { vx: 2, vy: -9, life: 0.8, col: '#f1b39d' });
};
game.onActionStart = (cat, act) => {
  cat.hideSaid = false; cat.scratched = false;
  const texts = { sofa_sleep: 'ZZZ...', rug_rest: 'A DESCANSAR', table: '¡WOO!', table_play: '¿JUGAMOS?', dresser: '¡MIRADME!', dresser_play: '¡MÍO!', scratch: 'RASCA-RASCA', eat: 'ÑAM ÑAM' };
  if (texts[act]) showBubble(cat, texts[act], act === 'sofa_sleep' || act === 'rug_rest' ? 1.1 : 1.25);
  if (act === 'eat') SFX.play('eat');
  if (act === 'scratch') SFX.play('scratch');
  if (['table', 'table_play', 'dresser', 'dresser_play', 'scratch'].includes(act)) SFX.play('jump');
  if (['table_play', 'dresser_play'].includes(act)) {
    const [x, y] = act === 'table_play' ? [264, 160] : [388, 70];
    for (let i = 0; i < 3; i++) particle('note', x + Math.random() * 8, y, { vx: -6 + Math.random() * 12, vy: -14 - Math.random() * 8, life: 1.1, col: i % 2 ? '#ffd48a' : '#f5e8d2', text: i % 2 ? '♪' : '♥', wob: 1.2 });
  }
  refreshSelected(true); refreshCatCards();
};
game.onActionEnd = (cat, st) => {
  if (st === 'sofa_sleep' || st === 'rest') { burstAt(cat.x, cat.y - 8, 'heart', 3); }
  refreshSelected(true); refreshCatCards();
};
game.onScratchDone = (cat) => { setHint(`${cat.name} dejó el rascador como nuevo. ¡Buen estiramiento!`, 4); };

function updateParticles(dt) {
  for (const p of game.particles) {
    p.t += dt;
    p.x += (p.vx + (p.wob ? Math.sin(p.t * 5 + p.seed) * p.wob * 8 : 0)) * dt;
    p.y += p.vy * dt; p.vy += p.grav * dt;
  }
  game.particles = game.particles.filter(p => p.t < p.life);
  for (const b of game.bubbles) b.t += dt;
  game.bubbles = game.bubbles.filter(b => b.t < b.life);
  for (const m of game.markers) m.t += dt;
  game.markers = game.markers.filter(m => m.t < m.life);
}

/* ================================================================== */
/*  Orders                                                            */
/* ================================================================== */
function commandHotspot(hs, cat = selectedCat()) {
  if (game.paused) return;
  SFX.unlock();
  const wasOnSurface = cat.surface !== 'floor' && cat.surface === hs.surface;
  orderCat(game, cat, hs);
  addMarker(hs, cat);
  SFX.play('command');
  if (wasOnSurface) showBubble(cat, '¡OTRA VEZ!', 0.9);
  else if (hs.act === 'hide') showBubble(cat, 'SHHH…', 0.95);
  setHint(`${cat.name}: «${hs.action}». ${hs.hint}`, 5.2);
  hideTooltip(); game.hoverCat = null; game.hoverSpot = null; game.hoverKey = ''; stage.classList.remove('is-pointing');
  refreshSelected(true); refreshCatCards(true);
}

/* ================================================================== */
/*  Pointer picking + tooltip                                         */
/* ================================================================== */
function worldFromEvent(ev) {
  const r = stage.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}
function pickCat(x, y) {
  let best = null, bd = Infinity;
  for (const c of game.cats) {
    if (catHiddenVisual(c)) continue;
    const dx = (x - c.x) / 14, dy = (y - (c.y - (c.hopZ || 0) * 0.75)) / 11.5;
    const d = dx * dx + dy * dy;
    if (d <= 1 && d < bd) { bd = d; best = c; }
  }
  return best;
}
function pickSpot(x, y) {
  for (const hs of HOTSPOTS) {
    const [rx, ry, rw, rh] = hs.rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return hs;
  }
  return null;
}
let lastPointer = null;
function processHover(ev, force = false) {
  if (ev.pointerType === 'touch') return;
  if (game.paused) return;
  lastPointer = ev;
  const { x, y } = worldFromEvent(ev);
  const c = pickCat(x, y), hs = c ? null : pickSpot(x, y);
  const key = c ? `cat:${c.id}:${game.selectedId}` : hs ? `spot:${hs.id}:${game.selectedId}` : '';
  game.hoverCat = c; game.hoverSpot = hs;
  stage.classList.toggle('is-pointing', !!(c || hs));
  if (!force && key === game.hoverKey) {
    if (key) { const tr = tooltip.getBoundingClientRect(), sr = stage.getBoundingClientRect(); let left = ev.clientX - sr.left + 14, top = ev.clientY - sr.top + 16; if (left + tr.width > sr.width - 6) left = ev.clientX - sr.left - tr.width - 12; if (top + tr.height > sr.height - 6) top = ev.clientY - sr.top - tr.height - 12; tooltip.style.left = `${Math.max(4, left)}px`; tooltip.style.top = `${Math.max(4, top)}px`; }
    return;
  }
  game.hoverKey = key;
  if (c) {
    const sel = c.id === game.selectedId;
    const line = `${breedOf(c).name} · ${coatOf(c).name}`;
    showTooltip('cat', c.name, sel ? `${line} · ya elegida` : `${line} · clic para elegir`, 'heart', ev);
  } else if (hs) {
    const sel = selectedCat();
    showTooltip('spot', hs.label, `${hs.action} · ${sel.name}`, hs.icon, ev);
  } else hideTooltip();
}
function updateHoverFromLast() { if (lastPointer) processHover(lastPointer, true); }

function handleTap(ev) {
  if (game.paused) return;
  const { x, y } = worldFromEvent(ev);
  if (ev.pointerType === 'touch') { game.hoverKey = ''; hideTooltip(); }
  const c = pickCat(x, y);
  if (c) {
    SFX.unlock();
    const now = performance.now();
    if (game.selectedId === c.id && lastCanvasCatClick.id === c.id && now - lastCanvasCatClick.t < 380) { selectCat(c.id); petSelected(true); lastCanvasCatClick.t = 0; return; }
    lastCanvasCatClick = { id: c.id, t: now };
    selectCat(c.id, true);
    return;
  }
  const hs = pickSpot(x, y);
  if (hs) commandHotspot(hs, selectedCat());
}

/* ================================================================== */
/*  Rendering helpers                                                 */
/* ================================================================== */
function catVisual(cat, animT) {
  let pose = 'idle', frame = 0, dir = cat.facing, z = cat.hopZ || 0, special = null;
  if (cat.state === 'move' && cat.step) {
    if (cat.step.type === 'hop') { pose = 'jump'; frame = cat.step.t > 0.5 ? 1 : 0; }
    else {
      const speed = cat.step.speed || (cat.auto ? 46 : 68);
      const running = speed >= 66;
      pose = running ? 'run' : 'walk';
      frame = Math.floor(cat.walkPhase * (running ? 3.6 : 3.0)) % (running ? 8 : 12);
    }
  } else {
    const s = cat.seed;
    switch (cat.state) {
      case 'sleep': special = 'sleep'; frame = Math.floor(animT * 0.9 + s * 2) % 2; break;
      case 'rest': special = 'sleepLeft'; frame = Math.floor(animT * 0.8 + s * 2) % 2; break;
      case 'hide': special = 'hide'; break;
      case 'table': case 'dresser': pose = 'idle'; frame = Math.floor(animT / 1.15 + s * 2) % 2; break;
      case 'table_play': case 'dresser_play': pose = 'play'; frame = Math.floor(animT * 7.5 + s * 2) % 4; break;
      case 'scratch': pose = 'scratch'; frame = Math.floor(animT * 9 + s * 2) % 4; break;
      case 'eat': pose = 'eat'; frame = Math.floor(animT * 6.5 + s * 2) % 2; break;
      case 'friend': pose = 'interact'; frame = Math.floor(animT * 2.4 + s * 2) % 2; break;
      default:
        if (cat.micro === 'sit') { pose = 'sit'; frame = Math.floor(animT * 1.15 + s * 2) % 4; }
        else if (cat.micro === 'groom') { pose = 'groom'; frame = Math.floor(animT * 5 + s * 2) % 4; }
        else if (cat.micro === 'stretch') { pose = 'stretch'; frame = Math.floor(animT * 2.4 + s * 2) % 2; }
        else if (cat.micro === 'interact') { pose = 'interact'; frame = Math.floor(animT * 2.2 + s * 2) % 2; }
        else {
          const cyc = Math.floor(animT / 1.1 + s * 2) % 7;
          pose = 'idle'; frame = cyc === 5 ? 2 : cyc === 6 ? 3 : cyc % 2;
        }
        break;
    }
  }
  return { pose, frame, dir, z, special };
}
function catSprite(cat, vis) {
  const sp = sprites[cat.id];
  if (vis.special === 'sleep') return sp.sleep[vis.frame % 2];
  if (vis.special === 'sleepLeft') return sp.sleepLeft[vis.frame % 2];
  const set = sp[vis.pose] || sp.idle;
  const frames = set[vis.frame % set.length] || set[0];
  return frames[vis.dir] || frames[0];
}
function drawCat(ctx2, cat, animT) {
  const vis = catVisual(cat, animT);
  if (vis.special === 'hide') return;
  const onSurface = cat.surface !== 'floor';
  // Side-view cats stand on their paws around y+11 in sprite space; keep the contact shadow right under them.
  drawCatShadow(ctx2, cat.x, cat.y + 6.5, 12.5, 5.4, vis.z > 0.2 ? 0.13 : onSurface ? 0.17 : 0.2);
  const spr = catSprite(cat, vis);
  const lift = vis.z * 0.72;
  const bob = 0;
  ctx2.globalAlpha = 1;
  ctx2.drawImage(spr, Math.round(cat.x - 16), Math.round(cat.y - 16 - lift + bob), 32, 32);
}

function drawHiddenPeek(ctx2, cat, animT) {
  ctx2.save(); ctx2.beginPath(); ctx2.rect(108, 178, 12, 20); ctx2.clip();
  drawHiddenPeekSprite(ctx2, cat.genome, animT);
  ctx2.restore();
}

function drawPin(ctx2, x, y, animT) {
  const bob = Math.round(Math.sin(animT * 5.2) * 1.4);
  x = Math.round(x); y = Math.round(y + bob);
  ctx2.fillStyle = 'rgba(14,10,7,.28)'; ctx2.fillRect(x - 6, y - 6, 14, 12);
  pRound(ctx2, x - 7, y - 8, 14, 12, 2, '#1b1512');
  pRound(ctx2, x - 6, y - 7, 12, 10, 1, '#f4e4c8');
  pHeart(ctx2, x - 3, y - 5, '#cc5a4b', 5);
  ctx2.fillStyle = '#1b1512'; ctx2.fillRect(x - 2, y + 4, 5, 1); ctx2.fillRect(x - 1, y + 5, 3, 1); ctx2.fillRect(x, y + 6, 1, 1);
}

function drawArrowMarker(ctx2, m) {
  const k = m.t / m.life, x = Math.round(m.x), y = Math.round(m.y);
  const grow = 5 + Math.round(k * 13), al = clamp(1 - k, 0, 1);
  ctx2.save(); ctx2.globalAlpha = Math.min(1, al * 1.4);
  // expanding pixel ring
  const ringCol = m.col;
  for (let i = 0; i < 4; i++) {
    const g = grow - i * 3; if (g < 4) continue;
    const a = clamp(1 - k * 1.1 - i * 0.18, 0, 1); if (a <= 0) continue;
    ctx2.globalAlpha = a * 0.9;
    const c = i === 0 ? '#1b1410' : ringCol;
    ctx2.fillStyle = c;
    ctx2.fillRect(x - g, y - Math.round(g * .6), 4, 1); ctx2.fillRect(x + g - 3, y - Math.round(g * .6), 4, 1);
    ctx2.fillRect(x - g, y + Math.round(g * .6), 4, 1); ctx2.fillRect(x + g - 3, y + Math.round(g * .6), 4, 1);
    ctx2.fillRect(x - g, y - Math.round(g * .6), 1, 4); ctx2.fillRect(x + g, y - Math.round(g * .6), 1, 4);
    ctx2.fillRect(x - g, y + Math.round(g * .6) - 3, 1, 4); ctx2.fillRect(x + g, y + Math.round(g * .6) - 3, 1, 4);
  }
  // bouncing down-chevron
  ctx2.globalAlpha = Math.min(1, (1 - k) * 2.2);
  const bob = Math.round(Math.sin(m.t * 12) * 2);
  const ay = y - 16 + bob - Math.round((1 - Math.min(1, m.t * 5)) * 8);
  ctx2.fillStyle = '#1b1512'; ctx2.fillRect(x - 5, ay - 1, 11, 3); ctx2.fillRect(x - 3, ay + 2, 7, 2); ctx2.fillRect(x - 1, ay + 4, 3, 2);
  ctx2.fillStyle = m.col; ctx2.fillRect(x - 4, ay, 9, 1); ctx2.fillRect(x - 2, ay + 1, 5, 1); ctx2.fillRect(x - 1, ay + 2, 3, 1); ctx2.fillRect(x, ay + 3, 1, 1);
  ctx2.restore();
}

function dashRect(ctx2, x, y, w, h, color, phase, dash = 4, gap = 3, thick = 1, inset = 0) {
  ctx2.fillStyle = color;
  const x0 = x + inset, y0 = y + inset, x1 = x + w - 1 - inset, y1 = y + h - 1 - inset, period = dash + gap;
  for (let px = x0; px <= x1; px += period) {
    const p = ((px - x0 + phase) % period + period) % period; if (p >= dash) continue;
    const len = Math.min(dash - p, x1 - px + 1); ctx2.fillRect(px, y0, len, thick); ctx2.fillRect(px, y1 - thick + 1, len, thick);
  }
  for (let py = y0; py <= y1; py += period) {
    const p = ((py - y0 + phase) % period + period) % period; if (p >= dash) continue;
    const len = Math.min(dash - p, y1 - py + 1); ctx2.fillRect(x0, py, thick, len); ctx2.fillRect(x1 - thick + 1, py, thick, len);
  }
}

function drawSpotHighlight(ctx2, hs, animT, strong) {
  const [x, y, w, h] = hs.rect, pulse = 0.5 + 0.5 * Math.sin(animT * 4.4 + x * 0.05);
  ctx2.fillStyle = `rgba(255,238,206,${strong ? 0.13 + 0.05 * pulse : 0.06 + 0.025 * pulse})`;
  ctx2.fillRect(x, y, w, h);
  const phase = Math.floor(animT * 9) % 7;
  // dark under-stroke for readability on pale furniture, then cream dashes
  dashRect(ctx2, x, y, w, h, 'rgba(24,17,12,.55)', phase, 4, 3, 1, 1);
  dashRect(ctx2, x, y, w, h, strong ? 'rgba(255,245,221,.98)' : `rgba(255,234,196,${0.6 + 0.3 * pulse})`, phase, 4, 3, 1, 0);
  // solid corner brackets
  const c = strong ? '#fff6e2' : '#f5dfb8', bs = 5;
  ctx2.fillStyle = 'rgba(24,17,12,.65)';
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w - 1, y, -1, 1], [x, y + h - 1, 1, -1], [x + w - 1, y + h - 1, -1, -1]]) {
    ctx2.fillRect(Math.min(cx, cx + sx * bs) - 1, cy - 1, bs + 2, 2); ctx2.fillRect(cx - 1, Math.min(cy, cy + sy * bs) - 1, 2, bs + 2);
  }
  ctx2.fillStyle = c;
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w - 1, y, -1, 1], [x, y + h - 1, 1, -1], [x + w - 1, y + h - 1, -1, -1]]) {
    ctx2.fillRect(Math.min(cx, cx + sx * bs), cy, bs, 1); ctx2.fillRect(cx, Math.min(cy, cy + sy * bs), 1, bs);
  }
}

function drawZoneBadge(ctx2, hs, animT, strong) {
  const [x, y, w, h] = hs.rect, cx = Math.round(x + w / 2), cy = Math.round(y + h / 2);
  const pulse = 0.5 + 0.5 * Math.sin(animT * 5 + x);
  ctx2.fillStyle = 'rgba(18,13,10,.55)'; pRound(ctx2, cx - 6, cy - 5, 13, 13, 2, 'rgba(18,13,10,.55)');
  pRound(ctx2, cx - 7, cy - 7, 14, 14, 2, '#1b1511');
  pRound(ctx2, cx - 6, cy - 6, 12, 12, 1, strong ? '#f6e3bd' : '#d8c3a0');
  ctx2.fillStyle = strong ? '#8a3e31' : '#3a2b1f'; ctx2.fillRect(cx - 1, cy - 2, 3, 5); ctx2.fillRect(cx - 2, cy - 1, 5, 3);
  ctx2.fillStyle = `rgba(255,244,221,${0.0})`; ctx2.fillRect(cx + 6, cy + 6, 1, 1);
  ctx2.fillStyle = 'rgba(27,20,15,.65)'; ctx2.fillRect(cx - 2, cy + 8, 5, 1); ctx2.fillRect(cx - 1, cy + 9, 3, 1); ctx2.fillRect(cx, cy + 10, 1, 1);
}

function drawBubble(ctx2, b) {
  const cat = b.cat, hidden = cat.hidden || cat.state === 'hide';
  const bx = hidden ? 110 : cat.x, by = (hidden ? 188 : cat.y) - 22 - (cat.hopZ || 0) * 0.7;
  const rise = Math.min(6, b.t * 26);
  const tw = pTextWidth(b.text, 1, 1), bw = Math.max(18, tw + 9), bh = 13;
  let x = Math.round(bx - bw / 2), y = Math.round(by - bh - 4 - rise);
  x = clamp(x, 4, W - bw - 4); y = Math.max(5, y);
  const fade = clamp((b.life - b.t) / 0.22, 0, 1);
  ctx2.save(); ctx2.globalAlpha = fade;
  // tail
  const tx = clamp(Math.round(bx), x + 5, x + bw - 6);
  ctx2.fillStyle = '#231a14'; ctx2.fillRect(tx - 3, y + bh - 1, 6, 1); ctx2.fillRect(tx - 2, y + bh, 4, 1); ctx2.fillRect(tx - 1, y + bh + 1, 2, 1);
  ctx2.fillStyle = '#f7efdf'; ctx2.fillRect(tx - 2, y + bh - 1, 4, 1); ctx2.fillRect(tx - 1, y + bh, 2, 1);
  // bubble
  ctx2.fillStyle = 'rgba(20,14,10,.28)'; ctx2.fillRect(x + 2, y + 2, bw, bh);
  pRound(ctx2, x, y, bw, bh, 2, '#231a14');
  pRound(ctx2, x + 1, y + 1, bw - 2, bh - 2, 1, '#f7efdf');
  ctx2.fillStyle = 'rgba(255,255,255,.65)'; ctx2.fillRect(x + 3, y + 1, bw - 6, 1);
  pText(ctx2, b.text, x + Math.round((bw - tw) / 2), y + 4, '#2a2018', 1, 1);
  ctx2.restore();
}

function drawParticle(ctx2, p) {
  const k = p.t / p.life, fade = clamp((p.life - p.t) / 0.22, 0, 1);
  let x = Math.round(p.x), y = Math.round(p.y);
  ctx2.save(); ctx2.globalAlpha = fade;
  switch (p.type) {
    case 'heart': { pHeart(ctx2, x - 3, y - 3, '#231a14', 5); pHeart(ctx2, x - 2, y - 2, p.col, 5); break; }
    case 'sparkle': {
      const arm = k < .35 ? 2 : k < .7 ? 3 : 1;
      ctx2.fillStyle = p.col; ctx2.fillRect(x - arm, y, arm * 2 + 1, 1); ctx2.fillRect(x, y - arm, 1, arm * 2 + 1);
      ctx2.fillStyle = '#fffaf0'; ctx2.fillRect(x, y, 1, 1);
      if (arm > 1) { ctx2.fillStyle = 'rgba(255,247,230,.45)'; ctx2.fillRect(x - 1, y - 1, 3, 1); ctx2.fillRect(x - 1, y + 1, 3, 1); }
      break;
    }
    case 'zzz': pText(ctx2, p.text, x - 1, y - 2, '#231a14', 1, 1); pText(ctx2, p.text, x, y - 3, p.col, 1, 1); break;
    case 'note': pText(ctx2, p.text, x - 1, y - 2, '#231a14', 1, 1); pText(ctx2, p.text, x, y - 3, p.col, 1, 1); break;
    case 'fiber': ctx2.fillStyle = p.col; ctx2.fillRect(x, y, 2, 1); ctx2.fillStyle = '#231a14'; ctx2.fillRect(x - 1, y - 1, 1, 1); break;
    case 'crumb': ctx2.fillStyle = p.col; ctx2.fillRect(x, y, 2, 2); ctx2.fillStyle = 'rgba(255,236,200,.55)'; ctx2.fillRect(x, y, 1, 1); break;
    case 'claw': ctx2.fillStyle = p.col; ctx2.fillRect(x, y - 2, 1, 2); ctx2.fillRect(x - 1, y, 1, 2); ctx2.fillRect(x + 1, y + 1, 1, 1); break;
    case 'confetti': ctx2.fillStyle = p.col; ctx2.fillRect(x, y, p.size + 1, 1); break;
    case 'star': pText(ctx2, '♥', x - 1, y - 2, p.col, 1, 1); break;
  }
  ctx2.restore();
}

/* ================================================================== */
/*  Visual hidden-state helper                                         */
/* ================================================================== */
function catHiddenVisual(cat) {
  if (cat.hidden || cat.state === 'hide') return true;
  // Sneaking in/out of the secret spot under the sofa: only the little face peeks out until it clears the frame.
  return cat.state === 'move' && cat.surface === 'floor' && cat.x <= 109 && cat.y <= 250;
}

/* ================================================================== */
/*  Save state (localStorage, best effort)                             */
/* ================================================================== */
const SAVE_KEY = 'michi-home-save-v1';
function saveState() {
  try {
    const payload = {
      v: 1, t: Date.now(),
      selectedId: game.selectedId, score: game.score, xp: game.xp, level: game.level,
      muted: SFX.muted,
      cats: Object.fromEntries(game.cats.map(c => [c.id, NEED_KEYS.reduce((o, k) => { o[k] = Math.round(c.needs[k] * 10) / 10; return o; }, {})])),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch { /* storage unavailable: keep playing without persistence */ }
}
function restoreState() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch { d = null; }
  if (!d || d.v !== 1) return false;
  if (Number.isFinite(d.score)) game.score = Math.max(0, Math.round(d.score));
  if (Number.isFinite(d.xp)) game.xp = Math.max(0, Math.round(d.xp));
  if (Number.isFinite(d.level)) game.level = Math.max(1, Math.round(d.level));
  if (catById(d.selectedId)) game.selectedId = d.selectedId;
  if (d.cats && typeof d.cats === 'object') {
    for (const cat of game.cats) {
      const saved = d.cats[cat.id]; if (!saved) continue;
      for (const k of NEED_KEYS) if (Number.isFinite(saved[k])) cat.needs[k] = clamp(saved[k], 0, 100);
    }
  }
  if (d.muted) SFX.setMuted(true);
  return true;
}

/* ================================================================== */
/*  Sound, zones and pause toggles                                     */
/* ================================================================== */
function syncSoundButton() {
  const muted = SFX.muted;
  btnSound.classList.toggle('is-off', muted);
  btnSound.setAttribute('aria-pressed', String(muted));
  btnSound.title = muted ? 'Activar sonido (M)' : 'Silenciar sonido (M)';
  btnSound.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar sonido');
}
function toggleSound() {
  SFX.setMuted(!SFX.muted);
  if (!SFX.muted) { SFX.unlock(); SFX.play('toggle'); }
  syncSoundButton();
  setHint(SFX.muted ? 'Sonido silenciado.' : 'Sonido activado.', 2.4);
  saveState();
}
function syncZonesButton() {
  btnZones.setAttribute('aria-pressed', String(game.zones));
}
function toggleZones(force) {
  const next = force === undefined ? !game.zones : !!force;
  if (next === game.zones) return;
  game.zones = next;
  SFX.play('toggle');
  syncZonesButton();
  hideTooltip(); game.hoverKey = '';
  setHint(defaultHint(), 5);
}
function setPaused(v) {
  v = !!v;
  if (game.paused === v) return;
  game.paused = v;
  pauseOverlay.hidden = !v;
  btnPause.classList.toggle('is-active', v);
  btnPause.setAttribute('aria-pressed', String(v));
  btnPause.title = v ? 'Reanudar (Espacio)' : 'Pausa (Espacio)';
  btnPause.setAttribute('aria-label', v ? 'Reanudar juego' : 'Pausar juego');
  hideTooltip(); stage.classList.remove('is-pointing');
  game.hoverCat = null; game.hoverSpot = null; game.hoverKey = '';
  if (v) {
    hintText.textContent = 'Juego en pausa. Pulsa «Reanudar» o Espacio para seguir.';
  } else {
    SFX.unlock();
    hintText.textContent = defaultHint();
    hintTimer = 0;
  }
}

/* ================================================================== */
/*  Scene rendering                                                    */
/* ================================================================== */
function drawVignette(ctx2) {
  ctx2.save();
  const g = ctx2.createRadialGradient(W * 0.5, H * 0.46, 96, W * 0.5, H * 0.5, 318);
  g.addColorStop(0, 'rgba(10,7,5,0)');
  g.addColorStop(0.72, 'rgba(10,7,5,.10)');
  g.addColorStop(1, 'rgba(10,7,5,.30)');
  ctx2.fillStyle = g; ctx2.fillRect(0, 0, W, H);
  ctx2.restore();
}
function drawHoverCatRing(ctx2, cat, animT) {
  const lift = Math.round((cat.hopZ || 0) * 0.72);
  const x = Math.round(cat.x) - 15, y = Math.round(cat.y) - 13 - lift, w = 30, h = 27;
  const phase = Math.floor(animT * 10) % 6;
  dashRect(ctx2, x, y, w, h, 'rgba(26,18,12,.62)', 0, 3, 3, 1, 1);
  dashRect(ctx2, x, y, w, h, '#ffe9c4', phase, 3, 3, 1, 0);
}
function drawScene(animT) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(art.base, 0, 0);
  ctx.drawImage(art.furniture, 0, 0);
  drawLights(ctx);

  const hovering = !game.paused ? game.hoverSpot : null;
  // zone / hover highlights sit on the floor & furniture, under the cats
  if (game.zones) {
    for (let i = HOTSPOTS.length - 1; i >= 0; i--) drawSpotHighlight(ctx, HOTSPOTS[i], animT, hovering === HOTSPOTS[i]);
  } else if (hovering) {
    drawSpotHighlight(ctx, hovering, animT, true);
  }
  const hc = !game.paused ? game.hoverCat : null;
  if (hc && hc.id !== game.selectedId && !catHiddenVisual(hc)) drawHoverCatRing(ctx, hc, animT);

  // cats, painter-sorted by vertical position so nearer ones overlap farther ones
  const sorted = [...game.cats].sort((a, b) => (a.y + (a.hopZ || 0) * 0.3) - (b.y + (b.hopZ || 0) * 0.3));
  for (const cat of sorted) { if (!catHiddenVisual(cat)) drawCat(ctx, cat, animT); }
  for (const cat of game.cats) { if (catHiddenVisual(cat)) drawHiddenPeek(ctx, cat, animT); }

  drawVignette(ctx);

  for (const m of game.markers) drawArrowMarker(ctx, m);
  for (const p of game.particles) drawParticle(ctx, p);

  const sel = selectedCat();
  if (catHiddenVisual(sel)) drawPin(ctx, 108, 166, animT);
  else drawPin(ctx, Math.round(sel.x), Math.round(sel.y - 24 - (sel.hopZ || 0) * 0.72), animT);

  for (const b of game.bubbles) drawBubble(ctx, b);

  // zone badges on top so they stay readable over cats & furniture
  if (game.zones) {
    for (let i = HOTSPOTS.length - 1; i >= 0; i--) drawZoneBadge(ctx, HOTSPOTS[i], animT, hovering === HOTSPOTS[i]);
  } else if (hovering) {
    drawZoneBadge(ctx, hovering, animT, true);
  }
}

/* ================================================================== */
/*  Main loop                                                          */
/* ================================================================== */
const STEP = 1 / 60;
let lastFrame = 0, animT = 0, simAcc = 0, uiAcc = 0, saveAcc = 0;
function frame(now) {
  if (!lastFrame) lastFrame = now;
  const dt = clamp((now - lastFrame) / 1000, 0, 0.05);
  lastFrame = now;
  if (!game.paused) {
    animT += dt;
    simAcc += dt;
    let steps = 0;
    while (simAcc >= STEP && steps < 5) {
      for (const cat of game.cats) updateCat(game, cat, STEP);
      simAcc -= STEP; steps++;
    }
    if (simAcc > STEP * 2) simAcc = 0;
    updateParticles(dt);
    if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) hintText.textContent = defaultHint(); }
    uiAcc += dt;
    if (uiAcc >= 0.18) { uiAcc = 0; refreshCatCards(); refreshSelected(); updateHeader(); }
    saveAcc += dt;
    if (saveAcc >= 5) { saveAcc = 0; saveState(); }
  }
  drawScene(animT);
  if (gatoteca.open) drawGatotecaPreview(animT);
  requestAnimationFrame(frame);
}

/* ================================================================== */
/*  Input                                                              */
/* ================================================================== */
function onKeyDown(ev) {
  if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
  if (ev.repeat) return;
  const key = ev.key;
  if (gatoteca.open) {
    if (key === 'Escape') { ev.preventDefault(); closeGatoteca(); return; }
    if (key === 'Tab') {
      const items = [...gatotecaEl.querySelectorAll('button:not([disabled])')];
      if (items.length) {
        const i = items.indexOf(document.activeElement);
        if (ev.shiftKey && i <= 0) { ev.preventDefault(); items[items.length - 1].focus(); }
        else if (!ev.shiftKey && (i === -1 || i === items.length - 1)) { ev.preventDefault(); items[0].focus(); }
      }
    }
    return;
  }
  if (key === ' ' || ev.code === 'Space') { ev.preventDefault(); SFX.unlock(); setPaused(!game.paused); return; }
  if (key === 'Escape') {
    if (game.paused) setPaused(false);
    else { hideTooltip(); game.hoverKey = ''; game.hoverCat = null; game.hoverSpot = null; stage.classList.remove('is-pointing'); }
    return;
  }
  if (key === '1' || key === '2' || key === '3') {
    ev.preventDefault();
    const c = game.cats[Number(key) - 1];
    if (c) { SFX.unlock(); selectCat(c.id, true); }
    return;
  }
  const lower = key.toLowerCase();
  if (lower === 'p') { ev.preventDefault(); SFX.unlock(); petSelected(); return; }
  if (lower === 'z') { ev.preventDefault(); SFX.unlock(); toggleZones(); return; }
  if (lower === 'm') { ev.preventDefault(); toggleSound(); return; }
}

function init() {
  const restored = restoreState();
  buildCatCards();
  initGatoteca();
  syncSoundButton(); syncZonesButton();
  refreshCatCards(true); refreshSelected(true); updateHeader(); renderMissions();
  hintText.textContent = defaultHint(); hintTimer = 0;

  stage.addEventListener('pointermove', (ev) => processHover(ev));
  stage.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    ev.preventDefault();
    handleTap(ev);
  });
  stage.addEventListener('pointerleave', () => {
    game.hoverCat = null; game.hoverSpot = null; game.hoverKey = ''; lastPointer = null;
    stage.classList.remove('is-pointing'); hideTooltip();
  });
  stage.addEventListener('contextmenu', (ev) => ev.preventDefault());

  btnPet.addEventListener('click', () => { SFX.unlock(); petSelected(); });
  btnZones.addEventListener('click', () => { SFX.unlock(); toggleZones(); });
  btnSound.addEventListener('click', () => { SFX.unlock(); toggleSound(); });
  btnPause.addEventListener('click', () => { SFX.unlock(); setPaused(!game.paused); });
  btnResume.addEventListener('click', () => { SFX.unlock(); setPaused(false); });
  window.addEventListener('keydown', onKeyDown);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveState(); });
  window.addEventListener('pagehide', saveState);
  window.addEventListener('beforeunload', saveState);

  showToast(`<span class="t-ico">${iconSvg('paw')}</span> <span>${restored ? '¡Hola de nuevo! Tus gatitos te esperaban.' : '¡Bienvenida a <b>Michi Home</b>! Cuida de los tres gatitos.'}</span>`, 'good');

  lastFrame = performance.now();
  requestAnimationFrame(frame);
}
init();
