// 「為什麼？」小卡：動作後面的科學原理。每張卡有一張會動的圖、一句話說明，較深的放在「再深入一點」。
// 要改文字改 CARDS；fig 是依滑桿的值畫圖，read 是圖下面那一行字。
import { el } from './core.js';
const INK = '#24282E', O = '#E8922E', W = '#E0B67C', W2 = '#B98548', M = '#9AA3AE', RED = '#C8402E', B = '#4F6B86';
const arrow = (x1, y1, x2, y2, c = RED, w = 5) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 7 + w, p = (r, t) => `${(x2 + r * Math.cos(a + t)).toFixed(1)},${(y2 + r * Math.sin(a + t)).toFixed(1)}`; return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * .8}" y2="${y2 - Math.sin(a) * h * .8}" stroke="${c}" stroke-width="${w}"/><polygon points="${x2},${y2} ${p(-h, .5)} ${p(-h, -.5)}" fill="${c}"/>`; };
const text = (x, y, t, c = INK, a = 'middle') => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="14" font-weight="700">${t}</text>`;
const rect = (x, y, w, h, c, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${more}/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, line = (c, k, ...p) => `<polyline points="${p.join(' ')}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SK = '#B9C2CC', RUST = '#A4552A', OIL = '#E3A91F', BL = '#3F8FD0', rnd = i => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
const drop = (x, y, r, c = BL) => `<path d="M${x} ${y - r * 1.8}Q${x + r * 1.3} ${y} ${x} ${y + r}Q${x - r * 1.3} ${y} ${x} ${y - r * 1.8}Z" fill="${c}"/>`;

export const CARDS = {
  inertia: { q: '鎚頭鬆了一點點，為什麼會飛出去？', label: '揮得多快', min: 0, max: 3, v: 2,
    fig: v => { const x = 104 - v * 20 - (v == 3 ? 14 : 0); return rect(116, 62, 170, 12, W2) + rect(212, 58, 74, 20, O) + rect(x, 34, 32, 66, SK) + (v ? arrow(x + 30, 20, x + 14 - v * 10, 20, RED, 3 + v) : '') + text(240, 50, '手停下來') + (v > 1 ? text(150, 122, '鎚頭還想往前', RED) : ''); },
    read: v => ['不動：看不出來有鬆', '慢慢揮：晃一下', '用力揮：鎚頭往外滑', '快速揮：鎚頭飛出去'][v],
    t: '會動的東西，會想一直動下去，這叫「慣性」。手停了，鎚頭還想往前衝。平常靠握把緊緊抓住它，鬆了就抓不住。', deep: '鎚頭轉圈的時候，要有一個往手這邊拉的力，才不會直直飛走。速度變成 2 倍，需要的力會變成 4 倍，所以越用力揮越危險。' },
  rust: { q: '為什麼鐵會生鏽？', label: '放在哪裡', min: 0, max: 3, v: 2,
    fig: v => { let s = rect(20, 80, 260, 34, SK); for (let i = 0; i < 12; i++) if (rnd(i) < [0, .12, .6, 1][v]) s += `<ellipse cx="${32 + i * 21}" cy="82" rx="12" ry="${5 + rnd(i + 4) * 6}" fill="${RUST}"/>`; if (v) for (let i = 0; i < 2 + v * 2; i++) s += drop(36 + i * 31, 52 + (i % 2) * 10, v == 1 ? 4 : 8); for (let i = 0; i < 9; i++) s += dot(26 + i * 31, 18 + (i % 2) * 10, 4, RED); return s + text(280, 46, '紅點：氧', RED, 'end'); },
    read: v => ['乾燥的櫃子：幾乎不會生鏽', '潮濕的教室：慢慢生鏽', '沾到水沒有擦：很快就生鏽', '沾到手汗（有鹽）：鏽得最快'][v],
    t: '鐵、水和空氣裡的氧碰在一起，會變成新的東西，就是紅棕色的鏽。少了水或少了氧，就鏽不起來。所以擦乾很重要。', deep: '這是一種「氧化」反應，鐵會失去電子。水裡有鹽，電子跑得更快，所以也鏽得更快。鏽鬆鬆的、有很多小洞，擋不住水，裡面的鐵會繼續生鏽。' },
  film: { q: '油塗越多越好嗎？', label: '油有多厚', min: 0, max: 3, v: 1,
    fig: v => { const h = [0, 7, 18, 32][v], y = 92; let s = rect(20, y, 260, 26, SK) + rect(20, y - h, 260, h, OIL, 'opacity=".6"'); for (let i = 0; i < 4; i++) s += v ? drop(50 + i * 66, y - h - 14 - i % 2 * 8, 8) : `<ellipse cx="${50 + i * 66}" cy="${y}" rx="18" ry="9" fill="${BL}"/>`; if (v > 1) for (let i = 0; i < (v - 1) * 11; i++) s += rect(26 + rnd(i) * 244, y - h + rnd(i + 8) * h * .8, 7, 6, '#7E6A50'); return s; },
    read: v => ['沒有油：水直接碰到鐵', '薄薄一層：水碰不到鐵，剛剛好', '有點多：開始黏灰塵', '太多：黏滿灰塵，手也會滑'][v],
    t: '油和水不會混在一起。薄薄一層油就能把水擋在外面。塗太多，灰塵和木屑會黏上去，做東西也會弄髒作品。', deep: '水分子喜歡抓住水分子，不喜歡油分子，所以水在油上面會縮成一顆一顆。塗好以後用乾淨的布再擦一次，看起來亮亮的、摸起來不滴油，就是剛好。' },
  clog: { q: '齒縫塞住了，為什麼就磨不動？', label: '塞了多少', min: 0, max: 3, v: 0,
    fig: v => { let s = rect(0, 20, 300, 44 - v * 2, '#DDE2E8') + text(150, 46, '要磨的金屬'); for (let i = 0; i < 9; i++) { const x = 10 + i * 32; s += `<polygon points="${x},${100} ${x + 30},${62 + v * 1.5} ${x + 30},120 ${x},120" fill="#56606D"/>`; if (v) s += `<ellipse cx="${x + 11}" cy="${94 - v * 6}" rx="${5 + v * 3}" ry="${3 + v * 5}" fill="#F4F6F8" stroke="${M}"/>`; } return s; },
    read: v => ['乾淨：每一個齒尖都咬得到', '塞一點點：還可以磨', '塞一半：齒尖只咬到一點點', '塞滿了：齒尖碰不到，只會滑'][v],
    t: '每一個小齒像一把小刀，齒縫是放碎屑的地方。齒縫滿了，新的碎屑沒有地方去，齒尖就被墊高，咬不到金屬。', deep: '鋁比較軟，特別容易黏在齒縫裡，這叫「塞齒」。先塗粉筆，粉筆灰住進齒縫，金屬屑就比較不會黏住，也比較好刷掉。' },
  friction: { q: '一滴油，為什麼鉗子就變好開了？', label: '轉軸裡的油', min: 0, max: 2, v: 0,
    fig: v => { let a = '', b = ''; const g = v * 9; for (let i = 0; i < 15; i++) { a += `${i * 20},${52 + (i % 2) * 12} `; b += `${i * 20},${78 + g - ((i + 1) % 2) * 12} `; } return `<polygon points="0,14 ${a} 300,64 300,14" fill="#AEB7C1"/>` + (v ? rect(0, 58, 300, 14 + g, OIL, 'opacity=".65"') : '') + `<polygon points="0,126 ${b} 300,${78 + g} 300,126" fill="#8D98A4"/>` + arrow(110, 32, 190, 32, O) + arrow(190, 112, 110, 112, O) + (v ? '' : dot(90, 64, 7, '#FF6A1E') + dot(170, 64, 7, '#FF6A1E') + dot(230, 64, 7, '#FF6A1E')); },
    read: v => ['沒有油：凸凸的地方互相卡住', '有一點油：只剩一點點會碰到', '油流滿縫裡：隔開了，很好轉'][v],
    t: '金屬看起來很平，放大看其實凹凸不平，互相摩擦就很難轉。油把兩邊隔開，變成在油上面滑。', deep: '這叫「潤滑」。摩擦變小，省力，也比較不會磨壞和發熱。相反的，有些地方就是要靠摩擦，像是鎚子的握把和銼刀，就不可以有油。' }
};
/* 做出一張或幾張小卡，放進面板 */
export const why = (...ids) => el('div', { className: 'whys' }, ...ids.map(id => {
  const c = CARDS[id], f = el('div'), r = el('p', { className: 'rd', ariaLive: 'polite' }), s = el('input', { type: 'range', min: c.min || 0, max: c.max, step: 1, value: c.v, ariaLabel: c.label }), draw = () => { const v = +s.value; f.innerHTML = `<svg viewBox="0 0 300 130" aria-hidden="true">${c.fig(v)}</svg>`; r.textContent = c.read(v); };
  s.oninput = draw; draw(); const d = el('details', { className: 'why' }, el('summary', {}, el('b', { textContent: '為什麼？' }), c.q), f, r, el('label', {}, c.label, s), el('p', { textContent: c.t }), el('details', { className: 'deep' }, el('summary', { textContent: '再深入一點' }), el('p', { textContent: c.deep })));
  d.ontoggle = e => { if (e.target == d && d.open) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; return d;
}));
