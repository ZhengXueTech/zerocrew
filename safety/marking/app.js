// 尺規畫線任務：題目文字和操作關卡。共用的部分在 core.js，木板和工具模型在 bench.js。
import { $, V, clamp, lerp, el, T, cam, R, loupe, look, ctl, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, later, finish, beep, crack, run } from './core.js';
import { makeBench, P, U, BT, MAT, CX, CY, RR, pts } from './bench.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '尺規畫線', stages = ['認識', '基準', '量尺', '畫線', '圓規', '加工', '小考'];
const parts = [
  ['plan', '工作圖', '動手前先看圖。吊牌長 100、寬 50，右邊是半圓，中間有洞。單位是公釐。', [2, 1.5], [0, 1, .25]],
  ['board', '木板', '我們要把工作圖畫到這塊木板上。畫上去的線叫工作線，機器會照著它加工。', [3.6, 2.2], [0, 1, .4]],
  ['ruler', '直尺', '量長度、畫直線。先找 0 在哪裡，這把尺的 0 前面還有一小段空白。', [3.6, 1.2], [0, 1, .4]],
  ['pencil', '鉛筆', '筆尖要削尖。線越細，鋸的時候位置越清楚。', [2.4, 1.3], [0, 1, .6]],
  ['square', '直角規', '厚的握柄靠緊木板的邊，薄的尺身就會和那條邊垂直。', [2.2, 2.4], [0, 1, .5]],
  ['compass', '圓規', '畫圓和圓弧。針尖很利，用完要收好，不要拿著走來走去。', [1.6, 2.3], [0, 1, .5]],
  ['awl', '錐子', '在洞的中心壓一個小凹點，鑽頭才不會滑開。尖端很利，不要對著人。', [1.9, 1.3], [0, 1, .6]],
  ['eraser', '橡皮擦', '畫錯的線要擦掉。木板上同時有對的線和錯的線，加工時會看錯。', [1.4, 1], [0, 1, .6]]
];
const EYE = [
  ['從左邊斜斜看', '', '斜著看，刻度會看起來偏掉一兩公釐。', 'L'],
  ['在刻度正上方，直直往下看', 'ok', '對！眼睛在正上方，看到的刻度才準。', 'T'],
  ['從右邊斜斜看', '', '斜著看，刻度會看起來偏掉一兩公釐。', 'R']
];
const PEN = [
  ['奇異筆，畫清楚一點', '', '這條線有 3 公釐寬。鋸的時候，要鋸線的左邊、中間還是右邊？', 3],
  ['鈍的鉛筆，用力多畫幾次', '', '重複畫會變成好幾條線，不知道哪一條才對。', 1.7],
  ['削尖的鉛筆，輕輕畫一次', 'ok', '對！又細又清楚，畫錯也擦得掉。', .45]
];
const OPEN = [
  ['50 公釐，跟吊牌一樣寬', '', '50 是整個圓的寬度，叫直徑。圓規兩隻腳的距離是半徑，只有一半。'],
  ['25 公釐，寬度的一半', 'ok', '對！寬 50 的半圓，半徑就是 25。圖上的 R25 也是這個意思。'],
  ['100 公釐，跟吊牌一樣長', '', '100 是吊牌的長度，和圓弧沒有關係。再看圖上的 R25。']
];
const DIMPLE = [
  ['直接拿去鑽', '', '木板表面很滑，鑽頭一碰就會滑開，洞就歪了。'],
  ['用鉛筆塗成大黑點', '', '點太大，反而不知道正中心在哪裡。'],
  ['用錐子壓一個小凹點', 'ok', '對！凹點會帶住鑽頭的尖端，洞才會開在正中心。']
];
const WASTE = [
  ['線的裡面', '', '裡面是我們要的吊牌，打叉就變成要丟掉了。'],
  ['線的外面', 'ok', '對！在外面打叉，叉叉那邊是不要的，叫廢料。鋸的時候就不會搞錯邊。']
];
const ORDER = [
  ['先鋸外形，再鑽洞', '', '鋸完以後吊牌變小，不好固定，鑽洞時容易跟著轉。'],
  ['先鑽洞，再鋸外形，最後磨邊', 'ok', '對！木板還很大塊的時候最好固定，所以先鑽洞。'],
  ['先磨邊，再鋸，再鑽洞', '', '外形還沒鋸出來，現在磨的邊等一下就鋸掉了。']
];
const SAND = [
  ['再用線鋸機鋸一次', '', '只剩 1 公釐，太薄了，鋸條會滑開，很容易鋸過線。'],
  ['用砂帶圓盤機慢慢磨到線', 'ok', '對！一次磨一點，磨到剛好看見線就停。'],
  ['不用管它，差一點沒關係', '', '做一個看不出來，可是零件要組合的時候，差 1 公釐就裝不起來。']
];
const quiz = [
  ['開始量以前，要先找什麼？', ['一條直的邊，當作基準邊', '木板最漂亮的地方', '木板的正中間'], '每個尺寸都從基準邊量起，才不會越差越多。'],
  ['量長度的時候，木板的邊要對齊尺的哪裡？', ['0 的刻度', '尺的最邊邊', '1 的刻度'], '有的尺 0 前面還有空白，要先找到 0。'],
  ['讀刻度的時候，眼睛要在哪裡？', ['刻度的正上方', '左邊斜斜看', '離遠一點看'], '斜著看，刻度會偏掉。'],
  ['畫一條和基準邊平行的線，至少要量幾個點？', ['兩個點', '一個點', '不用量，用看的'], '兩個點才能決定一條直線，而且離遠一點比較準。'],
  ['用直角規畫垂直線，最重要的是什麼？', ['握柄靠緊基準邊', '尺身放在木板正中間', '畫快一點'], '握柄沒靠緊，畫出來的線就不垂直。'],
  ['畫工作線要用哪一種筆？', ['削尖的鉛筆', '奇異筆', '原子筆，多畫幾次'], '線要細，也要擦得掉。'],
  ['圓的直徑是 40 公釐，圓規要打開多少？', ['20 公釐', '40 公釐', '80 公釐'], '圓規兩腳的距離是半徑，是直徑的一半。'],
  ['圖上寫 R25，是什麼意思？', ['圓弧的半徑是 25 公釐', '圓的直徑是 25 公釐', '要右轉 25 度'], 'R 是半徑。'],
  ['鑽洞的位置要怎麼畫？', ['畫十字，中心壓一個小凹點', '塗一個大黑點', '畫一個大概的圈'], '十字的交點就是中心，凹點讓鑽頭不會滑開。'],
  ['鋸的時候，鋸條要走在哪裡？', ['線的外面，廢料那一邊', '線的正中間', '線的裡面'], '鋸條有厚度，走在線上會把線吃掉，作品就變小了。'],
  ['鋸完還剩 1 公釐才到線，接下來呢？', ['用砂紙或砂帶機磨到線', '再鋸一次', '用手掰掉'], '鋸只是接近線，磨才是剛好到線。'],
  ['要鑽洞也要鋸外形，通常先做哪一個？', ['先鑽洞', '先鋸外形', '都一樣'], '木板大塊的時候比較好固定。'],
  ['不小心鋸太裡面，作品變小了，可以怎麼辦？', ['補不回來，只能重做，所以要先留一點', '用砂紙磨回來', '把線擦掉重畫就好'], '木頭切掉就長不回來，所以先留一點，再慢慢磨。']
];

/* ---------- 工具 ---------- */
const m = makeBench(), I = m.ink, LEAD = '#2E3238', near = (a, b, e = .7) => Math.abs(a - b) <= e, mm = v => (Math.round(v * 2) / 2).toString();
let knob = null, grab = null, anims = [];
const TOP = (x, y, w, h) => look(P(x, y), w * U, h * U, [0, 1, .02]), TILT = (x, y, w, h) => look(P(x, y), w * U, h * U, [0, 1, .75]), WHOLE = () => look(V(0, .2, 0), 4, 2.6, [0, 1, .6]);
const anim = (sec, f, done) => anims.push({ t: 0, sec, f, done });
const stow = (...k) => k.forEach(n => { m[n].visible = false; });   // 先收走，畫面比較清楚
/* 畫到第幾關：重玩任何一關都接得上 */
function drawn(n) {
  I.clear(); m.whole(false); m.rest(); if (n > 1) { I.text('基準', 122, 5); I.text('基準', 5, 66, Math.PI / 2); }
  if (n > 2) for (const [x, y] of [[75, 8], [8, 50], [70, 50]]) I.dot(x, y);
  if (n > 3) { I.line(75, 0, 75, 55); I.line(0, 50, 78, 50); I.line(70, 25, 80, 25); }
  if (n > 4) { arc(-92, 92); I.dot(CX, CY, .9, '#5B4022'); }
}
const arc = (a, b) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / 4)), q = i => (a + (b - a) * i / n) * Math.PI / 180; for (let i = 0; i < n; i++) I.line(CX + RR * Math.cos(q(i)), CY + RR * Math.sin(q(i)), CX + RR * Math.cos(q(i + 1)), CY + RR * Math.sin(q(i + 1))); };
const ask = (list, next, show) => ctrl(opts(list.map(([t, ok, why, k]) => btn(t, () => { show?.(k); if (!ok) return bad(why); good('c', why); ctrl(); next(); })), true));

/* ---------- 拖曳：手指在木板上滑多少，工具就動多少。按鈕和方向鍵可以微調 ---------- */
// move(dx, dy, da)：移動幾公釐（da 是繞圓心幾度）；keys：[按鈕文字, 方向鍵, dx, dy, da]
function hold(move, keys, tip) {
  knob = { move, keys }; ctl.enabled = false; $('stage').classList.add('drag');
  ctrl(el('p', { className: 'tip', textContent: tip }), el('div', { className: 'nudge' }, ...keys.map(([t, , ...d]) => { let h = 0; const b = btn(t, () => { }), stop = () => clearInterval(h); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); stop(); knob?.move(...d); let n = 0; h = setInterval(() => { if (!knob || !b.isConnected) return stop(); if (n++ > 3) knob.move(...d); }, 80); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop; b.onclick = e => { if (!e.detail) knob?.move(...d); }; return b; })));
}
const drop = () => { knob = grab = null; ctl.enabled = true; $('stage').classList.remove('drag'); };
const XY = k => [['往左一點', 'ArrowLeft', -.5, 0, 0], ['往右一點', 'ArrowRight', .5, 0, 0], ['往上一點', 'ArrowUp', 0, .5, 0], ['往下一點', 'ArrowDown', 0, -.5, 0]].filter((_, i) => k == 'xy' || (k == 'x' ? i < 2 : i > 1));
const ray = new T.Raycaster(), flat = new T.Plane(V(0, 1, 0), -BT), hit = V(0, 0, 0), cv = R.domElement;
const where = e => { const r = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam); return ray.ray.intersectPlane(flat, hit) ? { x: hit.x / U + 75, y: 40 - hit.z / U } : null; };
cv.addEventListener('pointerdown', e => { if (knob && !grab) { grab = where(e); if (grab) { grab.id = e.pointerId; cv.setPointerCapture(e.pointerId); } } });
cv.addEventListener('pointermove', e => { if (!grab || grab.id != e.pointerId) return; const p = where(e); if (!p || !knob) return; const a = q => Math.atan2(q.y - CY, q.x - CX) * 180 / Math.PI; let da = a(p) - a(grab); da -= Math.round(da / 360) * 360; const id = grab.id, d = [p.x - grab.x, p.y - grab.y]; grab = { ...p, id }; knob.move(...d, da); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (grab?.id == e.pointerId) grab = null; });
addEventListener('keydown', e => { const k = knob?.keys.find(q => q[1] == e.key); if (k && !e.target.closest?.('dialog')) { e.preventDefault(); knob.move(...k.slice(2)); } });

/* 沿著尺畫一條線：from 到 to，axis 是方向 */
function stroke(axis, fixed, from, to, tip, next) {
  let v = from; const put1 = () => axis == 'x' ? m.pen(v, fixed) : m.pen(fixed, v); put1(); go();
  hold((dx, dy) => { const n = clamp(v + Math.max(0, axis == 'x' ? dx : dy), from, to); if (n == v) return; axis == 'x' ? I.line(v, fixed, n, fixed) : I.line(fixed, v, fixed, n); v = n; put1(); if (v >= to) { drop(); ctrl(); beep(880); next(); } }, axis == 'x' ? [['往右畫', 'ArrowRight', 3, 0, 0]] : [['往上畫', 'ArrowUp', 0, 3, 0]], tip);
}
/* 筆尖沿著尺滑到刻度上，再點一下 */
function mark(axis, fixed, start, goal, tip, next, done) {
  let v = start; const p = () => axis == 'x' ? [v, fixed] : [fixed, v], show = () => m.pen(...p()); show(); loupe(() => P(...p()), 22);
  hold((dx, dy) => { v = clamp(v + (axis == 'x' ? dx : dy), 1, 98); show(); }, XY(axis), tip);
  go('點下去', () => { if (!near(v, goal)) return bad(near(v, goal * 2) && goal == 25 ? '這裡是 50，是整個寬度。洞在正中間，要點在 2.5 公分。' : `筆尖在 ${mm(v)} 公釐，要點在 ${goal} 公釐，就是尺上的 ${goal / 10}。看放大鏡再調。`); v = goal; show(); drop(); (done || (() => I.dot(...p())))(); beep(880); next(); });
}

/* ---------- 基準：找直的邊 ---------- */
function datum() {
  put('back'); drawn(1); WHOLE(); go(); const E = { 上邊: [150, 80, Math.PI, 60, 76, 90, 40], 下邊: [0, 0, 0, 75, 2, 90, 40], 左邊: [0, 80, -Math.PI / 2, 2, 40, 60, 70], 右邊: [150, 0, Math.PI / 2, 147, 40, 60, 70] }, seen = new Set(), pick = new Set();
  stow('square', 'pencil', 'compass', 'awl'); m.part.plan.visible = m.part.eraser.visible = false;
  const tryEdge = k => { const [x, y, a, cx, cy, w, h] = E[k]; seen.add(k); m.setRuler(x, y, a, MAT + .1); TOP(cx, cy, w, h); draw(); if (seen.size == 4) go('都看過了', choose); };
  const draw = () => ctrl(opts(Object.keys(E).map(k => { const b = btn(k, () => tryEdge(k), seen.has(k) ? '看過了' : '用尺靠靠看'); if (seen.has(k)) b.classList.add('right'); return b; })));
  say('a', 'normal', '量尺寸要從直的邊開始量，這條邊叫基準邊。用直尺靠靠看每一邊，找找看有沒有縫隙。'); draw();
  const choose = () => { stow('ruler'); TOP(75, 40, 165, 105); say('c', 'normal', '選出兩條可以當基準的邊。要直，而且兩條要相鄰，等一下才能量長和寬。');
    const d = () => ctrl(opts(Object.keys(E).map(k => btn(k, () => { pick.has(k) ? pick.delete(k) : pick.add(k); d(); }, pick.has(k) ? '選了' : '', pick.has(k))))); d();
    go('就選這些', () => { const w = [...pick].find(k => k == '上邊' || k == '右邊'); if (w) { tryLook(w); return bad(`${w}彎彎的，直尺靠上去有縫隙。從這裡量，每個地方都會不一樣。`); } if (pick.size < 2) return bad('要選兩條。一條用來量長，一條用來量寬。'); angle(); }); };
  const tryLook = k => { const [x, y, a, cx, cy, w, h] = E[k]; m.setRuler(x, y, a, MAT + .1); TOP(cx, cy, w, h); };
  const angle = () => { stow('ruler'); ctrl(); go(); TOP(25, 20, 100, 70); good('c', '選對了！再用直角規確認這個角是直角。握柄靠緊下邊，尺身靠近左邊。'); m.setSquare(-14); anim(1.3, k => m.setSquare(lerp(-14, 0, k * k * (3 - 2 * k)))); go('沒有縫隙，是直角', () => { m.rest(); I.text('基準', 122, 5); I.text('基準', 5, 66, Math.PI / 2); TOP(75, 40, 165, 105); finish(1, 'a', '我在這兩邊寫上「基準」。後面每一個尺寸，都從這兩條邊量起。'); }); };
}

/* ---------- 量尺：對 0、眼睛位置、點三個點 ---------- */
function measure() {
  put('back'); drawn(2); stow('square', 'compass', 'awl'); m.part.plan.visible = false; let x = 5; const show = () => m.setRuler(x, 8); show(); stow('pencil'); TOP(20, 12, 74, 48); loupe(() => P(0, 8), 22);
  say('a', 'normal', '先量半圓的圓心，它離左邊 75 公釐。拖動直尺，讓 0 對齊木板的左邊。');
  hold(dx => { x = clamp(x + dx, -15, 25); show(); }, XY('x'), '在畫面上左右拖動直尺，再用按鈕微調。');
  go('對齊了', () => { if (near(x, 5)) return bad('你對齊的是尺的邊邊。看放大鏡，0 在更裡面一點的地方。'); if (!near(x, 0)) return bad(`0 還差 ${mm(Math.abs(x))} 公釐，再往${x > 0 ? '左' : '右'}一點。`); x = 0; show(); drop(); eye(); });
  const eye = () => { loupe(null); go(); m.pen(75, 8); TOP(75, 10, 50, 34); good('a', '0 對齊了！讀刻度的時候，眼睛要在哪裡？'); ask(EYE, () => go('開始點', one), k => k == 'T' ? TOP(75, 10, 50, 34) : look(P(75, 8), 1, .8, [k == 'L' ? -1 : 1, .55, .15])); };
  const one = () => { TOP(62, 12, 100, 60); say('a', 'focus', '圓心離左邊 75 公釐，尺上是 7.5 公分。把筆尖滑到 7.5，輕輕點一下。'); mark('x', 8, 45, 75, '左右拖動鉛筆。1 公分是 10 公釐。', two); };
  const two = () => { m.setRuler(8, 0, Math.PI / 2); TOP(34, 38, 100, 84); say('a', 'focus', '換量寬度。我把尺轉成直的，0 對齊下邊了。點在 50 公釐。', 'good'); mark('y', 8, 25, 50, '上下拖動鉛筆。50 公釐就是 5 公分。', three); };
  const three = () => { m.setRuler(70, 0, Math.PI / 2); TOP(62, 38, 100, 84); say('c', 'normal', '只有一個點畫不出直線。在右邊離遠一點的地方，再點一次 50。', 'good'); mark('y', 70, 30, 50, '兩個點離得越遠，畫出來的線越準。', () => { loupe(null); ctrl(); stow('ruler', 'pencil'); TOP(75, 40, 165, 105); finish(2, 'a', '三個點都點好了！圓心的位置一個點，寬度兩個點。下一關把它們連成線。'); }); };
}

/* ---------- 畫線：選筆、直角規、兩點連線、十字 ---------- */
function lines() {
  put('back'); drawn(3); stow('square', 'compass', 'awl', 'ruler', 'pencil'); m.part.plan.visible = false; TOP(118, 58, 62, 44); go(); say('a', 'normal', '要用什麼筆畫工作線？選一種，在木板角落試畫看看。'); const clean = () => { const k = m.pencil.visible; drawn(3); stow('square', 'compass', 'awl', 'ruler'); m.pencil.visible = k; m.part.plan.visible = false; };
  ask(PEN, () => go('擦掉試畫的線', sq), w => { clean(); for (let i = 0; i < (w == 1.7 ? 4 : 1); i++) I.line(98, 58 + i * .9 - (i % 2) * .4, 136, 58 + (i % 3) * 1.1, w == 1.7 ? 1.1 : w); });
  const sq = () => {
    clean(); let x = 58, snug = false, busy = false; const show = () => m.setSquare(x, snug ? 0 : 5, snug ? 0 : .1); show(); TOP(66, 24, 110, 76); loupe(() => P(75, 8), 22); say('c', 'normal', '畫垂直線要用直角規。先把握柄靠緊下邊，再左右移動，讓尺身的右側碰到 7.5 的點。');
    hold(dx => { x = clamp(x + dx, 30, 110); show(); }, XY('x'), '左右拖動直角規，再用按鈕微調。');
    const b = btn('把握柄靠緊基準邊', () => { snug = !snug; b.ariaPressed = snug; b.lastChild.textContent = snug ? '靠緊了' : '有縫隙，尺身是歪的'; show(); if (snug) good('c', '靠緊了，尺身現在和下邊垂直。再左右移動，讓尺身右側碰到 7.5 的點。'); }, '有縫隙，尺身是歪的', false); $('ctrl').prepend(b);
    go('位置對了', () => { if (!snug) return bad('握柄和木板中間有縫隙，尺身是歪的，畫出來就不垂直。先靠緊下邊。'); if (!near(x, 75)) return bad(`尺身離點還有 ${mm(Math.abs(x - 75))} 公釐，再往${x > 75 ? '左' : '右'}一點。`); x = 75; show(); drop(); loupe(null); good('a', '貼得剛剛好！手壓住直角規不要動，鉛筆靠著尺身往上畫，一次畫完。'); stroke('y', 75, 0, 55, '從下往上拖。手指可以離開再繼續。', con); });
  };
  const con = () => {
    stow('square', 'pencil'); let e = -8; const show = () => { const a = Math.atan(e / 62); m.setRuler(8 - 13 * Math.cos(a), 50 - 13 * Math.sin(a), a); }; show(); TOP(48, 42, 112, 70); loupe(() => P(70, 50), 22); say('a', 'normal', '接著連兩個 50 的點。左邊的點已經靠好了，上下移動，讓尺也碰到右邊的點。', 'good');
    hold((dx, dy) => { e = clamp(e + dy, -14, 10); show(); }, XY('y'), '上下拖動，尺會繞著左邊的點轉。');
    go('兩個點都碰到了', () => { if (!near(e, 0)) return bad(`右邊還差 ${mm(Math.abs(e))} 公釐，再往${e > 0 ? '下' : '上'}一點。尺沒有同時碰到兩個點，線就是斜的。`); e = 0; show(); drop(); loupe(null); good('a', '兩個點都碰到了。從左邊開始，往右畫過去。'); stroke('x', 50, 0, 78, '從左往右拖。畫超過一點點沒關係。', cross); });
  };
  const cross = () => { m.setRuler(75, 0, Math.PI / 2); TOP(66, 28, 96, 72); say('c', 'normal', '最後找圓心。它在垂直線上，離下邊 25 公釐，剛好是寬度的一半。', 'good'); mark('y', 75, 8, 25, '上下拖動鉛筆，點在 2.5 公分。', () => { loupe(null); ctrl(); stow('ruler', 'pencil'); TOP(75, 40, 165, 105); finish(3, 'a', '畫出十字了！兩條線交叉的地方就是圓心，也是等一下鑽洞的地方。'); }, () => I.line(70, 25, 80, 25)); };
}

/* ---------- 圓規 ---------- */
function circle() {
  put('back'); drawn(4); stow('square', 'pencil', 'awl', 'compass', 'ruler'); look(P(-45, 78), 2, 1.5, [0, 1, .02]); go(); say('a', 'normal', '吊牌右邊是半圓，吊牌的寬度是 50 公釐。圓規兩隻腳要打開多少？');
  ask(OPEN, () => go('打開圓規', open));
  const open = () => { let r = 40; m.part.plan.visible = false; m.setRuler(0, -30, 0, MAT); const show = () => { m.open(r); m.setCompass(0, -30, 0, MAT + .024); }; show(); TILT(28, -16, 84, 66); loupe(() => P(r, -30), 22, m.compass); say('a', 'focus', '針尖已經放在 0。移動筆尖那隻腳，打開到 25 公釐，就是 2.5 公分。放大鏡的紅點是筆尖。');
    hold(dx => { r = clamp(r + dx, 6, 60); show(); }, [['收小一點', 'ArrowLeft', -.5, 0, 0], ['打開一點', 'ArrowRight', .5, 0, 0]], '左右拖動，改變圓規的開口。'); go('調好了', () => { if (!near(r, 25)) return bad(near(r, 50, 2) ? '這是 50，是直徑。圓規要用半徑，再收小一半。' : `現在是 ${mm(r)} 公釐，要調到 25。看放大鏡裡的刻度。`); r = 25; show(); drop(); needle(); }); };
  const needle = () => { let x = 58, y = 36; stow('ruler'); const show = () => m.setCompass(x, y, -Math.PI / 2, BT); show(); TILT(70, 32, 100, 84); loupe(() => P(x, y), 18, m.compass); good('a', '25 公釐調好了，不要再碰到開口。把針尖移到十字的正中心。');
    hold((dx, dy) => { x = clamp(x + dx, 20, 120); y = clamp(y + dy, 2, 75); show(); }, XY('xy'), '拖動圓規，放大鏡的紅點是針尖。'); go('針尖放好了', () => { const d = Math.hypot(x - CX, y - CY); if (d > .8) return bad(`針尖離圓心還有 ${mm(d)} 公釐。圓心偏了，整個圓弧都會跟著偏。`); x = CX; y = CY; show(); drop(); turn(); }); };
  const turn = () => { let a = -92; loupe(null); TILT(76, 27, 96, 72); const show = () => m.setCompass(CX, CY, a * Math.PI / 180, BT); show(); go(); good('c', '針尖放對了。輕輕壓著針，捏住圓規最上面，轉過去畫出半圓。');
    hold((dx, dy, da) => { const n = clamp(a + clamp(da, 0, 40), -92, 92); if (n == a) return; arc(a, n); a = n; show(); if (a >= 92) { drop(); beep(880); ctrl(); stow('compass'); dimple(); } }, [['轉圓規', 'ArrowUp', 0, 0, 6]], '從下面開始，繞著圓心往上拖，順著右邊轉半圈。'); };
  const dimple = () => { TILT(75, 27, 80, 56); say('a', 'happy', '圓弧和直線接起來了！最後，圓心要鑽洞，鑽之前要先做什麼？', 'good'); ask(DIMPLE, () => { m.awl.visible = true; m.awl.rotation.set(0, 0, 0); anim(1, k => { m.awl.position.copy(P(CX, CY, .5 * (1 - k * k))); if (k == 1) I.dot(CX, CY, .9, '#5B4022'); }, () => { beep(300); later(() => { m.awl.visible = false; TOP(75, 40, 165, 105); finish(4, 'a', '工作線全部畫好了！直線、圓弧、圓心都在木板上，現在可以交給機器了。'); }, 900); }); }); };
}

/* ---------- 加工：廢料、順序、鋸線外、磨到線 ---------- */
function make() {
  put('back'); drawn(5); stow('square', 'compass', 'awl', 'ruler', 'pencil'); m.part.plan.visible = m.part.eraser.visible = false; TOP(75, 40, 165, 105); go(); let d = 0;
  const L = pin('裡面', () => P(42, 25), null), O = pin('外面', () => P(122, 52), null); for (const p of [L, O]) p.e.classList.add('flat');
  say('c', 'normal', '線畫好了，機器要怎麼看懂它？先在不要的那一邊打叉。要打在哪裡？'); ask(WASTE, () => { clearPins(); X(); go('下一步', order); });
  const X = () => { for (const [x, y] of [[122, 52], [35, 65]]) { I.line(x - 7, y - 6, x + 7, y + 6, .8); I.line(x - 7, y + 6, x + 7, y - 6, .8); } };
  const order = () => { go(); say('a', 'normal', '圓心要給鑽床，外形的線要給線鋸機，最後給砂帶圓盤機磨。要先做哪一個？'); ask(ORDER, () => go('用鑽床鑽洞', drill)); };
  const drill = () => { go(); TILT(75, 27, 90, 64); say('a', 'focus', '木板用虎鉗或夾具固定好，鑽頭對準小凹點，慢慢往下……'); m.drill.visible = true; anim(2.4, k => { const h = k < .45 ? lerp(.9, .02, k / .45) : lerp(.02, -.24, (k - .45) / .55); m.drill.position.copy(P(CX, CY, h)); m.drill.rotation.y -= .7; if (k > .45) m.spit(P(CX, CY, .03)); }, () => { m.whole(true); anim(.6, k => m.drill.position.copy(P(CX, CY, lerp(-.24, 1.1, k))), () => { m.drill.visible = false; good('a', '洞在正中心！再來鋸外形。'); go('換線鋸機', aim); }); }); };
  const aim = () => { m.whole(true); m.piece.visible = m.waste.visible = false; TOP(60, 34, 120, 84); loupe(() => P(40, 50), 14); say('c', 'normal', '紅色是鋸條會吃掉的地方，大約 1 公釐寬。它要走在哪裡？拖動滑桿，看放大鏡決定。');
    const read = el('small'), s = el('input', { type: 'range', min: -2, max: 4, step: .5, value: d, id: 'side', ariaLabel: '鋸條的位置' }), f = () => { d = +s.value; m.showKerf(d - .5, d + .5); read.textContent = d < -.5 ? '走在線的裡面' : d < .5 ? '走在線上面' : d == .5 ? '貼著線的外面' : `走在線外面，和線之間留 ${mm(d - .5)} 公釐`; };
    s.oninput = f; f(); ctrl(el('label', { className: 'sl' }, '鋸條的位置', s, read), el('p', { className: 'tip', textContent: '左邊是往裡面，右邊是往外面。' })); go('開始鋸', saw); };
  const saw = () => { go(); ctrl(); loupe(null); m.kerf.visible = false; TILT(62, 34, 130, 90); say('a', 'focus', '慢慢鋸，眼睛看著線……'); const q = pts(d), n = [0]; for (let i = 1; i < q.length; i++) n.push(n[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); let last = q[0], j = 1; const cutTo = p => { I.line(...last, ...p, 1, '#3A2A18'); last = p; }; m.blade.visible = true;
    anim(3.4, k => { const s = k * n.at(-1); while (j < q.length - 1 && n[j] < s) cutTo(q[j++]); const u = clamp((s - n[j - 1]) / (n[j] - n[j - 1] || 1), 0, 1), p = [lerp(q[j - 1][0], q[j][0], u), lerp(q[j - 1][1], q[j][1], u)]; cutTo(p); m.blade.position.copy(P(...p, .15 + Math.sin(k * 160) * .12)); m.blade.rotation.y = Math.atan2(q[j][1] - q[j - 1][1], q[j][0] - q[j - 1][0]); m.spit(P(...p, .03)); }, () => { m.blade.visible = false; drawn(5); X(); stow('square', 'compass', 'awl', 'ruler', 'pencil'); m.part.plan.visible = m.part.eraser.visible = false; m.split(d - .5, d + .5); const o = m.waste.position.clone(); anim(.8, k => m.waste.position.set(o.x + k * .5, o.y, o.z - k * .42)); judge(); }); };
  const judge = () => { const left = d - .5, again = () => go('換一塊木板，再鋸一次', aim); TOP(66, 34, 140, 100);
    if (left < 0) { crack(); bad(left <= -1 ? `鋸到裡面了。吊牌寬度只剩 ${mm(50 + left)} 公釐，木頭切掉就補不回來。` : '線被鋸條吃掉了，看不到要磨到哪裡，吊牌也變小了。鋸條要走在外面。'); return again(); }
    if (left < .5) { bad('剛好貼著線，手一抖就會鋸到裡面，也沒有留給砂紙磨的地方。再往外一點。'); return again(); }
    if (left > 1.5) { bad(`還留 ${mm(left)} 公釐，要磨很久，磨太久木頭也容易燒焦。留 1 公釐左右就好。`); return again(); }
    good('a', '線還完整留著，外面剩大約 1 公釐！剩下的這一點要怎麼處理？'); ask(SAND, () => go('磨到線', sand)); };
  const sand = () => { go(); m.waste.visible = false; say('a', 'focus', '磨一點，看一下，磨一點，再看一下……'); const q = pts(0), from = d - .5; let s = 0; TILT(55, 27, 120, 80); anim(2.6, k => { const p = q[Math.min(q.length - 1, Math.floor((k * 3 % 1) * q.length))]; m.spit(P(...p, .03)); const n = Math.floor(k * 5); if (n > s) { s = n; m.split(from * (1 - n / 5)); } }, () => { m.split(0); m.setRuler(0, -1, 0, MAT + .1); TOP(55, 20, 120, 80); finish(5, 'a', '剛好 100 公釐！線告訴你位置，機器只要先接近它，最後再磨到它。這就是工作線的用處。'); }); };
}

/* ---------- 每一格畫面 ---------- */
function tick(dt) { for (const a of [...anims]) { a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1) { anims = anims.filter(q => q != a); a.done?.(); } } }
function reset() { anims = []; drop(); drawn(5); }

run({
  name: NAME, model: '吊牌（100×50 公釐）', key: 'zzz-marking-1', scale: 1, unit: U, machine: m, stages, parts, quiz, play: [datum, measure, lines, circle, make], tick, reset, hum: () => 60,
  hello: '機器很會鋸，可是它不知道要鋸哪裡。線畫對了，才做得對！陪我在木板上畫一個吊牌，再照著線加工吧。',
  metAll: '工具都認識了！先看圖，再找基準邊，然後才開始量和畫。',
  onPart: id => { if (!id) return; drawn(id == 'board' ? 5 : 1); },
  front: [V(0, .55, -.65), 6.6, 3.7, [0, .8, 1]], launch: [V(0, .95, -1.2), 5.6, 4.2, [0, .4, 1]], whole: [V(0, .2, 0), 6.6, 4.2, [0, 1, .6]],
  test: { get knob() { return knob; }, get anims() { return anims; } }
});
