// 「為什麼？」小卡：動作後面的科學原理。每張卡有一張會動的圖、一句話說明，較深的放在「再深入一點」。
// 要改文字改 CARDS；fig 是依滑桿的值畫圖，read 是圖下面那一行字。
import { el } from './core.js';
const INK = '#24282E', O = '#E8922E', W = '#E0B67C', W2 = '#B98548', M = '#9AA3AE', RED = '#C8402E', B = '#4F6B86';
const arrow = (x1, y1, x2, y2, c = RED, w = 5) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 7 + w, p = (r, t) => `${(x2 + r * Math.cos(a + t)).toFixed(1)},${(y2 + r * Math.sin(a + t)).toFixed(1)}`; return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * .8}" y2="${y2 - Math.sin(a) * h * .8}" stroke="${c}" stroke-width="${w}"/><polygon points="${x2},${y2} ${p(-h, .5)} ${p(-h, -.5)}" fill="${c}"/>`; };
const text = (x, y, t, c = INK, a = 'middle') => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="14" font-weight="700">${t}</text>`;
const rect = (x, y, w, h, c, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${more}/>`;
const DIST = [5, 10, 15, 20], PIL = [['沒有導孔：螺絲把木頭撐開，裂了', 0], ['三分之二：木頭不裂，螺紋也咬得住', 12], ['跟螺絲一樣粗：螺紋咬不到木頭，鎖不緊', 20]];
const wob = (x, y, w, c) => `<path d="M${x} ${y}q${w / 4} -4 ${w / 2} 0t${w / 2} 0" fill="none" stroke="${c}" stroke-width="2"/>`;

const BL = '#3F8FD0';

export const CARDS = {
  jaws: { q: '夾頭為什麼有三個爪子？', label: '有幾個爪子頂住鑽頭', min: 1, max: 3, v: 1,
    fig: v => { const off = [0, [26, 0], [0, 20], [0, 0]][v], A = v == 1 ? [180] : v == 2 ? [180, 0] : [210, 330, 90]; return `<circle cx="150" cy="65" r="60" fill="#4A515C"/><circle cx="150" cy="65" r="46" fill="#24282E"/><line x1="150" y1="57" x2="150" y2="73" stroke="${RED}" stroke-width="2"/><line x1="142" y1="65" x2="158" y2="65" stroke="${RED}" stroke-width="2"/>` + A.map(a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return `<rect x="-7" y="-46" width="14" height="33" fill="${M}" transform="translate(150 65) rotate(${a + 90})"/>`; }).join('') + `<circle cx="${150 + off[0]}" cy="${65 + off[1]}" r="13" fill="${O}"/>`; },
    read: v => ['', '1 個：鑽頭被推到旁邊', '2 個：鑽頭還是會往上或往下滑', '3 個：剛好夾在正中間，不會跑'][v],
    t: '三個爪子一起往中間靠，鑽頭就會自動站在正中間。轉的時候才不會晃來晃去，洞也才會圓。', deep: '三個爪子離圓心永遠一樣遠，所以夾住的圓棒，中心一定會在夾頭的中心。如果鑽頭只卡在兩個爪子中間，它就是歪的，要鬆開重夾。' },
  gear: { q: '為什麼 1 檔慢，力氣卻比較大？', label: '檔位', min: 1, max: 2, v: 1,
    fig: v => { const r = v == 1 ? 46 : 30, c = (x, R, n, col) => `<circle cx="${x}" cy="68" r="${R}" fill="${col}"/>` + Array.from({ length: n }, (_, i) => `<rect x="-4" y="${-R - 6}" width="8" height="9" fill="${col}" transform="translate(${x} 68) rotate(${i * 360 / n})"/>`).join('') + `<circle cx="${x}" cy="68" r="6" fill="#E6E9EE"/>`; const a = v == 1 ? 18 : 32, x0 = 150 - (a + r + 6) / 2; return c(x0, a, Math.round(a / 2), B) + c(x0 + a + r + 6, r, Math.round(r / 2), O) + text(38, 20, '馬達', B) + text(252, 20, '鑽頭', '#8A4F12'); },
    read: v => v == 1 ? '小齒輪帶大齒輪：鑽頭轉得慢，扭力大' : '大小差不多：鑽頭轉得快，扭力小',
    t: '機器裡面有齒輪，跟腳踏車換檔一樣。騎上坡用輕的檔，踩很多圈才走一點點，可是比較有力。', deep: '馬達每秒能給的能量差不多。轉得慢，每一圈分到的能量就比較多，所以扭力大。功率 ≒ 扭力 × 轉速。圖上只畫兩個齒輪，真的機器裡有更多個。' },
  spiral: { q: '木屑為什麼會自己往上跑？', label: '鑽頭轉了多少', min: 0, max: 8, v: 2,
    fig: v => { let k = ''; const y = 104 - v * 10; for (let i = -1; i < 7; i++) k += `<line x1="128" y1="${26 + i * 22 - (v * 10) % 22 + 14}" x2="172" y2="${26 + i * 22 - (v * 10) % 22 - 6}" stroke="#4F5661" stroke-width="9"/>`; return rect(0, 40, 300, 90, W) + rect(124, 40, 52, 82, '#EAD9BE') + `<clipPath id="sp"><rect x="130" y="0" width="40" height="112"/></clipPath><g clip-path="url(#sp)">${rect(130, 0, 40, 112, M)}${k}</g><polygon points="130,112 170,112 150,126" fill="${M}"/><circle cx="150" cy="${y}" r="9" fill="${O}" stroke="${INK}" stroke-width="2"/>` + arrow(206, 104, 206, 52) + text(246, 84, '木屑', RED); },
    read: v => v > 6 ? '到洞口了：木屑掉出來' : `轉 ${v} 下，木屑往上走了 ${v} 格`,
    t: '鑽頭上的溝是一條繞圈圈的斜坡。洞壁擋住木屑，不讓它跟著轉，所以鑽頭一轉，木屑就沿著斜坡往上滑。', deep: '斜面可以把東西慢慢往上送，把斜面捲成一圈一圈，就變成螺旋。螺絲也是一樣的道理。洞太深的時候，木屑會塞在溝裡，所以要提起來讓它掉出來。' },
  backer: { q: '墊一塊廢木板，有什麼用？', label: '下面有沒有墊板（左：沒有，右：有）', min: 0, max: 1, v: 0,
    fig: v => { let s = ''; if (!v) s = `<polygon points="128,82 96,100 124,92" fill="${W2}"/><polygon points="172,82 210,104 178,92" fill="${W2}"/><polygon points="134,82 116,112 142,90" fill="${W2}"/><polygon points="166,82 184,114 158,90" fill="${W2}"/>`; return rect(0, 30, 300, 52, W) + wob(10, 46, 110, W2) + wob(180, 46, 110, W2) + wob(10, 64, 110, W2) + wob(180, 64, 110, W2) + (v ? rect(0, 82, 300, 40, '#B98F5E') : '') + s + rect(132, 0, 36, 88, M) + `<polygon points="132,88 168,88 150,100" fill="${M}"/>` + text(40, 60, '木板') + (v ? text(40, 108, '墊板', '#fff') : ''); },
    read: v => v ? '墊板頂住纖維：邊邊很整齊' : '底下沒有東西頂住：纖維被推斷，裂出木刺',
    t: '快鑽穿的時候，最後一層木頭很薄，鑽頭還沒切斷，就先把它推開、撕裂。下面墊一塊木板，纖維跑不掉，就會被乾淨地切斷。', deep: '墊板要跟作品緊緊貼在一起才有用，所以要一起夾住。它也會保護桌子，不會被鑽出洞。' },
  react: { q: '卡住的時候，為什麼鑽機會甩？', label: '左手離鑽頭多遠', min: 0, max: 3, v: 0,
    fig: v => { const d = 30 + v * 52, f = 3 / (DIST[v] / 100); return `<circle cx="46" cy="66" r="26" fill="${O}"/>` + rect(60, 56, 196, 20, '#4A515C') + `<path d="M28 36A36 36 0 0 1 76 46" fill="none" stroke="${RED}" stroke-width="5"/>` + `<circle cx="${46 + d}" cy="66" r="13" fill="#DDA77F"/>` + arrow(46 + d, 50 - f * .0, 46 + d, 50 - 10 - f * .5 > 2 ? 40 - f * .5 : 2, B, 6) + text(46 + d, 104, `要用 ${Math.round(f)} 牛頓`) + text(46, 124, '鑽頭'); },
    read: v => `離鑽頭 ${DIST[v]} 公分：要用 ${Math.round(3 / (DIST[v] / 100))} 牛頓才撐得住`,
    t: '鑽頭用力轉木頭，木頭也會用一樣大的力，把鑽機往反方向轉。鑽頭一卡住，鑽機就會突然甩一下。手扶得離鑽頭越遠，越省力。', deep: '這是作用力和反作用力，還有力矩（力 × 力臂）。圖上用 3 牛頓公尺當例子：離 5 公分要 60 牛頓，離 20 公分只要 15 牛頓。所以左手要托住最遠的電池那一端。木板沒有夾住的話，換成木板整塊轉起來。' },
  pilot: { q: '鎖螺絲以前，為什麼要先鑽小洞？', label: '導孔的大小', min: 0, max: 2, v: 0,
    fig: v => { const w = PIL[v][1]; let k = ''; for (let i = 0; i < 6; i++) k += `<line x1="136" y1="${44 + i * 12}" x2="164" y2="${38 + i * 12}" stroke="${INK}" stroke-width="3"/>`; return rect(0, 30, 300, 100, W) + wob(10, 52, 100, W2) + wob(190, 52, 100, W2) + wob(10, 92, 100, W2) + wob(190, 92, 100, W2) + (w ? rect(150 - w / 2 - (v == 2 ? 6 : 0), 30, w + (v == 2 ? 12 : 0), 86, '#EAD9BE') : '') + rect(142, 20, 16, 84, M) + `<polygon points="142,104 158,104 150,116" fill="${M}"/>` + k + `<polygon points="126,14 174,14 158,30 142,30" fill="#C4CBD4"/>` + (v ? '' : `<path d="M160 62L196 54L222 66L270 58M140 78L102 86L66 76" fill="none" stroke="#6B4A28" stroke-width="5"/>`); },
    read: v => PIL[v][0],
    t: '螺絲擠進木頭，會像楔子一樣把纖維往兩邊推。先鑽一個小洞，木頭就有地方讓開。洞要比螺絲細，螺紋才咬得住。', deep: '靠近木板邊邊、或是很硬的木頭，更容易裂開。牧田的說明書建議：導孔的粗細大約是木螺絲的三分之二。' },
  clutch: { q: '為什麼會喀喀喀，然後就不轉了？', label: '扭力環的數字', min: 0, max: 4, v: 1,
    fig: v => { const lim = 30 + v * 48, need = 150, ok = lim >= need; return rect(30, 30, 240, 26, '#C9CED6') + rect(30, 30, Math.min(240, lim), 26, ok ? O : B) + `<line x1="${30 + need}" y1="22" x2="${30 + need}" y2="66" stroke="${RED}" stroke-width="4"/>` + text(30 + need, 16, '鎖到底要的力氣', RED) + text(30, 84, v == 4 ? '螺絲頭陷進去了' : ok ? '螺絲頭貼平了' : '還沒到底就停了', INK, 'start') + rect(190, 102, 90, 24, W) + `<polygon points="${222},${ok ? 102 : 84} ${248},${ok ? 102 : 84} ${240},${ok ? 110 : 92} ${230},${ok ? 110 : 92}" fill="${M}" stroke="${INK}"/>` + rect(232, ok ? 110 : 92, 6, ok ? 14 : 30, M) + (v == 4 ? rect(190, 102, 90, 9, W) : ''); },
    read: v => ['數字 1：很快就喀喀喀，螺絲還凸出來', '數字 5：還是不夠力', '數字 9：還差一點點', '數字 13：到底才停，剛剛好', '數字 17：太大力，螺絲頭會陷進木頭'][v],
    t: '扭力環裡面有彈簧。轉動要用的力氣超過設定，它就滑開、發出喀喀聲，螺絲不會再往下走。', deep: '扭力就是轉動的力矩。每一種機器的數字不一樣，木頭和螺絲也不同，所以要先從小的數字試，再慢慢加。圖上的數字只是舉例。' },
  vent: { q: '散熱孔塞住了，會怎樣？', label: '孔塞住幾個', min: 0, max: 4, v: 1,
    fig: v => { let s = rect(60, 24, 180, 84, ['#F6D9A8', '#F6C48A', '#F3A765', '#EE8346', '#DD5630'][v]) + `<circle cx="150" cy="66" r="26" fill="${INK}"/>` + text(150, 71, '馬達', '#fff'); for (let i = 0; i < 4; i++) { const y = 34 + i * 19, c = i < v; s += rect(54, y, 12, 11, c ? '#8A6A42' : '#fff') + rect(234, y, 12, 11, c ? '#8A6A42' : '#fff') + (c ? '' : arrow(14, y + 5, 52, y + 5, BL, 3) + arrow(248, y + 5, 288, y + 5, RED, 3)); } return s; },
    read: v => ['全部通：冷空氣進去，熱空氣出來', '塞住一個：還好', '塞住一半：馬達變熱', '塞住三個：馬達很燙', '全部塞住：馬達可能燒壞'][v],
    t: '馬達轉動會發熱。裡面有小風扇，把冷空氣吸進來，把熱空氣送出去。孔被木屑塞住，熱就跑不掉。', deep: '電流通過銅線會發熱，轉軸摩擦也會發熱。這裡用「空氣流動」把熱帶走，叫「對流」。圖上的顏色是示意，不是量出來的溫度。' }
};
/* 做出一張或幾張小卡，放進面板 */
export const why = (...ids) => el('div', { className: 'whys' }, ...ids.map(id => {
  const c = CARDS[id], f = el('div'), r = el('p', { className: 'rd', ariaLive: 'polite' }), s = el('input', { type: 'range', min: c.min || 0, max: c.max, step: 1, value: c.v, ariaLabel: c.label }), draw = () => { const v = +s.value; f.innerHTML = `<svg viewBox="0 0 300 130" aria-hidden="true">${c.fig(v)}</svg>`; r.textContent = c.read(v); };
  s.oninput = draw; draw(); const d = el('details', { className: 'why' }, el('summary', {}, el('b', { textContent: '為什麼？' }), c.q), f, r, el('label', {}, c.label, s), el('p', { textContent: c.t }), el('details', { className: 'deep' }, el('summary', { textContent: '再深入一點' }), el('p', { textContent: c.deep })));
  d.ontoggle = e => { if (e.target == d && d.open) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; return d;
}));
