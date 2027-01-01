// 「為什麼？」小卡：動作後面的科學原理。每張卡有一張會動的圖、一句話說明，較深的放在「再深入一點」。
// 要改文字改 CARDS；fig 是依滑桿的值畫圖，read 是圖下面那一行字。
import { el } from './core.js';
const INK = '#24282E', O = '#E8922E', W = '#E0B67C', W2 = '#B98548', M = '#9AA3AE', RED = '#C8402E', B = '#4F6B86';
const arrow = (x1, y1, x2, y2, c = RED, w = 5) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 7 + w, p = (r, t) => `${(x2 + r * Math.cos(a + t)).toFixed(1)},${(y2 + r * Math.sin(a + t)).toFixed(1)}`; return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * .8}" y2="${y2 - Math.sin(a) * h * .8}" stroke="${c}" stroke-width="${w}"/><polygon points="${x2},${y2} ${p(-h, .5)} ${p(-h, -.5)}" fill="${c}"/>`; };
const text = (x, y, t, c = INK, a = 'middle') => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="14" font-weight="700">${t}</text>`;
const rect = (x, y, w, h, c, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${more}/>`;
const AREA = [1, 2, 5, 10], TPI = [14, 18, 24, 32], THICK = 2.5, GRIT = [[60, .26, '磨得快，刮痕也深'], [120, .127, '剛剛好，用來磨平'], [220, .065, '磨得慢，摸起來最光滑']];

export const CARDS = {
  press: { q: '鋸齒為什麼要尖尖的？', label: '齒尖有多鈍', max: 3, v: 0,
    fig: v => { const a = AREA[v], w = a * 9, d = 44 / Math.sqrt(a), x = 150; return rect(0, 76, 300, 54, W) + `<path d="M${x - w / 2 - d * .5} 76L${x - w / 2} ${76 + d}H${x + w / 2}L${x + w / 2 + d * .5} 76Z" fill="#E6E9EE"/><path d="M${x - 50} ${26 + d}H${x + 50}L${x + w / 2} ${76 + d}H${x - w / 2}Z" fill="${M}"/>` + arrow(x, d - 14, x, 24 + d) + text(222, 24, '一樣的力', RED); },
    read: v => `接觸面積 ${AREA[v]} 平方毫米，壓力是最鈍時的 ${10 / AREA[v]} 倍`,
    t: '用一樣的力，碰到的地方越小，壓力就越大，越容易切進去。鋸齒碰到手也一樣，所以輕輕碰到就會受傷。', deep: '壓力＝力 ÷ 受力面積。用 10 牛頓的力（大約是拿起 1 公斤東西的力）壓在 1 平方毫米上，每平方毫米就有 10 牛頓；壓在 10 平方毫米上，只剩 1 牛頓。' },
  kerf: { q: '鋸子為什麼可以在縫裡轉彎？', label: '鋸齒往兩邊歪多少', max: 4, v: 4,
    fig: v => { const g = v * 5, t = 20; return rect(0, 0, 300, 130, W) + rect(150 - t / 2 - g, 0, t + g * 2, 118, '#6B4A28') + `<g transform="rotate(${v * 2.4} 150 66)">${rect(150 - t / 2, 14, t, 100, M)}${[0, 1, 2, 3].map(i => `<polygon points="${150 - t / 2},${22 + i * 24} ${150 - t / 2},${38 + i * 24} ${150 - t / 2 - g * .8},${30 + i * 24}" fill="${INK}"/><polygon points="${150 + t / 2},${34 + i * 22} ${150 + t / 2},${48 + i * 22} ${150 + t / 2 + g * .8},${41 + i * 22}" fill="${INK}"/>`).join('')}</g>` + text(52, 70, '木板') + text(248, 70, '木板'); },
    read: v => v < 1 ? '縫和鋸身一樣寬：完全轉不動，還會卡住' : v < 3 ? '縫只寬一點點：只能轉一點點' : '縫比鋸身寬：有空間，可以慢慢轉',
    t: '鋸齒一顆往左歪、一顆往右歪，叫做「撥齒」。鋸出來的縫叫「鋸路」，會比鋸身寬一點，鋸子才不會卡住。', deep: '空隙其實很小，圖上畫得比較誇張。所以只能邊鋸邊慢慢轉，硬扭還是會斷。手線鋸的鋸條很窄，才轉得過彎；鋸身寬的鋸子只適合鋸直線。' },
  grain: { q: '木頭上的線，跟鋸木頭有什麼關係？', label: '鋸的方向（左：橫著鋸，右：順著鋸）', max: 1, v: 0,
    fig: v => [0, 1, 2, 3, 4, 5].map(i => { const y = 18 + i * 16 + (v ? (i > 2 ? 7 : -7) : 0), c = i % 2 ? W : '#EBC995', s = (x, w) => rect(x, y, w, 15, c) + `<ellipse cx="${x + w}" cy="${y + 7.5}" rx="4" ry="7.5" fill="${W2}"/><ellipse cx="${x + w}" cy="${y + 7.5}" rx="2" ry="4" fill="${INK}"/>`; return v ? s(20, 250) : s(20, 112) + s(158, 112); }).join('') + (v ? arrow(6, 66, 292, 66) : arrow(147, 2, 147, 127)),
    read: v => v ? '順著鋸：從纖維和纖維中間分開' : '橫著鋸：把纖維一根一根切斷',
    t: '木頭像一大把黏在一起的吸管，木紋就是吸管的方向。現在是橫著鋸，鋸齒要把每一根都切斷。', deep: '吸管很難拉斷，可是把黏在一起的吸管撕開就容易多了，木頭也一樣。快鋸斷的時候如果沒有扶住，最後一點木頭會順著木紋撕開，留下木刺。' },
  clamp: { q: '夾具為什麼可以讓木條不動？', label: '夾得多緊', max: 4, v: 1,
    fig: v => { const f = 24 + v * 14, s = v < 2 ? 30 : 0; return rect(0, 92, 300, 38, M) + rect(40 + s, 58, 150, 34, W) + arrow(80 + s, 54 - 12 - v * 9, 80 + s, 57, B, 6) + arrow(150 + s, 54 - 12 - v * 9, 150 + s, 57, B, 6) + arrow(190 + s, 75, 250 + s, 75) + `<rect x="60" y="100" width="${f}" height="10" rx="5" fill="${INK}"/><line x1="102" y1="95" x2="102" y2="115" stroke="${RED}" stroke-width="3"/>` + text(215, 62, '鋸子拉', RED, 'start') + text(160, 111, '摩擦力最多能撐多少', INK, 'start'); },
    read: v => v < 2 ? '撐不到紅線：木條被鋸子拉走了' : '超過紅線：撐得住鋸子拉的力，木條不會動',
    t: '夾得越緊，木條和桌子就壓得越緊，摩擦力可以變得更大。只要撐得住鋸子拉的力，木條就不會動。', deep: '為什麼用兩個夾具？只夾一個點，木條還是可能繞著那一點轉。夾兩個點，就轉不動了。這和「力矩」有關。' },
  bind: { q: '鋸子歪掉，為什麼會卡住？', label: '鋸子歪了多少', max: 4, v: 4,
    fig: v => { const c = v > 2; return rect(0, 0, 300, 130, W) + rect(0, 48, 300, 34, '#6B4A28') + `<g transform="rotate(${v * 1.75} 150 65)">${rect(30, 56, 240, 18, c ? '#C9D0D8' : M)}</g>` + (c ? arrow(46, 16, 46, 48) + arrow(254, 114, 254, 82) + `<circle cx="46" cy="52" r="7" fill="${O}"/><circle cx="254" cy="78" r="7" fill="${O}"/>` : '') + text(150, 30, '木條') + text(150, 112, '木條'); },
    read: v => v > 2 ? '兩邊都頂住了：摩擦力很大，拉不動' : v ? '有一點歪：快要碰到兩邊了' : '鋸子是正的：兩邊都有空隙，很好拉',
    t: '鋸子一歪，鋸身就會頂住縫的兩邊。頂得越用力，摩擦力越大。硬拉只會更歪、更緊，扶正就鬆了。', deep: '摩擦力的大小，跟兩個東西互相壓的力有關：壓得越用力，摩擦力越大。東西還沒動時叫「靜摩擦力」，動了以後叫「動摩擦力」。' },
  torque: { q: '為什麼要靠近虎鉗鋸？', label: '離虎鉗多遠', max: 5, v: 4,
    fig: v => { const d = 24 + v * 34, x = 88, b = v * v * 1.1; return rect(20, 34, 68, 30, B) + rect(20, 76, 68, 44, B) + rect(20, 64, 68, 12, '#DDE2E8') + `<path d="M${x} 70Q${x + d * .5} 70 ${x + d} ${70 + b}T${Math.min(290, x + d + 30)} ${70 + b * 1.5}" fill="none" stroke="#F4F6F8" stroke-width="12"/><path d="M${x} 104H${x + d}" stroke="${INK}" stroke-width="2"/>` + arrow(x + d, 20, x + d, 62 + b) + text(Math.max(116, x + d / 2), 122, `${2 + v * 2} 公分`) + text(54, 54, '虎鉗', '#fff'); },
    read: v => `距離 ${2 + v * 2} 公分：管子受到的力矩是 2 公分時的 ${1 + v} 倍`,
    t: '用一樣的力，離虎鉗越遠，管子就彎得越多、抖得越厲害，鋸條也越容易斷。所以要鋸的地方要靠近鉗口。', deep: '力矩＝力 × 力臂（力到轉動點的垂直距離）。10 牛頓的力，離 2 公分是 0.2 牛頓公尺，離 12 公分就變成 1.2 牛頓公尺。圖上的彎曲畫得比較誇張。' },
  teeth: { q: '鋸條的齒，為什麼有粗有細？', label: '鋸齒有多密', max: 3, v: 0,
    fig: v => { const s = 46, p = 25.4 / TPI[v] * s, x0 = 92, w = THICK * s, n = Math.ceil(300 / p) + 3, off = x0 + p / 2 - Math.ceil(x0 / p + 1) * p; let k = '', z = `M${off} 0`; for (let i = 0; i < n; i++) { const x = off + i * p; z += `L${x} 62L${x + p} 34`; if (x >= x0 && x <= x0 + w) k += `<circle cx="${x}" cy="62" r="6" fill="${O}"/>`; } return rect(x0, 62, w, 68, '#DDE2E8', `stroke="${M}" stroke-width="2"`) + `<path d="${z}V0Z" fill="${M}"/>` + k + text(x0 + w / 2, 108, '管壁 2.5 毫米'); },
    read: v => { const n = THICK * TPI[v] / 25.4; return `每 2.54 公分有 ${TPI[v]} 齒，平均約 ${n.toFixed(1)} 齒碰到：${n >= 3 ? '夠了，很平穩' : '太少，會勾住'}`; },
    t: '材料越薄，鋸齒要越密。至少要有三顆齒同時碰到材料，才不會勾住、跳起來，或把齒弄斷。', deep: '碰到的齒數 ≒ 厚度 ÷ 齒距。每 2.54 公分（1 英吋）32 齒的鋸條，齒距大約 0.8 毫米，所以厚度要 2.4 毫米左右才有三顆齒。更薄的管子，還要用別的方法夾住，請問老師。' },
  heat: { q: '剛鋸好的管子，為什麼會燙？', label: '鋸得多快', max: 3, v: 2,
    fig: v => { const c = ['#9AA3AE', '#C9A36A', '#E8922E', '#D8452E'][v]; return rect(30, 74, 180, 26, '#DDE2E8') + `<rect x="${120 - 18 - v * 16}" y="74" width="${36 + v * 32}" height="26" fill="${c}"/>` + rect(112, 20, 16, 62, INK) + arrow(150, 32, 180 + v * 8, 32, RED, 4) + arrow(90, 32, 60 - v * 8, 32, RED, 4) + `<rect x="246" y="14" width="16" height="84" rx="8" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="254" cy="106" r="13" fill="${c}"/>` + rect(250, 80 - v * 20, 8, 24 + v * 20, c); },
    read: v => ['很慢：熱有時間散掉', '慢慢鋸：只有一點溫溫的', '快：越來越熱', '太快：管子和鋸條都很燙'][v],
    t: '鋸子和管子互相摩擦，你出的力有一部分變成熱。鋸得越快，熱來不及散掉，就越燙。', deep: '這是能量的轉換：手推鋸子的動能，一部分變成熱能。鋁很會傳熱，所以不只是切口，旁邊也會跟著變熱。圖上沒有標溫度，因為每次鋸的情況都不一樣。' },
  grit: { q: '砂紙背面的號碼是什麼意思？', label: '換一張砂紙', max: 2, v: 0,
    fig: v => { const r = GRIT[v][1] * 80, n = Math.floor(280 / (r * 2.2)); let k = '', s = `M0 84`; for (let i = 0; i < n; i++) { const x = 10 + r + i * r * 2.2; k += `<circle cx="${x}" cy="${84 - r * .3}" r="${r}" fill="${INK}"/>`; s += `L${x - r} 84L${x} ${84 + r * .75}L${x + r} 84`; } return rect(0, 84, 300, 46, W) + `<path d="${s}H300V83H0Z" fill="#E6E9EE"/>` + k + rect(0, 72 - r * .9, 300, 12, '#9A5B3C') + text(150, 120, '木頭表面'); },
    read: v => `${GRIT[v][0]} 號：顆粒大約 ${GRIT[v][1].toFixed(2)} 毫米，${GRIT[v][2]}`,
    t: '號碼越大，上面的顆粒越小。先用號碼小的把表面磨平，再換號碼大的，把前一張留下的刮痕磨掉。', deep: '每一顆都像一個小小的刀尖，會刮出一條細細的痕跡。順著木紋磨，刮痕會藏在木紋裡，就比較看不出來。' }
};
/* 做出一張或幾張小卡，放進面板 */
export const why = (...ids) => el('div', { className: 'whys' }, ...ids.map(id => {
  const c = CARDS[id], f = el('div'), r = el('p', { className: 'rd', ariaLive: 'polite' }), s = el('input', { type: 'range', min: 0, max: c.max, step: 1, value: c.v, ariaLabel: c.label }), draw = () => { const v = +s.value; f.innerHTML = `<svg viewBox="0 0 300 130" aria-hidden="true">${c.fig(v)}</svg>`; r.textContent = c.read(v); };
  s.oninput = draw; draw(); const d = el('details', { className: 'why' }, el('summary', {}, el('b', { textContent: '為什麼？' }), c.q), f, r, el('label', {}, c.label, s), el('p', { textContent: c.t }), el('details', { className: 'deep' }, el('summary', { textContent: '再深入一點' }), el('p', { textContent: c.deep })));
  d.ontoggle = e => { if (e.target == d && d.open) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; return d;
}));
