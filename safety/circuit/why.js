// 「為什麼？」小卡：動作後面的科學原理。每張卡有一張會動的圖、一句話說明，較深的放在「再深入一點」。
// 要改文字改 CARDS；fig 是依滑桿的值畫圖，read 是圖下面那一行字。
import { el } from './core.js';
const INK = '#24282E', O = '#E8922E', W = '#E0B67C', W2 = '#B98548', M = '#9AA3AE', RED = '#C8402E', B = '#4F6B86';
const arrow = (x1, y1, x2, y2, c = RED, w = 5) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 7 + w, p = (r, t) => `${(x2 + r * Math.cos(a + t)).toFixed(1)},${(y2 + r * Math.sin(a + t)).toFixed(1)}`; return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * .8}" y2="${y2 - Math.sin(a) * h * .8}" stroke="${c}" stroke-width="${w}"/><polygon points="${x2},${y2} ${p(-h, .5)} ${p(-h, -.5)}" fill="${c}"/>`; };
const text = (x, y, t, c = INK, a = 'middle') => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="14" font-weight="700">${t}</text>`;
const rect = (x, y, w, h, c, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${more}/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, line = (c, k, ...p) => `<polyline points="${p.join(' ')}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"/>`;
const Y = '#EBC445', CU = '#D08A4E', ohm = [0, 47, 100, 220, 470], mA = v => v ? Math.round(1000 / ohm[v]) : 0;

export const CARDS = {
  series: { q: '為什麼兩顆 1.5 V 的電池，會變成 3 V？', label: '接了幾顆電池', min: 1, max: 4, v: 2,
    fig: v => Array.from({ length: v }, (_, i) => rect(14 + i * 56, 124 - (i + 1) * 24, 52, (i + 1) * 24 - 4, '#C9D9EA') + rect(16 + i * 56, 100 - (i + 1) * 24, 44, 20, O) + rect(16 + i * 56, 100 - (i + 1) * 24, 10, 20, INK) + rect(60 + i * 56, 105 - (i + 1) * 24, 4, 10, M)).join('') + arrow(262, 122, 262, 122 - v * 24) + text(262, 112 - v * 24 > 12 ? 112 - v * 24 : 14, (v * 1.5).toFixed(1) + ' V', RED),
    read: v => `${v} 顆接在一起：${v} × 1.5 = ${(v * 1.5).toFixed(1)} V`,
    t: '電壓像水位的高度。電池頭尾相接，就像把一層一層的階梯疊起來，越疊越高，推動電的力量就越大。', deep: '這叫「串聯」。新的乾電池常常比 1.5 V 高一點點，用久了會變低。量出來不是剛好 3.00 V 是正常的。' },
  short: { q: '紅棒插在 10A，為什麼不能去碰電池？', label: '電走的路上，擋住它的東西有多少', min: 0, max: 3, v: 0,
    fig: v => { const k = 4 - v; return rect(20, 45, 34, 50, O) + text(37, 76, '3V') + line(RED, 2 + k * 3, 54, 54, 150, 26, 246, 54) + line(INK, 2 + k * 3, 54, 86, 150, 114, 246, 86) + rect(226, 48, 44, 44, '#4A515C') + text(248, 76, ['10A', '小', '中', 'VΩ'][v], '#fff') + (v ? '' : text(150, 76, '好燙！', RED)) + (v == 3 ? text(150, 76, '幾乎沒有電流') : ''); },
    read: v => ['10A 孔：幾乎沒有東西擋住，電流非常大', '擋住一點點：電流還是很大', '擋住比較多：電流變小', 'VΩ 孔：擋得很緊，只流過一點點，很安全'][v],
    t: '插在 10A 孔，電錶裡面就像一條粗電線。拿去碰電池的兩端，等於直接把正負極接在一起，這叫「短路」。電線和電池會變燙，電錶的保險絲也可能燒斷。', deep: '量電壓的時候，電錶要跟電路並聯，所以裡面的電阻做得非常大，不會搶走電流。量電流要串聯在電路裡，所以電阻做得非常小。兩種用法剛好相反，洞就不能插錯。' },
  loop: { q: '只斷一個小地方，為什麼整個燈都不亮？', label: '電線中間的縫', min: 0, max: 3, v: 2,
    fig: v => { const gap = v * 12, on = !v; return rect(20, 50, 34, 36, O) + line(RED, 5, 37, 50, 37, 20, 150 - gap / 2, 20) + line(Y, 5, 150 + gap / 2, 20, 250, 20, 250, 50) + line(INK, 5, 37, 86, 37, 112, 250, 112, 250, 86) + (on ? dot(250, 68, 32, '#FBD3B0') : '') + dot(250, 68, 18, on ? RED : '#8A929D') + (on ? [80, 130, 190].map(x => dot(x, 20, 6, O) + dot(x, 112, 6, O)).join('') : text(150, 60, '過不去', RED)); },
    read: v => v ? '有一個縫：整圈的電都停下來' : '接好了：電可以繞一圈，燈亮了',
    t: '電要從電池出發，繞一圈，再回到電池。路上只要有一個地方斷掉，整圈的電都走不動，就像腳踏車的鏈條斷了一節。', deep: '能繞一圈叫「通路」，斷掉叫「斷路」。開關就是故意做出來的斷路，想亮的時候再接起來。' },
  ohm: { q: '燈的旁邊，為什麼要放一顆電阻？', label: '電阻有多大', min: 0, max: 4, v: 2,
    fig: v => { const i = mA(v), k = v ? Math.min(1, i / 22) : 1; return rect(20, 50, 34, 36, O) + text(37, 73, '3V') + line(INK, 2 + k * 7, 37, 50, 37, 22, 250, 22, 250, 46) + line(INK, 2 + k * 7, 37, 86, 37, 112, 250, 112, 250, 88) + (v ? rect(112, 10, 70, 24, '#E2C79A') + text(147, 27, ohm[v] + ' Ω') : text(147, 48, '沒有電阻', RED)) + `<circle cx="250" cy="67" r="${20 + k * 16}" fill="#F0704E" opacity="${.15 + k * .35}"/>` + dot(250, 67, 18, v ? RED : '#3A2A1C'); },
    read: v => v ? `${ohm[v]} 歐姆：電流大約 ${mA(v)} 毫安${v == 1 ? '，有點太亮' : v == 4 ? '，比較暗' : '，剛剛好'}` : '沒有電阻：電流太大，燈會燒壞',
    t: 'LED 自己不太會擋電。電阻像把水龍頭關小一點，讓電流慢慢流，燈才不會燒壞。', deep: '歐姆定律：電流 ＝ 電壓 ÷ 電阻。紅色 LED 大約用掉 2 V，3 V 剩下 1 V 給電阻。1 V ÷ 100 Ω ＝ 0.01 A，就是 10 毫安。每一種 LED 不太一樣，這裡是舉例。' },
  nick: { q: '銅絲斷了幾根，還能用嗎？', label: '斷了幾根', min: 0, max: 6, v: 0,
    fig: v => { let s = rect(0, 30, 90, 70, Y) + rect(210, 30, 90, 70, Y); for (let i = 0; i < 7; i++) { const y = 36 + i * 9; s += i < 7 - v ? line(v > 3 ? RED : CU, 6, 90, y, 210, y) : line(CU, 6, 90, y, 128, y + 3) + line(CU, 6, 176, y - 3, 210, y); } return s; },
    read: v => v ? `剩下 ${7 - v} 根：${v > 3 ? '電很擠，會變燙，也很容易斷' : '變細了，彎幾下就可能斷'}` : '7 根都在：電流有很寬的路可以走',
    t: '絞線裡有很多根細銅絲，像一條很寬的馬路。斷掉幾根，路就變窄，電流擠在一起，那裡就會變燙。彎來彎去，也會從那裡斷掉。', deep: '導線越細，電阻越大。同樣的電流流過，發的熱就越多。所以切到銅絲的時候，要剪掉那一段，重新剝。單芯線只有一根銅線，刮傷了也一樣要重剝。' },
  wet: { q: '為什麼要先加熱銅片，不是只把焊錫燒化？', label: '銅片有多熱', min: 0, max: 3, v: 0,
    fig: v => { const w = [20, 34, 52, 70][v], h = [44, 38, 32, 28][v], y = 96; return rect(0, y, 300, 22, '#24543F') + rect(70, y - 6, 160, 6, ['#E8B25F', '#EFA04A', '#F58A3C', '#FF7A2E'][v]) + (v < 2 ? `<ellipse cx="150" cy="${y - 6 - h / 2}" rx="${w}" ry="${h / 2}" fill="#AEB6C0"/>` : `<path d="M${150 - w} ${y - 6}Q150 ${y - 10} 146 ${y - 6 - h}L154 ${y - 6 - h}Q150 ${y - 10} ${150 + w} ${y - 6}Z" fill="#C5CBD3"/>`) + rect(147, 20, 6, y - 20, CU) + text(40, 30, '銅片', INK, 'start') + line(INK, 1.5, 56, 36, 84, y - 8); },
    read: v => ['銅片是冷的：錫縮成一顆球，黏不住', '銅片還不夠熱：只黏住一點點', '銅片夠熱：錫開始散開', '銅片和電線都夠熱：錫貼得很牢'][v],
    t: '水滴在蠟紙上會縮成一顆球，滴在衛生紙上會散開。錫也一樣，銅片夠熱，它才會散開、緊緊貼住。銅片是冷的，錫一碰到就變硬了，看起來有黏，其實很容易掉。', deep: '錫貼著金屬散開，叫「潤濕」。銅片生鏽或髒髒的，錫也不容易散開。焊錫絲裡面有「助焊劑」，融化的時候會幫忙清掉薄薄的鏽，所以錫要直接送到焊點上。' },
  vacuum: { q: '吸錫器沒有插電，為什麼會吸？', label: '活塞彈回去多少', min: 0, max: 4, v: 1,
    fig: v => { const x = 84 + v * 32; let s = rect(56, 40, 190, 50, B) + rect(62, 46, 178, 38, '#DCEBF7') + rect(14, 58, 46, 14, '#fff', `stroke="${INK}"`) + rect(x, 46, 14, 38, INK) + rect(x + 14, 62, 270 - x, 6, M); for (let i = 0; i < 9; i++) s += dot(66 + (i % 3) * Math.max(6, (x - 72) / 3) + 4, 52 + Math.floor(i / 3) * 12, 3, RED); for (let i = 0; i < 12; i++) s += dot(6 + (i % 4) * 11, 92 + Math.floor(i / 4) * 12, 3, RED); return s + (v ? arrow(4, 65, 10 + v * 9, 65, O, 6) : '') + text(150, 24, '裡面的空氣') + text(84, 112, '外面的空氣', INK, 'start'); },
    read: v => v ? '空間變大，空氣變稀，外面的空氣就往裡面推' : '活塞壓到底：裡面幾乎沒有空間',
    t: '活塞一彈回去，裡面的空間突然變大，空氣變得很稀。外面的空氣壓力比較大，就把融化的錫一起推進去。用吸管喝飲料也是一樣的道理。', deep: '其實不是「吸」，是外面的大氣壓力在「推」。空間越大，裡面的壓力越小。錫還是硬的時候推不動，所以一定要先融化。' },
  oxide: { q: '烙鐵頭黑黑的，為什麼焊錫化不開？', label: '黑色那一層有多厚', min: 0, max: 3, v: 2,
    fig: v => { const n = 5 - v; let s = rect(10, 30, 110, 72, '#F58A3C') + text(65, 72, '很燙', '#1B1F24') + rect(120, 30, 6 + v * 20, 72, '#1B1611') + rect(190, 30, 90, 72, v < 2 ? '#FFC07A' : '#C5CBD3') + text(235, 72, '焊錫'); for (let i = 0; i < n; i++) s += arrow(126 + v * 20 - 10, 40 + i * 13, 190, 40 + i * 13, RED, 3); return s; },
    read: v => ['亮亮的：熱很快傳過去，焊錫馬上融化', '薄薄一層：慢一點', '很黑：熱傳不太過去', '很厚：焊錫化不開，也沾不住'][v],
    t: '黑色的是金屬和空氣裡的氧變成的「氧化物」。它像隔熱手套，把熱擋住。擦亮再包一層錫，氧就碰不到烙鐵頭。', deep: '溫度越高，氧化得越快。所以不用的時候要關掉，不要一直開著，也不要把溫度調到最高。' }
};
/* 做出一張或幾張小卡，放進面板 */
export const why = (...ids) => el('div', { className: 'whys' }, ...ids.map(id => {
  const c = CARDS[id], f = el('div'), r = el('p', { className: 'rd', ariaLive: 'polite' }), s = el('input', { type: 'range', min: c.min || 0, max: c.max, step: 1, value: c.v, ariaLabel: c.label }), draw = () => { const v = +s.value; f.innerHTML = `<svg viewBox="0 0 300 130" aria-hidden="true">${c.fig(v)}</svg>`; r.textContent = c.read(v); };
  s.oninput = draw; draw(); const d = el('details', { className: 'why' }, el('summary', {}, el('b', { textContent: '為什麼？' }), c.q), f, r, el('label', {}, c.label, s), el('p', { textContent: c.t }), el('details', { className: 'deep' }, el('summary', { textContent: '再深入一點' }), el('p', { textContent: c.deep })));
  d.ontoggle = e => { if (e.target == d && d.open) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; return d;
}));
