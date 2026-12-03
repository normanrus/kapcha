'use strict';

// ---------- меню ----------
const M = {};

function layoutMenu() {
  const bx0 = W - Math.min(292, W * 0.33), bx1 = W - 22;
  const y0 = 34;
  M.play = { x: bx0, y: y0, w: bx1 - bx0, h: 46 };
  M.newRun = { x: bx0, y: y0 + 52, w: bx1 - bx0, h: 32 };
  const mw = (bx1 - bx0 - 9) / 4;
  M.mode = [];
  for (let i = 0; i < 4; i++) {
    M.mode.push({ x: bx0 + i * (mw + 3), y: y0 + 90, w: mw, h: 26, key: MODE_KEYS[i] });
  }
  M.bots = [];
  const bwid = (bx1 - bx0 - 12) / 5;
  for (let i = 0; i < 5; i++) {
    M.bots.push({ x: bx0 + i * (bwid + 3), y: y0 + 124, w: bwid, h: 22, n: [0, 1, 3, 5, 10][i] });
  }
  const half = (bx1 - bx0 - 8) / 2;
  M.ach = { x: bx0, y: y0 + 154, w: half, h: 30 };
  M.stats = { x: bx0 + half + 8, y: y0 + 154, w: half, h: 30 };
  M.casino = { x: bx0, y: y0 + 188, w: half, h: 30 };
  M.server = { x: bx0 + half + 8, y: y0 + 188, w: half, h: 30 };
  M.album = { x: bx0, y: y0 + 222, w: half, h: 30 };
  M.daily = { x: bx0 + half + 8, y: y0 + 222, w: half, h: 30 };
  M.skins = { x: bx0, y: y0 + 256, w: half, h: 30 };
  M.set = { x: bx0 + half + 8, y: y0 + 256, w: half, h: 30 };
}

function drawMenu() {
  drawRoom();
  drawMonitor();
  ctx.fillStyle = 'rgba(8,12,17,0.93)';
  ctx.fillRect(0, 0, W, H);

  const tTop = H * 0.16;
  txt('КАПЧИ', 34, tTop, Math.min(38, H * 0.11), C.text, 'left', true);
  txt('1 000 000 000', 36, tTop + 28, 16, C.green, 'left', true);
  txt('Вы человек. Докажите это миллиард раз.', 36, tTop + 58, 10, C.muted, 'left', false);
  txt('Прямо на этом мониторе.', 36, tTop + 73, 10, C.muted, 'left', false);

  const tw = Math.min(330, W * 0.38);
  const mini = { x: 34, y: tTop + 88, w: tw, h: 62 };
  card(mini, 'rgba(22,29,39,0.85)', C.line);
  txt('ДОСТИЖЕНИЯ', mini.x + 12, mini.y + 17, 6.6, C.dim, 'left', true);
  txt(achCount() + ' / ' + ACH.length, mini.x + mini.w - 12, mini.y + 17, 7.6, C.text, 'right', true);
  txt('ЗАДАЧИ', mini.x + 12, mini.y + 35, 6.6, C.dim, 'left', true);
  txt(st.questsDone + ' / ' + QUESTS.length, mini.x + mini.w - 12, mini.y + 35, 7.6, C.text, 'right', true);
  txt('В ИГРЕ', mini.x + 12, mini.y + 53, 6.6, C.dim, 'left', true);
  txt(fmtTime(st.playedMs), mini.x + mini.w - 12, mini.y + 53, 7.6, C.text, 'right', true);

  if (st.questIndex < QUESTS.length) {
    txt('ЦЕЛЬ: ' + clipText(QUESTS[st.questIndex][3], 8, true, tw), 36, tTop + 168, 8, C.yellow, 'left', true);
  }
  txt('РЕЖИМ: ' + MODES[st.mode].name + ' — ' + MODES[st.mode].desc, 36, tTop + 190, 7.6, C.dim, 'left', false);
  txt('веб-версия 2.0 · офлайн · без разрешений', 34, H - 12, 6.5, '#3d4757', 'left', false);

  btn(M.play, st.progress > 0 ? 'ПРОДОЛЖИТЬ' : 'ИГРАТЬ', C.green, C.green, '#08130c', 14);
  btn(M.newRun, 'НОВЫЙ ЗАБЕГ', '#161d27', C.line, st.progress > 0 ? C.text : '#3d4757', 10);
  for (const m of M.mode) {
    const on = st.mode === m.key;
    btn(m, MODES[m.key].name, on ? '#17301f' : '#131a23', on ? C.green : C.line,
      on ? C.green : C.dim, 7.6);
  }
  txt('БОТЫ С ВАМИ', M.bots[0].x, M.bots[0].y - 5, 6.2, C.dim, 'left', true);
  for (const b of M.bots) {
    const on = (st.coopBots || 0) === b.n;
    btn(b, b.n === 0 ? '—' : '' + b.n, on ? '#17301f' : '#131a23', on ? C.green : C.line,
      on ? C.green : C.dim, 7.6);
  }
  btn(M.ach, 'ДОСТИЖЕНИЯ', '#161d27', C.line, C.text, 8);
  btn(M.stats, 'СТАТИСТИКА', '#161d27', C.line, C.text, 8);
  btn(M.casino, 'КАЗИНО', '#161d27', '#4a3b5c', C.text, 8);
  btn(M.server, 'СЕРВЕР', '#161d27', '#1b3a5c', C.text, 8);
  btn(M.album, 'АЛЬБОМ ' + albumCount() + '/' + ALBUM.length, '#161d27', C.line, C.blue, 8);
  btn(M.daily, 'ЗАДАНИЯ ' + dailyDone() + '/3', '#161d27', C.line, C.yellow, 8);
  btn(M.skins, 'СКИНЫ', '#161d27', '#5c2a4a', C.pink, 8);
  btn(M.set, 'НАСТРОЙКИ', '#161d27', C.line, C.text, 8);
}

// ---------- панели ----------
const P = { close: { x: 0, y: 0, w: 0, h: 0 }, buy: { x: 0, y: 0, w: 0, h: 0 }, nodes: [] };
let panelSel = -1;

function panelFrame(title, right) {
  ctx.fillStyle = 'rgba(8,12,17,0.94)';
  ctx.fillRect(0, 0, W, H);
  card({ x: 8, y: 8, w: W - 16, h: H - 16 }, '#0f151d', C.line, 14);
  txt(title, 26, 44, Math.min(18, H * 0.045), C.text, 'left', true);
  if (right) txt(right, W - 76, 44, Math.min(16, H * 0.04), C.green, 'right', true);
  P.close = { x: W - 60, y: 18, w: 40, h: 34 };
  card(P.close, '#1b2431', C.line, 10);
  txt('×', P.close.x + 20, P.close.y + 25, 16, C.muted, 'center', true);
}

function drawTree() {
  panelFrame('ДЕРЕВО УЛУЧШЕНИЙ', '$ ' + fmt(st.dollars));
  const top = 60, bottom = H - 78;
  const l = 20, r = W - 20;
  const cw = (r - l) / COLS, ch = (bottom - top) / ROWS;
  P.nodes = [];
  for (let i = 0; i < NODES; i++) {
    const c = i % COLS, rw = Math.floor(i / COLS);
    const x = l + c * cw + 3, y = top + rw * ch + 2, w = cw - 6, h = ch - 5;
    P.nodes.push({ x, y, w, h });
    const n = TREE[i], open = nodeOpen(i), maxed = nodeMaxed(i), lvl = st.lv[i];
    const col = ROW_COLORS[rw];
    let fill = '#111823', stroke = '#2a3543', tc = C.muted;
    if (lvl > 0) { fill = '#14261c'; stroke = '#2e7d4f'; tc = C.text; }
    if (open && !maxed && st.dollars >= nodeCost(i)) { stroke = C.yellow; tc = C.text; }
    if (!open) { fill = '#0d131b'; stroke = '#1d2531'; tc = '#3d4757'; }
    if (panelSel === i) stroke = '#ffffff';
    card({ x, y, w, h }, fill, stroke, 8);
    ctx.fillStyle = col;
    ctx.fillRect(x, y + 6, 3, h - 12);
    txt(clipText(n.title, Math.min(9.5, ch * 0.24), true, w - 12), x + 8, y + h * 0.42,
      Math.min(9.5, ch * 0.24), tc, 'left', true);
    const sub = lvl > 0 ? (maxed ? 'МАКС' : 'ур. ' + lvl + ' · $' + fmt(nodeCost(i)))
      : (open ? '$' + fmt(nodeCost(i)) : 'закрыто');
    txt(clipText(sub, Math.min(8.5, ch * 0.21), false, w - 12), x + 8, y + h * 0.68,
      Math.min(8.5, ch * 0.21), lvl > 0 && !maxed ? C.green : C.dim, 'left', false);
    if (maxed && lvl > 0) {
      ctx.fillStyle = C.green;
      ctx.beginPath(); ctx.arc(x + w - 7, y + 7, 3, 0, 7); ctx.fill();
    }
  }

  const info = { x: 20, y: H - 70, w: W - 40, h: 52 };
  card(info, '#131b25', C.line, 10);
  if (panelSel >= 0) {
    const n = TREE[panelSel], lvl = st.lv[panelSel], maxed = nodeMaxed(panelSel), open = nodeOpen(panelSel);
    txt(n.title, info.x + 12, info.y + 20, 11, C.text, 'left', true);
    txt(n.desc, info.x + 12, info.y + 36, 8.4, C.muted, 'left', false);
    txt('уровень ' + lvl + ' / ' + n.max, info.x + 12, info.y + 47, 7.4, C.dim, 'left', false);
    P.buy = { x: info.x + info.w - 160, y: info.y + 8, w: 148, h: 36 };
    const can = open && !maxed && st.dollars >= nodeCost(panelSel);
    btn(P.buy, maxed ? 'МАКСИМУМ' : (!open ? 'ЗАКРЫТО' : 'КУПИТЬ · $' + fmt(nodeCost(panelSel))),
      can ? C.green : '#1b2431', can ? C.green : C.line, can ? '#08130c' : C.dim, 10);
  } else {
    txt('Нажмите на узел, чтобы увидеть описание и цену', info.x + 12, info.y + 30, 9, C.muted, 'left', false);
    txt('ветки: техника · руки · боты · деньги · комната · абсурд', W - 32, H - 24, 7.4, C.dim, 'right', false);
  }
}

// ---------- казино ----------
let casino = { state: 0, t: 0, win: -1, reels: [0, 0, 0] };
const casinoCost = () => Math.max(50, baseIncome() * 30);

function drawCasino() {
  panelFrame('КАЗИНО КАПЧ', '$ ' + fmt(st.dollars));
  const l = 26, r = W - 26, top = 70;
  const leftW = (r - l) * 0.5, midX = l + leftW / 2;
  txt('Крутка — лотерея. Иногда выпадает уровень дерева бесплатно.', l, top, 8.5, C.muted, 'left', false);

  const reel = Math.min(112, (leftW - 24) / 3);
  const total = 3 * reel + 24;
  const rx = midX - total / 2, ry = top + 40;
  txt('БАНК ДЖЕКПОТА  $ ' + fmt(casinoCost() * 10), midX, ry - 12, 9.5, C.yellow, 'center', true);
  for (let i = 0; i < 3; i++) {
    const rr = { x: rx + i * (reel + 12), y: ry, w: reel, h: reel };
    card(rr, '#111823', '#2c3646', 12);
    const sym = casino.state === 1 ? Math.floor((T * 16 + i * 3) % 5) : casino.reels[i];
    drawSymbol(rr, sym);
  }
  if (casino.win >= 0 && casino.state === 0) {
    const names = ['МЕЛОЧЬ', 'УДВОЕНИЕ', 'БУСТ 60 СЕКУНД', 'БЕСПЛАТНЫЙ УРОВЕНЬ', 'ДЖЕКПОТ ×10', 'ПУСТО'];
    const cols = [C.muted, C.green, C.blue, C.green, C.yellow, C.red];
    txt(names[casino.win], midX, ry + reel + 24, 15, cols[casino.win], 'center', true);
  }
  P.spin = { x: midX - Math.min(130, leftW / 2), y: ry + reel + 36, w: Math.min(260, leftW), h: 44 };
  const ok = casino.state === 0 && st.dollars >= casinoCost();
  btn(P.spin, casino.state === 1 ? 'КРУТИМ…' : 'КРУТИТЬ · $ ' + fmt(casinoCost()),
    ok ? C.green : '#1b2431', ok ? C.green : C.line, ok ? '#08130c' : C.dim, 11);
  txt('Ставка = 30 секунд дохода.', midX, P.spin.y + 62, 7.4, C.dim, 'center', false);

  const pl = l + leftW + 24;
  txt('ПРИЗЫ И ШАНСЫ', pl, top + 8, 8, C.dim, 'left', true);
  const rows = [
    ['джекпот', '×10 к ставке', '3%'],
    ['бесплатный уровень', 'любой открытый узел дерева', '9%'],
    ['буст на 60 секунд', 'множитель ×' + fmt(boostMult()), '18%'],
    ['удвоение ставки', '+$ ставка', '30%'],
    ['мелочь', '+40% ставки', '40%']
  ];
  const step = Math.min(46, (H - 200) / rows.length);
  for (let i = 0; i < rows.length; i++) {
    const y = top + 34 + i * step;
    txt(rows[i][0], pl, y, 9.5, C.text, 'left', true);
    txt(rows[i][2], r, y, 9.5, C.green, 'right', true);
    txt(rows[i][1], pl, y + 13, 7.8, C.muted, 'left', false);
  }
}

function drawSymbol(r, sym) {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, s = r.w;
  if (sym === 0) {
    ctx.fillStyle = '#3a4757';
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.16, 0, 7); ctx.fill();
  } else if (sym === 1) {
    txt('$', cx, cy + s * 0.14, s * 0.34, C.green, 'center', true);
  } else if (sym === 2) {
    ctx.fillStyle = C.yellow;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + i * Math.PI / 5;
      const rad = (i % 2 === 0) ? s * 0.22 : s * 0.09;
      const px = cx + Math.cos(a) * rad, py = cy - Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (sym === 3) {
    ctx.fillStyle = C.blue;
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.18, 0, 7); ctx.fill();
    ctx.fillStyle = '#0b1017';
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.08, 0, 7); ctx.fill();
  } else {
    txt('7', cx, cy + s * 0.16, s * 0.36, C.pink, 'center', true);
  }
}

function freeUpgrade() {
  const pool = [];
  for (let i = 0; i < NODES; i++) if (nodeOpen(i) && !nodeMaxed(i)) pool.push(i);
  if (!pool.length) return -1;
  const i = pool[Math.floor(Math.random() * pool.length)];
  st.lv[i]++;
  return i;
}

function spinCasino() {
  if (casino.state !== 0) return;
  if (st.dollars < casinoCost()) { toast('КАЗИНО', 'не хватает $ ' + fmt(casinoCost()), C.red); return; }
  st.dollars -= casinoCost();
  st.casinoSpins = (st.casinoSpins || 0) + 1;
  casino.state = 1;
  casino.t = 1.1;
  casino.win = -1;
}

function resolveCasino() {
  const cost = casinoCost();
  const roll = Math.random();
  if (roll < 0.03) {
    casino.win = 4; casino.reels = [1, 1, 1]; jackpotWon = true; albumUnlock('jackpot');
    st.dollars += cost * 10;
    toast('ДЖЕКПОТ', '+$ ' + fmt(cost * 10), C.yellow);
    confetti(W / 2, H * 0.4, 26);
  } else if (roll < 0.12) {
    const i = freeUpgrade();
    if (i >= 0) {
      casino.win = 3; casino.reels = [3, 3, 3];
      toast('УРОВЕНЬ ДЕРЕВА', TREE[i].title + ' → ур. ' + st.lv[i], C.green);
    } else {
      casino.win = 1; casino.reels = [1, 1, 1]; st.dollars += cost * 2;
      toast('УДВОЕНИЕ', '+$ ' + fmt(cost * 2), C.green);
    }
  } else if (roll < 0.30) {
    casino.win = 2; casino.reels = [2, 2, 3];
    st.boostLeft += 60;
    toast('БУСТ', '60 секунд ×' + fmt(boostMult()), C.blue);
  } else if (roll < 0.60) {
    casino.win = 1; casino.reels = [1, 2, 1]; st.dollars += cost * 2;
    toast('УДВОЕНИЕ', '+$ ' + fmt(cost * 2), C.green);
  } else if (roll < 0.98) {
    casino.win = 0; casino.reels = [0, 1, 0]; st.dollars += cost * 0.4;
    toast('МЕЛОЧЬ', '+$ ' + fmt(cost * 0.4), C.muted);
  } else {
    casino.win = 5; casino.reels = [0, 0, 0];
    toast('ПУСТО', 'в следующий раз повезёт', C.red);
  }
  save();
}

// ---------- сервер ----------
const SERVER_GOAL = 20000000;
let chatIdx = 0, chatT = 0;
const serverRate = () => 2 + rate() * 0.35 + st.progress * 0.00002;

function drawServer() {
  panelFrame('СЕРВЕР КАПЧ', 'участников: 6');
  const l = 26, r = W - 26, top = 74;
  txt('Общая цель: 20 000 000 капч. Боты и ты тянете одну полосу.', l, top, 8.5, C.muted, 'left', false);

  const prog = Math.min(st.serverProgress, SERVER_GOAL);
  const by = top + 16;
  card({ x: l, y: by, w: r - l, h: 16 }, '#1b2330', null, 8);
  const f = prog / SERVER_GOAL;
  if (f > 0.002) card({ x: l, y: by, w: Math.max(16, (r - l) * f), h: 16 }, C.green, null, 8);
  txt(fmt(prog) + ' / 20 млн', (l + r) / 2, by + 11, 9.5, '#08130c', 'center', true);
  txt('СЕРВЕР ДАЁТ ' + fmt(serverRate()) + ' капч/с', l, by + 34, 8, C.muted, 'left', false);
  txt('ВЕХИ ' + st.serverMilestones + ' / 4', r, by + 34, 8, C.green, 'right', true);

  const names = ['ТЫ', 'bot_ivan', 'kek228', 'nologin', 'cap4a', 'human_?'];
  const shares = [0.18, 0.22, 0.19, 0.16, 0.14, 0.11];
  const cols = [C.green, C.blue, C.yellow, C.pink, '#a78bfa', '#38bdf8'];
  const btnTop = H - 74;
  const chatH = Math.max(58, (H - 140) * 0.2);
  const chatTop = btnTop - 12 - chatH;
  const listTop = by + 48;
  const step = Math.max(16, (chatTop - listTop - 8) / names.length);
  for (let i = 0; i < names.length; i++) {
    const y = listTop + i * step + step * 0.62;
    ctx.fillStyle = cols[i];
    ctx.beginPath(); ctx.arc(l + 4, y - 3, 3, 0, 7); ctx.fill();
    txt(names[i], l + 13, y, 9, i === 0 ? C.text : C.muted, 'left', i === 0);
    txt(fmt(serverRate() * shares[i]) + ' капч/с', l + (r - l) * 0.55, y, 8.4, C.dim, 'left', false);
    txt(Math.round(shares[i] * 100) + '%', r, y, 8.4, C.dim, 'right', true);
  }

  card({ x: l, y: chatTop, w: r - l, h: chatH }, '#111823', null, 8);
  const lines = Math.min(4, Math.floor(chatH / 16));
  for (let i = 0; i < lines; i++) {
    const idx = (chatIdx + i) % CHAT_LINES.length;
    const who = (chatIdx + i) % CHAT_NAMES.length;
    txt(CHAT_NAMES[who] + ':', l + 9, chatTop + 15 + i * 15, 7.6, C.blue, 'left', true);
    txt(clipText(CHAT_LINES[idx], 7.6, false, (r - l) * 0.72), l + 64, chatTop + 15 + i * 15, 7.6, C.muted, 'left', false);
  }

  const bw = Math.min(300, (r - l) * 0.6);
  P.contrib = { x: (l + r) / 2 - bw / 2, y: H - 62, w: bw, h: 42 };
  const cost = Math.max(100, baseIncome() * 20);
  const ok = st.dollars >= cost;
  btn(P.contrib, 'ВЛОЖИТЬ $ ' + fmt(cost) + ' → +500 000', ok ? C.green : '#1b2431',
    ok ? C.green : C.line, ok ? '#08130c' : C.dim, 10);
}

function contribute() {
  const cost = Math.max(100, baseIncome() * 20);
  if (st.dollars < cost) { toast('СЕРВЕР', 'не хватает $ ' + fmt(cost), C.red); return; }
  st.dollars -= cost;
  st.serverProgress += 500000;
  toast('СЕРВЕР', '+500 000 капч в общую цель', C.blue);
  checkServer();
  save();
}

function checkServer() {
  const marks = [0.25, 0.5, 0.75, 1.0];
  while (st.serverMilestones < 4 && st.serverProgress >= SERVER_GOAL * marks[st.serverMilestones]) {
    st.serverMilestones++;
    albumUnlock('server');
    const rewardSum = Math.max(500, baseIncome() * 600);
    st.dollars += rewardSum;
    const i = freeUpgrade();
    toast('ВЕХА СЕРВЕРА', '+$ ' + fmt(rewardSum) + (i >= 0 ? ' · ' + TREE[i].title : ''), C.yellow);
    confetti(W / 2, H * 0.35, 16);
  }
}

// ---------- достижения / статистика / настройки ----------
function drawAch() {
  panelFrame('ДОСТИЖЕНИЯ', achCount() + ' / ' + ACH.length);
  const top = 68, l = 26, r = W - 26;
  const cols = 2, cw = (r - l) / cols;
  const rows = Math.ceil(ACH.length / cols);
  const rh = Math.min(46, (H - 100) / rows);
  for (let i = 0; i < ACH.length; i++) {
    const x = l + (i % cols) * cw, y = top + Math.floor(i / cols) * rh;
    const open = achOpen(i);
    card({ x: x + 2, y: y + 2, w: cw - 8, h: rh - 6 }, open ? '#14261c' : '#111823', open ? '#2e7d4f' : C.line, 8);
    ctx.fillStyle = open ? C.green : '#3d4757';
    ctx.beginPath(); ctx.arc(x + 18, y + rh / 2 - 2, 6, 0, 7); ctx.fill();
    txt(ACH[i][0], x + 32, y + rh / 2 + 2, 9.5, open ? C.text : C.dim, 'left', true);
    txt(ACH[i][1], x + 32, y + rh / 2 + 13, 7.6, open ? C.muted : '#3d4757', 'left', false);
  }
}

function drawStats() {
  panelFrame('СТАТИСТИКА', '');
  const rows = [
    ['Прогресс', fmt(st.progress) + ' / 1 000 000 000'],
    ['Доллары', '$ ' + fmt(st.dollars)],
    ['Доход', fmt(income()) + '/с'],
    ['Инструмент', toolName()],
    ['Боты', fmt(botsTotal())],
    ['Награда за капчу', '×' + fmt(reward())],
    ['Лучшая серия', String(st.bestCombo)],
    ['Капч вручную', String(st.manualSolved)],
    ['Ошибок', String(st.errors)],
    ['Забегов', String(st.runs)],
    ['Улучшений', nodesBought() + ' / ' + NODES],
    ['Задач', st.questsDone + ' / ' + QUESTS.length],
    ['Сервер', fmt(st.serverProgress) + ' / 20 млн'],
    ['В игре', fmtTime(st.playedMs)]
  ];
  const l = 26, r = W - 26;
  const rh = Math.min(30, (H - 90) / rows.length);
  for (let i = 0; i < rows.length; i++) {
    const y = 74 + i * rh;
    txt(rows[i][0], l, y, 9, C.muted, 'left', false);
    txt(rows[i][1], r, y, 9, C.text, 'right', true);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(l, y + 6, r - l, 1);
  }
}

function drawSet() {
  panelFrame('НАСТРОЙКИ', '');
  const l = 26, r = W - 26;
  P.tog = { x: r - 60, y: 70, w: 56, h: 28 };
  txt('Звук', l, 88, 10, C.text, 'left', false);
  card(P.tog, st.soundOn ? '#17301f' : '#1b2431', st.soundOn ? '#2e7d4f' : C.line, 14);
  ctx.fillStyle = st.soundOn ? C.green : '#3d4757';
  ctx.beginPath(); ctx.arc(P.tog.x + (st.soundOn ? 42 : 14), P.tog.y + 14, 10, 0, 7); ctx.fill();

  txt('Сохранение', l, 130, 10, C.text, 'left', false);
  txt('Прогресс хранится в браузере (localStorage).', l, 146, 8, C.muted, 'left', false);

  P.copy = { x: l, y: 166, w: 190, h: 38 };
  btn(P.copy, 'СКОПИРОВАТЬ КОД', '#161d27', C.line, C.text, 9);

  P.reset = { x: l, y: 218, w: 190, h: 38 };
  btn(P.reset, 'СБРОСИТЬ ПРОГРЕСС', '#2a1518', '#5c2a33', C.red, 9);

  txt('Веб-версия 2.0 · работает офлайн · без разрешений', l, H - 24, 7.4, C.dim, 'left', false);
  txt('Android-версия: APK в этом же каталоге', l, H - 12, 7.4, C.dim, 'left', false);
}

function drawAlbum() {
  panelFrame('АЛЬБОМ КАПЧ', albumCount() + ' / ' + ALBUM.length);
  const l = 24, r = W - 24, top = 62;
  txt('Каждая ячейка открывается первым успешным решением. Страница из пяти — +1% к доходу навсегда.',
    l, top - 4, 7.2, C.muted, 'left', false);
  const cols = 4, rows = Math.ceil(ALBUM.length / cols);
  const cw = (r - l) / cols, ch = Math.min(56, (H - top - 42) / rows);
  for (let i = 0; i < ALBUM.length; i++) {
    const a = ALBUM[i];
    const x = l + (i % cols) * cw, y = top + 10 + Math.floor(i / cols) * ch;
    const has = albumHas(a[0]);
    card({ x: x + 2, y: y + 2, w: cw - 6, h: ch - 6 }, has ? '#14261c' : '#0f151d',
      has ? '#2e7d4f' : C.line, 8);
    ctx.fillStyle = has ? C.green : '#2b3543';
    ctx.beginPath(); ctx.arc(x + 16, y + ch / 2 - 2, 5.5, 0, 7); ctx.fill();
    txt(clipText(a[1], 7.4, true, cw - 34), x + 27, y + ch / 2 - 1, 7.4, has ? C.text : '#3d4757', 'left', true);
    txt(clipText(has ? a[2] : 'не открыто', 6.2, false, cw - 34), x + 27, y + ch / 2 + 9, 6.2,
      has ? C.muted : '#33404f', 'left', false);
  }
  txt('бонус альбома: +' + (st.albumBonus || 0) + '% к доходу', l, H - 22, 8, C.green, 'left', true);
}

function drawDaily() {
  panelFrame('ЗАДАНИЯ ДНЯ', dailyDone() + ' / 3');
  const l = 26, r = W - 26, top = 72;
  txt('Три задачи на сегодня. Обновляются в полночь, не копятся.', l, top - 6, 7.6, C.muted, 'left', false);
  const step = Math.min(74, (H - top - 40) / 3);
  for (let i = 0; i < st.dailyTasks.length; i++) {
    const t = st.dailyTasks[i];
    const y = top + 12 + i * step;
    const prog = Math.min(t.goal, dailyProgress(t));
    card({ x: l, y, w: r - l, h: step - 10 }, t.done ? '#14261c' : '#111823', t.done ? '#2e7d4f' : C.line, 10);
    txt(t.text, l + 14, y + 20, 10, t.done ? C.text : C.text, 'left', true);
    txt('+$ ' + fmt(t.reward), r - 14, y + 20, 10, t.done ? C.green : C.yellow, 'right', true);
    ctx.fillStyle = '#1b2330';
    round(ctx, l + 14, y + 30, r - l - 28, 7, 3); ctx.fill();
    const f = prog / t.goal;
    if (f > 0.001) {
      ctx.fillStyle = t.done ? C.green : C.yellow;
      round(ctx, l + 14, y + 30, Math.max(4, (r - l - 28) * f), 7, 3); ctx.fill();
    }
    txt(t.done ? 'выполнено' : fmt(prog) + ' / ' + fmt(t.goal), l + 14, y + 52, 7, C.muted, 'left', false);
  }
  if (!st.dailyTasks.length) txt('задания появятся при следующем запуске', l, top + 30, 9, C.muted, 'left', false);
}

function drawSkins() {
  panelFrame('СКИНЫ МОНИТОРА', '$ ' + fmt(st.dollars));
  const l = 26, r = W - 26, top = 72;
  txt('Тема меняет палитру интерфейса и монитора. Покупается один раз.', l, top - 6, 7.6, C.muted, 'left', false);
  P.themes = [];
  const cols = 2, cw = (r - l) / cols;
  for (let i = 0; i < THEME_KEYS.length; i++) {
    const key = THEME_KEYS[i], t = THEMES[key];
    const x = l + (i % cols) * cw, y = top + 12 + Math.floor(i / cols) * 78;
    const cell = { x: x + 2, y, w: cw - 8, h: 70, key };
    P.themes.push(cell);
    const owned = themeOwned(key), on = st.theme === key;
    card(cell, on ? '#14261c' : '#111823', on ? C.green : C.line, 10);
    const sw = { x: cell.x + 10, y: cell.y + 10, w: 34, h: 34 };
    const pal = Object.assign({}, DEF_PALETTE, t.c || {});
    card(sw, pal.card, pal.line, 6);
    ctx.fillStyle = pal.green;
    ctx.fillRect(sw.x + 6, sw.y + 8, 22, 3);
    ctx.fillStyle = pal.text;
    ctx.fillRect(sw.x + 6, sw.y + 15, 16, 3);
    ctx.fillStyle = pal.blue;
    ctx.fillRect(sw.x + 6, sw.y + 22, 19, 3);
    txt(t.name, sw.x + 44, cell.y + 24, 11, C.text, 'left', true);
    txt(t.desc, sw.x + 44, cell.y + 38, 7, C.muted, 'left', false);
    const label = on ? 'ВЫБРАНО' : (owned ? 'ВЫБРАТЬ' : '$ ' + fmt(t.price));
    txt(label, cell.x + cell.w - 10, cell.y + 58, 8, on ? C.green : (owned ? C.blue : C.yellow), 'right', true);
  }
  txt('текущая тема: ' + THEMES[st.theme].name, l, H - 22, 8, C.green, 'left', true);
}

function drawEnd() {
  drawRoom();
  drawMonitor();
  ctx.fillStyle = 'rgba(8,12,17,0.82)';
  ctx.fillRect(0, 0, W, H);
  txt('1 000 000 000', W / 2, H * 0.38, Math.min(46, W * 0.06), C.green, 'center', true);
  txt('Вы доказали, что человек. Миллиард раз.', W / 2, H * 0.48, Math.min(15, W * 0.019), C.text, 'center', false);
  txt('Ошибок: ' + st.errors + ' · лучшая серия: ' + st.bestCombo, W / 2, H * 0.55, 10, C.muted, 'center', false);
  if (st.progress < TARGET && st.endReason) {
    txt(st.endReason, W / 2, H * 0.59, 9, C.red, 'center', true);
  }
  P.again = { x: W / 2 - 130, y: H * 0.64, w: 260, h: 48 };
  btn(P.again, 'НОВЫЙ ЗАБЕГ', C.green, C.green, '#08130c', 13);
  P.menu = { x: W / 2 - 130, y: H * 0.64 + 58, w: 260, h: 38 };
  btn(P.menu, 'В МЕНЮ', '#161d27', C.line, C.text, 10);
}

// ---------- ввод ----------
let downX = 0, downY = 0, downT = 0;

function onDown(x, y) {
  downX = x; downY = y; downT = performance.now();
  cursor.x = x; cursor.y = y; cursor.t = 1.6;
}

function onUp(x, y) {
  if (performance.now() - downT > 600) return;
  if (Math.abs(x - downX) > 24 || Math.abs(y - downY) > 24) return;
  tap(x, y);
}

function tap(x, y) {
  if (screenName === 'menu') {
    if (inside(M.play, x, y)) { screenName = 'play'; return; }
    if (inside(M.newRun, x, y)) { resetRun(); save(); screenName = 'play'; return; }
    for (const m of M.mode) {
      if (inside(m, x, y)) {
        st.mode = m.key;
        toast('РЕЖИМ', MODES[m.key].name + ' · ' + MODES[m.key].desc, C.green);
        resetRun();
        save();
        return;
      }
    }
    for (const b of M.bots) {
      if (inside(b, x, y)) {
        st.coopBots = b.n;
        save();
        return;
      }
    }
    if (inside(M.ach, x, y)) { screenName = 'ach'; return; }
    if (inside(M.stats, x, y)) { screenName = 'stats'; return; }
    if (inside(M.casino, x, y)) { screenName = 'casino'; return; }
    if (inside(M.server, x, y)) { screenName = 'server'; return; }
    if (inside(M.album, x, y)) { screenName = 'album'; return; }
    if (inside(M.daily, x, y)) { screenName = 'daily'; return; }
    if (inside(M.skins, x, y)) { screenName = 'skins'; return; }
    if (inside(M.set, x, y)) { screenName = 'set'; return; }
    return;
  }
  if (screenName === 'end') {
    if (inside(P.again, x, y)) { resetRun(); screenName = 'play'; return; }
    if (inside(P.menu, x, y)) { resetRun(); screenName = 'menu'; return; }
    return;
  }
  if (screenName === 'tree' || screenName === 'casino' || screenName === 'server' ||
    screenName === 'ach' || screenName === 'stats' || screenName === 'set' ||
    screenName === 'album' || screenName === 'daily' || screenName === 'skins') {
    if (inside(P.close, x, y)) { screenName = 'play'; panelSel = -1; return; }
    if (screenName === 'skins') {
      for (const t of P.themes) if (inside(t, x, y)) { buyTheme(t.key); return; }
      return;
    }
    if (screenName === 'tree') {
      if (inside(P.buy, x, y) && panelSel >= 0) { buyNode(panelSel); return; }
      for (let i = 0; i < NODES; i++) {
        if (inside(P.nodes[i], x, y)) { panelSel = i; return; }
      }
      return;
    }
    if (screenName === 'casino') { if (inside(P.spin, x, y)) spinCasino(); return; }
    if (screenName === 'server') { if (inside(P.contrib, x, y)) contribute(); return; }
    if (screenName === 'set') {
      if (inside(P.tog, x, y)) { st.soundOn = !st.soundOn; save(); return; }
      if (inside(P.copy, x, y)) { exportCode(); return; }
      if (inside(P.reset, x, y)) { resetRun(); screenName = 'menu'; return; }
      return;
    }
    return;
  }

  // игра
  if (inside(R.pause, x, y)) { screenName = 'menu'; save(); return; }
  if (inside(R.set, x, y)) { screenName = 'set'; return; }
  if (inside(R.tree, x, y)) { screenName = 'tree'; return; }
  if (inside(R.ach, x, y)) { screenName = 'ach'; return; }
  if (inside(R.stats, x, y)) { screenName = 'stats'; return; }
  if (inside(R.casino, x, y)) { screenName = 'casino'; return; }
  if (inside(R.server, x, y)) { screenName = 'server'; return; }
  if (inside(R.album, x, y)) { screenName = 'album'; return; }
  if (inside(R.daily, x, y)) { screenName = 'daily'; return; }
  if (inside(R.boost, x, y)) { buyBoost(); return; }
  if (inside(R.confirm, x, y)) { confirm(); return; }
  if (typeof capTap === 'function' && capTap(x, y)) return;
}

function buyNode(i) {
  if (!nodeOpen(i) || nodeMaxed(i)) return;
  const c = nodeCost(i);
  if (st.dollars < c) return;
  st.dollars -= c;
  st.lv[i]++;
  if (TREE[i].k === 'tool') toast('НОВЫЙ ИНСТРУМЕНТ', toolName(), C.green);
  else if (TREE[i].k === 'room') toast('КОМНАТА ОБНОВЛЕНА', TREE[i].title, C.pink);
  confetti(W / 2, H * 0.5, 6);
  save();
}

function buyBoost() {
  const c = boostCost();
  if (st.boostLeft > 0 || st.dollars < c) return;
  st.dollars -= c;
  st.boostLeft = boostTime();
  toast('БУСТ', '×' + fmt(boostMult()) + ' на ' + Math.round(boostTime()) + ' с', C.yellow);
  save();
}

function confirm() {
  if (typeof mini !== 'undefined' && mini.kind) return;
  if (cap.type === 'robot') return;
  if (cap.type === 'boss') { bossConfirm(); return; }
  if (cap.type === 'text') {
    if (!cap.input) return;
    if (cap.input === cap.answer) solveCap('normal'); else wrong();
    return;
  }
  if (!cap.picked.some(p => p)) return;
  if (isCorrect()) solveCap('normal'); else wrong();
}

function solveCap(kind) {
  const crit = Math.random() < critChance();
  let gain = capReward(kind);
  if (crit) {
    gain *= 5;
    st.crits = (st.crits || 0) + 1;
    albumUnlock('crit');
    toast('КРИТ', '×5 к награде', C.yellow);
  }
  st.progress = Math.min(TARGET, st.progress + gain);
  st.dollars += gain * moneyMult();
  st.combo++;
  st.bestCombo = Math.max(st.bestCombo, st.combo);
  st.manualSolved++;
  st.bossLeft--;
  if (modCount() > 0) albumUnlock('mod');
  if (ev.type === 'ddos') { ev.done++; if (ev.done >= ev.need) evEnd(true); }
  if (ev.type === 'rush') albumUnlock('rush');
  albumUnlock(cap.type === 'boss' ? 'boss' : cap.type);
  flash = 1; flashColor = crit ? C.yellow : C.green;
  confetti(R.win.x + R.win.w / 2, R.win.y + 40, crit ? 18 : 8);
  cap = newCap();
  save();
}

function wrong() {
  errT = 1; flash = 1; flashColor = C.red;
  st.errors++;
  if (cap.type === 'text' || cap.type === 'boss') cap.input = '';
  if (st.mode === 'zen') return;
  st.combo = 0;
  if (ev.type === 'ddos') { toast('АТАКА', 'серия сброшена', C.red); evEnd(false); }
  if (st.mode === 'hardcore') { endRun('ХАРДКОР · одна ошибка — конец забега'); return; }
  if (st.mode === 'survival') {
    st.lives--;
    if (st.lives <= 0) { endRun('ВЫЖИВАНИЕ · жизни кончились'); return; }
    toast('ЖИЗНИ', 'осталось ' + st.lives, C.red);
  }
  save();
}

function bossConfirm() {
  if (cap.step === 0) {
    if (!cap.picked.some(p => p)) return;
    if (!isCorrect()) { wrong(); return; }
    cap.step = 1; cap.picked = []; cap.input = '';
    toast('БОСС', 'шаг 1 из 3 пройден', C.yellow);
    flash = 1; flashColor = C.yellow;
    return;
  }
  if (cap.step === 1) {
    if (!cap.input) return;
    if (cap.input !== cap.answer) { wrong(); return; }
    cap.step = 2; cap.input = '';
    toast('БОСС', 'шаг 2 из 3 пройден', C.yellow);
    flash = 1; flashColor = C.yellow;
    return;
  }
  bossStep(2);
}

function endRun(reason) {
  st.endReason = reason;
  screenName = 'end';
  save();
}

function dailyDone() {
  if (!st.dailyTasks) return 0;
  return st.dailyTasks.filter(t => t.done).length;
}

function exportCode() {
  const code = 'KAPCHI-' + btoa(unescape(encodeURIComponent(JSON.stringify(st)))).replace(/=+$/, '');
  if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => { });
  toast('КОД СКОПИРОВАН', code.slice(0, 26) + '…', C.blue);
}

// ---------- цикл ----------
let last = 0, saveT = 0, questT = 0;
let scale = 1;

function tick(dt) {
  T += dt;
  st.playedMs += dt * 1000;
  if (typeof extraTick === 'function') extraTick(dt);
  st.serverProgress = Math.min(SERVER_GOAL, st.serverProgress + serverRate() * dt * 0.5);
  checkServer();

  if (st.boostLeft > 0) st.boostLeft = Math.max(0, st.boostLeft - dt);
  if (pressT > 0) pressT -= dt;
  if (errT > 0) errT -= dt;
  if (flash > 0) flash = Math.max(0, flash - dt * 2.5);
  if (cursor.t > 0) cursor.t = Math.max(0, cursor.t - dt * 0.8);
  for (let i = toasts.length - 1; i >= 0; i--) {
    toasts[i].life -= dt;
    if (toasts[i].life <= 0) toasts.splice(i, 1);
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  if (casino.state === 1) {
    casino.t -= dt;
    if (casino.t <= 0) { casino.state = 0; resolveCasino(); }
  }
  chatT += dt;
  if (chatT > 4.5) { chatT = 0; chatIdx = (chatIdx + 1) % CHAT_LINES.length; }

  // квесты
  questT += dt;
  if (questT > 0.25) {
    questT = 0;
    let guard = 0;
    while (st.questIndex < QUESTS.length && questValue(QUESTS[st.questIndex]) >= QUESTS[st.questIndex][1] && guard++ < QUESTS.length) {
      const q = QUESTS[st.questIndex];
      st.dollars += q[2];
      st.questsDone++;
      st.questIndex++;
      toast('ЗАДАЧА ВЫПОЛНЕНА', '+$' + fmt(q[2]), C.green);
      confetti(R.scr.x + R.scr.w / 2, R.scr.y + 20, 10);
      if (st.questIndex < QUESTS.length) toast('НОВАЯ ЗАДАЧА', QUESTS[st.questIndex][3], C.blue);
    }
  }

  saveT += dt;
  if (saveT > 5) { saveT = 0; save(); }

  if (st.progress >= TARGET && screenName !== 'end') {
    albumUnlock('billion');
    screenName = 'end';
    save();
  }
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
  last = ts;
  tick(dt);
  ctx.setTransform(scale * DPR, 0, 0, scale * DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  try {
  switch (screenName) {
    case 'menu': drawMenu(); break;
    case 'play': drawPlay(); break;
    case 'tree': drawPlay(); drawTree(); break;
    case 'casino': drawPlay(); drawCasino(); break;
    case 'server': drawPlay(); drawServer(); break;
    case 'ach': drawPlay(); drawAch(); break;
    case 'album': drawPlay(); drawAlbum(); break;
    case 'daily': drawPlay(); drawDaily(); break;
    case 'skins': drawPlay(); drawSkins(); break;
    case 'stats': drawPlay(); drawStats(); break;
    case 'set': drawPlay(); drawSet(); break;
    case 'end': drawEnd(); break;
    default: drawPlay();
  }
  } catch (e) {
    ctx.fillStyle = '#0d1117'; ctx.fillRect(0, 0, W, H);
    txt('ОШИБКА: ' + (e && e.message ? e.message : e), 20, 40, 12, '#f87171', 'left', true);
    txt(String((e && e.stack) || '').slice(0, 200), 20, 60, 7, '#f87171', 'left', false);
  }
  drawParticles();
  requestAnimationFrame(frame);
}

function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  const cw = window.innerWidth, ch = window.innerHeight;
  H = 411;
  W = Math.max(560, Math.min(1200, Math.round(H * cw / ch)));
  scale = ch / H;
  cv.width = Math.round(cw * DPR);
  cv.height = Math.round(ch * DPR);
  cv.style.width = cw + 'px';
  cv.style.height = ch + 'px';
  ctx.setTransform(scale * DPR, 0, 0, scale * DPR, 0, 0);
  layout();
  layoutMenu();
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 200));
cv.addEventListener('pointerdown', e => { e.preventDefault(); onDown(e.clientX / scale, e.clientY / scale); });
cv.addEventListener('pointerup', e => { e.preventDefault(); onUp(e.clientX / scale, e.clientY / scale); });
cv.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('beforeunload', save);

// отладочные ссылки: ?wipe=1, ?demo=1, ?selftest=1, #tree, #casino, #server, #stats, #set, #ach, #end
const params = new URLSearchParams(location.search);
if (params.get('wipe') === '1') {
  try { localStorage.removeItem('kapchi.v13'); localStorage.removeItem('kapchi.selftest'); } catch (e) { }
}

FORCE_CAP = params.get('cap') || '';
load();
applyTheme();
resize();
cap = newCap();
if (typeof dailySync === 'function') dailySync();

// отладочные ссылки: #tree, #casino, #server, #stats, #set, #ach, #end

if (params.get('demo') === '1') {
  st.progress = 41200000;
  st.dollars = 12400000;
  st.combo = 9;
  st.bestCombo = 21;
  st.manualSolved = 318;
  st.questIndex = 7;
  st.questsDone = 7;
  st.lv[TOOL0] = 1; st.lv[TOOL0 + 1] = 1; st.lv[TOOL0 + 2] = 1;
  st.lv[SCRIPT] = 1; st.lv[FARM] = 14; st.lv[ACC] = 7; st.lv[COFFEE] = 4;
  st.lv[ROOM0] = 1; st.lv[ROOM0 + 1] = 1; st.lv[ROOM0 + 2] = 1;
  st.lv[ROOM0 + 3] = 1; st.lv[ROOM0 + 4] = 1; st.lv[ROOM0 + 5] = 1;
  st.serverProgress = 7400000;
  st.serverMilestones = 1;
}
function selfTest() {
  const log = [];
  const ck = (n, c) => log.push((c ? 'OK ' : 'FAIL ') + n);
  const tapR = r => tap(r.x + r.w / 2, r.y + r.h / 2);
  let m0 = 0;

  screenName = 'menu'; layoutMenu();
  tapR(M.play); ck('menu-play', screenName === 'play');
  tapR(R.pause); ck('play-menu', screenName === 'menu');
  tapR(M.set); ck('menu-set', screenName === 'set');
  drawSet(); tapR(P.close); ck('set-play', screenName === 'play');

  FORCE_CAP = 'grid'; cap = newCap(); drawPlay();
  for (let i = 0; i < 12; i++) {
    if ((cap.cats[i] === cap.target) !== cap.picked[i]) {
      const t = tileRects(4, 3)[i]; tap(t.x + t.w / 2, t.y + t.h / 2);
    }
  }
  ck('grid-select', isCorrect());
  m0 = st.manualSolved; tapR(R.confirm);
  ck('grid-solve', st.manualSolved === m0 + 1);

  FORCE_CAP = 'grid3'; cap = newCap(); drawPlay();
  ck('grid3-size', cap.cols === 3 && cap.cats.length === 9);
  for (let i = 0; i < 9; i++) {
    if ((cap.cats[i] === cap.target) !== cap.picked[i]) {
      const t = tileRects(3, 3)[i]; tap(t.x + t.w / 2, t.y + t.h / 2);
    }
  }
  m0 = st.manualSolved; tapR(R.confirm);
  ck('grid3-solve', st.manualSolved === m0 + 1);

  FORCE_CAP = 'text'; cap = newCap(); drawPlay();
  m0 = st.manualSolved;
  const word = cap.word;
  for (let i = 0; i < word.length; i++) {
    if (i === word.length - 1) ck('text-input', cap.input === word.slice(0, -1));
    tapR(textLayout().keys.find(k => k.label === word[i]));
  }
  ck('text-solve', st.manualSolved === m0 + 1);

  FORCE_CAP = 'robot'; cap = newCap(); drawPlay();
  m0 = st.manualSolved; tapR(R.robot);
  ck('robot', st.manualSolved === m0 + 1);

  FORCE_CAP = 'boss'; cap = newCap(); drawPlay();
  for (let i = 0; i < 9; i++) {
    if ((cap.cats[i] === 0) !== cap.picked[i]) {
      const t = tileRects(3, 3)[i]; tap(t.x + t.w / 2, t.y + t.h / 2);
    }
  }
  tapR(R.confirm);
  ck('boss-step1', cap.step === 1);
  for (const ch of cap.word) tapR(textLayout().keys.find(k => k.label === ch));
  tapR(R.confirm);
  ck('boss-step2', cap.step === 2);
  drawPlay();
  tapR(R.bossBtn);
  ck('boss-done', (st.bossKilled || 0) > 0);

  FORCE_CAP = 'mini:cursor'; cap = newCap();
  extraTick(0.016);
  ck('mini-start', mini.kind === 'cursor');
  for (let i = 0; i < 3; i++) { drawPlay(); tap(mini.cx, mini.cy); }
  ck('mini-solved', albumHas('cursor'));

  screenName = 'album'; drawAlbum(); ck('album', albumCount() > 0);
  screenName = 'daily'; drawDaily(); ck('daily', st.dailyTasks.length === 3);
  st.dollars = 1e9;
  screenName = 'skins'; drawSkins();
  tapR(P.themes[1]); ck('skins-buy', st.theme === 'retro');
  tapR(P.themes[0]); ck('skins-select', st.theme === 'def');

  st.mode = 'hardcore';
  FORCE_CAP = 'grid'; cap = newCap(); screenName = 'play'; drawPlay();
  wrong(); ck('hardcore-end', screenName === 'end');
  st.mode = 'survival'; st.lives = 1; st.endReason = ''; screenName = 'play';
  cap = newCap(); wrong(); ck('survival-end', screenName === 'end');
  st.mode = 'normal'; st.lives = 3; screenName = 'play';

  evStart('rush'); ck('event-rush', ev.type === 'rush');
  evEnd(false);
  evStart('ddos'); ck('event-ddos', ev.need === 10);
  evEnd(true);
  wx.type = 'rain'; albumUnlock('rain'); ck('weather', albumHas('rain'));

  FORCE_CAP = '';
  screenName = 'play';
  cap = newCap();

  const fails = log.filter(l => l.startsWith('FAIL'));
  document.title = 'SELFTEST ' + (log.length - fails.length) + '/' + log.length +
    (fails.length ? ' :: ' + fails.join(' | ') : ' :: ALL OK');
  try { localStorage.setItem('kapchi.selftest', document.title); } catch (e) { }
}

if (params.get('selftest') === '1') selfTest();

const hash = location.hash.replace('#', '');
if (['play', 'tree', 'casino', 'server', 'stats', 'set', 'ach', 'end', 'menu',
  'album', 'daily', 'skins'].includes(hash)) {
  screenName = hash;
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js?v=30').catch(() => { });
requestAnimationFrame(frame);
