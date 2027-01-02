// 「為什麼？」小卡：加工方法後面的道理。每張卡有一張會動的圖、一句話說明，較深的放在「再深入一點」。
// 要改文字改 CARDS；fig 是依滑桿的值畫圖，read 是圖下面那一行字。
import { el } from './core.js';
const INK = '#24282E', O = '#E8922E', W = '#E0B67C', W2 = '#B98548', M = '#9AA3AE', RED = '#C8402E', G = '#1F7A4A', B = '#3E6FA8', CARD = '#C79A66';
const text = (x, y, t, c = INK, a = 'middle', s = 14) => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="${s}" font-weight="700">${t}</text>`;
const rect = (x, y, w, h, c, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${more}/>`, poly = (c, p, more = '') => `<polygon points="${p}" fill="${c}" ${more}/>`, path = (d, c, w = 4, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
const DULL = [1, 2, 4, 8], GAP = ['刀口緊緊貼著', '鬆了一點點', '鬆鬆的'], SEAM = [['美工刀', 0, '幾乎沒有縫'], ['雷射切割機', .2, '大約 0.2 公釐'], ['手鋸', 1, '大約 1 公釐']];
const WAYS = [['減：拿掉不要的', '剪、割、鋸、鑽、磨都是這一種', rect(60, 30, 180, 70, W) + rect(168, 22, 74, 46, '#E6E9EE') + path('M168 30V68H240', RED, 3, 'stroke-dasharray="6 4"') + text(206, 50, '拿掉', RED)], ['變形：改變形狀，重量不變', '例如：折紙盒、把塑膠片加熱後彎曲', path('M50 92H150V34', B, 12, 'stroke-linejoin="round"') + path('M176 92H262', B, 12, 'opacity=".25"') + path('M236 78A64 64 0 0 0 190 34', RED, 3) + poly(RED, '182,32 198,27 193,42')], ['加：一點一點加上去', '例如：3D 列印，一層一層疊起來', [0, 1, 2, 3, 4].map(i => rect(80 + i * 7, 92 - i * 13, 140 - i * 14, 11, i % 2 ? '#F2A448' : O, 'rx="5"')).join('') + poly(INK, '142,2 158,2 153,20 147,20')]];

export const CARDS = {
  gap: { q: '剪刀鬆掉了，為什麼就剪不斷？', label: '兩片刀口中間的縫', max: 2, v: 0,
    fig: v => { const s = v * 11; return rect(20, 58, 128 - s / 2, 8, '#fff', `stroke="${INK}"`) + (v ? path(`M${148 - s / 2} 62Q${152 + s / 2} 64 ${152 + s / 2} ${84 + v * 8}L${158 + s / 2} 104`, '#fff', 8) + path(`M${148 - s / 2} 58Q${156 + s / 2} 60 ${156 + s / 2} ${84 + v * 8}`, INK, 1) : rect(153, 76, 126, 8, '#fff', `stroke="${INK}"`)) + poly(M, `${152 + s},76 ${152 + s},0 205,0 205,52`) + poly('#7C8692', `${148 - s / 2},68 ${148 - s / 2},130 95,130 95,92`) + text(250, 30, v ? '折進縫裡' : '剪斷了', v ? RED : G); },
    read: v => GAP[v] + (v ? '：紙折進縫裡，沒有斷' : '：紙一下子就斷了'),
    t: '剪刀靠兩片刀口從上下推，把材料推斷。中間有縫的時候，紙會彎進去，只會折到，不會斷。', deep: '這種把材料推斷的力叫做「剪力」。工廠用的剪床也是一樣的道理，兩片刀中間的縫要依材料厚度調整。剪刀中間的螺絲鬆了，可以請老師轉緊。' },
  edge: { q: '刀片鈍了，為什麼反而更危險？', label: '刀片有多鈍', max: 3, v: 0,
    fig: v => { const k = DULL[v], w = k * 3; return rect(0, 78, 190, 52, CARD) + poly(M, `70,0 120,0 ${95 + w / 2},78 ${95 - w / 2},78`) + rect(95 - w / 2, 76, w, 4, RED) + text(246, 22, '要用的力') + rect(226, 30 + 80 - k * 10, 40, k * 10, v ? RED : G) + rect(226, 30, 40, 80, 'none', `stroke="${INK}" stroke-width="2"`); },
    read: v => v ? `刀口變寬 ${DULL[v]} 倍，要用大約 ${DULL[v]} 倍的力` : '新的刀口很窄，輕輕的就割得動',
    t: '刀口越窄，力量越集中，輕輕就能割進去。鈍了就要很用力，一滑掉，手會衝出去，割得更深。', deep: '壓力＝力 ÷ 接觸面積。要割開同一種材料，需要的壓力差不多，所以面積變 2 倍，力大約也要 2 倍。這裡只算接觸面積，真的割東西時還有摩擦力。' },
  seam: { q: '鋸 9 次，木條會少掉多少？', label: '鋸幾次', max: 9, v: 1,
    fig: v => { const L = 260 / (v + 1), g = v ? 5 : 0; let s = ''; for (let i = 0; i <= v; i++) s += rect(20 + i * L + (i ? g / 2 : 0), 20, L - (i ? g / 2 : 0) - (i < v ? g / 2 : 0), 30, W); return s + text(150, 74, `30 公分的木條，鋸成 ${v + 1} 段`) + rect(20, 92, 260, 16, W) + rect(280 - v * 6, 92, v * 6, 16, RED) + text(20, 124, '剩下的木頭', INK, 'start', 12) + text(280, 124, '變成木屑', RED, 'end', 12); },
    read: v => `鋸 ${v} 次，總共少掉大約 ${v} 公釐`,
    t: '每鋸一次，就有一條縫的木頭變成木屑。要鋸很多段的時候，每一段中間都要多留一條縫，最後一段才不會太短。', deep: '鋸縫的寬度叫做「鋸路」，英文是 kerf。鋸齒會稍微往左右歪，所以縫比鋸片還寬，鋸子才不會卡住。這裡用 1 公釐來算，每把鋸子不一樣，可以先在廢木料上鋸一下，再用尺量。' },
  flute: { q: '瓦楞紙板為什麼有一個方向比較難割？', label: '左：順著波浪，右：橫過波浪', max: 1, v: 0,
    fig: v => { let s = rect(30, 20, 150, 90, CARD); for (let i = 0; i < 10; i++) s += path(`M${37 + i * 15} 20V110`, '#A87C47', 5); return s + (v ? path('M20 65H190', RED, 5) + text(244, 50, '橫著割') + text(244, 74, '要割斷 10 條', RED) : path('M105 10V120', G, 5) + text(244, 50, '順著割') + text(244, 74, '比較省力', G)); },
    read: v => v ? '每一條波浪都要割斷，要多割幾次' : '刀子走在波浪中間，很快就割開',
    t: '瓦楞紙板是兩張紙夾著一張波浪紙。波浪像很多小柱子，橫著割就要一條一條割斷。', deep: '小柱子也讓紙板有方向：順著柱子站比較撐得住，沿著柱子的方向比較好折。做紙板作品時，受力的地方要讓波浪直直站著。' },
  ways: { q: '除了拿掉材料，還有別的加工方法嗎？', label: '換一種方法', max: 2, v: 0,
    fig: v => WAYS[v][2] + text(286, 124, ['減', '變形', '加'][v], INK, 'end', 16), read: v => `${WAYS[v][0]}。${WAYS[v][1]}`,
    t: '做東西的方法可以分成三大類：拿掉、變形、加上去。一件作品常常三種都會用到。', deep: '3D 列印也叫「積層製造」，只在需要的地方加材料，剩下的廢料比較少，可是花的時間比較長。鋸和鑽比較快，但會留下木屑和邊料。' },
  laser: { q: '不同的工具，切出來的縫有多寬？', label: '換一種工具', max: 2, v: 1,
    fig: v => { const w = Math.max(1.5, SEAM[v][1] * 60); return rect(30, 34, 240, 76, W) + rect(150 - w / 2, 34, w, 76, v == 1 ? '#3A2414' : '#E6E9EE') + text(150, 22, SEAM[v][0]) + text(252, 126, '放大很多倍', INK, 'end', 12); },
    read: v => `${SEAM[v][0]}：${SEAM[v][2]}`,
    t: '雷射是用很細的光把材料燒掉，縫很窄，可以切出很細的圖案。不過還是有縫，所以要卡得緊的零件，也要先算進去。', deep: '史丹佛大學的實驗室量過，雷射切 3 到 6 公釐的壓克力和木板，縫大約是 0.2 到 0.25 公釐。手鋸的 1 公釐是大約的數字，每一把都不同。' }
};
/* 做出一張或幾張小卡，放進面板 */
export const why = (...ids) => el('div', { className: 'whys' }, ...ids.map(id => {
  const c = CARDS[id], f = el('div'), r = el('p', { className: 'rd', ariaLive: 'polite' }), s = el('input', { type: 'range', min: 0, max: c.max, step: 1, value: c.v, ariaLabel: c.label }), draw = () => { const v = +s.value; f.innerHTML = `<svg viewBox="0 0 300 130" aria-hidden="true">${c.fig(v)}</svg>`; r.textContent = c.read(v); };
  s.oninput = draw; draw(); const d = el('details', { className: 'why' }, el('summary', {}, el('b', { textContent: '為什麼？' }), c.q), f, r, el('label', {}, c.label, s), el('p', { textContent: c.t }), el('details', { className: 'deep' }, el('summary', { textContent: '再深入一點' }), el('p', { textContent: c.deep })));
  d.ontoggle = e => { if (e.target == d && d.open) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; return d;
}));
