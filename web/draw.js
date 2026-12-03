'use strict';

let T = 0;
const toasts = [];
const particles = [];
let cursor = { x: 0, y: 0, t: 0 };
let flash = 0, flashColor = '#4ade80';

const C = {
  text: '#e8eef6', muted: '#8b98ac', dim: '#5d6a7d', line: '#2a3543',
  green: '#4ade80', yellow: '#fbbf24', red: '#f87171', blue: '#60a5fa', pink: '#f472b6',
  card: '#161d27', tile: '#1a212c'
};

function txt(s, x, y, size, color, align, bold) {
  ctx.font = (bold ? '800 ' : '600 ') + size + 'px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function clipText(s, size, bold, maxW) {
  ctx.font = (bold ? '800 ' : '600 ') + size + 'px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  if (ctx.measureText(s).width <= maxW) return s;
  let out = s;
  while (out.length > 1 && ctx.measureText(out + '…').width > maxW) out = out.slice(0, -1);
  return out + '…';
}

function wrap(s, x, y, maxW, size, color, maxLines) {
  ctx.font = '700 ' + size + 'px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  const words = s.split(' ');
  let line = '', lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * size * 1.25);
      lines++;
      if (maxLines && lines >= maxLines) return;
      line = words[i];
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y + lines * size * 1.25);
}

function card(r, fill, stroke, rad) {
  const rr = rad === undefined ? 10 : rad;
  round(ctx, r.x, r.y, r.w, r.h, rr);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}

function btn(r, label, fill, stroke, color, size) {
  card(r, fill, stroke, Math.min(12, r.h / 2));
  let s = size;
  ctx.font = '800 ' + s + 'px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  while (s > 6 && ctx.measureText(label).width > r.w - 10) {
    s -= 0.4;
    ctx.font = '800 ' + s + 'px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  }
  txt(label, r.x + r.w / 2, r.y + r.h / 2 + s * 0.36, s, color, 'center', true);
}

function toast(title, text, color) {
  toasts.push({ title, text, color: color || C.green, life: 2.9, max: 2.9 });
  if (toasts.length > 2) toasts.shift();
}

function confetti(x, y, n) {
  for (let i = 0; i < n; i++) {
    particles.push({
      x, y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 180 - 40,
      life: 1.2, max: 1.2, color: [C.green, C.yellow, C.blue, C.pink][i % 4]
    });
  }
}

// ---------- комната ----------
function drawRoom() {
  const horizon = H * 0.66;
  let g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, '#1f2836'); g.addColorStop(1, '#101620');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizon);

  g = ctx.createLinearGradient(0, horizon, 0, H);
  g.addColorStop(0, '#131a23'); g.addColorStop(1, '#090d12');
  ctx.fillStyle = g; ctx.fillRect(0, horizon, W, H - horizon);

  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(W / 2 + i * W * 0.16, horizon);
    ctx.lineTo(W / 2 + i * W * 0.42, H);
    ctx.stroke();
  }

  // окно
  const wx = 12, wy = 130, ww = Math.min(112, W * 0.125), wh = ww * 1.2;
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(wx, wy, ww, wh);
  g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  g.addColorStop(0, '#1d2c46'); g.addColorStop(1, '#0c1524');
  ctx.fillStyle = g; ctx.fillRect(wx + 3, wy + 3, ww - 6, wh - 6);
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath(); ctx.arc(wx + ww * 0.68, wy + wh * 0.28, ww * 0.13, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(wx + 8 + Math.random() * (ww - 16), wy + 8 + Math.random() * (wh - 16), 0.9, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = '#2b3a4f'; ctx.lineWidth = 3;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();

  const space = W - 140 - (R.mon.x + R.mon.w);
  // часы
  if (space > 66) {
  const clx = R.mon.x + R.mon.w + 30, cly = 56, cr = 20;
  ctx.fillStyle = '#e8eef6';
  ctx.beginPath(); ctx.arc(clx + cr, cly + cr, cr, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1f2836'; ctx.lineWidth = 2;
  const now = new Date();
  const ha = (now.getHours() % 12 + now.getMinutes() / 60) * Math.PI / 6 - Math.PI / 2;
  const ma = now.getMinutes() * Math.PI / 30 - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(clx + cr, cly + cr);
  ctx.lineTo(clx + cr + Math.cos(ha) * cr * 0.5, cly + cr + Math.sin(ha) * cr * 0.5);
  ctx.moveTo(clx + cr, cly + cr);
  ctx.lineTo(clx + cr + Math.cos(ma) * cr * 0.75, cly + cr + Math.sin(ma) * cr * 0.75);
  ctx.stroke();
  }

  // постер
  if (st.lv[ROOM0 + 3] > 0 && space > 90) {
    const px = R.mon.x + R.mon.w + 24, py = 100, pw = 62, ph = 74;
    ctx.fillStyle = '#22303f'; ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = C.yellow; ctx.fillRect(px + 6, py + 6, pw - 12, ph - 12);
    ctx.fillStyle = '#1a212c';
    txt('ТЫ', px + pw / 2, py + 30, 11, '#1a212c', 'center', true);
    txt('МОЖЕШЬ', px + pw / 2, py + 45, 8, '#1a212c', 'center', true);
    txt('100%', px + pw / 2, py + 60, 10, '#1a212c', 'center', true);
  }

  // полка
  if (st.lv[ROOM0 + 2] > 0 && space > 110) {
    const sx = R.mon.x + R.mon.w + 20, sy = 236, sw = 96;
    ctx.fillStyle = '#2b3a4f'; ctx.fillRect(sx, sy + 22, sw, 5);
    const cols = ['#60a5fa', '#f472b6', '#fbbf24', '#4ade80', '#a78bfa', '#38bdf8', '#fb923c'];
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = cols[i];
      ctx.fillRect(sx + 6 + i * 11, sy + 4 + (i % 3) * 2, 7, 18 - (i % 3) * 2);
    }
  }

  // гирлянда
  if (st.lv[ROOM0 + 5] > 0) {
    const dy = R.deskY - 120;
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(0, dy);
    ctx.quadraticCurveTo(W / 2, dy + 40, W, dy);
    ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const x = (i + 0.5) * W / 14;
      const y = dy + Math.sin(Math.PI * (i + 0.5) / 14) * 40;
      const on = (Math.floor(T * 2 + i) % 3) === 0;
      ctx.fillStyle = on ? [C.yellow, C.pink, C.green][i % 3] : '#2b3543';
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
    }
  }

  drawDesk();
}

function drawDesk() {
  const dy = R.deskY;
  const space = W - 140 - (R.mon.x + R.mon.w);
  const g = ctx.createLinearGradient(0, dy, 0, H);
  g.addColorStop(0, '#3a2a20'); g.addColorStop(1, '#1c1410');
  ctx.fillStyle = g; ctx.fillRect(0, dy, W, H - dy);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, dy, W, 1.5);

  // лампа
  if (st.lv[ROOM0] > 0) {
    const lx = 34;
    ctx.fillStyle = 'rgba(255,224,130,0.10)';
    ctx.beginPath();
    ctx.moveTo(lx + 8, dy - 52);
    ctx.lineTo(lx - 34, dy + 30);
    ctx.lineTo(lx + 66, dy + 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8b98ac'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx, dy); ctx.lineTo(lx + 4, dy - 40); ctx.lineTo(lx + 18, dy - 52);
    ctx.stroke();
    ctx.fillStyle = C.yellow;
    ctx.beginPath();
    ctx.moveTo(lx + 10, dy - 58); ctx.lineTo(lx + 30, dy - 46); ctx.lineTo(lx + 22, dy - 36);
    ctx.closePath(); ctx.fill();
  }

  // растение
  if (st.lv[ROOM0 + 1] > 0) {
    const px = 80;
    ctx.fillStyle = '#7c4a2d';
    ctx.fillRect(px, dy - 18, 20, 18);
    ctx.fillStyle = '#3f9e63';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(px + 10 + Math.cos(i * 1.3) * 8, dy - 26 - (i % 3) * 7, 6, 9, i * 0.5, 0, 7);
      ctx.fill();
    }
  }

  // кот
  if (st.lv[ROOM0 + 4] > 0 && space > 60) {
    const cx = R.mon.x + R.mon.w + 46, cy = dy - 14;
    ctx.fillStyle = '#4b5563';
    ctx.beginPath(); ctx.ellipse(cx, cy - 6, 16, 12, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 10, cy - 18, 8, 0, 7); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 4, cy - 24); ctx.lineTo(cx + 6, cy - 32); ctx.lineTo(cx + 11, cy - 25);
    ctx.moveTo(cx + 16, cy - 24); ctx.lineTo(cx + 14, cy - 32); ctx.lineTo(cx + 9, cy - 25);
    ctx.fill();
    const blink = (Math.floor(T * 0.7) % 6) === 0;
    ctx.fillStyle = C.green;
    if (!blink) {
      ctx.beginPath(); ctx.arc(cx + 8, cy - 19, 1.4, 0, 7); ctx.arc(cx + 13, cy - 19, 1.4, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#4b5563'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 4);
    ctx.quadraticCurveTo(cx - 26, cy - 14, cx - 20, cy - 24);
    ctx.stroke();
  }

  // кружка
  const mx = R.mon.x - 22;
  ctx.fillStyle = '#2f3b4a';
  ctx.fillRect(mx, dy - 20, 13, 20);
  ctx.strokeStyle = '#2f3b4a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(mx + 15, dy - 12, 5, -1.2, 1.2); ctx.stroke();

  // клавиатура
  const kw = Math.min(180, R.mon.w * 0.5);
  ctx.fillStyle = '#20272f';
  round(ctx, R.mon.x + R.mon.w / 2 - kw / 2, dy + 6, kw, Math.min(18, (H - dy) * 0.4), 4);
  ctx.fill();
  ctx.fillStyle = '#39434f';
  const rows = 2, cols = 10;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillRect(R.mon.x + R.mon.w / 2 - kw / 2 + 4 + c * (kw - 8) / cols, dy + 9 + r * 7,
        (kw - 8) / cols - 2, 4);
    }
  }

  // подпись на столе
  const label = toolName() + ' · награда ×' + fmt(reward()) + ' · боты ' + fmt(botsTotal()) +
    ' · ' + fmt(rate()) + '/с · серия ×' + st.combo;
  txt(clipText(label, 7, false, R.mon.w - 10), R.mon.x + R.mon.w / 2, dy + 16, 7, C.muted, 'center', false);
}

// ---------- монитор ----------
function drawMonitor() {
  const m = R.mon, s = R.scr;
  const g = ctx.createRadialGradient(m.x + m.w / 2, m.y + m.h / 2, m.w * 0.2,
    m.x + m.w / 2, m.y + m.h / 2, m.w * 0.9);
  g.addColorStop(0, 'rgba(74,222,128,0.10)'); g.addColorStop(1, 'rgba(74,222,128,0)');
  ctx.fillStyle = g;
  ctx.fillRect(m.x - 40, m.y - 40, m.w + 80, m.h + 80);

  // подставка
  ctx.fillStyle = '#0b1017';
  ctx.beginPath();
  ctx.ellipse(m.x + m.w / 2, m.y + m.h - 4, m.w * 0.15, 7, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#161e28';
  ctx.fillRect(m.x + m.w / 2 - 13, m.y + m.h - 12, 26, 10);

  const body = { x: m.x, y: m.y, w: m.w, h: m.h - 8 };
  const bg = ctx.createLinearGradient(0, body.y, 0, body.y + body.h);
  bg.addColorStop(0, '#232c39'); bg.addColorStop(1, '#141b25');
  ctx.fillStyle = bg;
  round(ctx, body.x, body.y, body.w, body.h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1;
  round(ctx, body.x, body.y, body.w, body.h, 8); ctx.stroke();

  ctx.fillStyle = '#05080c';
  round(ctx, s.x, s.y, s.w, s.h, 4); ctx.fill();

  ctx.save();
  round(ctx, s.x, s.y, s.w, s.h, 4);
  ctx.clip();
  drawScreen();
  ctx.restore();

  if (flash > 0) {
    ctx.fillStyle = flashColor;
    ctx.globalAlpha = flash * 0.35;
    round(ctx, s.x, s.y, s.w, s.h, 4); ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath();
  ctx.moveTo(s.x, s.y);
  ctx.lineTo(s.x + s.w * 0.42, s.y);
  ctx.lineTo(s.x, s.y + s.h * 0.55);
  ctx.closePath(); ctx.fill();

  txt('KAPCHI', m.x + m.w / 2, body.y + body.h - 6, 5.5, '#4a5568', 'center', true);
  ctx.fillStyle = st.boostLeft > 0 ? C.green : '#3a4454';
  ctx.beginPath(); ctx.arc(body.x + body.w - 10, body.y + body.h - 8, 2, 0, 7); ctx.fill();
}

function drawScreen() {
  const s = R.scr, w = R.win;
  const g = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
  g.addColorStop(0, '#17253c'); g.addColorStop(1, '#070a10');
  ctx.fillStyle = g; ctx.fillRect(s.x, s.y, s.w, s.h);

  let bx = s.x + s.w * (0.35 + 0.2 * Math.sin(T * 0.18));
  let by = s.y + s.h * (0.4 + 0.15 * Math.cos(T * 0.23));
  let rg = ctx.createRadialGradient(bx, by, 0, bx, by, s.w * 0.45);
  rg.addColorStop(0, 'rgba(59,130,246,0.18)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(s.x, s.y, s.w, s.h);

  bx = s.x + s.w * (0.72 + 0.14 * Math.cos(T * 0.15));
  rg = ctx.createRadialGradient(bx, s.y + s.h * 0.78, 0, bx, s.y + s.h * 0.78, s.w * 0.4);
  rg.addColorStop(0, 'rgba(74,222,128,0.12)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(s.x, s.y, s.w, s.h);

  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let x = s.x + 7; x < s.x + s.w; x += 13) {
    for (let y = s.y + 7; y < s.y + s.h; y += 13) {
      ctx.beginPath(); ctx.arc(x, y, 0.55, 0, 7); ctx.fill();
    }
  }

  // иконки рабочего стола
  const labels = ['капчи', 'steam', 'мусор'];
  for (let i = 0; i < 3; i++) {
    const x = s.x + 4, y = s.y + 10 + i * 34, sz = 19;
    ctx.fillStyle = i === 1 ? '#1b3a5c' : '#1a2431';
    round(ctx, x, y, sz, sz, 3); ctx.fill();
    ctx.strokeStyle = i === 1 ? C.blue : '#46536a'; ctx.lineWidth = 0.9;
    round(ctx, x, y, sz, sz, 3); ctx.stroke();
    if (i === 1) {
      ctx.fillStyle = C.blue;
      ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, 4.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#0b1017';
      ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, 2, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = i === 0 ? '#3d6b8a' : '#4a5568';
      ctx.fillRect(x + 4, y + 6, sz - 8, sz - 10);
    }
    txt(labels[i], x + sz / 2, y + sz + 6, 4.4, '#6c7a90', 'center', false);
  }

  drawCaptchaWindow();

  // панель задач
  const bar = { x: s.x, y: s.y + s.h - 13, w: s.w, h: 13 };
  ctx.fillStyle = 'rgba(8,13,20,0.92)';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(bar.x, bar.y, bar.w, 0.6);
  ctx.fillStyle = '#2a6b47';
  round(ctx, bar.x + 4, bar.y + 3, 8, bar.h - 6, 2); ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i === 0 ? '#3d6b8a' : '#232e3d';
    round(ctx, bar.x + 16 + i * 10, bar.y + 3.5, 7, bar.h - 7, 1.5); ctx.fill();
  }
  const now = new Date();
  const clock = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  txt(clock, bar.x + bar.w - 5, bar.y + 9, 5.8, C.muted, 'right', false);
  if (toasts.length) {
    ctx.fillStyle = C.yellow;
    ctx.beginPath(); ctx.arc(bar.x + bar.w - 30, bar.y + 6.5, 1.6, 0, 7); ctx.fill();
  }

  // тосты
  let ty = s.y + s.h - 16 - 19;
  for (const t of toasts) {
    const k = Math.min(1, (t.max - t.life) / 0.25), out = Math.min(1, t.life / 0.4);
    const a = Math.min(k, out);
    const tw = Math.min(112, w.w * 0.62);
    const x = w.x + w.w - tw + (1 - a) * 18;
    card({ x, y: ty, w: tw, h: 19 }, 'rgba(26,36,49,0.9)', t.color, 4);
    ctx.fillStyle = t.color;
    ctx.fillRect(x, ty + 3, 1.6, 13);
    txt(clipText(t.title, 5.2, true, tw - 12), x + 5, ty + 7.5, 5.2, C.muted, 'left', true);
    txt(clipText(t.text, 6.8, true, tw - 12), x + 5, ty + 15.5, 6.8, C.text, 'left', true);
    ty -= 22;
  }

  // курсор
  if (cursor.t > 0) {
    ctx.globalAlpha = Math.min(1, cursor.t);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(cursor.x, cursor.y);
    ctx.lineTo(cursor.x, cursor.y + 9);
    ctx.lineTo(cursor.x + 2.4, cursor.y + 6.6);
    ctx.lineTo(cursor.x + 5, cursor.y + 10);
    ctx.lineTo(cursor.x + 6.6, cursor.y + 9);
    ctx.lineTo(cursor.x + 4, cursor.y + 5.6);
    ctx.lineTo(cursor.x + 7, cursor.y + 5.4);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawCaptchaWindow() {
  const w = R.win;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  round(ctx, w.x + 2, w.y + 3, w.w, w.h, 6); ctx.fill();
  ctx.fillStyle = '#0c1118';
  round(ctx, w.x, w.y, w.w, w.h, 6); ctx.fill();

  ctx.fillStyle = '#1b2634';
  round(ctx, w.x, w.y, w.w, 13, 6); ctx.fill();
  ctx.fillRect(w.x, w.y + 8, w.w, 5);

  const dots = ['#f87171', '#fbbf24', '#4ade80'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = dots[i];
    ctx.beginPath(); ctx.arc(w.x + 7 + i * 6, w.y + 6.5, 2.1, 0, 7); ctx.fill();
  }
  txt('Проверка на человека — secure-check.ru', w.x + 26, w.y + 9, 5.4, '#8b98ac', 'left', false);
  const isBoss = cap.type === 'boss';
  txt(isBoss ? 'БОСС' : '№ ' + (4800 + cap.id), w.x + w.w - 6, w.y + 9, 5.4,
    isBoss ? C.yellow : '#5d6a7d', 'right', isBoss);

  const by = w.y + 27;
  const bonus = modCount() > 0 ? '+' + Math.round((modBonus() - 1) * 100) + '%' : '';
  if (typeof mini !== 'undefined' && mini.kind) {
    txt('МИНИ-ИГРА', w.x + 6, by, 8.5, C.yellow, 'left', true);
    txt('награда ×5', w.x + w.w - 6, by, 6.4, C.dim, 'right', false);
  } else if (cap.type === 'grid' || cap.type === 'grid3') {
    txt('ВЫБЕРИТЕ ВСЕ:', w.x + 6, by, 8.5, C.muted, 'left', true);
    ctx.font = '800 8.5px -apple-system, system-ui, sans-serif';
    const hw = ctx.measureText('ВЫБЕРИТЕ ВСЕ: ').width;
    txt(CATS[cap.target], w.x + 6 + hw, by, 8.5, C.green, 'left', true);
    if (bonus) txt(bonus, w.x + w.w - 6, by, 7.5, C.yellow, 'right', true);
  } else if (cap.type === 'math') {
    txt('РЕШИТЕ ПРИМЕР', w.x + 6, by, 8.5, C.muted, 'left', true);
    txt('введите ответ', w.x + w.w - 6, by, 6.4, C.dim, 'right', false);
  } else if (cap.type === 'text') {
    txt('ПРОЧИТАЙТЕ И ВВЕДИТЕ', w.x + 6, by, 8.5, C.muted, 'left', true);
    txt(cap.input.length + ' / ' + cap.word.length, w.x + w.w - 6, by, 6.4, C.dim, 'right', false);
  } else if (cap.type === 'robot') {
    txt('РЕКАПЧА', w.x + 6, by, 8.5, C.muted, 'left', true);
    txt('без ошибок', w.x + w.w - 6, by, 6.4, C.dim, 'right', false);
  } else if (isBoss) {
    txt('БОСС-КАПЧА · ШАГ ' + (cap.step + 1) + ' ИЗ 3', w.x + 6, by, 8.5, C.yellow, 'left', true);
    txt('×100', w.x + w.w - 6, by, 9, C.yellow, 'right', true);
  }

  drawCapBody();

  if (cap.type === 'grid' || cap.type === 'grid3' || (isBoss && cap.step === 0)) {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 0.7;
    const tiles = tileRects(cap.cols, cap.rows);
    const g0 = tiles[0], g1 = tiles[Math.min(cap.cols - 1, tiles.length - 1)], g2 = tiles[tiles.length - 1];
    for (const l of cap.lines) {
      ctx.beginPath();
      ctx.moveTo(g0.x + l[0] * (g1.x + g1.w - g0.x), g0.y + l[1] * (g2.y + g2.h - g0.y));
      ctx.lineTo(g0.x + l[2] * (g1.x + g1.w - g0.x), g0.y + l[3] * (g2.y + g2.h - g0.y));
      ctx.stroke();
    }
    if (cap.mods.fog) {
      for (let k = 0; k < 3; k++) {
        const fx = w.x + w.w * (0.5 + 0.45 * Math.sin(T * 0.4 + k * 2.1));
        const fy = w.y + w.h / 2 + Math.cos(T * 0.33 + k * 1.7) * w.h * 0.3;
        const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, w.w * 0.35);
        fg.addColorStop(0, 'rgba(16,24,32,0.22)'); fg.addColorStop(1, 'rgba(16,24,32,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(w.x, w.y + 13, w.w, w.h - 13);
      }
    }
    if (cap.mods.flick) {
      const fl = 0.5 + 0.5 * Math.sin(T * 9);
      ctx.fillStyle = 'rgba(0,0,0,' + (0.16 * fl) + ')';
      ctx.fillRect(w.x, w.y + 13, w.w, w.h - 13);
    }
  }

  if (isBoss) {
    ctx.strokeStyle = 'rgba(251,191,36,' + (0.35 + 0.35 * Math.sin(T * 5)) + ')';
    ctx.lineWidth = 1.6;
    round(ctx, w.x - 1, w.y - 1, w.w + 2, w.h + 2, 7); ctx.stroke();
  }
  if (ev.type === 'ddos') {
    ctx.fillStyle = 'rgba(255,0,60,' + (0.05 + 0.05 * Math.sin(T * 11)) + ')';
    ctx.fillRect(w.x, w.y, w.w, w.h);
    for (let k = 0; k < 3; k++) {
      const gy = w.y + ((T * 120 + k * 71) % w.h);
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(w.x, gy, w.w, 1.5);
    }
  }
  if (errT > 0) {
    ctx.fillStyle = 'rgba(248,113,113,0.2)';
    ctx.fillRect(w.x, w.y, w.w, w.h);
  }
}

function canConfirm() {
  if (typeof mini !== 'undefined' && mini.kind) return false;
  if (cap.type === 'grid' || cap.type === 'grid3') return cap.picked.some(p => p);
  if (cap.type === 'math' || cap.type === 'text') return cap.input.length > 0;
  if (cap.type === 'boss') return cap.step === 0 && cap.picked.some(p => p);
  return false;
}

function confirmLabel() {
  if (typeof mini !== 'undefined' && mini.kind) return 'МИНИ-ИГРА';
  if (cap.type === 'robot') return 'КНОПКА В ОКНЕ';
  if (cap.type === 'boss') return cap.step === 0 ? 'ДАЛЬШЕ' : 'ДАЛЬШЕ';
  return 'ПОДТВЕРДИТЬ';
}

// ---------- HUD ----------
function drawHud() {
  const f = Math.min(1, st.progress / TARGET);
  txt('ПРОЙДЕНО КАПЧ', 14, 15, 6.2, C.dim, 'left', true);
  txt(fmt(st.progress) + ' / 1 000 000 000', 14, 33, Math.min(17, W * 0.021), C.text, 'left', true);
  const bw = Math.min(190, W * 0.22);
  ctx.fillStyle = '#1b2330';
  round(ctx, 14, 38, bw, 4, 2); ctx.fill();
  if (f > 0.001) {
    ctx.fillStyle = C.green;
    round(ctx, 14, 38, Math.max(3, bw * f), 4, 2); ctx.fill();
  }

  txt('$ ' + fmt(st.dollars), W - 84, 16, Math.min(16, W * 0.02), C.green, 'right', true);
  txt('+' + fmt(income()) + '/с' + (st.boostLeft > 0 ? ' · буст' : ''), W - 84, 32, 7.4,
    st.boostLeft > 0 ? C.yellow : C.dim, 'right', false);

  btn(R.pause, 'II', '#161d27', C.line, C.muted, 8);
  btn(R.set, '≡', '#161d27', C.line, C.muted, 9);

  if (errT > 0) {
    ctx.globalAlpha = Math.min(1, errT * 2);
    txt('НЕВЕРНО. ПОПРОБУЙТЕ СНОВА', R.scr.x + R.scr.w / 2, R.mon.y + R.mon.h + 12, 8.5, C.red, 'center', true);
    ctx.globalAlpha = 1;
  }
}

function drawSideButtons() {
  const ok = canConfirm();
  btn(R.confirm, confirmLabel(), ok ? C.green : '#161d27',
    ok ? C.green : C.line, ok ? '#08130c' : C.dim, Math.min(15, R.confirm.w * 0.13));
  let sub = 'выбрано ' + cap.picked.filter(p => p).length + ' из ' + cap.count;
  if (cap.type === 'math' || cap.type === 'text') sub = 'ответ: ' + (cap.input || '—');
  else if (cap.type === 'robot') sub = 'нажмите в окне';
  else if (cap.type === 'boss') sub = 'шаг ' + (cap.step + 1) + ' из 3';
  if (typeof mini !== 'undefined' && mini.kind) sub = 'мини-игра';
  txt(sub, R.confirm.x + R.confirm.w / 2, R.confirm.y + 44, 7.4, ok ? '#0b2a17' : C.dim, 'center', false);

  const avail = countAvailable();
  btn(R.tree, 'ДЕРЕВО' + (avail > 0 ? ' · ' + avail : ''), '#161d27', avail > 0 ? C.green : C.line,
    avail > 0 ? C.green : C.muted, Math.min(11, R.tree.w * 0.1));

  const bc = boostCost();
  const canBoost = st.dollars >= bc && st.boostLeft <= 0;
  btn(R.boost, st.boostLeft > 0 ? 'БУСТ ' + Math.ceil(st.boostLeft) + 'с' : 'БУСТ ×' + fmt(boostMult()),
    '#161d27', canBoost ? C.yellow : C.line, canBoost ? C.yellow : C.muted, Math.min(11, R.boost.w * 0.1));
  txt(st.boostLeft > 0 ? 'активен' : '$ ' + fmt(bc), R.boost.x + R.boost.w / 2, R.boost.y + 36, 7, C.dim, 'center', false);

  btn(R.ach, 'АЧИ ' + achCount() + '/' + ACH.length, '#161d27', C.line, C.muted, 8);
  btn(R.stats, 'СТАТ', '#161d27', C.line, C.muted, 8);
  btn(R.casino, 'КАЗИНО', '#161d27', '#4a3b5c', '#c4a9f0', 8);
  btn(R.server, 'СЕРВЕР', '#161d27', '#1b3a5c', C.blue, 8);
  btn(R.album, 'АЛЬБОМ ' + albumCount(), '#161d27', C.line, C.blue, 7.6);
  btn(R.daily, 'ЗАДАНИЯ ' + dailyDone() + '/3', '#161d27', C.line, C.yellow, 7.6);
}

function countAvailable() {
  let n = 0;
  for (let i = 0; i < NODES; i++) {
    if (nodeOpen(i) && !nodeMaxed(i) && st.dollars >= nodeCost(i)) n++;
  }
  return n;
}

function drawQuestCard() {
  const r = R.quest;
  card(r, 'rgba(22,29,39,0.92)', C.line);
  const more = st.questIndex < QUESTS.length;
  txt(more ? 'ЗАДАЧА ' + (st.questIndex + 1) + ' / ' + QUESTS.length : 'СЮЖЕТ ПРОЙДЕН',
    r.x + 9, r.y + 14, 6.2, C.dim, 'left', true);
  if (more) {
    const q = QUESTS[st.questIndex];
    wrap(q[3], r.x + 9, r.y + 28, r.w - 18, 8.4, C.text, 2);
    const by = r.y + 45;
    ctx.fillStyle = '#1b2330';
    round(ctx, r.x + 9, by, r.w - 18, 4, 2); ctx.fill();
    const f = Math.min(1, questValue(q) / q[1]);
    if (f > 0.001) {
      ctx.fillStyle = C.green;
      round(ctx, r.x + 9, by, Math.max(3, (r.w - 18) * f), 4, 2); ctx.fill();
    }
    txt(fmt(Math.min(questValue(q), q[1])) + ' / ' + fmt(q[1]), r.x + 9, r.y + 59, 6.6, C.muted, 'left', false);
    txt('+$' + fmt(q[2]), r.x + r.w - 9, r.y + 59, 8, C.green, 'right', true);
    wrap(q[4], r.x + 9, r.y + 72, r.w - 18, 5.9, '#6c7a90', 2);
  } else {
    txt('Все 18 целей закрыты.', r.x + 9, r.y + 34, 8, C.muted, 'left', false);
    txt('Осталось 1 000 000 000.', r.x + 9, r.y + 48, 7, C.dim, 'left', false);
  }
}

function questValue(q) {
  switch (q[0]) {
    case 'solved': return st.manualSolved;
    case 'tool': return tool() - 1;
    case 'dollars': return st.dollars;
    case 'progress': return st.progress;
    case 'bots': return bots();
    case 'nodes': return nodesBought();
    case 'room': return roomCount();
    case 'combo': return st.bestCombo;
    default: return 0;
  }
}

function drawPlay() {
  drawRoom();
  if (typeof drawWeather === 'function') drawWeather();
  if (typeof drawNightTint === 'function') drawNightTint();
  drawMonitor();
  if (typeof drawEventBanner === 'function') drawEventBanner();
  drawHud();
  drawSideButtons();
  drawQuestCard();
}

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 3, 3);
  }
  ctx.globalAlpha = 1;
}
