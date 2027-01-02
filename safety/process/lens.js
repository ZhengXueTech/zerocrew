// 「放大看」小畫面：五種加工怎麼把材料分開，以及鋸縫、尺末端的放大圖。要改小知識的文字改 CUTS 的 fact。
// 圖是放大又畫得比較誇張的示意圖，不是實際比例。畫面寬 300、高 112；d 是做到多少（0 到 1），t 是時間。
import { el, clamp } from './core.js';
const INK = '#24282E', O = '#E8922E', W = '#E8C48C', W2 = '#B98548', DARK = '#6B4A28', M = '#9AA3AE', M2 = '#7C8692', PAPER = '#FFFFFF', CARD = '#C79A66', RED = '#C8402E', BG = '#F4F6F8', H = 112, F = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const mod = (a, b) => ((a % b) + b) % b, rnd = i => mod(Math.sin(i * 127.1) * 43758.5, 1);
let g;
const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }, rim = (x, y, w, h) => { g.strokeStyle = '#8A929D'; g.lineWidth = 1; g.strokeRect(x, y, w, h); };
const word = (t, x, y, c = INK, s = 13, a = 'center') => { g.font = `700 ${s}px ${F}`; g.textAlign = a; g.fillStyle = c; g.fillText(t, x, y); };
const tag = t => { g.font = `700 13px ${F}`; g.textAlign = 'left'; const w = g.measureText(t).width + 16; g.fillStyle = INK; g.beginPath(); g.roundRect(6, 6, w, 21, 5); g.fill(); g.fillStyle = '#fff'; g.fillText(t, 14, 21); };
const chips = (x, y, d, t, n = 7, vx = 1) => { if (d <= 0 || d >= 1) return; for (let i = 0; i < n; i++) { const k = mod(t * 1.3 + i / n, 1); box(W2, x + vx * (k * 34 + rnd(i) * 8), y - Math.sin(k * 2.6) * 16 + k * k * 30, 4, 3); } };

export const CUTS = {
  scis: { name: '剪', fact: '兩片刀口貼著彼此錯開，一片往下、一片往上，材料就被推斷了。沒有刮掉東西，所以幾乎沒有屑。',
    draw(d) { const s = clamp(d * 1.25, 0, 1) * 30, k = clamp((d - .3) / .7, 0, 1) * 16; box(PAPER, 20, 54, 130, 9); rim(20, 54, 130, 9); g.save(); g.translate(150, 54); g.rotate(k * .012); box(PAPER, 0, k, 130, 9); rim(0, k, 130, 9); g.restore(); poly(M, 151, 54 + s - 8, 151, -5, 200, -5, 200, 20 + s, 172, 38 + s); poly(M2, 149, 63 - s * .25 + 7, 149, 120, 100, 120, 100, 98 - s * .2, 128, 80 - s * .2); word('上面的刀', 240, 30, INK, 12); word('下面的刀', 58, 98, INK, 12); } },
  knife: { name: '割', fact: '一片薄薄的刀刃，把材料往兩邊擠開。一次割一點點，同一條線多割幾次就斷了，也幾乎沒有屑。',
    draw(d) { const n = Math.min(3, Math.floor(d * 3 - 1e-6) + 1), v = d * 58, w = 2 + d * 5; box(CARD, 20, 46, 260, 58); g.strokeStyle = '#A87C47'; g.lineWidth = 2; g.beginPath(); for (let x = 20; x <= 280; x += 4) g.lineTo(x, 75 + Math.sin(x / 7) * 20); g.stroke(); poly(BG, 150 - w, 45, 150 + w, 45, 150, 46 + v); poly(M, 141, -4, 159, -4, 157, 26 + v, 150, 46 + v, 143, 26 + v); for (const s of [-1, 1]) if (d < 1) { const x = 150 + s * 28; box('#fff', Math.min(x, x + s * 18), 58, 18, 4); poly('#fff', x + s * 18, 53, x + s * 28, 60, x + s * 18, 67); } word(d < 1 ? `割第 ${n} 次` : '割斷了', 240, 30, '#8A4F12'); } },
  saw: { name: '鋸', fact: '很多小齒排成一排，每顆齒刮掉一點點木頭。刮掉的變成木屑，所以會留下一條縫。',
    draw(d, t) { const y = 38 + d * 66, x = d > 0 && d < 1 ? Math.sin(t * 5) * 22 : 0; box(W, 70, 38, 160, 74); g.strokeStyle = W2; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(70, 48 + i * 12); g.lineTo(230, 48 + i * 12); g.stroke(); } box(DARK, 70, 38, 160, y - 38); box(M, 0, y - 66, 300, 58); for (let u = mod(x, 16) - 16; u < 316; u += 16) poly(INK, u, y - 9, u + 16, y - 9, u + 15, y); chips(232, 50, d, t); } },
  drill: { name: '鑽', fact: '尖端一邊轉、一邊把木頭刮起來，碎屑順著螺旋溝往上跑，最後留下一個圓圓的洞。',
    draw(d, t) { const y = 42 + d * 62; box(W, 60, 42, 180, 70); box(DARK, 136, 42, 28, Math.max(0, y - 42)); g.save(); g.beginPath(); g.rect(137, -60, 26, y + 52); g.lineTo(163, y - 8); g.lineTo(150, y); g.lineTo(137, y - 8); g.clip(); box(M, 130, -5, 40, 120); for (let i = -2; i < 9; i++) { const u = i * 18 - mod(t * 40, 18); poly(INK, 137, u + 12, 163, u, 163, u + 6, 137, u + 18); } g.restore(); chips(166, 42, d, t); chips(134, 42, d, t + .4, 7, -1); word('碎屑往上跑', 236, 30, INK, 12); } },
  sand: { name: '磨', fact: '砂紙上有很多硬硬的小顆粒，把凸起來的地方刮掉，表面就變平。磨下來的是很細的粉。',
    draw(d, t) { const a = (1 - d) * 15 + .5, x = d > 0 && d < 1 ? Math.sin(t * 5) * 20 : 0; g.fillStyle = W; g.beginPath(); g.moveTo(0, H); for (let u = 0; u <= 300; u += 4) g.lineTo(u, 76 - Math.max(0, Math.min(a * .6, (Math.sin(u / 9) * .6 + Math.sin(u / 23 + 2) * .6) * a))); g.lineTo(300, H); g.fill(); const y = 76 - a * .6; box('#9A5B3C', 50 + x, y - 15, 200, 7); box('#D99A55', 50 + x, 0, 200, y - 15); for (let i = 0; i < 17; i++) { const u = 56 + x + i * 11.6; poly(INK, u - 5, y - 9, u + 5, y - 9, u + 1, y); } if (d > 0 && d < 1) for (let i = 0; i < 9; i++) { const k = mod(t + i / 9, 1); box(W2, 254 + k * 30, 74 - k * 26 + rnd(i) * 10, 2, 2); } } }
};
const pane = () => { const cv = el('canvas', { width: 900, height: H * 3, ariaHidden: 'true' }), p = el('p', { ariaLive: 'polite' }), c = cv.getContext('2d'); return { cv, p, el: el('div', { className: 'lens' }, cv, p), on() { g = c; g.setTransform(3, 0, 0, 3, 0, 0); g.textBaseline = 'alphabetic'; box(BG, 0, 0, 300, H); } }; };
/* 一種加工。loop：自己一直重播；不然就用 set(d) 決定做到哪裡 */
export function cut(kind, loop, text) {
  const s = pane(), C = CUTS[kind]; let t = 0, d = 0; const draw = () => { s.on(); C.draw(loop ? clamp(mod(t, 4.2) / 3.2, 0, 1) : d, t); tag('放大看：' + C.name); }; s.p.textContent = text || C.fact; draw();
  return { el: s.el, set(v) { d = v; draw(); }, step(dt) { t += dt; draw(); } };
}
/* 尺的末端：這根長條現在多長（公釐） */
export function endOf(mm, text) { const s = pane(), k = 16, x0 = 150 - 3 * k, X = v => 150 + (v - 300) * k; s.on(); box(W, 0, 20, X(mm), 32); box('#D3D8DE', 0, 56, 300, 56); for (let v = 288; v <= 312; v++) { const q = v % 10 == 0; box(INK, X(v) - .75, 56, 1.5, q ? 28 : v % 5 ? 12 : 19); if (q) word(v / 10, X(v), 100, INK, 15); } box(RED, X(mm) - 1, 12, 2, 64); word(`${(mm / 10).toFixed(mm % 1 ? 2 : 1)} 公分`, 244, 42, RED, 16); s.p.textContent = text; return s.el; }
/* 從上面看鋸縫：at 是鋸縫離線幾公釐，往左是不要的那一邊；右邊是要留的 */
export function seam() { const s = pane(), K = 26, X = 180; return { el: s.el, set(at) { s.on(); box(W, 0, 30, 300, 82); g.strokeStyle = '#D2A468'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); for (let u = 0; u <= 300; u += 8) g.lineTo(u, 40 + i * 16 + Math.sin(u / 30 + i) * 2); g.stroke(); } const x = X - at * K; box(DARK, x - K, 30, K, 82); box(M, x - K + 7, 0, K - 14, 64); g.setLineDash([6, 4]); g.strokeStyle = RED; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X, 22); g.lineTo(X, H); g.stroke(); g.setLineDash([]); word('線', X, 18, RED, 13); word('要留的', 262, 100); word('不要的', 30, 100); s.p.textContent = at < 0 ? `鋸縫吃到線的裡面，木板會短少 ${-at} 公釐` : at ? `鋸縫在線的外面，離線 ${at} 公釐` : '鋸縫的邊邊剛好貼著線，沒有多留'; } }; }
