'use strict';

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;

const TARGET = 1e9;
const BOOST_TIME = 45;
const SAVE_KEY = 'kapchi.v13';

const st = {
  progress: 0, dollars: 0, lv: new Array(NODES).fill(0), combo: 0, bestCombo: 0,
  manualSolved: 0, errors: 0, runs: 0, playedMs: 0, achMask: 0, bestIncome: 0,
  boostLeft: 0, questIndex: 0, questsDone: 0, serverProgress: 0, serverMilestones: 0,
  lastDaily: 0, dailyCount: 0, savedAt: 0, soundOn: true,
  mode: 'normal', lives: 3, bossLeft: 100, bossKilled: 0, casinoSpins: 0, coopBots: 0,
  album: {}, albumBonus: 0, theme: 'def', themes: { def: 1 },
  dailyDate: 0, dailyTasks: [], dailyBase: null, endReason: '', crits: 0
};

// ---------- производные ----------
const tool = () => 1 + [0, 1, 2, 3, 4, 5].filter(i => st.lv[i] > 0).length;
const toolName = () => TOOL_NAMES[Math.min(tool() - 1, TOOL_NAMES.length - 1)];
const bots = () => st.lv[SCRIPT] + st.lv[FARM];
const roomCount = () => [0, 1, 2, 3, 4, 5].filter(i => st.lv[ROOM0 + i] > 0).length;
const allMult = () => 1 + 0.10 * st.lv[SING];
const reward = () => Math.pow(2, tool() - 1) * Math.pow(1.6, st.lv[ACC]) *
  (1 + 0.08 * st.lv[BLIND] + 0.05 * st.lv[COFFEE]) * (1 + 0.25 * st.lv[HANDS]) *
  (1 + 0.05 * roomCount()) * (st.lv[SHAMAN] > 0 ? 1.5 : 1) * allMult() *
  (1 + 0.01 * (st.albumBonus || 0));
const botsTotal = () => bots() + 10 * st.lv[SERVER] + 25 * st.lv[ALIEN];
const rate = () => botsTotal() * tool() * (1 + 0.10 * st.lv[AUDIT]) * (1 + 0.15 * st.lv[QA]) * allMult() *
  (st.mode !== 'zen' && typeof isNight === 'function' && isNight() ? 2 : 1) *
  (typeof wx !== 'undefined' && wx.type === 'rain' ? 1.05 : 1);
const boostMult = () => 3 + 0.5 * st.lv[BOOSTER];
const boostTime = () => BOOST_TIME + 15 * st.lv[BOOSTER] + 15 * st.lv[ENERGY];
const moneyMult = () => (1 + 0.2 * st.lv[MARKET] + 0.1 * st.lv[CASHBACK]) *
  (1 + 0.3 * st.lv[SUB]) * (st.lv[IPO] > 0 ? 2 : 1) * allMult();
const comboCap = () => 2 + 0.1 * st.lv[REFLEX] + 0.2 * st.lv[MEMORY] + 0.25 * st.lv[MEDIT];
const comboMult = () => Math.min(comboCap(), 1 + 0.05 * st.combo);
const coopRate = () => st.coopBots > 0
  ? st.coopBots * 0.5 * tool() * albumMult() * (1 + 0.10 * st.lv[QA]) : 0;
const baseIncome = () => (rate() + coopRate()) * reward();
const income = () => baseIncome() * (st.boostLeft > 0 ? boostMult() : 1);
const nodeCost = i => TREE[i].base * Math.pow(TREE[i].g, st.lv[i]) * (1 - 0.06 * st.lv[OPT]);
const nodeOpen = i => (i % COLS === 0) || st.lv[i - 1] >= 1;
const nodeMaxed = i => st.lv[i] >= TREE[i].max;
const nodesBought = () => st.lv.filter(v => v > 0).length;
const boostCost = () => 90 * (baseIncome() + 1);

function fmt(v) {
  if (!isFinite(v)) return '∞';
  const a = Math.abs(v);
  if (a < 1000) return String(Math.round(v));
  const units = ['тыс.', 'млн', 'млрд', 'трлн'];
  let u = -1, x = v;
  while (Math.abs(x) >= 1000 && u < units.length - 1) { x /= 1000; u++; }
  return (Math.abs(x) >= 100 ? Math.round(x) : x.toFixed(1).replace('.', ',')) + ' ' + units[u];
}

function fmtTime(ms) {
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h > 0 ? h + ' ч ' + m + ' мин' : m + ' мин ' + (s % 60) + ' с';
}

// ---------- достижения ----------
const ACH = [
  ['ПЕРВАЯ КАПЧА', 'реши одну капчу', () => st.manualSolved >= 1],
  ['ЧЕЛОВЕК', 'реши 10 капч', () => st.manualSolved >= 10],
  ['МАШИНА', 'реши 100 капч', () => st.manualSolved >= 100],
  ['СЕРИЯ', 'серия из 10', () => st.bestCombo >= 10],
  ['СЕРИЯ 25', 'серия из 25', () => st.bestCombo >= 25],
  ['ИНСТРУМЕНТ', 'купи перчатку', () => st.lv[TOOL0] > 0],
  ['ПЕРВЫЙ БОТ', 'купи скрипт', () => st.lv[SCRIPT] > 0],
  ['АВТОМАТИЗАЦИЯ', '10 ботов', () => bots() >= 10],
  ['МИЛЛИОН', '1 000 000 капч', () => st.progress >= 1e6],
  ['СОТНЯ МИЛЛИОНОВ', '100 000 000 капч', () => st.progress >= 1e8],
  ['УЮТ', 'вся комната', () => roomCount() >= 6],
  ['ДЕРЕВО', '20 улучшений', () => nodesBought() >= 20],
  ['ДЖЕКПОТ', 'выбей джекпот', () => st.achMask > 0 && jackpotWon],
  ['БУСТ', 'включи буст', () => st.boostLeft > 0],
  ['ФИНАЛ', 'дойди до миллиарда', () => st.progress >= TARGET]
];
let jackpotWon = false;

function achCount() {
  let n = 0;
  for (let i = 0; i < ACH.length; i++) if (ACH[i][2]()) n++;
  return n;
}
function achOpen(i) { return ACH[i][2](); }

// ---------- капча ----------
let cap = null, capSerial = 0, pressed = -1, pressT = 0, errT = 0;

function newCap() {
  const c = {
    id: ++capSerial, type: 'grid', cols: 4, rows: 3, target: 0, cats: [], picked: [],
    count: 0, mods: {}, phase: [], lines: [], input: '', answer: '', expr: '', word: '',
    keys: [], step: 0, t: 0, mini: false
  };
  fillCap(c);
  return c;
}

const modCount = () => cap ? Object.keys(cap.mods).length : 0;
const modBonus = () => 1 + 0.12 * modCount();
function modText() {
  if (!cap) return '';
  return MODS.filter(m => cap.mods[m.id]).map(m => m.name).join(' · ');
}
const isCorrect = () => cap.picked.every((p, i) => (cap.cats[i] === cap.target) === p);

// ---------- сохранение ----------
function save() {
  st.savedAt = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(st)); } catch (e) { }
}

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const o = JSON.parse(raw);
    Object.assign(st, o);
    if (!Array.isArray(st.lv) || st.lv.length !== NODES) st.lv = new Array(NODES).fill(0);
    if (!st.album || typeof st.album !== 'object') st.album = {};
    if (!st.themes || typeof st.themes !== 'object') st.themes = { def: 1 };
    if (!MODES[st.mode]) st.mode = 'normal';
    if (!THEMES[st.theme]) st.theme = 'def';
    if (typeof st.lives !== 'number') st.lives = 3;
    if (typeof st.bossLeft !== 'number') st.bossLeft = 100;
    if (!Array.isArray(st.dailyTasks)) st.dailyTasks = [];
    // офлайн-доход
    const dt = Math.min(8 * 3600e3, Math.max(0, Date.now() - (o.savedAt || Date.now()))) / 1000;
    if (dt > 30) {
      const part = 0.4 + 0.1 * st.lv[NIGHT];
      const gain = baseIncome() * dt * part;
      if (gain > 0) {
        st.progress = Math.min(TARGET, st.progress + gain);
        st.dollars += gain * moneyMult();
      }
    }
  } catch (e) { }
}

function resetRun() {
  const bots = st.coopBots || 0;
  st.progress = 0;
  st.dollars = 0;
  st.lv = new Array(NODES).fill(0);
  st.combo = 0;
  st.manualSolved = 0;
  st.errors = 0;
  st.boostLeft = 0;
  st.playedMs = 0;
  st.questIndex = 0;
  st.questsDone = 0;
  st.serverProgress = 0;
  st.serverMilestones = 0;
  st.lives = 3;
  st.bossLeft = 100;
  st.bossKilled = 0;
  st.casinoSpins = 0;
  st.endReason = '';
  st.coopBots = bots;
  st.runs++;
  cap = newCap();
  save();
}

// ---------- раскладка ----------
let screenName = 'menu';
const R = {};

function layout() {
  const pad = 10;
  const rightW = Math.min(126, W * 0.16);
  const bx0 = W - pad - rightW, bx1 = W - pad;
  R.tree = { x: bx0, y: 38, w: rightW, h: 42 };
  R.boost = { x: bx0, y: 86, w: rightW, h: 42 };
  const half = (rightW - 6) / 2;
  R.ach = { x: bx0, y: 134, w: half, h: 32 };
  R.stats = { x: bx0 + half + 6, y: 134, w: half, h: 32 };
  R.casino = { x: bx0, y: 172, w: half, h: 30 };
  R.server = { x: bx0 + half + 6, y: 172, w: half, h: 30 };
  R.album = { x: bx0, y: 208, w: rightW, h: 28 };
  R.daily = { x: bx0, y: 242, w: rightW, h: 28 };
  R.pause = { x: W - 36, y: 6, w: 28, h: 26 };
  R.set = { x: W - 72, y: 6, w: 28, h: 26 };

  const deskY = H - Math.max(40, H * 0.10);
  const leftLimit = 170;
  const availW = W - rightW - 26 - leftLimit;
  const availH = deskY - 4 - 32;
  let t = Math.min(availW / 4.3 - 16, (availH - 84) / 3.2);
  t = Math.max(28, Math.min(104, t));
  const monW = 4.3 * t + 70, monH = 3.2 * t + 84;
  const cx = leftLimit + availW / 2;
  const top = Math.max(34, deskY - 4 - monH);
  R.mon = { x: cx - monW / 2, y: top, w: monW, h: monH };
  R.scr = { x: R.mon.x + 12, y: R.mon.y + 11, w: monW - 24, h: monH - 28 };
  R.win = { x: R.scr.x + 30, y: R.scr.y + 6, w: R.scr.w - 35, h: R.scr.h - 21 };
  R.confirm = { x: R.win.x + 8, y: R.win.y + R.win.h - 27, w: R.win.w - 16, h: 20 };
  const bodyTop = R.win.y + 13 + 19;
  const bodyH = R.win.y + R.win.h - 5 - bodyTop;
  const tw = Math.max(24, Math.min((R.win.w - 8) / 4.3, (bodyH - 2) / 3.2));
  const gap = Math.max(3, tw * 0.10);
  const gridW = 4 * tw + 3 * gap;
  const gx = R.win.x + R.win.w / 2 - gridW / 2;
  R.tiles = [];
  for (let i = 0; i < 12; i++) {
    const cxi = i % 4, cyi = Math.floor(i / 4);
    R.tiles.push({ x: gx + cxi * (tw + gap), y: bodyTop + cyi * (tw + gap), w: tw, h: tw });
  }
  R.deskY = deskY;
  R.quest = { x: 10, y: 36, w: Math.min(152, W * 0.17), h: 88 };
}

function inside(r, x, y) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
