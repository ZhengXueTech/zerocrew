// 「為什麼？」小卡：安全規定後面的道理。每張卡有一張會動的圖、一句話說明，較深的放在「再深入一點」。
// 要改文字改 CARDS；fig 是依滑桿的值畫圖，read 是圖下面那一行字。
import { el } from './core.js';
const INK = '#24282E', O = '#E8922E', M = '#9AA3AE', RED = '#C8402E', G = '#2F9E63', B = '#3E6FA8', HAIR = '#6B4630';
const text = (x, y, t, c = INK, a = 'middle', s = 14) => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="${s}" font-weight="700">${t}</text>`;
const rect = (x, y, w, h, c, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${more}/>`, line = (x1, y1, x2, y2, c, w = 4, more = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${more}/>`;
const RPM = [300, 600, 1200, 2400], wound = v => Math.round(Math.PI * RPM[v] / 60), PACE = [['慢慢走', 1], ['快走', 2], ['小跑步', 3.5], ['用力跑', 5]], stopAt = v => { const s = PACE[v][1]; return [s * .5, s * s / (2 * .5 * 9.8)]; };
const SIGNS = [['圓形：禁止', '不可以做', '例如：禁止飲食', `<circle cx="150" cy="62" r="46" fill="#fff" stroke="${RED}" stroke-width="10"/><path d="M134 42h30l-4 42h-22z" fill="${INK}"/><path d="M152 42l7-16" stroke="${INK}" stroke-width="4"/>` + line(118, 30, 182, 94, RED, 10)], ['尖角朝上的三角形：警告', '這裡有危險', '例如：小心有電', `<path d="M150 12L206 108H94Z" fill="#F2C230" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M156 38L134 72h14l-6 26 26-36h-15z" fill="${INK}"/>`], ['尖角朝下的三角形：注意', '要多留意', '例如：注意腳下', `<path d="M150 112L94 16H206Z" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + line(150, 32, 150, 64, INK, 9) + `<circle cx="150" cy="80" r="6" fill="${INK}"/>`], ['正方形或長方形：說明', '告訴你東西在哪裡', '例如：出口、急救箱', rect(96, 16, 108, 92, G, 'rx="6"') + rect(141, 32, 18, 60, '#fff') + rect(120, 53, 60, 18, '#fff')]];

export const CARDS = {
  elec: { q: '為什麼關一個總開關，全部的機器都會停？', label: '左：打開，右：關掉', max: 1, v: 0,
    fig: v => { const c = v ? '#B4BAC3' : O; return line(20, 65, 72, 65, O, 6) + line(112, 65, 160, 65, c, 6) + line(160, 22, 160, 108, c, 6) + [22, 65, 108].map((y, i) => line(160, y, 214, y, c, 5) + rect(214, y - 15, 72, 30, v ? '#C9CED6' : '#fff', `rx="5" stroke="${INK}" stroke-width="2"`) + text(250, y + 5, ['鑽床', '線鋸機', '插座'][i])).join('') + rect(70, 42, 44, 46, INK, 'rx="5"') + line(80, 65, v ? 98 : 104, v ? 49 : 65, v ? RED : '#fff', 5) + text(92, 108, '總開關') + text(36, 50, '電從這裡來', INK, 'middle', 12); },
    read: v => v ? '關掉：後面的線路都沒有電了' : '打開：電從這裡分給每一台機器',
    t: '電像水管裡的水，先經過總開關，才分到每一台機器。在最前面關掉，後面就全部沒有電。', deep: '很多總開關是「無熔線斷路器」。電流太大時，裡面的機構會自己跳開，把電切斷，電線才不會過熱。所以跳電不要一直硬推上去，要請老師先找出原因。' },
  hair: { q: '頭髮為什麼會一下子被捲進去？', label: '機器轉得多快', max: 3, v: 2,
    fig: v => { const n = wound(v), w = Math.min(250, n * 1.9), r = 11 + v * 3.5; return `<circle cx="36" cy="52" r="${r + 5}" fill="none" stroke="${HAIR}" stroke-width="${5 + v * 3}"/><circle cx="36" cy="52" r="11" fill="${M}"/>` + `<path d="M36 ${52 + r + 7}Q150 ${62 + r} 292 ${58 + r}" fill="none" stroke="${HAIR}" stroke-width="5"/>` + text(160, 32, '轉動的軸，直徑 1 公分') + rect(24, 104, w, 12, RED, 'rx="6"') + text(24, 98, `1 秒捲進 ${n} 公分`, RED, 'start'); },
    read: v => `每分鐘 ${RPM[v]} 轉：1 秒就捲進大約 ${wound(v)} 公分`,
    t: '軸每轉一圈，就把頭髮拉進去一圈。你發現不對、想去關機器的時候，頭髮已經全部捲進去了。袖口、吊繩和手套也一樣。', deep: '軸的一圈＝圓周率 × 直徑。直徑 1 公分，一圈大約 3.14 公分。每分鐘 1200 轉就是每秒 20 圈，3.14 × 20 大約 63 公分。這裡算的是剛開始捲的速度，越捲越粗，還會更快。' },
  slip: { q: '為什麼不能在教室裡跑？', label: '走得多快', max: 3, v: 3,
    fig: v => { const [a, b] = stopAt(v), k = 50; return line(10, 92, 290, 92, INK, 3) + rect(14, 74, a * k, 16, O) + rect(14 + a * k, 74, b * k, 16, RED) + [0, 1, 2, 3, 4, 5].map(i => line(14 + i * k, 92, 14 + i * k, 99, INK, 2) + text(14 + i * k, 114, i + (i == 5 ? ' 公尺' : ''), INK, i == 5 ? 'end' : 'middle', 12)).join('') + rect(14, 14, 14, 14, O) + text(34, 26, '反應前又往前的距離', INK, 'start') + rect(14, 38, 14, 14, RED) + text(34, 50, '開始煞車到停下來', INK, 'start'); },
    read: v => `${PACE[v][0]}：大約要 ${(stopAt(v)[0] + stopAt(v)[1]).toFixed(1)} 公尺才停得下來`,
    t: '跑得越快，看到人或工具時越來不及停。教室的走道很窄，地上又可能有木屑，會更滑。', deep: '這是估算：假設 0.5 秒才反應過來，鞋底和地板的摩擦係數是 0.5。反應距離＝速度 × 時間，煞車距離＝速度 × 速度 ÷（2 × 摩擦係數 × 9.8）。速度變 2 倍，煞車距離會變 4 倍。' },
  stop: { q: '已經關電了，鑽頭為什麼還在轉？', label: '關電以後過了多久', max: 4, v: 1,
    fig: v => { const k = 1 - v / 4, a = k * 300 - 90, r = 42, x = 66 + r * Math.cos(a * Math.PI / 180), y = 64 + r * Math.sin(a * Math.PI / 180); return `<circle cx="66" cy="64" r="26" fill="${M}"/>` + rect(60, 42, 12, 44, INK, `transform="rotate(${v * 50} 66 64)"`) + (k ? `<path d="M66 22A${r} ${r} 0 ${k * 300 > 180 ? 1 : 0} 1 ${x} ${y}" fill="none" stroke="${RED}" stroke-width="7"/>` : '') + text(210, 30, '還剩下多少轉速') + rect(140, 44, 140, 26, '#C9CED6', 'rx="6"') + rect(140, 44, 140 * k, 26, k ? RED : G, 'rx="6"') + text(210, 100, k ? '手還不能靠近' : '停了，才可以靠近', k ? RED : '#1F7A4A'); },
    read: v => ['剛按下停止鈕', '還在轉，只是慢一點', '轉得更慢了', '快停了，還是會捲到東西', '完全停下來了'][v],
    t: '東西動起來以後，會想要一直動下去，這叫做「慣性」。關電只是不再推它，要等摩擦力讓它慢慢停下來。', deep: '越重、轉得越快的東西，停下來要越久。每台機器需要的時間都不一樣，所以要用眼睛看到停了，不要只數秒數。圖上的時間只是示意。' },
  dust: { q: '一點點木屑，為什麼也要掃乾淨？', label: '把木塊切得多碎', max: 3, v: 0,
    fig: v => { const n = [1, 2, 5, 10][v], s = 80 / n, g = v ? 1.5 : 0; let k = ''; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) k += rect(30 + i * s + g, 24 + j * s + g, s - g * 2, s - g * 2, '#C98A4B'); return k + text(210, 34, '碰得到空氣的面積') + rect(140, 48, 140, 22, '#C9CED6', 'rx="6"') + rect(140, 48, 14 * n, 22, O, 'rx="6"') + text(210, 96, `是原本的 ${n} 倍`); },
    read: v => ['一整塊：邊長 1 公分', '每邊切成 2 段，變成 8 小塊', '每邊切成 5 段，變成 125 小塊', '每邊切成 10 段，變成 1000 小塊'][v],
    t: '一樣多的木頭，切得越碎，碰到空氣的面積越大，也越容易燒起來。掉在地上還會讓人滑倒，飛起來會跑進眼睛和鼻子。', deep: '邊長 1 公分的木塊，表面積是 6 平方公分。切成 1000 個邊長 1 毫米的小塊，總表面積變成 60 平方公分。很細的木粉飄在空氣中，遇到火花甚至可能爆炸，所以工廠都有集塵設備。' },
  ground: { q: '插頭為什麼有三支腳？', label: '左：沒有接地，右：有接地', max: 1, v: 1,
    fig: v => rect(30, 34, 92, 62, '#C9CED6', `rx="6" stroke="${INK}" stroke-width="2"`) + text(76, 70, '金屬外殼') + `<circle cx="206" cy="36" r="13" fill="#DDA77F"/>` + rect(195, 50, 22, 42, B, 'rx="6"') + line(197, 60, 124, 64, '#DDA77F', 7) + line(0, 117, 300, 117, '#8A6A48', 6) + (v ? `<path d="M76 96V115" stroke="${G}" stroke-width="6"/><path d="M76 96V115" stroke="${O}" stroke-width="3"/>` + text(92, 107, '接地線', '#1F7A4A', 'start', 12) : `<path d="M124 64H206V115" fill="none" stroke="${RED}" stroke-width="5" stroke-dasharray="7 5"/>`) + text(252, 40, v ? '比較安全' : '觸電！', v ? '#1F7A4A' : RED),
    read: v => v ? '漏電時，大部分的電從接地線流走' : '漏電時，電從摸到機器的人身上流過去',
    t: '多出來的那一支腳是「接地」。機器壞掉漏電時，電會走接地線，不會全部從人的身上流過。所以不可以把第三支腳折斷。', deep: '電比較容易從電阻小的地方流過，接地線的電阻比人體小很多。漏電的電流夠大時，斷路器也會跳開。只有兩支腳的工具，很多是「雙重絕緣」，外殼上會有「回」字形的記號。' },
  signs: { q: '安全標誌的形狀，代表什麼意思？', label: '換一個形狀', max: 3, v: 0,
    fig: v => SIGNS[v][3] + text(286, 126, SIGNS[v][2], INK, 'end', 12), read: v => `${SIGNS[v][0]}，${SIGNS[v][1]}`,
    t: '離很遠、看不清楚字的時候，先看形狀，就知道大概的意思。今天找找看，你們教室有哪幾種？', deep: '這四種形狀寫在《職業安全衛生標示設置準則》第 4 條。工廠、工地和學校裡的標示，形狀的意思都差不多。' }
};
/* 做出一張或幾張小卡，放進面板 */
export const why = (...ids) => el('div', { className: 'whys' }, ...ids.map(id => {
  const c = CARDS[id], f = el('div'), r = el('p', { className: 'rd', ariaLive: 'polite' }), s = el('input', { type: 'range', min: 0, max: c.max, step: 1, value: c.v, ariaLabel: c.label }), draw = () => { const v = +s.value; f.innerHTML = `<svg viewBox="0 0 300 130" aria-hidden="true">${c.fig(v)}</svg>`; r.textContent = c.read(v); };
  s.oninput = draw; draw(); const d = el('details', { className: 'why' }, el('summary', {}, el('b', { textContent: '為什麼？' }), c.q), f, r, el('label', {}, c.label, s), el('p', { textContent: c.t }), el('details', { className: 'deep' }, el('summary', { textContent: '再深入一點' }), el('p', { textContent: c.deep })));
  d.ontoggle = e => { if (e.target == d && d.open) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; return d;
}));
