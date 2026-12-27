// 鑽床安全任務（Makita TB131）：題目文字和三個操作關卡。共用的部分在 core.js，機器模型在 drill.js。
import { T, Z, $, V, clamp, lerp, el, look, W, ctl, act, build, mood, put, say, ctrl, btn, opts, go, bad, good, pin, dropPin, hands, brush, later, finish, count, crack, run } from './core.js';
import { makeDrill, DX, TT, TIP, VT } from './drill.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '鑽床', stages = ['認識', '穿戴', '檢查', '鑽孔', '狀況', '收工', '小考'];
const parts = [
  ['chuck', '夾頭和鑽頭', '夾頭把鑽頭夾緊，一起高速轉。頭髮、袖子、手套碰到就會被捲進去。', [1.36, 1.18], [1, .1, .6]],
  ['handle', '進給把手', '往自己的方向拉，鑽頭就會往下；慢慢放開，它會回到上面。', [1.74, 1.49], [1, .25, -.5]],
  ['switch', '開關', '在你的左手邊。按「｜」開機，按「0」關機。先記住 0 在哪裡，緊急時才找得到。', [1.18, 0.99], [.3, .15, 1]],
  ['table', '工作台', '放木板的地方，可以上下移動，也可以傾斜。', [2.11, 1.49], [1, .55, .8]],
  ['lock', '工作台固定把手', '轉緊了工作台才不會往下掉或轉走，每次都要檢查。', [1.61, 1.24], [-.35, .15, -1]],
  ['vise', '虎鉗', '夾住木板，不讓它跟著鑽頭轉。沒有虎鉗，就用 C 型夾或 F 型夾，夾在工作台上，不能只用手壓。', [1.61, 1.24], [1, .6, .8]],
  ['cover', '皮帶蓋', '裡面有轉動的皮帶。開機的時候一定要蓋好。', [2.73, 1.61], [.5, .35, 1]],
  ['plug', '插頭', '換鑽頭、調整或清潔之前，一定先拔掉它。插的時候，接地線也要接好。', [2.11, 1.49], [.3, .6, 1]]
];
const wear = { goggles: ['護目鏡', '鑽屑會往外飛，護目鏡要戴上。一般眼鏡擋不住旁邊飛來的鑽屑。', true], gloves: ['棉手套', '手套碰到轉動的鑽頭，會把整隻手捲進去。用鑽床絕對不戴手套。', false], cape: ['披風', '寬鬆的東西會被鑽頭捲進去。披風、外套、圍巾都要先脫掉。', false], card: ['識別證和吊牌', '低頭看鑽頭的時候，吊繩會垂下去被捲住。先拿下來放好。', false] };
const self = ['長頭髮綁好、收好', '袖子捲高，不會垂下來', '項鍊、手環、吊繩拿掉', '護目鏡戴好'];
const HOLD = [
  ['vise', '用虎鉗夾緊木板', '對，木板夾在虎鉗裡，就不會跟著鑽頭轉。手離鑽頭遠一點，只碰把手。', true],
  ['hand', '左手壓住木板', '鑽頭一卡住，木板會像螺旋槳一樣轉起來，打到手。手的力氣擋不住。', false],
  ['near', '手指扶在鑽頭旁邊', '離鑽頭太近了！手和臉都不可以靠近轉動的鑽頭。', false],
  ['free', '放著就好，不用固定', '木板會被鑽頭帶著轉，甚至飛出去。一定要夾緊。', false]
];
const NOVISE = [
  ['左手用力壓住木板', 'hand', '不行！鑽頭一卡住，木板會像螺旋槳一樣轉起來。手的力氣擋不住。', false],
  ['用兩個 C 型夾或 F 型夾，夾在工作台上', 'ok', '對！C 型夾、F 型夾都可以。下面墊一塊木板，左右各夾一個，木板就不會轉，也不會鑽到工作台。', true],
  ['用膠帶黏在工作台上', 'tape', '膠帶黏不住，一轉就會被扯開。要用夾具。', false],
  ['請同學幫忙扶著', 'pal', '兩個人的手都會受傷。機器旁邊只能有操作的人。', false]
];
const TINY = [
  ['用手指捏著，小心鑽', '手指離鑽頭太近了，木塊一轉就會打到手。', false],
  ['先不要鑽，去問老師', '對！夾不住就不鑽。老師會幫你換大一點的木板，或找別的工具。', true],
  ['只用一個夾具夾住邊邊', '只夾一點點，木塊會歪掉、飛出去。夾不穩就不能鑽。', false]
];
const quiz = [
  ['教室沒有虎鉗，木板要怎麼固定？', ['用兩個 C 型夾或 F 型夾夾緊', '用手壓緊', '用膠帶黏住'], '夾在工作台上，木板才不會被鑽頭帶著轉。'],
  ['木塊太小，夾具也夾不住，怎麼辦？', ['先不鑽，去問老師', '用手指捏著鑽', '請同學扶著'], '夾不住就不能鑽，手指離鑽頭太近。'],
  ['用鑽床時，手上應該怎樣？', ['不戴手套', '戴棉手套', '只有左手戴手套'], '手套會被鑽頭捲進去，把手一起拉過去。'],
  ['開機之前，夾頭鑰匙應該在哪裡？', ['拿下來放好', '插在夾頭上比較方便', '掛在鑽頭上'], '忘了拿下來，一開機鑰匙就會飛出去。'],
  ['木板要怎麼固定？', ['用虎鉗或夾具夾緊', '用手壓住', '請同學幫忙扶著'], '鑽頭卡住時木板會被帶著轉，手壓不住。'],
  ['插上插頭以前，要先看什麼？', ['開關在 0，是關著的', '鑽頭有沒有在轉', '同學有沒有在看'], '開關開著就插電，機器會突然動起來。'],
  ['換鑽頭以前，要先做什麼？', ['關開關，拔插頭', '只要關開關', '戴上手套'], '只關開關還可能被誤碰，拔掉插頭才安全。'],
  ['拉把手的時候，應該怎麼拉？', ['慢慢拉，不硬壓', '用全身的力氣壓', '越快越好'], '硬壓不會比較快，鑽頭還可能卡住或斷掉。'],
  ['孔裡塞滿鑽屑的時候，怎麼辦？', ['把鑽頭抬起來退鑽屑', '更用力往下壓', '用手去挖'], '抬起來讓鑽屑跑出來，再繼續鑽。'],
  ['木板突然跟著鑽頭轉，先做什麼？', ['手離開，關掉開關', '伸手抓住木板', '繼續往下鑽'], '轉動的木板會打傷手，先關機。'],
  ['剛鑽完，可以馬上摸鑽頭嗎？', ['不行，鑽頭很燙', '可以，已經停了', '可以，輕輕摸就好'], '剛用完的鑽頭和鑽屑溫度很高，會燙傷。'],
  ['機器轉著，想離開一下，怎麼辦？', ['關機，等停了再離開', '很快回來就不用關', '請同學看著'], '機器轉動時，操作的人不能離開。'],
  ['機器有奇怪的聲音，怎麼辦？', ['馬上關機，告訴老師', '先鑽完再說', '拍一拍機器'], '有異常還繼續用，可能會受傷。']
];

/* ---------- 木板、鑽屑 ---------- */
const m = makeDrill(), s = m.st, WT = .3, GAP = TIP - (TT + VT + WT), WY = TT + VT + WT;
const work = new T.Group(); work.position.set(DX, TT + VT, 0); m.root.add(work);
const cv = document.createElement('canvas'); cv.width = 900; cv.height = 600; const g2 = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
const drawTop = r => { const g = g2; g.fillStyle = '#E9C48F'; g.fillRect(0, 0, 900, 600); g.strokeStyle = '#D2A468'; g.globalAlpha = .45; for (let i = 0; i < 20; i++) { g.lineWidth = 2 + i % 3 * 2; g.beginPath(); for (let x = 0; x <= 900; x += 30) g.lineTo(x, i * 32 + Math.sin(x / 170 + i) * 9); g.stroke(); } g.globalAlpha = 1; g.strokeStyle = '#24282E'; g.lineWidth = 6; g.beginPath(); g.moveTo(385, 300); g.lineTo(515, 300); g.moveTo(450, 235); g.lineTo(450, 365); g.stroke(); if (r) { g.fillStyle = '#4A2A10'; g.beginPath(); g.arc(450, 300, r, 0, 7); g.fill(); } tex.needsUpdate = true; };
{ const side = Z.mat('#D9AE76', { roughness: .8, clearcoat: 0 }), top = Z.mat('#ffffff', { map: tex, roughness: .8, clearcoat: 0 }), p = new T.Mesh(new T.BoxGeometry(1.2, WT, .8), [side, side, top, side, side, side]); p.position.y = WT / 2; p.castShadow = p.receiveShadow = true; work.add(p); }
// 沒有虎鉗時用的：墊板、長木板、兩個夾具、一塊太小的木塊
const flatG = new T.Group(), longW = new T.Group(), clampG = new T.Group(), BK = .2, tiny = new T.Mesh(new T.BoxGeometry(.3, .26, .3), Z.mat('#D9AE76', { roughness: .8, clearcoat: 0 })); let holeD = null; { const dk = Z.mat('#B98A55', { roughness: .9, clearcoat: 0 }), lt = Z.mat('#E9C48F', { roughness: .8, clearcoat: 0 }), st = Z.mat('#8D949D', { roughness: .3, metalness: .8 }), add = (g, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(flatG, new T.BoxGeometry(1.1, BK, 1.5), dk, 0, BK / 2, 0); add(longW, new T.BoxGeometry(.8, WT, 1.7), lt, 0, WT / 2, 0); for (const [w, d] of [[.26, .014], [.014, .26]]) add(longW, new T.BoxGeometry(w, .004, d), Z.mats.D, 0, WT + .002, 0).castShadow = false; holeD = add(longW, new T.CylinderGeometry(.055, .055, .006, 24), Z.mat('#4A2A10', { roughness: 1, clearcoat: 0 }), 0, WT + .004, 0); longW.position.y = BK; flatG.add(longW, clampG);
  for (const q of [-1, 1]) { const y = BK + WT; add(clampG, new T.BoxGeometry(.16, .1, .5), Z.mats.O, .22, y + .14, q * .82); add(clampG, new T.BoxGeometry(.16, y + .62, .1), Z.mats.O, .22, y / 2 - .12, q * 1.03); add(clampG, new T.BoxGeometry(.16, .1, .5), Z.mats.O, .22, -.42, q * .82); add(clampG, new T.CylinderGeometry(.1, .1, .09, 20), st, .22, y + .045, q * .66); add(clampG, new T.CylinderGeometry(.04, .04, .5, 14), st, .22, -.42, q * .66); add(clampG, new T.CylinderGeometry(.09, .09, .06, 20), st, .22, -.19, q * .66); add(clampG, new T.CylinderGeometry(.025, .025, .34, 10), st, .22, -.62, q * .66).rotation.x = Math.PI / 2; }
  flatG.position.set(DX, TT, 0); flatG.visible = false; tiny.position.set(DX, TT + .131, 0); tiny.castShadow = true; tiny.visible = false; m.root.add(flatG, tiny); }
const N = 90, chip = new T.BoxGeometry(.05, .02, .03), chipM = Z.mat('#D8A765', { roughness: 1, clearcoat: 0 }), dust = new T.InstancedMesh(chip, chipM, N), DP = Array.from({ length: N }, () => ({ l: 0, x: 0, y: -9, z: 0, a: 0, vx: 0, vy: 0, vz: 0 })); dust.frustumCulled = false; m.root.add(dust); let di = 0;
let spitY = WY; const spit = () => { const p = DP[di = (di + 1) % N], a = Math.random() * 6.3, v = .3 + Math.random() * .8; Object.assign(p, { l: 1, x: DX, y: spitY + .03, z: 0, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: .5 + Math.random() * .8, a: Math.random() * 6 }); };
const pileC = [[.85, .4, TT], [.2, -.35, TT], [1.2, .45, .45], [1.15, -.5, .45]], piles = pileC.map(([x, z, y]) => { const g = new T.Group(); for (let i = 0; i < 24; i++) { const a = Math.random() * 6.3, r = Math.random() ** .7 * .24, c = new T.Mesh(chip, chipM); c.scale.setScalar(1.1 + Math.random() * .7); c.position.set(Math.cos(a) * r, .02 + Math.max(0, .1 - r * .4) * Math.random(), Math.sin(a) * r); c.rotation.set(Math.random(), a, Math.random()); g.add(c); } g.position.set(x, y + .01, z); g.visible = false; m.root.add(g); return g; });
let sweep = null, mode = '', pad = 0, cut = null, hp = 'vise', spinB = 0, fly = null;
const hv = [[DX, TT + .28, 1.42]];
const newCut = () => { cut = { d: 0, p: 0, load: 0, jam: 0 }; drawTop(0); s.qT = 0; };

/* 常用鏡頭 */
const CHUCK = () => look(W(V(DX, 2.75, 0)), 1.25, 1.15, [1, .12, .55]), PLUG = () => look(W(m.pos.plug()), 1.9, 1.4, [.3, .6, 1]), WHOLE = () => look(V(0, 1.45, .3), 3.6, 3.2, [.75, .22, 1]), OPER = () => look(W(V(DX + .1, 3.1, .05)), 2.0, 2.05, [1, .32, .1]), SW = () => look(W(m.pos.switch()), 1.2, 1.1, [.35, .15, 1]);

/* ---------- 檢查 ---------- */
function check() {
  put('back'); Object.assign(s, { plugT: 0, plug: 0, run: true, key: true, lidT: 1, lockT: 1, jawT: 1 }); newCut(); WHOLE();
  const live = () => { if (s.plugT) { bad('插頭插著！這時候手不能去碰夾頭和皮帶。先拔掉插頭。'); PLUG(); return true; } };
  const T1 = (f, cam) => () => { if (live()) return; f(); cam(); draw(); };
  const VISE = () => look(W(V(DX, TT + .3, .2)), 1.7, 1.3, [1, .75, .6]), LOCK = () => look(W(V(-.4, 1.25, -.3)), 1.7, 1.4, [-.35, .15, -1]), COVER = () => look(W(V(-.4, 5, 0)), 2.7, 1.9, [.6, .5, 1]);
  const draw = () => ctrl(opts([
    btn('插頭', () => { if (s.plugT) { s.plugT = 0; PLUG(); return draw(); } s.plugT = 1; PLUG(); draw(); if (s.run) later(() => { bad('哇！機器突然動起來了！開關一直是開著的。插電以前，一定要先看開關是不是在 0。'); s.plugT = 0; SW(); draw(); }, 900); }, s.plugT ? '插著' : '沒有插', !!s.plugT),
    btn('皮帶蓋', T1(() => { s.lidT = s.lidT ? 0 : 1; }, COVER), s.lidT ? '打開的' : '蓋好了', !s.lidT),
    btn('夾頭鑰匙', T1(() => { s.key = !s.key; }, CHUCK), s.key ? '插在夾頭上' : '拿下來放好', !s.key),
    btn('虎鉗', T1(() => { s.jawT = s.jawT ? 0 : 1; }, VISE), s.jawT ? '沒有夾到木板' : '夾緊木板', !s.jawT),
    btn('工作台固定把手', T1(() => { s.lockT = s.lockT ? 0 : 1; }, LOCK), s.lockT ? '鬆的' : '轉緊了', !s.lockT),
    btn('開關', () => { if (live()) return; s.run = !s.run; SW(); draw(); }, s.run ? '按在 ｜' : '按在 0', !s.run)
  ]));
  draw(); say('c', 'normal', '上一個人走得很急，這台鑽床有好幾個地方不對。全部調好、插上電，再按「檢查完成」。');
  go('檢查完成', () => {
    if (s.plugT && s.run) return;
    if (s.key) { CHUCK(); return bad('夾頭上還插著鑰匙，一開機它就會飛出來打到人。先拿下來。'); }
    if (s.lidT) { COVER(); return bad('皮帶蓋還開著，手指或頭髮會被皮帶捲進去。蓋好才能開機。'); }
    if (s.jawT) { VISE(); return bad('虎鉗沒有夾到木板，木板會被鑽頭帶著轉。把它夾緊。'); }
    if (s.lockT) { LOCK(); return bad('工作台的把手是鬆的，一壓就會往下掉。把它轉緊。'); }
    if (s.run) { SW(); return bad('開關還按在 ｜，一插電就會動。先按到 0。'); }
    if (!s.plugT) { PLUG(); return say('c', 'happy', '機器都調好了，開關也在 0。現在可以插上插頭了。', 'good'); }
    WHOLE(); finish(2, 'a', '都對了！鑰匙拿下來、蓋子蓋好、木板夾緊、工作台鎖緊，開關在 0 才插電。');
  });
}

/* ---------- 鑽孔 ---------- */
function drillStage() {
  put('back'); newCut(); hands.visible = true; hp = 'vise'; OPER();
  say('a', 'wow', '我要在十字記號上鑽一個孔。木板要怎麼固定？'); go();
  ctrl(opts(HOLD.map(([id, n, t, ok]) => btn(n, () => { hp = id; s.jawT = ok ? 0 : 1; spinB = 0; work.rotation.y = 0; if (!ok) { if (id != 'near') spinB = 1.1; return bad(t); } good('c', t); ctrl(); go('倒數開機', () => { go(); say('c', 'focus', '右手握把手，臉不要靠近。等鑽頭轉穩了才往下拉。'); count(() => { s.run = true; later(ready, 1200); }); }); })), true));
}
function ready() {
  mode = 'cut'; pad = 0; ctl.enabled = false; say('a', 'focus', '圓鈕往下拉，鑽頭就會下去；放開會自己回來。鑽一段就放開，讓鑽屑跑出來。');
  const p = el('div', { id: 'pad', tabIndex: 0, ariaLabel: '拉把手。鍵盤用向下鍵：按住往下鑽，放開會抬起來' }, el('span', { textContent: '往下拉', style: 'top:auto;bottom:6px' }), el('i', { style: 'top:8px' })); p.setAttribute('role', 'application');
  ctrl(el('div', { className: 'cut' }, el('div', {}, el('div', { className: 'meter' }, '鑽頭壓力', el('div', {}, el('i', { id: 'mS' }))), el('div', { className: 'meter' }, '鑽孔深度', el('div', { className: 'p' }, el('i', { id: 'mP' }))), el('p', { id: 'hint', textContent: '也可以按住鍵盤的向下鍵', style: 'font-size:15px;color:var(--gray)' })), p));
  const set = e => { const r = p.getBoundingClientRect(); pad = clamp(((e.clientY - r.top) / r.height - .2) / .6, 0, 1); };
  p.onpointerdown = e => { p.setPointerCapture(e.pointerId); set(e); }; p.onpointermove = e => { if (p.hasPointerCapture(e.pointerId)) set(e); }; p.onpointerup = p.onpointercancel = () => { pad = 0; }; go();
}
const keys = new Set();
addEventListener('keydown', e => { if (mode == 'cut' && e.key == 'ArrowDown') { keys.add(e.key); e.preventDefault(); } }); addEventListener('keyup', e => keys.delete(e.key)); addEventListener('blur', () => keys.clear());
function input() { let y = keys.has('ArrowDown') ? .55 : pad; for (const g of navigator.getGamepads?.() || []) if (g && g.axes[1] > .12) y = g.axes[1]; return y; }
function stepCut(dt) {
  const c = cut, y = input(), DEEP = WT + .04; c.p = lerp(c.p, y, 1 - Math.exp(-dt * 8)); const inWood = s.qT >= GAP + c.d - .004;
  // 沒碰到木頭時走得快；碰到後照壓力慢慢進。鑽屑會越積越多，抬到木板上面才會清掉
  if (y < .05) s.qT = Math.max(0, s.qT - dt * .9); else if (!inWood) s.qT = Math.min(GAP + c.d, s.qT + c.p * dt * .8);
  else { const v = c.p * .045 * dt * (c.jam > .5 ? .6 : 1); c.d += v; s.qT = GAP + c.d; c.jam += v * 3.6; if (Math.random() < c.p) spit(); drawHole(); }
  if (s.qT < GAP * .9 && c.jam) { for (let i = 0; i < Math.min(14, c.jam * 26); i++) spit(); c.jam = 0; }
  c.load = lerp(c.load, inWood && y >= .05 ? 1.3 * c.p ** 2 + c.jam : 0, 1 - Math.exp(-dt * 1.6));
  const a = $('mS'); if (a) { a.style.width = clamp(c.load * 100, 0, 100) + '%'; a.className = c.load > .7 ? 'hot' : ''; $('mP').style.width = clamp(c.d / DEEP * 100, 0, 100) + '%'; const h = $('hint'), t = c.load > .7 ? (c.p > .7 ? '太用力了，輕一點！' : '鑽屑塞住了，放開抬起來！') : c.jam > .35 ? '鑽屑變多了，快放開退一下' : inWood && y > .05 ? '很穩，保持這樣' : ''; if (t && h.textContent != t) h.textContent = t; document.querySelector('#pad i').style.transform = `translateY(${y * 78}px)`; }
  if (c.load > 1) { mode = ''; s.run = false; ctl.enabled = true; crack(); ctrl(); bad(c.p > .7 ? '嘎！壓太用力，鑽頭卡住了。輕輕拉，讓鑽頭自己吃進去。' : '嘎！鑽屑塞滿了孔，鑽頭卡住了。鑽一段就要放開，讓鑽屑跑出來。'); go('換一塊木板再試', () => { newCut(); s.run = true; ready(); }); }
  else if (c.d >= DEEP) { mode = ''; s.qT = 0; s.run = false; pad = 0; ctl.enabled = true; hands.visible = false; good('a', '鑽穿了！先抬起來再關機，等鑽頭停了才拿木板。剛用完的鑽頭很燙，不要摸。'); ctrl(); go('如果沒有虎鉗呢？', noVise); }
}
/* 沒有虎鉗：夾具夾在工作台上；太小就不鑽 */
const pick = (list, f) => ctrl(opts(list.map(q => btn(q[0], () => f(q))), true));
function noVise() {
  mode = ''; s.run = false; s.qT = 0; m.vise.visible = work.visible = false; flatG.visible = true; clampG.visible = holeD.visible = false; longW.rotation.y = 0; hands.visible = false; spitY = TT + BK + WT; const TBL = () => look(W(V(DX, TT + .35, 0)), 1.7, 1.45, [1, .62, .5]); TBL(); go();
  say('a', 'wow', '虎鉗被別班借走了！我只有一塊木板，要怎麼固定才能鑽？');
  pick(NOVISE, ([, id, t, ok]) => { longW.rotation.y = 0; hands.visible = id == 'hand'; hp = 'flat'; clampG.visible = ok; if (!ok) { spinB = 1.1; return bad(t); } spinB = 0; good('c', t); ctrl(); go('倒數開機', () => { go(); say('c', 'focus', '夾具離夾頭遠遠的，不會撞到。臉不要靠近，要開機了。'); count(() => { s.run = true; later(() => { mode = 'auto'; autoT = 0; say('a', 'focus', '兩個夾具都夾緊了，木板動都不動。慢慢往下拉……'); }, 1200); }); }); });
}
function small() {
  flatG.visible = false; tiny.visible = true; look(W(V(DX, TT + .3, 0)), 1.3, 1.1, [1, .55, .45]); go(); say('a', 'normal', '還有這塊小木頭，太小了，夾具夾不住。怎麼辦？');
  pick(TINY, ([, t, ok]) => { if (!ok) return bad(t); finish(3, 'c', t + '記住：虎鉗、夾具都夾不住，就不要鑽。'); });
}
let autoT = 0;
let holeOn = 0; const drawHole = () => { if (cut.d > .01 && !holeOn) { holeOn = 1; drawTop(40); } };

/* ---------- 狀況 ---------- */
function trouble() {
  put('back'); newCut(); cut.d = .15; drawTop(40); holeOn = 1; Object.assign(s, { run: true, rpm: 1, qT: GAP + .15 }); hands.visible = true; hp = 'vise'; OPER(); go(); ctrl(); say('a', 'focus', '鑽得很順，快要穿過去了……');
  let off = false, un = false; const moving = () => s.rpm > 0;
  const draw = () => ctrl(opts([
    btn('伸手抓住木板', () => bad(!off ? '不可以！轉動的木板會打傷手。手先離開，關掉開關。' : moving() ? '還在轉，等它完全不動。' : !un ? '還沒拔插頭，開關被碰到就會再轉起來。' : '木板還卡在鑽頭上，先不要硬拔。先告訴老師。')),
    btn('告訴老師', () => { if (!un) return bad(!off ? '要告訴老師，但先把機器關掉，不能讓它自己轉。' : moving() ? '等鑽頭完全停下來，再離開機器。' : '先拔掉插頭，再去找老師。'); OPER(); finish(4, 'c', '順序完全正確：關開關、等它停、拔插頭、告訴老師。卡住的木板由老師帶著拿。'); }),
    btn('拔掉插頭', () => { if (un) return; if (!off) return bad('先按機器左邊的開關，那個最快。'); if (moving()) return bad('鑽頭還在轉，先看著它完全停下來，再去拔插頭。'); un = true; s.plugT = 0; PLUG(); good('a', '插頭拔掉了，現在不會突然轉起來。最後呢？'); draw(); later(OPER, 1500); }, un ? '已拔掉' : '', un),
    btn('關掉開關', () => { if (off) return; off = true; s.run = false; SW(); good('a', '按到 0 了！可是木板還在轉，先看著它停。', 'focus'); draw(); later(OPER, 1300); }, off ? '已關' : '', off)
  ]));
  later(() => { mode = 'whirl'; s.jawT = 1; m.vise.visible = false; hands.visible = false; crack(); mood('a', 'fail'); say('a', 'fail', '啊！虎鉗鬆掉了，木板跟著鑽頭一起轉！我該先做什麼？', 'bad'); draw(); look(W(V(DX, 2.5, 0)), 1.9, 1.6, [1, .5, .5]); }, 2200);
}

/* ---------- 收工 ---------- */
function tidy() {
  put('back'); Object.assign(s, { run: true, rpm: 1, qT: 0 }); m.vise.visible = work.visible = false; piles.forEach(p => { p.visible = true; p.scale.setScalar(1); }); const TV = () => look(W(V(.7, 1.15, 0)), 2.2, 1.7, [1, .85, .45]); TV(); let off = false, un = false, left = 4;
  say('a', 'normal', '孔鑽好了，木板和虎鉗也收走了。機器上都是鑽屑，要怎麼收才安全？'); go();
  const draw = () => ctrl(opts([
    btn('用手撥掉鑽屑', () => bad(off && un ? '鑽屑又尖又燙，會刺到或燙到手。用刷子。' : '機器還沒關好，手不能靠近鑽頭！')),
    btn('用嘴吹乾淨', () => bad('低頭吹會讓臉靠近鑽頭，鑽屑還會飛進眼睛。用刷子。')),
    btn('用刷子掃', () => { if (!off) return bad('機器還在轉，刷毛會被捲進去。先關開關。'); if (!un) return bad('還沒拔插頭。清潔的時候也要先拔插頭。'); TV(); brush.visible = true; brush.position.set(1.6, TT, 0); ctrl(); good('c', '對。點「掃」，把四堆鑽屑掃乾淨。'); pileC.forEach(([x, z, y], i) => { const p = pin('掃', () => W(V(x, y + .1, z)), () => { if (sweep) return; dropPin(p); sweep = { i, t: 0 }; if (!--left) later(() => { brush.visible = false; WHOLE(); finish(5, 'a', '收好了！關機、拔插頭、用刷子清，下一個人來就能安心用。'); }, 1000); }); }); }),
    btn('拔掉插頭', () => { if (un) return; if (!off) return bad('先關開關再拔插頭。不然下次一插電，機器就會自己動。'); if (s.rpm > 0) return bad('鑽頭還沒停，等它完全不動再拔插頭。'); un = true; s.plugT = 0; PLUG(); say('a', 'happy', '插頭拔掉了。'); draw(); later(TV, 1300); }, un ? '已拔掉' : '', un),
    btn('關掉開關', () => { if (off) return; off = true; s.run = false; say('a', 'happy', '按到 0 了，等鑽頭慢慢停下來。'); draw(); }, off ? '已關' : '', off)
  ]));
  draw();
}

/* ---------- 手 ----------
   左手：虎鉗握把（對的做法），或壓木板、靠近鑽頭（錯的示範）；右手一直握著進給把手 */
const LEFT_HAND = { vise: [DX, TT + .28, 1.42], hand: [DX + .5, WY + .08, .42], near: [DX + .74, WY + .08, .02], flat: [DX + .4, TT + BK + WT + .08, .55] }, HB = new T.Matrix4(), HU = V(0, 0, 0), HN = V(0, 0, 0);
function poseHands(e) {
  const [L, Rh] = hands.children, tg = LEFT_HAND[hp], k = m.knob(), a = m.part.handle.rotation.z; L.visible = !!tg;
  if (tg) { for (let j = 0; j < 3; j++) hv[0][j] = lerp(hv[0][j], tg[j], e); L.pose(hp == 'vise' ? 'grip' : 'flat').rotation.set(0, 0, hp == 'vise' ? Math.PI + .9 : 0); L.position.set(...hv[0]); L.aim(hp == 'vise' ? V(.88, .3, .4) : V(.55, .42, .75)); }
  HU.set(Math.cos(a), Math.sin(a), 0); HN.set(-HU.y, HU.x, 0); Rh.pose('grip').quaternion.setFromRotationMatrix(HB.makeBasis(V(0, 0, -1), HN, HU)); Rh.rotateZ(.85); Rh.position.set(k.x, k.y, k.z); Rh.aim(V(.82, HU.y * .25, -.5));
}

/* ---------- 每一格畫面 ---------- */
const M4 = new T.Matrix4(), Q4 = new T.Quaternion(), E4 = new T.Euler(), P3 = V(0, 0, 0), ONE = V(1, 1, 1);
function tick(dt, clock) {
  if (mode == 'cut') stepCut(dt);
  if (mode == 'auto') { autoT += dt; const top = TIP - spitY, t = autoT; s.qT = t < 1 ? top * t : t < 4 ? top + (t - 1) / 3 * (WT + .01) : 0; if (t > 1 && t < 4) { holeD.visible = true; if (Math.random() < .6) spit(); } if (t > 4.6) { mode = ''; s.run = false; good('a', '沒有虎鉗也能安全鑽好！關機，等鑽頭停了再鬆開夾具。'); go('如果木塊太小呢？', small); } }
  if (mode == 'whirl') work.rotation.y -= dt * 13 * s.rpm; else if (spinB > 0) { spinB -= dt; (flatG.visible ? longW : work).rotation.y = spinB > 0 ? -(1.1 - spinB) * 14 : 0; }
  if (hands.visible) poseHands(1 - Math.exp(-dt * 12));
  DP.forEach((p, i) => { if (p.l > 0) { p.l -= dt * .7; p.x += p.vx * dt; p.z += p.vz * dt; p.vy -= dt * 5; p.y += p.vy * dt; if (p.y < spitY + .02 && Math.abs(p.x - DX) < .6 && Math.abs(p.z) < .4) { p.y = spitY + .02; p.vx *= .8; p.vz *= .8; p.vy = 0; } } M4.compose(P3.set(p.x, p.l > 0 ? p.y : -9, p.z), Q4.setFromEuler(E4.set(p.a, p.a * 2, 0)), ONE); dust.setMatrixAt(i, M4); }); dust.instanceMatrix.needsUpdate = true;
  if (sweep) { sweep.t += dt / .85; const [x, z, y] = pileC[sweep.i], k = sweep.t, d = Math.sign(z); brush.position.set(x + .25 - Math.sin(k * Math.PI * 3) * .15, y + .02, z + k * .4 * d - .15 * d); const p = piles[sweep.i]; p.scale.setScalar(Math.max(.01, 1 - k)); p.position.z = z + k * .4 * d; if (k >= 1) { p.visible = false; p.position.z = z; sweep = null; } }
}
function reset() { mode = ''; sweep = null; pad = 0; spinB = 0; holeOn = 0; keys.clear(); piles.forEach(p => { p.visible = false; }); work.visible = m.vise.visible = true; flatG.visible = tiny.visible = false; spitY = WY; autoT = 0; work.rotation.y = 0; brush.scale.setScalar(.75); Object.assign(s, { run: false, plugT: 1, qT: 0, key: false, lidT: 0, lockT: 0, jawT: 0 }); newCut(); }

run({
  name: NAME, model: 'Makita TB131', key: 'zzz-drill-1', scale: .5, machine: m, stages, parts, wear, self, quiz, play: [check, drillStage, trouble, tidy], tick, reset, hum: r => 50 + r * 60,
  hello: '這次換鑽床！它轉得很快，會把東西捲進去。陪我過完七關，再站到機器前面吧！',
  metAll: '八個零件都認識了！最重要的是開關的 0 在左邊，還有手和頭髮都要離鑽頭遠一點。',
  onPart: id => { s.qT = id == 'handle' ? .4 : 0; s.lidT = id == 'cover' ? 1 : 0; },
  front: [V(0, 1.3, 1), 4.9, 3.6, [.1, .22, 1]], launch: [V(0, 1.5, 1), 4.9, 4.2, [.1, .2, 1]], whole: [V(0, 1.45, .3), 3.6, 3.2, [.75, .22, 1]],
  test: { get cut() { return cut; }, get mode() { return mode; }, set pad(v) { pad = v; } }
});
