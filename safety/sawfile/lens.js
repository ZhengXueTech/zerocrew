// 「放大看」小畫面：上下拖的時候，看鋸齒、銼刀、砂紙怎麼切。要改文字改 LENS 的 fact（前面的數字是做到多少時出現）。
// 圖是放大又畫得比較誇張的示意圖，不是實際比例。每種畫面寬 300、高 112；x 是工具移動多少，d 是做到多少（0 到 1）。
import { el, clamp } from './core.js';
const INK = '#24282E', O = '#E8922E', W = '#E8C48C', W2 = '#B98548', DARK = '#6B4A28', M = '#9AA3AE', ALU = '#D3D9E0', RED = '#C8402E', BG = '#F4F6F8', H = 112, N = 6;
const mod = (a, b) => ((a % b) + b) % b, rnd = i => mod(Math.sin(i * 127.1) * 43758.5, 1);
let g;
const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }, dot = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
/* 一排朝下的齒：y 是齒根，dir 是齒朝哪邊（1 右、-1 左） */
const teeth = (c, y, h, pitch, off, dir) => { for (let x = mod(off, pitch) - pitch * 2; x < 300 + pitch; x += pitch) dir > 0 ? poly(c, x, y - 1, x + pitch, y - 1, x + pitch, y + h) : poly(c, x, y - 1, x + pitch, y - 1, x, y + h); };

export const LENS = {
  fret: { k: 125, cut: '往下拉：鋸齒切進木頭', back: '往上推：滑回去，沒有在切', chip: W2, at: () => [158, 90, .2, 1],
    fact: [[0, '鋸齒朝下，所以只有往下拉的時候在切。'], [.25, '往下拉的時候，木板會被壓在鋸台上，比較不會跳起來。'], [.5, '鋸齒有的往左歪、有的往右歪，鋸出來的縫比鋸條寬，才轉得過彎。'], [.75, '鋸條很細，硬推會彎、會斷。輕輕的，讓鋸齒自己切。']],
    draw(x, d) { const s = d * 900; box(W, 150, 30, 150, 52); box('#D9B47A', 0, 30, 150, 52); g.strokeStyle = W2; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); for (let u = 0; u <= 300; u += 6) g.lineTo(u, 37 + i * 12.5 + Math.sin((u + s) / 38 + i) * 2); g.stroke(); }
      box('#A87C47', 132, 30, 24, 52); box(M, 136, 0, 14, H); for (let y = mod(x, 19) - 38; y < H + 19; y += 19) poly(INK, 149, y, 149, y + 19, 161, y + 19); } },
  fold: { k: 95, cut: '往回拉：鋸齒切斷纖維', back: '往前推：滑回去，放鬆', chip: W2, at: d => [222, 24 + d * 68, 1, -.1], ends: ['前面', '自己這邊'],
    fact: [[0, '這些小圈圈是木頭的纖維，像一把吸管的開口。鋸齒把它們一根一根切斷。'], [.28, '這把鋸子的齒尖朝自己，往回拉才會切。拉的時候鋸片是直的，不容易彎。'], [.5, '縫裡的木屑要靠鋸齒帶出來。拉長長的一下，木屑才出得來。'], [.84, '剩下一點點木頭，撐不住重量。放輕、放慢，才不會突然斷開。']],
    draw(x, d) { const y = 20 + d * 68; box(W, 74, 20, 152, 80); for (let r = 0; r < 8; r++) for (let c = 0; c < 15; c++) { const u = 79 + c * 10 + (r % 2) * 5, v = 25 + r * 10; if (v > y + 4 && u < 224) { dot(W2, u, v, 3.6); dot('#8A5F2E', u, v, 1.7); } } box(DARK, 74, 20, 152, y - 20); box(M, 0, y - 70, 300, 62); teeth(INK, y - 8, 11, 16, x, 1); } },
  hand: { k: 95, cut: '往回拉：鋸齒切斷纖維', back: '往前推：滑回去，放鬆', chip: W2, at: d => [222, 24 + d * 68, 1, -.1], ends: ['前面', '自己這邊'],
    fact: [[0, '木頭像一把綁在一起的吸管。橫著鋸，要把每一根纖維切斷，所以用細齒。'], [.3, '淺溝像軌道，會帶著鋸子走，鋸子就不會滑到旁邊。'], [.55, '刮下來的木頭變成木屑，留下一條縫。所以要鋸在線的外面。'], [.8, '剩下一點點木頭，撐不住重量。扶著、放慢，才不會突然裂開。']],
    draw: (x, d) => LENS.fold.draw(x, d) },
  hack: { flip: true, name: ['管壁', 102], k: 80, cut: '往前推：鋸齒切進金屬', back: '往回拉：滑回來，放鬆', chip: '#AEB6C0', at: () => [106, 62, -1, .1], ends: ['前面', '自己這邊'],
    fact: [[0, '這是放大的鋁管壁，只有 2.5 毫米厚。鋸金屬的鋸齒朝前，往前推才會切。'], [.27, '數數看，至少有三顆齒碰到管壁。齒太少會勾住，鋸條就容易斷。'], [.54, '鋸子和管子一直摩擦，會變熱。慢慢鋸，熱才來得及散掉。'], [.8, '快斷了！剩下的管壁撐不住，力氣要放小，速度也要放慢。']],
    draw(x, d, hot) { const s = mod(d * 700, 22); box(ALU, 110, 58, 80, 54); g.strokeStyle = '#B4BCC6'; g.lineWidth = 1; for (let y = 80 - s; y < H; y += 22) if (y > 60) { g.beginPath(); g.moveTo(110, y); g.lineTo(190, y); g.stroke(); }
      if (hot > .05) { const q = g.createLinearGradient(0, 56, 0, 96); q.addColorStop(0, `rgba(216,69,46,${hot * .85})`); q.addColorStop(1, 'rgba(216,69,46,0)'); g.fillStyle = q; g.fillRect(110, 56, 80, 40); }
      box(M, 0, 0, 300, 42); teeth(INK, 42, 20, 25.4, x, -1); for (let u = mod(x, 25.4); u < 300; u += 25.4) if (u >= 110 && u <= 190) dot(O, u, 61, 4); } },
  file: { flip: true, name: ['鋁管的邊', 97], k: 110, cut: '往前推：小齒刮掉毛邊', back: '往回拉：放鬆，不要壓', chip: '#AEB6C0', at: () => [96, 66, -1, .1], ends: ['前面', '自己這邊'],
    fact: [[0, '尖尖的是毛邊，是鋸完留下來的金屬小刺，會割手。'], [.33, '銼刀的小齒都朝前，所以只有往前推的時候才會磨。'], [.66, '往回拉的時候不要壓，小齒才不容易變鈍。']],
    draw(x, d, hot, lift) { box(ALU, 90, 70, 120, 42); for (let i = 0; i < 12; i++) { const h = (5 + rnd(i) * 12) * (1 - d); if (h > .4) poly('#B4BCC6', 90 + i * 10, 71, 100 + i * 10, 71, 92 + i * 10 + rnd(i + 9) * 6, 70 - h); } const y = 58 - (1 - d) * 8 - lift * 7; box('#5B6470', 0, y - 60, 300, 52); teeth('#5B6470', y - 8, 10, 11, x, -1); } },
  sand: { k: 150, both: true, cut: '往回拉：顆粒刮掉凸起來的地方', back: '往前推：也會磨', chip: W2, at: () => [150, 62, .6, .2], ends: ['前面', '自己這邊'],
    fact: [[0, '砂紙的顆粒像很多小刀尖，沒有朝哪一邊，所以順著木紋來回都會磨。'], [.33, '砂紙包在木塊上，底下是平的，會先磨到高的地方。'], [.66, '高高低低變小了，摸起來就滑滑的。磨下來的木粉很細，所以要戴口罩。']],
    draw(x, d) { const a = (1 - d) * 13 + 1, top = 66 - a * .5; g.fillStyle = W; g.beginPath(); g.moveTo(0, H); for (let u = 0; u <= 300; u += 4) g.lineTo(u, 68 - Math.max(0, Math.min(a * .5, (Math.sin(u / 9) * .6 + Math.sin(u / 23 + 2) * .6) * a))); g.lineTo(300, H); g.fill(); g.strokeStyle = W2; g.lineWidth = 1.5; for (const y of [84, 98]) { g.beginPath(); for (let u = 0; u <= 300; u += 6) g.lineTo(u, y + Math.sin(u / 40 + y) * 2); g.stroke(); }
      box('#D99A55', 50 + x, 0, 200, top - 18); box('#9A5B3C', 50 + x, top - 18, 200, 7); for (let i = 0; i < 17; i++) { const u = 56 + x + i * 11.6, r = 4 + rnd(i) * 1.5; poly(INK, u - r, top - 12, u + r, top - 12, u + r * .8, top - 5, u + (rnd(i + 3) - .5) * 4, top, u - r * .8, top - 6); } } }
};

/* speed() 回傳現在的速度佔上限多少 */
const READ = 7; // 每句小知識至少停幾秒才換下一句
export function lens(kind, speed) {
  const L = LENS[kind], cv = el('canvas', { width: 900, height: H * 3, ariaHidden: 'true' }), fact = el('p', { ariaLive: 'polite' }), box2 = el('div', { className: 'lens' }, cv, fact);
  let x = 0, d = 0, state = 0, idle = 9, lift = 0, hot = 0, n = -1, held = false, shown = 0, chips = [];
  const ctx = cv.getContext('2d');
  function draw() {
    g = ctx; g.setTransform(3, 0, 0, 3, 0, 0); g.font = '700 13px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; box(BG, 0, 0, 300, H); g.save(); if (L.flip) { g.translate(300, 0); g.scale(-1, 1); } L.draw(x * L.k, d, hot, lift);
    for (const c of chips) { g.save(); g.translate(c.x, c.y); g.rotate(c.r); box(L.chip, -c.s, -c.s / 2, c.s * 2, c.s); g.restore(); }
    g.restore(); if (L.name) { g.fillStyle = INK; g.fillText(L.name[0], 150, L.name[1]); }
    const fast = speed() > .65, t = fast ? '太快了，放慢一點！' : idle > .6 ? '放大看：上下拖拖看' : state ? L.cut : L.back; g.textAlign = 'left'; const w = g.measureText(t).width + 16; g.fillStyle = fast ? RED : idle > .6 ? INK : state || L.both ? '#8A4F12' : '#4A515C'; g.beginPath(); g.roundRect(6, 6, w, 21, 5); g.fill(); g.fillStyle = '#fff'; g.fillText(t, 14, 21);
    if (L.ends) ends(L.flip);
  }
  const write = (t, head) => { shown = 0; fact.replaceChildren(...(head ? [el('b', { textContent: head })] : []), t); fact.classList.remove('new'); void fact.offsetWidth; fact.classList.add('new'); };
  return { el: box2,
    /* 現在這句小知識已經停夠久了（READ 秒） */
    read: () => shown >= READ,
    /* 顯示小技巧；不給文字就回到原本的小知識 */
    tip(t, head) { held = !!t; if (t) write(t, head); else n = -1; },
    /* p 工具的位置、q 做到多少、cut 是不是在切、move 這一下動了多少 */
    set(p, q, cut, move) { x = p; d = q; if (move) { idle = 0; state = cut; if ((cut || L.both) && chips.length < 26 && Math.random() < move * 14) { const [cx, cy, vx, vy] = L.at(d), b = kind == 'hack' || kind == 'file'; chips.push({ x: cx + (Math.random() - .5) * 14, y: cy, vx: vx * (25 + Math.random() * 45), vy: vy * 40, r: Math.random() * 3, s: (b ? 1.6 : 2) + Math.random() * 1.6, t: 1.1 }); } }
      const i = L.fact.findLastIndex(f => q >= f[0] - 1e-6); if (i != n && !held && (n < 0 || shown >= READ)) { n = i; if (i > 0) write(L.fact[i][1]); else { fact.textContent = L.fact[0][1]; shown = 0; } } draw(); },
    step(dt) { idle += dt; shown += dt; lift += ((idle < .6 && !state ? 1 : 0) - lift) * (1 - Math.exp(-dt * 12)); hot = clamp(hot + (speed() * .55 - hot * .35) * dt, 0, 1); for (const c of chips) { c.vy += 130 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 4; c.t -= dt; } chips = chips.filter(c => c.t > 0 && c.y < H + 6); draw(); } };
}

/* ---------- 「看一看」動畫：製作前教怎麼看鋸齒、怎麼看砂紙號碼。學生按「下一個」才換 ---------- */
const SANS = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const word = (t, x, y, c = INK, s = 13, a = 'center') => { g.font = `700 ${s}px ${SANS}`; g.textAlign = a; g.fillStyle = c; g.fillText(t, x, y); };
const tag = (t, on) => { g.font = `700 13px ${SANS}`; g.textAlign = 'left'; const w = g.measureText(t).width + 16; g.fillStyle = on ? '#8A4F12' : '#4A515C'; g.beginPath(); g.roundRect(6, 6, w, 21, 5); g.fill(); g.fillStyle = '#fff'; g.fillText(t, 14, 21); };
const arrow = (x, y, w, c) => { box(c, Math.min(x, x + w), y - 3, Math.abs(w), 6); const s = Math.sign(w); poly(c, x + w, y - 9, x + w + 13 * s, y, x + w, y + 9); };
/* 前面在左邊還是右邊，要跟大圖一樣：flip＝大圖是從右邊看過去，前面在右邊 */
const ends = flip => { word(flip ? '← 自己這邊' : '← 前面', 8, 106, INK, 11, 'left'); word(flip ? '前面 →' : '自己這邊 →', 292, 106, INK, 11, 'right'); };
/* 來回鋸：dir 是齒尖在畫面上朝哪邊（1 右、-1 左），往那邊動才有碎屑 */
const sawing = (t, dir, c, name, chip, flip) => { const me = (dir > 0) != !!flip; // 齒尖朝自己
  const x = Math.sin(t * 2) * 34, cut = Math.cos(t * 2) * dir > 0; box(c, 90, 66, 120, 46); box(M, 0, 0, 300, 50); teeth(INK, 50, 20, 25, x, dir); word(name, 150, 96);
  if (cut) for (let i = 0; i < 6; i++) { const k = mod(t * 1.6 + i / 6, 1); box(chip, dir > 0 ? 214 + k * 30 + i : 84 - k * 30 - i, 66 + k * k * 34, 4, 3); }
  for (let u = mod(x, 25) - 25; u < 325; u += 25) dot(O, u, 69, 3); { const v = cut ? dir : -dir; arrow(215 - v * 20, 30, v * 40, cut ? O : '#6A727D'); } tag((me == cut ? '往回拉：' : '往前推：') + (cut ? '在切' : '沒有在切'), cut); ends(flip); };
/* 砂紙磨過木頭：r 是顆粒大小 */
const rubbing = (t, r, n, name) => { const x = Math.sin(t * 2) * 42; box(W, 0, 70, 300, 42); poly('#FFF3DC', 20, 70, 280, 70, 280, 70, 20, 70); for (let u = 20; u < 280; u += r * 2.3) poly(DARK, u, 69, u + r * 2, 69, u + r, 70 + r * .9); box('#9A5B3C', 60 + x, 66 - r * 1.7 - 10, 180, 10); for (let u = 62 + r; u < 238 - r; u += r * 2.3) dot(INK, u + x, 66 - r * .8, r); word(name, 150, 104); word(n, 150 + x, 66 - r * 1.7 - 18, '#9A5B3C', 20); };
export const SHOW = {
  dir: [
    ['先找齒尖（橘色的點）。齒尖朝哪邊，往那邊動才會切。', t => sawing(t, 1, W, '木頭', W2)],
    ['往另一邊動的時候，齒只是滑過去，沒有在切，所以要放鬆。', t => sawing(t, 1, W, '木頭', W2)]
  ],
  teeth: [
    ['弓形鋸是鋸金屬的，齒尖朝前，往前推的時候才切。跟剛剛的折鋸相反！', t => sawing(t, 1, ALU, '金屬', '#8E97A3', true)],
    ['再看齒有多密。拿尺量 2.54 公分（就是 1 英吋），數數看有幾顆齒。', t => { const P = 7.5, n = Math.min(32, Math.floor(mod(t, 7) * 7)); box(M, 0, 20, 300, 24); for (let i = -4; i < 36; i++) poly(i >= 0 && i < n ? O : INK, 30 + i * P, 43, 30 + (i + 1) * P, 43, 30 + (i + 1) * P, 56); box('#fff', 30, 62, 240, 22); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(30, 62, 240, 22); for (let i = 0; i <= 25; i++) box(INK, 30 + i * 9.45, 62, 1, i % 5 ? 6 : 11); word('2.54 公分', 268, 81, INK, 11, 'right'); word(`數到 ${n} 顆齒`, 150, 104, n == 32 ? '#8A4F12' : INK, 15); }],
    ['這條寫 32T，意思是 2.54 公分有 32 顆齒。齒很密，適合鋸薄薄的鋁管。有的鋸條還會印箭頭，箭頭要朝前。', t => { box(M, 0, 30, 300, 44); teeth(INK, 73, 8, 7.5, 0, 1); dot(BG, 278, 52, 7); word('32T', 100, 60, INK, 24); arrow(165 + Math.sin(t * 4) * 4, 52, 50, INK); ends(true); }]
  ],
  grit: [
    ['把砂紙翻到背面，就看得到號碼。P120 就是 120 號，有的只寫 120。', t => { const k = mod(t, 6), q = k < 1.5 ? 1 : k < 2.3 ? Math.cos((k - 1.5) / .8 * Math.PI) : -1, back = q < 0; g.save(); g.translate(196, 56); g.scale(Math.max(.02, Math.abs(q)), 1); box(back ? '#E5CFAE' : '#9A5B3C', -95, -46, 190, 92); if (back) for (const [x, y] of [[-48, -18], [48, -18], [-48, 28], [48, 28]]) word('P120', x, y + 5, '#6B4A28', 22); else for (let i = 0; i < 240; i++) dot(i % 3 ? '#6E3D25' : '#C98A5E', -93 + rnd(i) * 186, -44 + rnd(i + 500) * 88, 1.3); g.restore(); tag(back ? '背面：有號碼' : '正面：用來磨', back); }],
    ['號碼小，顆粒比較大。磨得快，可是刮痕也比較深。', t => rubbing(t, 9, '60', '刮痕深')],
    ['號碼大，顆粒比較小。磨得慢，刮痕很淺，摸起來比較滑。', t => rubbing(t, 2.6, '240', '刮痕淺')],
    ['所以要照順序磨：先用號碼小的磨平，再換號碼大的，把刮痕磨掉。', t => { const i = Math.min(2, Math.floor(mod(t, 7.5) / 2.2)), N3 = ['120', '180', '240']; for (let j = 0; j < 3; j++) { const x = 8 + j * 98, a = [7, 3.5, 1][j]; box(j <= i ? W : '#DADFE6', x, 56, 88, 34); if (j <= i) for (let u = 0; u < 88 - a * 2; u += a * 2.4) poly(BG, x + u, 55, x + u + a * 2, 55, x + u + a, 55 + a); word(N3[j] + ' 號', x + 44, 106, j == i ? '#8A4F12' : INK, 14); } const x = 8 + i * 98 + 14 + Math.sin(t * 7) * 12; box('#D99A55', x, 30, 60, 18); box('#9A5B3C', x, 48, 60, 6); }]
  ]
};
export function show(kind) {
  const cv = el('canvas', { width: 900, height: H * 3, ariaHidden: 'true' }), p = el('p', { ariaLive: 'polite' }), S = SHOW[kind]; let t = 0, i = 0; const ctx = cv.getContext('2d');
  const draw = () => { g = ctx; g.setTransform(3, 0, 0, 3, 0, 0); g.textBaseline = 'alphabetic'; box(BG, 0, 0, 300, H); S[i][1](t); };
  const to = n => { i = n; t = 0; p.replaceChildren(el('b', { textContent: `看一看 ${i + 1}／${S.length}` }), S[i][0]); p.classList.remove('new'); void p.offsetWidth; p.classList.add('new'); draw(); }; to(0);
  return { el: el('div', { className: 'lens' }, cv, p), n: S.length, to, step(dt) { t += dt; draw(); } };
}
