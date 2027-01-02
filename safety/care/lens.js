// 「放大看」小畫面和「看一看」動畫：鋼鐵的表面、銼刀的齒縫、鉗子的轉軸。要改文字改 FACT 和 SHOW。
// 圖是示意圖，畫得比較誇張，不是實際比例。畫面寬 300、高 112。
import { el, clamp } from './core.js';
const INK = '#24282E', O = '#E8922E', Y = '#EBC445', CU = '#D08A4E', TN = '#C5CBD3', M = '#9AA3AE', G = '#2F6B52', BL = '#3F8FD0', DK = '#2B3037', BK = '#22262C', RED = '#C8402E', BG = '#F4F6F8', H = 112;
const mod = (a, b) => ((a % b) + b) % b, rnd = i => mod(Math.sin(i * 127.1) * 43758.5, 1);
let g;
const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }, dot = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const SANS = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const word = (t, x, y, c = INK, s = 13, a = 'center') => { g.font = `700 ${s}px ${SANS}`; g.textAlign = a; g.fillStyle = c; g.fillText(t, x, y); };
const tag = (t, on) => { g.font = `700 13px ${SANS}`; g.textAlign = 'left'; const w = g.measureText(t).width + 16; g.fillStyle = on ? '#8A4F12' : '#4A515C'; g.beginPath(); g.roundRect(6, 6, w, 21, 5); g.fill(); g.fillStyle = '#fff'; g.fillText(t, 14, 21); };
const arrow = (x, y, w, c) => { box(c, Math.min(x, x + w), y - 3, Math.abs(w), 6); const s = Math.sign(w); poly(c, x + w, y - 9, x + w + 13 * s, y, x + w, y + 9); };

const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }, ring = (c, w, x, y, r) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const NUM = '"Space Grotesk",Arial,sans-serif', num = (t, x, y, c, s, a = 'center') => { g.font = `700 ${s}px ${NUM}`; g.textAlign = a; g.fillStyle = c; g.fillText(t, x, y); };
const ironTip = (x, y, k = 0) => { const ox = k * 60, oy = -k * 40; poly('#7C858F', x + 5 + ox, y - 5 + oy, x + 22 + ox, y - 30 + oy, x + 92 + ox, y - 78 + oy, x + 104 + ox, y - 62 + oy, x + 28 + ox, y - 10 + oy); };
const SK = '#B9C2CC', RUST = '#A4552A', OIL = 'rgba(227,169,31,.55)', BLUE = '#3F8FD0';
const at = (x, y, rot, f) => { g.save(); g.translate(x, y); g.rotate(rot); f(); g.restore(); }, drip = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r * 1.8); g.quadraticCurveTo(x + r * 1.3, y, x, y + r); g.quadraticCurveTo(x - r * 1.3, y, x, y - r * 1.8); g.fill(); };
const no = (x, y, r) => { line(RED, 5, x - r, y - r, x + r, y + r); line(RED, 5, x + r, y - r, x - r, y + r); }, yes = (x, y, r) => line('#3F7D3A', 6, x - r, y, x - r * .2, y + r * .8, x + r, y - r * .9);
/* 一小段刀、尺的表面。dust、water、oil、rust 是 0～1 */
const surface = (y, { dust = 0, water = 0, oil = 0, rust = 0 }, x0 = 0, w = 300) => {
  box(SK, x0, y, w, 40); box('#8D98A4', x0, y, w, 3); g.save(); g.beginPath(); g.rect(x0, 0, w, H); g.clip();
  for (let i = 0; i < w / 15; i++) { const x = x0 + 8 + i * 15; if (rnd(i) < rust) { g.fillStyle = RUST; g.beginPath(); g.ellipse(x, y + 2, 10, 5 + rnd(i + 3) * 6, 0, 0, 7); g.fill(); } }
  if (oil > .02) box(OIL, x0, y - 9 * oil, w, 9 * oil + 1);
  for (let i = 0; i < w / 15; i++) { const x = x0 + 8 + i * 15, top = y - 9 * oil; if (rnd(i + 20) < dust) box(rnd(i) > .5 ? '#9A7A4E' : '#7E6A50', x, top - 5 - rnd(i + 5) * 4, 6 + rnd(i) * 5, 6); if (i % 2 == 0 && rnd(i + 60) < water) { g.fillStyle = BLUE; g.beginPath(); g.ellipse(x + 4, top, 11, 9, 0, Math.PI, 0); g.fill(); } } g.restore();
};
/* 銼刀的齒，從側面看。clog：齒縫塞了多少 */
const teeth = (y, clog, x0 = 0, n = 10, white = 0) => { for (let i = 0; i < n; i++) { const x = x0 + i * 30;  const c = typeof clog == 'function' ? clog(i) : clog; if (c > .02) { g.fillStyle = '#DDE3E9'; g.strokeStyle = '#8D98A4'; g.lineWidth = 1; g.beginPath(); g.ellipse(x + 11, y + 12 - c * 6, 10 * c, 8 * c, -.5, 0, 7); g.fill(); g.stroke(); } poly('#56606D', x, y + 20, x + 30, y - 4, x + 30, y + 40, x, y + 40); if (white) { poly('#fff', x, y + 20, x, y + 20 - 18 * white, x + 22 * white, y + 20 - 18 * white); line('#9AA3AE', 1.5, x, y + 20 - 18 * white, x + 22 * white, y + 20 - 18 * white); } } box('#56606D', x0, y + 20, n * 30, 30); };
/* 從上面看的銼刀：斜線是齒。回傳齒的方向 */
const top = (x, y, w, h, clog = 0) => { box('#7C858F', x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let i = -4; i < w / 14 + 2; i++) { line('#3E454E', 4, x + i * 14, y + h, x + i * 14 + h * .5, y); if (rnd(i + 9) < clog) line('#EEF2F6', 5, x + i * 14 + h * .12, y + h * .76, x + i * 14 + h * .34, y + h * .32); } g.restore(); };
const brushI = (x, y, rot) => at(x, y, rot, () => { box('#C98F52', -9, -46, 18, 30); box('#C98F52', -16, -18, 32, 10); for (let i = 0; i < 7; i++) line('#C9A24A', 2, -14 + i * 4.6, -8, -14 + i * 4.6, 6); });
const plug = (x, y, k) => { box(DK, x - 50 - k * 30, y - 13, 44, 26); box(M, x - 6 - k * 30, y - 9, 16, 5); box(M, x - 6 - k * 30, y + 4, 16, 5); box('#fff', x + 12, y - 26, 40, 52); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x + 12, y - 26, 40, 52); box(INK, x + 16, y - 9, 8, 5); box(INK, x + 16, y + 4, 8, 5); };
const batI = (x, y, lv, c = '#56606D') => { box(c, x - 30, y - 18, 60, 38); box(O, x - 30, y - 24, 60, 8); for (let i = 0; i < 4; i++) box(i < lv ? '#8CC83C' : '#39414B', x - 24 + i * 12.5, y - 6, 10, 16); };
const FACT = {};
export function lens(kind) {
  const cv = el('canvas', { width: 900, height: H * 3, ariaHidden: 'true' }), p = el('p', { ariaLive: 'polite' }), ctx = cv.getContext('2d'); let s = {}, t = 0;
  const DRAW = {
    metal() { const { dust = 0, water = 0, oil = 0 } = s; surface(66, s); if (oil < .35 && dust < .3 && water < .3) for (let i = 0; i < 4; i++) { const u = mod(t * .35 + i / 4, 1); drip(BLUE, 40 + i * 74, 20 + u * 36, 5 * (1 - u * .3)); } else if (oil >= .35) for (let i = 0; i < 4; i++) { const u = mod(t * .35 + i / 4, 1), up = u > .55 ? (u - .55) * 30 : 0; drip(BLUE, 40 + i * 74 + up * 2, 20 + Math.min(.55, u) * 60 - up * 2, 5); } tag(dust > .08 ? '灰塵會吸住水氣' : water > .08 ? '還有水，會生鏽' : oil > 1.15 ? '油太多，會黏灰塵' : oil > .7 ? '薄薄一層油，擋住水' : oil > .1 ? '還沒塗滿' : '乾淨了，但是沒有保護', oil > .7 && oil <= 1.15); },
    teeth() { const c = s.c ?? 1, u = mod(t * 1.5, 1); teeth(58, i => clamp(c * 1.5 - rnd(i + 2) * .5, 0, 1), 0, 10, s.chalk || 0); if (s.go) brushI(60 + u * 180, 54, .12); tag(s.chalk ? '粉筆灰先住進去了' : c > .6 ? '齒縫塞滿了，磨不動' : c > .08 ? '碎屑掉出來了' : '齒縫乾淨了', c <= .08); },
    /* 鉗子的轉軸：dirt、oil、ang */
    joint() { const { dirt = 1, oil = 0, a = 0, cloth = 0 } = s; for (const q of [-1, 1]) at(150, 58, q * a * 1.4, () => { box(q < 0 ? '#AEB7C1' : '#98A3AF', -118, q < 0 ? -20 : 0, 118, 20); box(RED, 0, q < 0 ? -2 : -18, 130, 20); }); dot('#8D98A4', 150, 58, 30); dot(DK, 150, 58, 12); for (let i = 0; i < 14; i++) if (i < dirt * 14) { const q = i * .45; dot('#8A6A42', 150 + Math.cos(q) * 22, 58 + Math.sin(q) * 22, 4.5); } if (oil > .02) ring('rgba(227,169,31,.9)', 7 * oil, 150, 58, 19); if (s.drop != null) drip('#E3A91F', 150, 6 + s.drop * 34, 6); if (cloth) { box('#F2EFE6', 60 + Math.sin(t * 3) * 14, 30, 50, 56); line('#C9C3B4', 2, 66 + Math.sin(t * 3) * 14, 44, 104 + Math.sin(t * 3) * 14, 44); } tag(dirt > .1 ? '轉軸卡了灰塵' : oil > .9 ? '油流進縫裡，好開好關' : oil > .02 ? '油慢慢流進去' : '乾淨了，還很乾', dirt <= .1 && oil > .9); }
  };
  const write = (x, h) => { p.replaceChildren(...(h ? [el('b', { textContent: h })] : []), x); p.classList.remove('new'); void p.offsetWidth; p.classList.add('new'); };
  const draw = () => { g = ctx; g.setTransform(3, 0, 0, 3, 0, 0); g.textBaseline = 'alphabetic'; box(BG, 0, 0, 300, H); DRAW[kind](); };
  return { el: el('div', { className: 'lens' }, cv, p), write, tip: write, set(q) { Object.assign(s, q); draw(); }, step(dt) { t += dt; draw(); } };
}

/* ---------- 「看一看」：學生按「下一個」才換 ---------- */
export const SHOW = {
  check: [
    ['拿起工具，先看一圈：有沒有裂開、缺角、破皮、生鏽。電線要從頭看到尾。', t => { const u = mod(t, 4) / 4; line(DK, 12, 20, 76, 110, 50, 190, 84, 284, 56); line(CU, 9, 146, 66, 162, 73); const x = 30 + u * 240, y = 66 + Math.sin(u * 7) * 12; ring(INK, 5, x, y, 22); line(INK, 7, x + 16, y + 16, x + 30, y + 32); if (Math.abs(x - 154) < 26) word('破皮了！', 154, 30, RED, 17); }],
    ['再輕輕搖一搖、開一開：鎚頭有沒有鬆？握把有沒有裂？鉗子開關順不順？', t => { const a = Math.sin(t * 8) * (mod(t, 3) < 2 ? .12 : 0); at(150, 54, 0, () => { box('#C98F52', -14, -6, 150, 14); box(O, 70, -9, 66, 20); }); at(150, 54, a, () => { box(SK, -40, -34, 34, 70); poly(SK, -40, -34, -6, -34, -12, -48, -30, -48); }); arrow(112, 104, -24, RED); arrow(138, 104, 24, RED); word('會晃，不可以用', 226, 32, RED, 14); }],
    ['壞掉的工具，馬上掛「停用」牌，交給老師。不要放回去，下一個人會受傷。也不要自己用膠帶修。', t => { const k = Math.min(1, mod(t, 4)); box('#C98F52', 20, 62, 110, 12); box(SK, 8, 34, 26, 62); at(92, 68 - (1 - k) * 40, Math.sin(t * 2) * .08, () => { line(INK, 2, 0, 0, 0, 10); box(RED, -24, 8, 48, 34); word('停用', 0, 31, '#fff', 17); }); arrow(150, 66, 40, O); dot('#DDA77F', 248, 40, 15); poly(DK, 222, 100, 228, 64, 268, 64, 274, 100); word('老師', 248, 90, '#fff', 14); }]
  ],
  rust: [
    ['鐵碰到水，又碰到空氣裡的氧，就會慢慢變成鏽。手上的汗也是水，還有鹽，會鏽得更快。', t => { const u = mod(t, 6) / 6; surface(66, { water: u < .5 ? 1 : .5, rust: Math.max(0, u - .25) * 1.2 }); word('水', 60, 30, BLUE, 17); word('＋', 100, 30); word('空氣', 142, 30, INK, 17); word('＋', 184, 30); word('鐵', 218, 30, INK, 17); word(u > .5 ? '→ 生鏽' : '', 262, 30, RUST, 15); }],
    ['擦乾以後，塗上薄薄一層油。油和水不會混在一起，水珠會滑走，碰不到鐵。', t => { surface(66, { oil: 1 }); for (let i = 0; i < 4; i++) { const u = mod(t * .35 + i / 4, 1), up = u > .55 ? (u - .55) * 34 : 0; drip(BLUE, 36 + i * 74 + up * 2, 18 + Math.min(.55, u) * 62 - up * 1.5, 6); } tag('油像雨衣', 1); }],
    ['收在乾燥的地方。鋸子要掛起來，或套上護套，鋸齒才不會撞鈍，也不會割到手。鋸齒用毛刷刷，不要用手擦。', t => { for (let i = 0; i < 3; i++) dot(DK, 60 + i * 84, 18, 5); const sw = Math.sin(t * 1.6) * .05; at(60, 18, sw, () => { poly(SK, -12, 14, 12, 14, 12, 76, -4, 76); for (let i = 0; i < 8; i++) poly(SK, 12, 15 + i * 7.4, 18, 18.7 + i * 7.4, 12, 22.4 + i * 7.4); box(O, -11, 2, 22, 16); }); at(144, 18, -sw, () => { box(SK, -6, 4, 12, 70); box(SK, -6, 62, 46, 12); }); at(228, 18, sw, () => { box(RED, -12, 8, 9, 44); box(RED, 3, 8, 9, 44); poly(SK, -12, 50, 12, 50, 4, 84, -4, 84); }); word('掛起來，不互相碰', 150, 109, '#8A4F12', 13); }]
  ],
  card: [
    ['銼刀用久了，金屬屑會塞在齒縫裡。齒尖碰不到東西，就磨不動，還會刮傷零件。', t => { const u = mod(t, 5) / 5; teeth(64, Math.min(1, u * 1.6)); const x = mod(t * 40, 60); box('#DDE2E8', -60 + x, 20, 420, 34 + (u > .6 ? 0 : 5)); word(u > .6 ? '碰不到，滑過去了' : '正在磨鋁管', 150, 42, u > .6 ? RED : INK, 15); }],
    ['要看清楚齒是斜哪一邊，順著斜線刷，刷毛才進得去。直直橫著刷，只會刷到表面。', t => { const u = Math.sin(t * 2.4); top(14, 26, 126, 60, .6); brushI(77 + u * 14, 58 - u * 28, .46); top(162, 26, 126, 60, .9); brushI(225 + u * 40, 60, 1.57); yes(77, 100, 7); no(225, 100, 6); }],
    ['銼刀不上油：有油就會打滑，碎屑也更容易黏住。也不要敲虎鉗把屑震掉，銼刀很硬、很脆，會斷。', t => { const i = Math.floor(mod(t, 5) / 2.5); for (const [x, n] of [[75, 0], [225, 1]]) box(i == n ? '#FBE3DE' : '#E4E8ED', x - 66, 8, 132, 96); top(24, 62, 100, 20); drip('#E3A91F', 74, 42 + mod(t * 14, 12), 7); box('#56606D', 200, 62, 60, 28); at(226, 58, i ? -.25 + Math.abs(Math.sin(t * 6)) * .25 : -.2, () => top(-50, -16, 100, 14)); word('上油', 75, 100, RED, 13); word('敲虎鉗', 225, 102, RED, 13); no(i ? 225 : 75, 50, 24); }]
  ],
  machine: [
    ['所有機器都一樣：先關機，再拔插頭或拿出電池，然後才可以清。機器突然轉起來，手就會受傷。', t => { const k = Math.min(1, Math.max(0, mod(t, 4) - 1)); plug(104, 58, k); batI(238, 76 - 0, 4); box('#E8922E', 204, 12 - k * 6, 68, 34); word('拔插頭', 84, 108, '#8A4F12', 14); word('拿出電池', 238, 108, '#8A4F12', 14); }],
    ['用毛刷刷，不要用嘴巴吹，灰塵會飛進眼睛。也不要用手撥，金屬屑和鋸齒很利。', t => { const u = Math.sin(t * 3); box('#56606D', 20, 70, 260, 16); for (let i = 0; i < 9; i++) box('#C9A26A', 150 + i * 13 + u * 5, 62 - rnd(i) * 7, 7, 7); brushI(130 + u * 14, 62, -.25); dot('#DDA77F', 40, 36, 14); arrow(58, 38, 18, BLUE); no(56, 36, 18); }],
    ['砂帶機的砂帶塞住，要用「清潔膠條」清。機器要開著清，所以這件事由老師做。磨破了、磨不動了，也由老師換。', t => { box('#C98F52', 30, 56, 240, 22); dot(DK, 40, 67, 24); dot(DK, 260, 67, 24); for (let i = 0; i < 12; i++) { const x = 52 + mod(i * 18 + t * 60, 200); if (x < 150 || i % 4 == 0) box('#F4E3C0', x, 58, 9, 5); } at(150, 54, 0, () => { box('#D9B98A', -26 + Math.sin(t) * 6, -34, 52, 34); }); word('清潔膠條', 150, 16, INK, 13); word('老師做', 262, 24, RED, 15); }],
    ['3D 列印機的底板沾到手油，東西會黏不住。拿旁邊，不要摸中間。髒了用溫水和洗碗精洗，再擦乾。', t => { poly('#C9A24A', 34, 30, 170, 30, 196, 92, 10, 92); for (let i = 0; i < 40; i++) dot('#B08A38', 40 + rnd(i) * 130, 36 + rnd(i + 9) * 50, 1.5); const k = mod(t, 4) < 2; if (k) { for (let i = 0; i < 3; i++) { g.strokeStyle = '#7B5B1E'; g.lineWidth = 2; g.beginPath(); g.ellipse(100, 62, 6 + i * 5, 9 + i * 6, 0, 0, 7); g.stroke(); } no(100, 62, 24); } else for (let i = 0; i < 9; i++) ring(BLUE, 2, 40 + rnd(i + 3) * 120, 38 + mod(rnd(i) * 50 - t * 8, 50), 5 + rnd(i) * 5); word(k ? '不要摸中間' : '溫水＋洗碗精', 246, 54, k ? RED : '#8A4F12', 14); word(k ? '會留下手油' : '洗完擦乾', 246, 78, INK, 13); }],
    ['不是每個地方都要上油！這台 3D 列印機的黑色碳棒，上油反而會卡住灰塵。要上油的是螺桿。這些都由老師做。', t => { box(BK, 20, 24, 170, 14); box(O, 90 + Math.sin(t) * 50, 14, 34, 34); word('碳棒：不上油', 246, 36, RED, 14); box(M, 20, 74, 170, 14); for (let i = 0; i < 17; i++) line('#56606D', 2.5, 22 + i * 10, 88, 28 + i * 10, 74); box(DK, 90 - Math.sin(t) * 50, 64, 30, 34); drip('#E3A91F', 40, 64, 6); word('螺桿：要上油', 246, 86, '#3F7D3A', 14); }]
  ]
};

export function show(kind) {
  const cv = el('canvas', { width: 900, height: H * 3, ariaHidden: 'true' }), p = el('p', { ariaLive: 'polite' }), S = SHOW[kind]; let t = 0, i = 0; const ctx = cv.getContext('2d');
  const draw = () => { g = ctx; g.setTransform(3, 0, 0, 3, 0, 0); g.textBaseline = 'alphabetic'; box(BG, 0, 0, 300, H); S[i][1](t); };
  const to = n => { i = n; t = 0; p.replaceChildren(el('b', { textContent: `看一看 ${i + 1}／${S.length}` }), S[i][0]); p.classList.remove('new'); void p.offsetWidth; p.classList.add('new'); draw(); }; to(0);
  return { el: el('div', { className: 'lens' }, cv, p), n: S.length, to, step(dt) { t += dt; draw(); } };
}
