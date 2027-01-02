// 「放大看」小畫面：鑽孔、鎖螺絲的時候，看木頭裡面發生什麼事。要改文字改 FACT（前面的數字是做到多少時出現）。
// 「看一看」是一頁一頁按的說明動畫（SHOW）。圖是示意圖，畫得比較誇張，不是實際比例。畫面寬 300、高 112。
import { el, clamp } from './core.js';
const INK = '#24282E', O = '#E8922E', W = '#E8C48C', W2 = '#B98548', DARK = '#6B4A28', M = '#9AA3AE', BR = '#C9A24A', RED = '#C8402E', BG = '#F4F6F8', H = 112;
const mod = (a, b) => ((a % b) + b) % b, rnd = i => mod(Math.sin(i * 127.1) * 43758.5, 1);
let g;
const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }, dot = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const SANS = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const word = (t, x, y, c = INK, s = 13, a = 'center') => { g.font = `700 ${s}px ${SANS}`; g.textAlign = a; g.fillStyle = c; g.fillText(t, x, y); };
const tag = (t, on) => { g.font = `700 13px ${SANS}`; g.textAlign = 'left'; const w = g.measureText(t).width + 16; g.fillStyle = on ? '#8A4F12' : '#4A515C'; g.beginPath(); g.roundRect(6, 6, w, 21, 5); g.fill(); g.fillStyle = '#fff'; g.fillText(t, 14, 21); };
const arrow = (x, y, w, c) => { box(c, Math.min(x, x + w), y - 3, Math.abs(w), 6); const s = Math.sign(w); poly(c, x + w, y - 9, x + w + 13 * s, y, x + w, y + 9); };

/* 一支鑽頭：尖端在 (x, y)，往上畫到畫面外。a 是轉了多少，斜線會往上（正轉）或往下（反轉）跑 */
const TOP = 40, THICK = 50, GOLD = '#B98F5E';
const bitAt = (x, y, w, a, c = M, spur = true) => { const k = spur ? w * .3 : w * .42, t = y - k; box(c, x - w / 2, -4, w, t + 4); g.save(); g.beginPath(); g.rect(x - w / 2, -4, w, t + 4); g.clip(); g.strokeStyle = '#4F5661'; g.lineWidth = w * .24; for (let u = -mod(a * 22, 22) - 22; u < t + 44; u += 22) { g.beginPath(); g.moveTo(x - w / 2 - 3, u + 16); g.lineTo(x + w / 2 + 3, u - 6); g.stroke(); } g.restore();
  if (spur) { poly(c, x - w * .16, t, x + w * .16, t, x, y); poly(c, x - w / 2, t, x - w * .24, t, x - w / 2, y - k * .35); poly(c, x + w / 2, t, x + w * .24, t, x + w / 2, y - k * .35); } else poly(c, x - w / 2, t, x + w / 2, t, x, y); };
/* 膠帶：下緣在 y，小旗子跟著轉 */
const BLUE = '#3F8FD0', tapeAt = (x, y, w, a, len = 26) => { box(BLUE, x - w / 2 - 2, y - 14, w + 4, 14); const k = Math.cos(a * 1.5) * len; box('#2F77B3', k > 0 ? x + w / 2 + 2 : x - w / 2 - 2 + k, y - 13, Math.abs(k), 12); };
/* 橫著的鑽頭：尖端在 (x, y)，朝左，跟大圖一樣 */
const lyingBit = (x, y, w, a = 0) => { g.save(); g.translate(x + 320, y); g.rotate(Math.PI / 2); bitAt(0, 320, w, a); g.restore(); };
const CMPX = 38, ruler = (x, y) => { box('#fff', x - 6, y, 244, 30); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(x - 6, y, 244, 30); for (let i = 0; i <= 60; i++) box(INK, x + i * CMPX / 10 - .5, y, 1, i % 10 ? i % 5 ? 5 : 8 : 12); for (let i = 1; i < 6; i++) word(i, x + i * CMPX, y + 25, INK, 12); };
/* 螺絲：頭的上面在 y */
const screwAt = (x, y, a, len = 62) => { box(M, x - 4, y + 6, 8, len - 14); poly(M, x - 4, y + len - 8, x + 4, y + len - 8, x, y + len); g.strokeStyle = '#4F5661'; g.lineWidth = 2; for (let u = y + 20 + mod(a * 8, 8); u < y + len - 6; u += 8) { g.beginPath(); g.moveTo(x - 7, u + 2); g.lineTo(x + 7, u - 2); g.stroke(); } poly('#C4CBD4', x - 13, y, x + 13, y, x + 4, y + 9, x - 4, y + 9); };
const grain = (x, y, w, h, c) => { g.strokeStyle = c; g.lineWidth = 1.3; for (let v = y + 8; v < y + h; v += 11) { g.beginPath(); for (let u = x; u <= x + w; u += 6) g.lineTo(u, v + Math.sin(u / 26 + v) * 1.6); g.stroke(); } };

const FACT = {
  bore: [[0, '中間的小尖刺先刺進去，鑽頭就不會亂跑。旁邊的刀口再把木頭切下來。'], [.27, '螺旋溝像溜滑梯，只是木屑是往上走，被帶到洞的外面。'], [.52, '溝裡塞滿木屑，就切不動，也會變熱。提起來一下，木屑就會跑出來。'], [.86, '快鑽穿了！底下剩一點點木頭，撐不住。墊板在下面頂著，邊邊才不會裂開。']],
  tape: [[0, '從尖端量到膠帶下面的邊，就是要鑽的深度。眼睛看著膠帶就好。'], [.55, '膠帶越來越靠近木頭了。等小旗子掃到木屑，就是快到了。']],
  screw: [[0, '上面那塊的洞比較大，螺絲直接穿過去。下面那塊的洞比較小，螺紋才咬得住。'], [.35, '螺紋是繞著圈圈的斜坡。轉一圈，螺絲就往下走一格。'], [.7, '螺絲頭會把上面的木板往下拉，兩塊就緊緊貼在一起。']]
};
const READ = 7; // 每句小知識至少停幾秒才換下一句
/* s：d 鑽到多少、h 工具壓到多少（比 d 小＝提起來了）、f 用力多少、spin 轉多快（反轉是負的）、clog 溝裡塞了多少木屑、click 離合器在喀喀喀 */
export function lens(kind) {
  const cv = el('canvas', { width: 900, height: H * 3, ariaHidden: 'true' }), p = el('p', { ariaLive: 'polite' }), F = FACT[kind], ctx = cv.getContext('2d');
  let s = { d: 0, h: 0, f: 0, spin: 0, clog: 0 }, a = 0, t = 0, n = -1, held = false, shown = 0, chips = [];
  const X = 205, W0 = 30;
  function draw() {
    g = ctx; g.setTransform(3, 0, 0, 3, 0, 0); g.textBaseline = 'alphabetic'; box(BG, 0, 0, 300, H);
    if (kind == 'tape') { const P = 46, w = 22, y = TOP + Math.min(s.h, s.d) * P, hole = TOP + s.d * P; box(W, 0, TOP, 300, 80); grain(0, TOP, 300, 80, W2); box('#EAD9BE', X - w / 2 - 1, TOP, w + 2, Math.max(0, hole - TOP - 6)); bitAt(X, y, w, a); tapeAt(X, y - P, w, a); word('下面的腳', 50, 76); }
    else if (kind == 'bore') { const y = TOP + Math.min(s.h, s.d) * 60, hole = TOP + s.d * 60; box(W, 0, TOP, 300, THICK); grain(0, TOP, 300, THICK, W2); box(GOLD, 0, TOP + THICK, 300, 30); box('#EAD9BE', X - W0 / 2 - 2, TOP, W0 + 4, Math.max(0, hole - TOP - 8)); if (s.d > .04) poly('#EAD9BE', X - W0 / 2 - 2, hole - 8, X + W0 / 2 + 2, hole - 8, X, hole);
      bitAt(X, y, W0, a); if (s.clog > .05) { const k = Math.min(1, s.clog), q = Math.floor(k * 26); for (let i = 0; i < q; i++) dot(i % 2 ? W2 : '#E3B879', X - 12 + rnd(i) * 24, y - 12 - rnd(i + 40) * Math.max(6, hole - TOP - 8), 2.6); }
      word('木板', 34, 70); word('墊板', 34, 105, '#fff'); }
    else { const y = 12 + s.d * 28; box(W, 0, 40, 300, 30); grain(0, 40, 300, 30, W2); box('#DDB47A', 0, 70, 300, 42); grain(0, 70, 300, 42, '#A97B42'); box('#EAD9BE', X - 9, 40, 18, 30); box('#EAD9BE', X - 4.5, 70, 9, 30); screwAt(X, y, a); box('#6A727D', X - 4, -4, 8, y + 6); word('上面的木板', 50, 60, INK, 13); word('下面的腳', 50, 95, INK, 13); if (s.split) { g.strokeStyle = DARK; g.lineWidth = 3; g.beginPath(); g.moveTo(X + 6, 52); g.lineTo(X + 40, 47); g.lineTo(X + 74, 55); g.lineTo(X + 92, 49); g.stroke(); } }
    for (const c of chips) { g.save(); g.translate(c.x, c.y); g.rotate(c.r); box(W2, -3, -1.5, 6, 3); g.restore(); }
    const up = s.h < s.d - .05, m = kind == 'tape' && s.d > .93 ? (s.d > 1.08 ? '太深了，膠帶被頂上去了！' : '膠帶碰到木頭了，放開扳機！') : s.click ? '喀喀喀：到設定的力氣了' : s.f > .8 ? '太用力了，放鬆一點！' : s.clog > .75 && !up ? '木屑塞住了，提起來！' : Math.abs(s.spin) < .5 ? '放大看：還沒有轉' : up ? '提起來：木屑跑出來' : s.f < .15 ? (kind != 'screw' ? '只是在轉，沒有往下切' : '沒有壓住，起子頭會滑') : kind != 'screw' ? '正在切木頭' : '正在鎖進去'; tag(m, !/太用力|塞住|沒有/.test(m));
  }
  const write = (x, h) => { shown = 0; p.replaceChildren(...(h ? [el('b', { textContent: h })] : []), x); p.classList.remove('new'); void p.offsetWidth; p.classList.add('new'); };
  return { el: el('div', { className: 'lens' }, cv, p), read: () => shown >= READ, tip(x, h) { held = !!x; if (x) write(x, h); else n = -1; },
    set(q) { Object.assign(s, q); const i = F.findLastIndex(f => s.d >= f[0] - 1e-6); if (i != n && !held && (n < 0 || shown >= READ)) { n = i; if (i > 0) write(F[i][1]); else { p.textContent = F[0][1]; shown = 0; } } },
    step(dt) { t += dt; shown += dt; if (!s.click) a += s.spin * dt * .12; const out = kind != 'screw' && Math.abs(s.spin) > 1 && s.d > .03 && (s.f > .15 || s.clog > .1 && s.h < s.d - .05); if (out && chips.length < 24 && Math.random() < dt * 22) { const k = Math.random() < .5 ? -1 : 1; chips.push({ x: X + k * 17, y: TOP - 2, vx: k * (20 + Math.random() * 50), vy: -30 - Math.random() * 40, r: 0, t: 1.3 }); } for (const c of chips) { c.vy += 150 * dt; c.x += c.vx * dt; c.y = Math.min(TOP - 2, c.y + c.vy * dt); c.r += dt * 5; c.t -= dt; } chips = chips.filter(c => c.t > 0); draw(); } };
}

/* ---------- 「看一看」：學生按「下一個」才換 ---------- */
const driver = (x, y, w) => { box(M, x - w / 2, -4, w, y - 22); poly(M, x - w / 2, y - 26, x + w / 2, y - 26, x + w * .22, y - 8, x + w * .1, y, x - w * .1, y, x - w * .22, y - 8); };
/* 側面的手電鑽（簡圖），鑽頭朝左，跟大圖一樣 */
const gun = (on) => { const c = k => on == k ? O : '#8A929D'; box('#6A727D', 24, 40, 34, 8); poly('#4A515C', 56, 38, 82, 28, 82, 60, 56, 50); box(c('ring'), 84, 25, 24, 38); box('#AEB6C0', 110, 22, 92, 44); poly('#AEB6C0', 146, 66, 182, 66, 190, 104, 154, 104); box('#4A515C', 142, 100, 66, 14); box(c('trig'), 138, 68, 9, 16); box(c('rev'), 152, 58, 18, 11); box(c('gear'), 140, 14, 24, 9); };
/* 收拾那一關用的圖：毛刷、電池、散熱孔 */
const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }, spun = (x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); f(); g.restore(); }, no = (x, y, r) => { line(RED, 5, x - r, y - r, x + r, y + r); line(RED, 5, x + r, y - r, x - r, y + r); };
const brushI = (x, y, rot) => spun(x, y, rot, () => { box('#C98F52', -9, -46, 18, 30); box('#C98F52', -16, -18, 32, 10); for (let i = 0; i < 7; i++) line('#C9A24A', 2, -14 + i * 4.6, -8, -14 + i * 4.6, 6); });
const batI = (x, y, lv, c = '#56606D') => { box(c, x - 30, y - 18, 60, 38); box(O, x - 30, y - 24, 60, 8); for (let i = 0; i < 4; i++) box(i < lv ? '#8CC83C' : '#39414B', x - 24 + i * 12.5, y - 6, 10, 16); };
/* 散熱孔：dust 是塞了多少（0～1） */
const vents = (dust, t) => { box(O, 60, 22, 180, 84); dot(INK, 150, 64, 27); spun(150, 64, t * 5, () => { for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); box('#8A929D', -3, 6, 6, 17); } }); for (let i = 0; i < 4; i++) { const y = 30 + i * 19; for (const x of [56, 232]) { box('#fff', x, y, 12, 12); for (let j = 0; j < 6; j++) if (rnd(i * 6 + j + x) < dust) dot('#8A6A42', x + 2 + rnd(j + x) * 8, y + 2 + rnd(j + i + 9) * 8, 4); } if (dust < .25 + i * .2) { const q = mod(t * 1.6 + i * .3, 1) * 8; arrow(18 + q, y + 6, 14, BLUE); arrow(252 + q, y + 6, 14, RED); } } };
/* 拿毛刷清散熱孔時的小畫面 */
export function ventLens() {
  const cv = el('canvas', { width: 900, height: H * 3, ariaHidden: 'true' }), p = el('p', { textContent: '孔通了，冷空氣（藍色）才進得去，熱空氣（紅色）才出得來。' }), ctx = cv.getContext('2d'); let d = 1, t = 0;
  const draw = () => { g = ctx; g.setTransform(3, 0, 0, 3, 0, 0); g.textBaseline = 'alphabetic'; box(BG, 0, 0, 300, H); vents(d, t); word('馬達', 150, 103, '#fff', 13); };
  return { el: el('div', { className: 'lens' }, cv, p), set(v) { d = v; draw(); }, step(dt) { t += dt; draw(); } };
}
export const SHOW = {
  care: [
    ['手電鑽上面有散熱孔。木屑塞住它，馬達的熱跑不出來，會越來越燙。', t => { const d = mod(t, 6) < 3 ? 1 : 0; vents(d, t); word('馬達', 150, 103, '#fff', 13); tag(d ? '塞住了，好燙！' : '通了，涼涼的', !d); }],
    ['用毛刷刷，不要用嘴巴吹，灰塵會飛進眼睛。也不要用手撥，木屑裡有小木刺。', t => { const u = Math.sin(t * 3); box('#56606D', 20, 70, 260, 16); for (let i = 0; i < 9; i++) box('#C9A26A', 150 + i * 13 + u * 5, 62 - rnd(i) * 7, 7, 7); brushI(130 + u * 14, 62, -.25); dot('#DDA77F', 40, 36, 14); arrow(58, 38, 18, BLUE); no(56, 36, 18); }],
    ['電池不要用到完全沒電才充，也不要充飽了還一直充。燙燙的時候，先放涼再充電。', t => { const i = Math.floor(mod(t, 6) / 2); [[0, '用到沒電', RED], [2, '剩一點就充', '#3F7D3A'], [4, '充飽就拿下', '#3F7D3A']].forEach(([l, n, c], k) => { const x = 52 + k * 98; if (k == i) box('#fff', x - 44, 20, 88, 90); batI(x, 58, k == 2 ? Math.min(4, Math.floor(mod(t, 2) * 3)) : l); word(n, x, 102, c, 13); }); }],
    ['電池不用的時候，從機器拿下來，收在乾燥、不會太熱的地方。摔壞、膨脹、發燙的電池，馬上告訴老師。', t => { batI(70, 58, 3); word('乾燥、陰涼', 70, 102, '#3F7D3A', 14); const k = 1 + Math.sin(t * 3) * .06; spun(222, 58, 0, () => { g.scale(k, k * 1.1); batI(0, 0, 1, '#8A5A4A'); line(INK, 2.5, -20, -16, -6, 0, -14, 14); }); word('膨脹、發燙：找老師', 222, 102, RED, 14); }]
  ],
  bits: [
    ['銀色這支是木工鑽頭。中間有一根小尖刺，可以先刺住木頭，鑽木頭最好用。', t => { bitAt(110, 88, 44, t); if (mod(t, 1.2) < .8) { g.strokeStyle = O; g.lineWidth = 3; g.beginPath(); g.arc(110, 84, 14, 0, 7); g.stroke(); } word('中間的尖刺', 200, 88, '#8A4F12', 15); }],
    ['金色這支是鑽金屬用的，前面像一個矮矮的圓錐。也可以鑽木頭，但是一開始比較容易滑走。', t => { bitAt(110, 88, 44, t, BR, false); word('矮矮的尖頭', 200, 88, INK, 15); }],
    ['這支是起子頭，用來鎖螺絲，不能鑽洞。十字的大小要跟螺絲一樣。', t => { driver(110, 72 + Math.sin(t * 3) * 5, 36); poly('#C4CBD4', 78, 84, 142, 84, 122, 104, 98, 104); word('大小要剛剛好', 210, 92, INK, 15); }]
  ],
  ctrl: [
    ['這個開關決定往哪邊轉。正轉：鑽進去、鎖緊。反轉：退出來、轉鬆。推到中間，扳機就按不下去。', t => { gun('rev'); const i = Math.floor(mod(t, 6) / 2), n = ['正轉：往裡面', '反轉：退出來', '中間：鎖住'][i]; word(n, 252, 22, '#8A4F12', 13); g.strokeStyle = O; g.lineWidth = 5; if (i < 2) { g.beginPath(); g.arc(252, 62, 20, t * (i ? -4 : 4), t * (i ? -4 : 4) + 4.4); g.stroke(); } else { box(O, 240, 56, 24, 18); g.beginPath(); g.arc(252, 56, 8, Math.PI, 0); g.stroke(); } }],
    ['上面這個是檔位。1 轉得慢，力氣大，用來鎖螺絲。2 轉得快，用來鑽小洞。要等它停下來再換。', t => { gun('gear'); const two = mod(t, 5) > 2.5; word(two ? '2 檔：快' : '1 檔：有力', 252, 22, '#8A4F12', 14); g.strokeStyle = O; g.lineWidth = two ? 4 : 9; const a = t * (two ? 9 : 2.5); g.beginPath(); g.arc(252, 64, 22, a, a + 4.2); g.stroke(); }],
    ['這一圈是扭力環。數字是鎖螺絲用的，越大越有力。鑽孔要轉到鑽頭的圖案，它才不會一直喀喀喀停下來。', t => { gun('ring'); const i = Math.floor(mod(t, 6) / 1.5); box('#3A414B', 218, 34, 68, 40); if (i < 3) word(['1', '9', '17'][i], 252, 62, '#fff', 24); else { g.save(); g.beginPath(); g.rect(228, 44, 48, 20); g.clip(); box('#F2A448', 228, 44, 48, 20); g.strokeStyle = '#3A414B'; g.lineWidth = 4; for (let u = 230; u < 290; u += 13) { g.beginPath(); g.moveTo(u, 66); g.lineTo(u + 9, 42); g.stroke(); } g.restore(); } word(i < 3 ? '鎖螺絲' : '鑽孔', 252, 94, '#8A4F12', 14); }]
  ],
  tape: [
    ['先把電池拿下來。把尺放在鑽頭旁邊，從尖端開始量，量到 2.5 公分。', t => { const k = Math.min(1, mod(t, 4) / 2), x = 40 + k * 2.5 * CMPX; lyingBit(40, 42, 24); ruler(40, 66); box(RED, 39, 18, 2, 50); box(RED, x - 1, 18, 2, 50); arrow(44, 17, Math.max(2, x - 60), RED); word(k < 1 ? '從尖端開始' : '2.5 公分', x + 12, 22, RED, 14, 'left'); }],
    ['膠帶下面的邊對準 2.5 公分，順著鑽頭轉的方向繞緊。尾巴留一小截，像一面小旗子。', t => { const k = Math.min(1, mod(t, 5) / 3), x = 40 + 2.5 * CMPX; lyingBit(40, 42, 24); ruler(40, 66); box(RED, x - 1, 18, 2, 50); box(BLUE, x, 28, 14, 28); for (let i = 0; i < Math.floor(k * 3); i++) box('#2F77B3', x + 3 + i * 4, 28, 1, 28); const len = 30 - k * 12, up = k < 1 && Math.sin(k * 18) < 0; box('#2F77B3', x + 1, up ? 28 - len : 56, 12, len); word(k < 1 ? '繞緊一點' : '小旗子', x + 24, 24, '#2F77B3', 14, 'left'); }],
    ['鑽的時候看著膠帶。小旗子碰到木頭，把木屑掃開，就表示深度到了。馬上放開扳機！', t => { const u = mod(t, 6), d = Math.min(1, u / 3.5), y = 44 + d * 48; box(W, 0, 44, 300, 68); grain(0, 44, 300, 68, W2); box('#EAD9BE', 138, 44, 24, d * 48 - 5); const a = Math.min(u, 3.5) * 5; bitAt(150, y, 22, a); tapeAt(150, y - 48, 22, a); for (let i = 0; i < 9; i++) { const q = d < 1 ? 0 : Math.min(1, (u - 3.5) * 2) * 26, s2 = i % 2 ? 1 : -1; box(W2, 150 + s2 * (16 + i * 2 + q), 41 - rnd(i) * 5, 5, 3); } tag(d < 1 ? '還沒到' : '碰到了，停！', d == 1); }],
    ['膠帶被木頭一直頂，會慢慢往上滑，洞就越鑽越深。所以每鑽幾個洞，就再量一次。', t => { const k = Math.min(1, mod(t, 5) / 2.5) * 14; box(W, 0, 44, 300, 68); grain(0, 44, 300, 68, W2); for (const [x, s2, n] of [[80, 0, '剛貼好'], [215, k, '滑上去了']]) { box('#EAD9BE', x - 12, 44, 24, 37 + s2); bitAt(x, 84 + s2, 22, 1); tapeAt(x, 44, 22, 0, 20); word(n, x - 18, 30, s2 > 6 ? RED : INK, 13, 'right'); } }]
  ],
  hole: [
    ['要先在下面那塊鑽一個小洞，叫「導孔」。沒有導孔，螺絲會像楔子一樣，把木頭撐裂。', t => { const no = mod(t, 6) < 3, k = Math.min(1, mod(t, 3) / 2); box(W, 0, 46, 300, 66); grain(0, 46, 300, 66, W2); if (!no) box('#EAD9BE', 145.5, 46, 9, 52); screwAt(150, -18 + k * 62, t * 3, 62); if (no && k > .6) { g.strokeStyle = DARK; g.lineWidth = 4; g.beginPath(); g.moveTo(154, 70); g.lineTo(186, 62); g.lineTo(214, 72); g.lineTo(250, 64); g.stroke(); } tag(no ? (k > .6 ? '沒有導孔：裂開了' : '沒有導孔') : k > .6 ? '有導孔：剛剛好' : '有導孔', !no); }],
    ['導孔大約是螺絲粗細的三分之二。例如螺絲粗 3 毫米，就先鑽 2 毫米。', t => { box(W, 0, 46, 300, 66); grain(0, 46, 300, 66, W2); box('#EAD9BE', 82, 46, 20, 66); box(M, 188, 46, 30, 66); g.strokeStyle = '#4F5661'; g.lineWidth = 4; for (let u = 54; u < 112; u += 15) { g.beginPath(); g.moveTo(186, u + 4); g.lineTo(220, u - 4); g.stroke(); } word('導孔 2', 92, 36, '#8A4F12', 16); word('螺絲 3', 203, 36, INK, 16); }],
    ['上面那塊的洞要大一點，讓螺絲直接穿過去。這樣螺絲頭才會把兩塊木板拉緊。', t => { const k = Math.min(1, mod(t, 3.5) / 2), y = 8 + k * 30, gap = 8 * (1 - Math.max(0, k - .7) / .3); box(W, 0, 38 - gap * .5, 300, 30); box('#DDB47A', 0, 72, 300, 40); grain(0, 72, 300, 40, '#A97B42'); box('#EAD9BE', 139, 38 - gap * .5, 22, 30); box('#EAD9BE', 145.5, 72, 9, 30); screwAt(150, y, t * 3, 62); word('大一點的洞', 62, 58 - gap * .5); word('導孔', 62, 98); }]
  ]
};
export function show(kind) {
  const cv = el('canvas', { width: 900, height: H * 3, ariaHidden: 'true' }), p = el('p', { ariaLive: 'polite' }), S = SHOW[kind]; let t = 0, i = 0; const ctx = cv.getContext('2d');
  const draw = () => { g = ctx; g.setTransform(3, 0, 0, 3, 0, 0); g.textBaseline = 'alphabetic'; box(BG, 0, 0, 300, H); S[i][1](t); };
  const to = n => { i = n; t = 0; p.replaceChildren(el('b', { textContent: `看一看 ${i + 1}／${S.length}` }), S[i][0]); p.classList.remove('new'); void p.offsetWidth; p.classList.add('new'); draw(); }; to(0);
  return { el: el('div', { className: 'lens' }, cv, p), n: S.length, to, step(dt) { t += dt; draw(); } };
}
