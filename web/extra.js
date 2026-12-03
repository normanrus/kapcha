'use strict';

let FORCE_CAP = '', FORCE_MINI = '';

// ======================= ТЕМЫ =======================
const THEMES = {
  def: { name: 'СТАНДАРТ', price: 0, desc: 'как было', c: null },
  retro: {
    name: 'РЕТРО', price: 50000, desc: 'серый пиксельный интерфейс',
    c: { text: '#ececec', muted: '#b9b9b9', dim: '#8b8b8b', line: '#7d7d7d', green: '#8ee89a', yellow: '#ffe27a', red: '#ff8b84', blue: '#8fc7ff', pink: '#ff9ecb', card: '#2b2b2b', tile: '#343434' }
  },
  cyber: {
    name: 'КИБЕРПАНК', price: 500000, desc: 'неон и глитчи',
    c: { text: '#f6e9ff', muted: '#c9a8e8', dim: '#8f6bb0', line: '#ff3ea5', green: '#39ff88', yellow: '#ffe066', red: '#ff5470', blue: '#5ef2ff', pink: '#ff3ea5', card: '#1a0f22', tile: '#241432' }
  },
  matrix: {
    name: 'МАТРИЦА', price: 5000000, desc: 'зелёный код',
    c: { text: '#d9ffd9', muted: '#82dd82', dim: '#4e8f4e', line: '#1f5f2f', green: '#22ff66', yellow: '#b6ff5e', red: '#ff6b6b', blue: '#5effc8', pink: '#8effa1', card: '#08120a', tile: '#0d1a0f' }
  }
};
const THEME_KEYS = ['def', 'retro', 'cyber', 'matrix'];
const DEF_PALETTE = {
  text: C.text, muted: C.muted, dim: C.dim, line: C.line, green: C.green,
  yellow: C.yellow, red: C.red, blue: C.blue, pink: C.pink, card: C.card, tile: C.tile
};

function applyTheme() {
  const t = THEMES[st.theme] || THEMES.def;
  const pal = Object.assign({}, DEF_PALETTE, t.c || {});
  for (const k in pal) C[k] = pal[k];
}

function themeOwned(k) { return k === 'def' || !!(st.themes && st.themes[k]); }

function buyTheme(k) {
  const t = THEMES[k];
  if (!t || themeOwned(k)) { st.theme = k; applyTheme(); save(); return; }
  if (st.dollars < t.price) { toast('СКИНЫ', 'не хватает $ ' + fmt(t.price), C.red); return; }
  st.dollars -= t.price;
  st.themes = st.themes || {};
  st.themes[k] = 1;
  st.theme = k;
  applyTheme();
  toast('ТЕМА ОТКРЫТА', t.name, C.pink);
  confetti(W / 2, H * 0.4, 18);
  save();
}

// ======================= АЛЬБОМ =======================
const ALBUM = [
  ['grid', 'СЕТКА 4×3', 'обычная проверка на 12 плитках'],
  ['grid3', 'СЕТКА 3×3', 'маленькое поле, три верных плитки'],
  ['math', 'МАТЕМАТИКА', 'пример со скобками и порядком действий'],
  ['text', 'ИСКАЖЁННЫЙ ТЕКСТ', 'четыре буквы сквозь помехи'],
  ['robot', 'РЕКАПЧА', 'одна кнопка «я не робот»'],
  ['boss', 'БОСС-КАПЧА', 'три действия подряд, ×100'],
  ['cursor', 'ПОЙМАЙ КУРСОР', 'три тапа по бегающей стрелке'],
  ['reaction', 'РЕАКЦИЯ', 'нажми, как только станет зелёным'],
  ['memory', 'МЕМОРИ', 'повтори три символа по порядку'],
  ['limbo', 'ЛИМБО-КЛЮЧ', 'найди зелёный ключ после перемешивания'],
  ['rush', 'ЧАС ПИК', 'событие: награды ×3'],
  ['ddos', 'DDOS', 'событие: десять чистых капч'],
  ['night', 'НОЧНАЯ СМЕНА', 'событие: боты работают вдвое'],
  ['rain', 'ДОЖДЬ', 'погода за окном'],
  ['snow', 'СНЕГ', 'погода за окном'],
  ['crit', 'КРИТ', 'редкий критический тап'],
  ['jackpot', 'ДЖЕКПОТ', 'три семёрки в казино'],
  ['server', 'ВЕХА СЕРВЕРА', 'общая цель на четверть'],
  ['mod', 'МОДИФИКАТОР', 'капча с помехами'],
  ['billion', 'МИЛЛИАРД', 'финал']
];
const ALBUM_PAGES = 4;

function albumHas(id) { return !!(st.album && st.album[id]); }

function albumUnlock(id) {
  if (albumHas(id)) return;
  if (!st.album) st.album = {};
  st.album[id] = 1;
  const n = albumCount();
  toast('АЛЬБОМ', ALBUM.find(a => a[0] === id)[1] + ' · ' + n + ' / ' + ALBUM.length, C.blue);
  if (n % 5 === 0) {
    st.albumBonus = (st.albumBonus || 0) + 1;
    toast('СТРАНИЦА АЛЬБОМА', 'доход +1% навсегда', C.green);
  }
  if (n === ALBUM.length) {
    st.themes = st.themes || {};
    st.themes.matrix = 1;
    toast('АЛЬБОМ СОБРАН', 'тема «Матрица» открыта', C.yellow);
    confetti(W / 2, H * 0.4, 30);
  }
  save();
}

function albumCount() {
  if (!st.album) return 0;
  let n = 0;
  for (const a of ALBUM) if (st.album[a[0]]) n++;
  return n;
}

// ======================= РЕЖИМЫ =======================
const MODES = {
  normal: { name: 'НОРМА', desc: 'обычные правила' },
  hardcore: { name: 'ХАРДКОР', desc: 'одна ошибка — конец забега, награда ×10' },
  zen: { name: 'ДЗЕН', desc: 'без событий, штрафов и модификаторов' },
  survival: { name: 'ВЫЖИВАНИЕ', desc: 'три жизни, ошибка отнимает одну' }
};
const MODE_KEYS = ['normal', 'hardcore', 'zen', 'survival'];

// ======================= ТИПЫ КАПЧ =======================
const CAP_KEYS = ['grid', 'grid3', 'math', 'text', 'robot'];
const WORDS = ['КОТ', 'СОН', 'РОТ', 'НОС', 'МОХ', 'СОК', 'КОМ', 'ТОК'];
const LETTERS = ['К', 'О', 'Т', 'С', 'Н', 'Р', 'М', 'Х', 'В', 'А', 'Е', 'И'];

function pickCapType() {
  if (typeof FORCE_CAP === 'string' && FORCE_CAP) {
    if (FORCE_CAP.indexOf('mini') === 0) {
      FORCE_MINI = FORCE_CAP.split(':')[1] || 'cursor';
      return 'mini';
    }
    return FORCE_CAP;
  }
  if (st.mode === 'zen') return 'grid';
  if (st.bossLeft <= 0) return 'boss';
  if (Math.random() < 0.05) return 'mini';
  const r = Math.random();
  if (r < 0.34) return 'grid';
  if (r < 0.52) return 'grid3';
  if (r < 0.72) return 'math';
  if (r < 0.90) return 'text';
  return 'robot';
}

function fillCap(c) {
  const type = pickCapType();
  c.type = type;
  c.picked = [];
  c.input = '';
  c.step = 0;
  c.t = 0;

  if (type === 'mini') { c.type = 'grid'; c.mini = true; c.miniKind = FORCE_MINI || MINI_KEYS[Math.floor(Math.random() * MINI_KEYS.length)]; FORCE_MINI = ''; }

  if (c.type === 'boss') { buildBoss(c); return; }

  if (c.type === 'grid' || c.type === 'grid3') {
    c.cols = c.type === 'grid3' ? 3 : 4;
    c.rows = 3;
    const n = c.cols * c.rows;
    c.target = Math.floor(Math.random() * CATS.length);
    const decoy = (c.target + 1 + Math.floor(Math.random() * (CATS.length - 1))) % CATS.length;
    c.count = c.type === 'grid3' ? 2 : 2 + Math.floor(Math.random() * 3);
    c.cats = []; c.phase = [];
    for (let i = 0; i < n; i++) { c.cats[i] = decoy; c.picked[i] = false; c.phase[i] = Math.random() * 6.28; }
    let placed = 0;
    while (placed < c.count) {
      const i = Math.floor(Math.random() * n);
      if (c.cats[i] !== c.target) { c.cats[i] = c.target; placed++; }
    }
    c.lines = [];
    for (let k = 0; k < 9; k++) c.lines.push([Math.random(), Math.random(), Math.random(), Math.random()]);
    c.mods = {};
    if (st.mode !== 'zen') {
      let active = 0;
      for (const m of MODS) {
        if (st.progress < m.unlock) break;
        if (Math.random() < 0.3 && active < 3) { c.mods[m.id] = true; active++; }
      }
    }
    return;
  }

  if (c.type === 'math') {
    const a = 2 + Math.floor(Math.random() * 12);
    const b = 2 + Math.floor(Math.random() * 9);
    const k = 2 + Math.floor(Math.random() * 8);
    const hard = st.progress > 2e5 && Math.random() < 0.5;
    c.expr = hard ? a + ' + ' + b + ' × ' + k : a + ' × ' + b;
    c.answer = String(hard ? a + b * k : a * b);
    c.keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'OK'];
    return;
  }

  if (c.type === 'text') {
    let w = WORDS[Math.floor(Math.random() * WORDS.length)];
    c.word = w;
    c.answer = w;
    c.keys = LETTERS.slice();
    return;
  }

  c.type = 'robot';
}

function buildBoss(c) {
  c.type = 'boss';
  c.step = 0;
  c.cols = 3; c.rows = 3;
  c.target = 0;
  c.count = 3;
  c.cats = []; c.picked = []; c.phase = [];
  const decoy = 1 + Math.floor(Math.random() * 5);
  for (let i = 0; i < 9; i++) { c.cats[i] = decoy; c.picked[i] = false; c.phase[i] = Math.random() * 6.28; }
  let placed = 0;
  while (placed < 3) {
    const i = Math.floor(Math.random() * 9);
    if (c.cats[i] !== 0) { c.cats[i] = 0; placed++; }
  }
  const a = 3 + Math.floor(Math.random() * 9), b = 3 + Math.floor(Math.random() * 9);
  c.expr = a + ' × ' + b;
  c.answer = String(a * b);
  c.input = '';
  c.keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'];
  c.lines = [];
  for (let k = 0; k < 12; k++) c.lines.push([Math.random(), Math.random(), Math.random(), Math.random()]);
  c.mods = {};
}

// ======================= РАСКЛАДКА ВНУТРИ ОКНА =======================
function bodyRect() {
  const w = R.win;
  return { x: w.x + 6, y: w.y + 32, w: w.w - 12, h: w.h - 38 };
}

function tileRects(cols, rows) {
  const b = bodyRect();
  const gap = Math.max(3, Math.min(b.w, b.h) * 0.02);
  const tw = Math.min((b.w - gap * (cols - 1)) / cols, (b.h - gap * (rows - 1)) / rows);
  const gw = cols * tw + (cols - 1) * gap, gh = rows * tw + (rows - 1) * gap;
  const gx = b.x + (b.w - gw) / 2, gy = b.y + (b.h - gh) / 2;
  const out = [];
  for (let i = 0; i < cols * rows; i++) {
    out.push({
      x: gx + (i % cols) * (tw + gap), y: gy + Math.floor(i / cols) * (tw + gap),
      w: tw, h: tw
    });
  }
  return out;
}

function keyRects(labels, cols, topY) {
  const b = bodyRect();
  const top = topY !== undefined ? topY : b.y + Math.min(48, b.h * 0.27);
  const rows = Math.ceil(labels.length / cols);
  const gap = 4;
  const w = (b.w - gap * (cols - 1)) / cols;
  const h = Math.min(w * 0.75, (b.y + b.h - top - gap * (rows - 1)) / rows);
  const out = [];
  for (let i = 0; i < labels.length; i++) {
    out.push({
      x: b.x + (i % cols) * (w + gap), y: top + Math.floor(i / cols) * (h + gap),
      w, h, label: labels[i]
    });
  }
  return out;
}

// ======================= НАГРАДЫ =======================
function isNight() {
  const h = new Date().getHours();
  return h >= 23 || h < 6;
}

function critChance() {
  let p = 0.02;
  if (wx.type === 'clear') p += 0.02;
  if (st.lv[MEMORY] > 0) p += 0.01 * st.lv[MEMORY];
  return Math.min(0.25, p);
}

function capReward(kind) {
  let r = reward() * comboMult() * modBonus();
  if (kind === 'boss') r *= 100;
  if (kind === 'mini') r *= 5;
  if (kind === 'robot') r *= 0.35;
  if (st.mode === 'hardcore') r *= 10;
  if (ev.type === 'rush') r *= 3;
  if (ev.type === 'night' || (isNight() && st.mode !== 'zen')) r *= 0.6;
  if (wx.type === 'snow') r *= 1.05;
  r *= 1 + 0.01 * (st.albumBonus || 0);
  return r;
}

// ======================= СОБЫТИЯ =======================
let ev = { type: '', t: 0, dur: 0, done: 0, need: 0, left: 0, next: 45 };

function evStart(type) {
  ev.type = type;
  ev.dur = type === 'ddos' ? 30 : 70;
  ev.t = ev.dur;
  ev.done = 0;
  ev.need = type === 'ddos' ? 10 : 0;
  ev.left = ev.dur;
  if (type === 'rush') { toast('ЧАС ПИК', 'награды ×3, капчи живут 6 секунд', C.yellow); albumUnlock('rush'); }
  if (type === 'ddos') { toast('DDOS-АТАКА', '10 чистых капч за 30 секунд', C.red); albumUnlock('ddos'); }
  flash = 1; flashColor = type === 'ddos' ? C.red : C.yellow;
}

function evEnd(ok) {
  if (ev.type === 'ddos' && ok) {
    const bonus = reward() * 60;
    st.progress = Math.min(TARGET, st.progress + bonus);
    st.dollars += bonus * moneyMult();
    toast('АТАКА ОТБИТА', '+$ ' + fmt(bonus * moneyMult()), C.green);
    confetti(R.win.x + R.win.w / 2, R.win.y + 40, 24);
  }
  ev.type = '';
  ev.t = 0;
  ev.next = 70 + Math.random() * 70;
}

function evTick(dt) {
  if (st.mode === 'zen') { ev.type = ''; return; }
  if (isNight()) albumUnlock('night');
  if (!ev.type) {
    ev.next -= dt;
    if (ev.next <= 0) evStart(Math.random() < 0.55 ? 'rush' : 'ddos');
    return;
  }
  ev.t -= dt;
  if (ev.type === 'ddos') ev.left = ev.t;
  if (ev.t <= 0) {
    if (ev.type === 'ddos') { st.combo = 0; toast('АТАКА ПРОШЛА', 'серия сброшена', C.red); }
    evEnd(false);
  }
}

function evBanner() {
  if (!ev.type) return null;
  if (ev.type === 'rush') return { title: 'ЧАС ПИК', sub: 'награды ×3 · ' + Math.ceil(ev.t) + ' с', color: C.yellow };
  if (ev.type === 'ddos') return { title: 'DDOS', sub: ev.done + ' / ' + ev.need + ' чистых · ' + Math.ceil(ev.left) + ' с', color: C.red };
  return null;
}

// ======================= ПОГОДА =======================
let wx = { type: 'clear', t: 90 };

function wxTick(dt) {
  wx.t -= dt;
  if (wx.t > 0) return;
  const r = Math.random();
  wx.type = r < 0.55 ? 'clear' : (r < 0.8 ? 'rain' : 'snow');
  wx.t = 120 + Math.random() * 150;
  if (wx.type === 'rain') { albumUnlock('rain'); toast('ДОЖДЬ', 'боты работают стабильнее', C.blue); }
  if (wx.type === 'snow') { albumUnlock('snow'); toast('СНЕГ', 'награда +5%', C.blue); }
}

// ======================= МИНИ-ИГРЫ =======================
let mini = { kind: '', state: 0, t: 0, hits: 0, cx: 0, cy: 0, seq: [], idx: 0, keys: [], pick: 0, delay: 0 };

const MINI_KEYS = ['cursor', 'reaction', 'memory', 'limbo'];
const MINI_TITLE = {
  cursor: 'ПОЙМАЙ КУРСОР', reaction: 'ПРОВЕРКА РЕАКЦИИ',
  memory: 'МЕМОРИ', limbo: 'ЛИМБО-КЛЮЧ'
};

function miniStart(kind) {
  const b = bodyRect();
  mini = {
    kind, state: 0, t: 0, hits: 0, cx: 0, cy: 0, seq: [], idx: 0, keys: [], pick: -1,
    delay: 0.8 + Math.random() * 1.4
  };
  if (kind === 'cursor') {
    mini.cx = b.x + b.w * (0.2 + Math.random() * 0.6);
    mini.cy = b.y + b.h * (0.2 + Math.random() * 0.6);
    mini.t = 7;
  } else if (kind === 'reaction') {
    mini.t = 4;
  } else if (kind === 'memory') {
    for (let i = 0; i < 3; i++) mini.seq.push(Math.floor(Math.random() * 6));
    mini.t = 1.6;
  } else if (kind === 'limbo') {
    mini.keys = [0, 1, 2, 3, 4, 5];
    mini.pick = Math.floor(Math.random() * 6);
    mini.t = 3.2;
  }
}

function miniResult(ok) {
  if (ok) {
    const gain = capReward('mini');
    st.progress = Math.min(TARGET, st.progress + gain);
    st.dollars += gain * moneyMult();
    st.combo++;
    st.bestCombo = Math.max(st.bestCombo, st.combo);
    st.manualSolved++;
    albumUnlock(mini.kind);
    toast('МИНИ-ИГРА', '+' + fmt(gain) + ' капч', C.green);
    confetti(R.win.x + R.win.w / 2, R.win.y + 30, 14);
    flash = 1; flashColor = C.green;
  } else {
    toast('МИНИ-ИГРА', 'не вышло — без штрафа', C.muted);
  }
  mini.kind = '';
  cap = newCap();
}

function miniTick(dt) {
  if (!mini.kind) return;
  mini.t -= dt;
  if (mini.kind === 'reaction') {
    if (mini.state === 0) {
      mini.delay -= dt;
      if (mini.delay <= 0) { mini.state = 1; mini.t = 0.75; }
    } else if (mini.t <= 0) miniResult(false);
    return;
  }
  if (mini.kind === 'memory') {
    if (mini.state === 0 && mini.t <= 0) mini.state = 1;
    return;
  }
  if (mini.kind === 'limbo') {
    if (mini.t > 0.6 && Math.random() < 0.5) {
      const a = Math.floor(Math.random() * 6), b2 = Math.floor(Math.random() * 6);
      const g = mini.keys.indexOf(mini.pick);
      const t1 = mini.keys[a]; mini.keys[a] = mini.keys[b2]; mini.keys[b2] = t1;
      mini.pick = mini.keys.indexOf(mini.pick);
    }
    if (mini.t <= 0) mini.state = 1;
    return;
  }
  if (mini.t <= 0) miniResult(false);
}

function miniTap(x, y) {
  if (!mini.kind) return false;
  const b = bodyRect();
  if (mini.kind === 'cursor') {
    if (Math.abs(x - mini.cx) < 16 && Math.abs(y - mini.cy) < 16) {
      mini.hits++;
      if (mini.hits >= 3) { miniResult(true); return true; }
      mini.cx = b.x + b.w * (0.15 + Math.random() * 0.7);
      mini.cy = b.y + b.h * (0.15 + Math.random() * 0.7);
      mini.t = Math.min(7, mini.t + 1.4);
    }
    return true;
  }
  if (mini.kind === 'reaction') {
    if (mini.state === 1) miniResult(true); else miniResult(false);
    return true;
  }
  if (mini.kind === 'memory') {
    if (mini.state !== 1) return true;
    const cells = miniCells();
    for (let i = 0; i < cells.length; i++) {
      if (inside(cells[i], x, y)) {
        if (i === mini.seq[mini.idx]) {
          mini.idx++;
          if (mini.idx >= 3) miniResult(true);
        } else miniResult(false);
        return true;
      }
    }
    return true;
  }
  if (mini.kind === 'limbo') {
    const cells = miniCells();
    for (let i = 0; i < cells.length; i++) {
      if (inside(cells[i], x, y)) {
        miniResult(mini.state === 1 && i === mini.pick);
        return true;
      }
    }
    return true;
  }
  return false;
}

function miniCells() {
  const b = bodyRect();
  const gap = 5, cols = 3, rows = 2;
  const w = (b.w - gap * (cols - 1)) / cols, h = Math.min(w, (b.h - 30 - gap) / rows);
  const out = [];
  for (let i = 0; i < 6; i++) {
    out.push({
      x: b.x + (i % cols) * (w + gap), y: b.y + 24 + Math.floor(i / cols) * (h + gap),
      w, h
    });
  }
  return out;
}

// ======================= ЕЖЕДНЕВНЫЕ =======================
const DAILY_POOL = [
  { k: 'solved', goal: 50, reward: 2500, text: 'реши 50 капч' },
  { k: 'solved', goal: 150, reward: 9000, text: 'реши 150 капч' },
  { k: 'dollars', goal: 20000, reward: 6000, text: 'заработай $20 000' },
  { k: 'dollars', goal: 250000, reward: 40000, text: 'заработай $250 000' },
  { k: 'combo', goal: 15, reward: 7000, text: 'собери серию из 15' },
  { k: 'nodes', goal: 3, reward: 5000, text: 'купи 3 улучшения' },
  { k: 'casino', goal: 2, reward: 8000, text: 'сыграй в казино 2 раза' },
  { k: 'boss', goal: 1, reward: 15000, text: 'пройди босс-капчу' }
];

function todayKey() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

function dailyGen() {
  const key = todayKey();
  st.dailyDate = key;
  st.dailyTasks = [];
  st.dailyBase = {
    solved: st.manualSolved, dollars: st.dollars, nodes: nodesBought(),
    casino: st.casinoSpins || 0, boss: st.bossKilled || 0, combo: st.bestCombo
  };
  const pool = DAILY_POOL.slice();
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const t = pool.splice(idx, 1)[0];
    st.dailyTasks.push({ k: t.k, goal: t.goal, reward: t.reward, text: t.text, done: false });
  }
  save();
}

function dailyProgress(t) {
  const b = st.dailyBase || { solved: 0, dollars: 0, nodes: 0, casino: 0, boss: 0, combo: 0 };
  switch (t.k) {
    case 'solved': return st.manualSolved - b.solved;
    case 'dollars': return st.dollars - b.dollars;
    case 'combo': return st.bestCombo;
    case 'nodes': return nodesBought() - b.nodes;
    case 'casino': return (st.casinoSpins || 0) - b.casino;
    case 'boss': return (st.bossKilled || 0) - b.boss;
    default: return 0;
  }
}

function dailySync() {
  if (st.dailyDate !== todayKey() || !st.dailyTasks || !st.dailyTasks.length) dailyGen();
  for (const t of st.dailyTasks) {
    if (t.done) continue;
    if (dailyProgress(t) >= t.goal) {
      t.done = true;
      st.dollars += t.reward;
      toast('ДНЕВНАЯ ЗАДАЧА', t.text + ' · +$' + fmt(t.reward), C.green);
      confetti(W / 2, H * 0.4, 10);
      save();
    }
  }
}

// ======================= СВОДНЫЙ ТИК =======================
function extraTick(dt) {
  evTick(dt);
  wxTick(dt);
  miniTick(dt);
  if (cap && cap.type === 'grid' && cap.mini) {
    cap.mini = false;
    miniStart(cap.miniKind || MINI_KEYS[Math.floor(Math.random() * MINI_KEYS.length)]);
  }
  if (ev.type === 'rush' && cap && cap.type !== 'boss' && !mini.kind) {
    cap.t += dt;
    if (cap.t > 6) { cap = newCap(); }
  }
  dailySync();
}

// ======================= ОТРИСОВКА =======================
function drawCapBody() {
  if (mini.kind) { drawMini(); return; }
  if (cap.type === 'grid' || cap.type === 'grid3' || (cap.type === 'boss' && cap.step === 0)) drawGridTiles();
  else if (cap.type === 'math' || (cap.type === 'boss' && cap.step === 1)) drawKeypad();
  else if (cap.type === 'text') drawTextCap();
  else if (cap.type === 'robot') drawRobot();
  else if (cap.type === 'boss' && cap.step === 2) drawBossButton();
}

function drawGridTiles() {
  const tiles = tileRects(cap.cols, cap.rows);
  for (let i = 0; i < tiles.length; i++) {
    const base = tiles[i];
    const r = { x: base.x, y: base.y, w: base.w, h: base.h };
    if (cap.mods.move) {
      r.x += Math.sin(T * 1.7 + cap.phase[i]) * base.w * 0.05;
      r.y += Math.cos(T * 1.3 + cap.phase[i] * 1.7) * base.h * 0.04;
    }
    const on = cap.picked[i];
    ctx.save();
    if (pressT > 0 && pressed === i) {
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.scale(0.94, 0.94);
      ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
    }
    card(r, on ? '#1b3326' : C.tile, on ? C.green : C.line, 5);
    ctx.save();
    const ib = { x: r.x + r.w * 0.19, y: r.y + r.h * 0.19, w: r.w * 0.62, h: r.h * 0.62 };
    if (cap.mods.rot) {
      ctx.translate(ib.x + ib.w / 2, ib.y + ib.h / 2);
      ctx.rotate(((i % 2 === 0 ? 1 : -1) * 16 + Math.sin(T * 1.2 + i) * 7) * Math.PI / 180);
      ctx.translate(-(ib.x + ib.w / 2), -(ib.y + ib.h / 2));
    }
    if (cap.mods.mirror) {
      ctx.translate(ib.x + ib.w / 2, ib.y + ib.h / 2);
      ctx.scale(-1, 1);
      ctx.translate(-(ib.x + ib.w / 2), -(ib.y + ib.h / 2));
    }
    icon(ctx, cap.cats[i], ib.x, ib.y, ib.w, ib.h);
    ctx.restore();

    if (cap.mods.hide && !on) {
      const vis = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(T * 1.5 + cap.phase[i]));
      ctx.globalAlpha = 1 - vis;
      ctx.fillStyle = C.tile;
      round(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 4); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (on) {
      ctx.fillStyle = C.green;
      ctx.beginPath(); ctx.arc(r.x + r.w - 7, r.y + 7, 5.4, 0, 7); ctx.fill();
      ctx.strokeStyle = '#08130c'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 9.4, r.y + 7);
      ctx.lineTo(r.x + r.w - 7.6, r.y + 9);
      ctx.lineTo(r.x + r.w - 4.8, r.y + 5.2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawKeypad() {
  const b = bodyRect();
  const q = cap.type === 'boss' ? cap.expr + ' = ?' : cap.expr + ' = ?';
  txt(q, b.x + b.w / 2, b.y + 16, Math.min(15, b.h * 0.09), C.text, 'center', true);
  const shown = cap.input || '—';
  const iw = Math.min(140, b.w * 0.5);
  const ir = { x: b.x + b.w / 2 - iw / 2, y: b.y + 22, w: iw, h: 20 };
  card(ir, '#0a0f16', cap.input ? C.green : C.line, 6);
  txt(shown, ir.x + ir.w / 2, ir.y + 14, 13, cap.input ? C.green : C.dim, 'center', true);

  const keys = keyRects(cap.keys, 4);
  for (const k of keys) {
    const isOk = k.label === 'OK', isDel = k.label === '←';
    btn(k, k.label, isOk ? '#17301f' : (isDel ? '#2a1d22' : '#141c26'),
      isOk ? C.green : (isDel ? '#5c2a33' : C.line),
      isOk ? C.green : (isDel ? C.red : C.text), Math.min(12, k.h * 0.45));
  }
}

function textLayout() {
  const b = bodyRect();
  const ir = { x: b.x + 4, y: b.y + 12, w: b.w - 8, h: Math.min(46, b.h * 0.24) };
  const inY = ir.y + ir.h + 14;
  return { ir, inY, keys: keyRects(cap.keys, 6, inY + 8) };
}

function drawTextCap() {
  const b = bodyRect();
  const tl = textLayout();
  const ir = tl.ir;
  card(ir, '#0a0f16', C.line, 5);
  ctx.save();
  ctx.beginPath();
  round(ctx, ir.x + 1, ir.y + 1, ir.w - 2, ir.h - 2, 4);
  ctx.clip();
  for (let i = 0; i < 14; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.05 + 0.06 * ((i * 7) % 3)) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const y0 = ir.y + ((i * 13.7) % ir.h);
    ctx.moveTo(ir.x, y0);
    ctx.lineTo(ir.x + ir.w, ir.y + ((i * 29.3) % ir.h));
    ctx.stroke();
  }
  const n = cap.word.length;
  for (let i = 0; i < n; i++) {
    ctx.save();
    const px = ir.x + ir.w * (0.32 + i * 0.17), py = ir.y + ir.h * 0.68;
    ctx.translate(px, py);
    ctx.rotate(((i % 2 ? -1 : 1) * 9 + Math.sin(T * 0.9 + i) * 4) * Math.PI / 180);
    ctx.font = '800 ' + Math.min(28, ir.h * 0.66) + 'px Georgia, serif';
    ctx.fillStyle = i % 2 ? '#e2e8f0' : '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.fillText(cap.word[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();

  const inY = tl.inY;
  txt('ввод:', b.x + 6, inY, 8, C.dim, 'left', false);
  const typed = cap.input ? cap.input.split('').join(' ') : '—';
  txt(typed, b.x + 34, inY, 12, cap.input ? C.green : C.dim, 'left', true);
  txt(cap.input.length + ' / ' + n, b.x + b.w - 4, inY, 8, C.dim, 'right', false);

  for (const k of tl.keys) btn(k, k.label, '#141c26', C.line, C.text, Math.min(12, k.h * 0.5));
}

function drawRobot() {
  const b = bodyRect();
  txt('ПОДТВЕРДИТЕ, ЧТО ВЫ ЧЕЛОВЕК', b.x + b.w / 2, b.y + b.h * 0.28, Math.min(10, b.h * 0.06), C.muted, 'center', true);
  const w = Math.min(210, b.w * 0.7), h = Math.min(54, b.h * 0.26);
  R.robot = { x: b.x + b.w / 2 - w / 2, y: b.y + b.h * 0.42, w, h };
  btn(R.robot, 'Я НЕ РОБОТ', '#17301f', C.green, C.green, Math.min(15, h * 0.4));
  txt('мгновенная награда, без ошибок', b.x + b.w / 2, R.robot.y + h + 16, 7, C.dim, 'center', false);
}

function drawBossButton() {
  const b = bodyRect();
  txt('ФИНАЛЬНОЕ ДЕЙСТВИЕ', b.x + b.w / 2, b.y + b.h * 0.2, Math.min(11, b.h * 0.06), C.muted, 'center', true);
  const s = Math.min(b.w * 0.42, b.h * 0.5);
  R.bossBtn = { x: b.x + b.w / 2 - s / 2, y: b.y + b.h * 0.32, w: s, h: s * 0.6 };
  const pulse = 0.5 + 0.5 * Math.sin(T * 6);
  card(R.bossBtn, '#3a1218', C.red, 10);
  ctx.globalAlpha = 0.25 + 0.35 * pulse;
  card({ x: R.bossBtn.x - 4, y: R.bossBtn.y - 4, w: R.bossBtn.w + 8, h: R.bossBtn.h + 8 }, null, C.red, 12);
  ctx.globalAlpha = 1;
  btn({ x: R.bossBtn.x, y: R.bossBtn.y, w: R.bossBtn.w, h: R.bossBtn.h }, 'НАЖМИ', '#e11d48', '#f87171', '#fff', 14);
}

function drawMini() {
  const b = bodyRect();
  txt(MINI_TITLE[mini.kind] || '', b.x + b.w / 2, b.y + 12, Math.min(9, b.h * 0.05), C.yellow, 'center', true);
  if (mini.kind === 'cursor') {
    txt('поймай стрелку три раза · ' + Math.max(0, Math.ceil(mini.t)) + ' с', b.x + b.w / 2, b.y + b.h - 6, 7, C.dim, 'center', false);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < mini.hits ? C.green : '#2b3543';
      ctx.beginPath(); ctx.arc(b.x + 12 + i * 12, b.y + 22, 3.4, 0, 7); ctx.fill();
    }
    ctx.save();
    ctx.translate(mini.cx, mini.cy);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 18); ctx.lineTo(4.8, 13.2);
    ctx.lineTo(10, 20); ctx.lineTo(13.2, 18); ctx.lineTo(8, 11.2); ctx.lineTo(14, 10.8);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (mini.kind === 'reaction') {
    const green = mini.state === 1;
    const r = { x: b.x + 10, y: b.y + 22, w: b.w - 20, h: b.h - 30 };
    card(r, green ? '#123a22' : '#3a1218', green ? C.green : C.red, 8);
    txt(green ? 'ЖМИ!' : 'ЖДИ…', r.x + r.w / 2, r.y + r.h / 2 + 8, Math.min(22, r.h * 0.28), green ? C.green : C.red, 'center', true);
  } else if (mini.kind === 'memory') {
    const cells = miniCells();
    const show = mini.state === 0;
    for (let i = 0; i < 6; i++) {
      const c = cells[i];
      card(c, '#141c26', C.line, 6);
      const symbol = show ? mini.seq.includes(i) : false;
      if (show && mini.seq.includes(i)) {
        const idx = mini.seq.indexOf(i);
        icon(ctx, (i * 2 + 1) % 6, c.x + c.w * 0.2, c.y + c.h * 0.2, c.w * 0.6, c.h * 0.6);
        txt(String(idx + 1), c.x + 5, c.y + 10, 6, C.yellow, 'left', true);
      }
    }
    txt(show ? 'запомни три символа' : 'повтори по порядку: ' + (mini.idx + 1) + ' / 3',
      b.x + b.w / 2, b.y + b.h - 2, 7, C.dim, 'center', false);
  } else if (mini.kind === 'limbo') {
    const cells = miniCells();
    for (let i = 0; i < 6; i++) {
      const c = cells[i];
      const isGreen = mini.keys[i] === mini.pick;
      const locked = mini.state === 1;
      card(c, isGreen ? '#123a22' : '#141c26', isGreen ? C.green : C.line, 6);
      ctx.fillStyle = isGreen ? C.green : '#46536a';
      const kx = c.x + c.w / 2, ky = c.y + c.h / 2;
      ctx.beginPath(); ctx.arc(kx, ky - c.h * 0.12, c.h * 0.1, 0, 7); ctx.fill();
      ctx.fillRect(kx - c.w * 0.12, ky - c.h * 0.02, c.w * 0.24, c.h * 0.06);
      ctx.fillRect(kx - c.w * 0.04, ky + c.h * 0.04, c.w * 0.08, c.h * 0.22);
    }
    txt(mini.state === 0 ? 'следи за зелёным ключом…' : 'выбери зелёный ключ',
      b.x + b.w / 2, b.y + b.h - 2, 7, C.dim, 'center', false);
  }
}

function drawEventBanner() {
  const b = evBanner();
  if (!b) return;
  const w = R.win;
  const r = { x: w.x + w.w / 2 - 90, y: w.y - 15, w: 180, h: 15 };
  card(r, 'rgba(10,14,20,0.92)', b.color, 4);
  txt(b.title, r.x + 8, r.y + 10.5, 7, b.color, 'left', true);
  txt(b.sub, r.x + r.w - 8, r.y + 10.5, 6.4, C.muted, 'right', false);
}

function drawWeather() {
  if (wx.type === 'clear') return;
  const n = wx.type === 'rain' ? 60 : 45;
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < n; i++) {
    const seed = i * 97.13;
    const speed = wx.type === 'rain' ? 320 : 40;
    const x = (seed * 13.7 + T * (wx.type === 'rain' ? 40 : 12)) % (W + 40) - 20;
    const y = (seed * 31.1 + T * speed) % (H + 20);
    if (wx.type === 'rain') {
      ctx.strokeStyle = 'rgba(150,190,240,0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 9); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(226,232,240,0.8)';
      ctx.beginPath();
      ctx.arc(x + Math.sin(T + i) * 6, y, 1.6, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
  txt(wx.type === 'rain' ? 'ЗА ОКНОМ ДОЖДЬ · боты +5%' : 'ЗА ОКНОМ СНЕГ · награда +5%',
    12, H - 22, 6.2, 'rgba(180,200,230,0.55)', 'left', false);
}

function drawNightTint() {
  const h = new Date().getHours();
  let a = 0;
  if (h >= 22 || h < 6) a = 0.28;
  else if (h >= 18) a = 0.16;
  else if (h < 9) a = 0.08;
  if (a <= 0) return;
  ctx.fillStyle = 'rgba(8,14,30,' + a + ')';
  ctx.fillRect(0, 0, W, H);
  if (st.mode !== 'zen' && (h >= 23 || h < 6)) {
    txt('НОЧНАЯ СМЕНА · боты ×2, руками ×0,6', W / 2, 8, 6.4, 'rgba(140,170,220,0.75)', 'center', true);
  }
}

// ======================= ВВОД В ОКНЕ КАПЧИ =======================
function capTap(x, y) {
  if (mini.kind) return miniTap(x, y);

  if (cap.type === 'robot') {
    if (inside(R.robot, x, y)) {
      const gain = capReward('robot');
      st.progress = Math.min(TARGET, st.progress + gain);
      st.dollars += gain * moneyMult();
      st.combo++;
      st.bestCombo = Math.max(st.bestCombo, st.combo);
      st.manualSolved++;
      albumUnlock('robot');
      cap = newCap();
      flash = 1; flashColor = C.green;
      return true;
    }
    return true;
  }

  if (cap.type === 'math' || (cap.type === 'boss' && cap.step === 1)) {
    const keys = keyRects(cap.keys, 4);
    for (const k of keys) {
      if (!inside(k, x, y)) continue;
      if (k.label === '←') cap.input = cap.input.slice(0, -1);
      else if (k.label === 'OK') confirm();
      else if (cap.input.length < 4) cap.input += k.label;
      return true;
    }
    return true;
  }

  if (cap.type === 'text') {
    const keys = textLayout().keys;
    for (const k of keys) {
      if (!inside(k, x, y)) continue;
      if (cap.input.length < cap.word.length) {
        cap.input += k.label;
        if (cap.input.length === cap.word.length) confirm();
      }
      return true;
    }
    return true;
  }

  if (cap.type === 'boss' && cap.step === 2) {
    if (inside(R.bossBtn, x, y)) { bossStep(2); return true; }
    return true;
  }

  if (cap.type === 'grid' || cap.type === 'grid3' || (cap.type === 'boss' && cap.step === 0)) {
    const tiles = tileRects(cap.cols, cap.rows);
    for (let i = 0; i < tiles.length; i++) {
      if (inside(tiles[i], x, y)) {
        cap.picked[i] = !cap.picked[i];
        pressed = i;
        pressT = 0.12;
        return true;
      }
    }
  }
  return false;
}

function bossStep(done) {
  if (done === 2) {
    const gain = capReward('boss');
    st.progress = Math.min(TARGET, st.progress + gain);
    st.dollars += gain * moneyMult();
    st.combo += 3;
    st.bestCombo = Math.max(st.bestCombo, st.combo);
    st.manualSolved++;
    st.bossKilled = (st.bossKilled || 0) + 1;
    st.bossLeft = 100;
    albumUnlock('boss');
    toast('БОСС-КАПЧА', '×100 · +' + fmt(gain) + ' капч', C.yellow);
    confetti(W / 2, H * 0.4, 40);
    flash = 1; flashColor = C.yellow;
    cap = newCap();
    save();
  }
}
