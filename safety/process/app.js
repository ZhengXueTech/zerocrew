// 「認識加工」任務：題目文字和操作關卡。共用的部分在 core.js，模型在 tools.js，放大看在 lens.js，原理小卡在 why.js。
import { $, V, T, clamp, lerp, el, cam, R, look, ctl, act, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, later, finish, beep, crack, run, reduce } from './core.js';
import { makeTools, TY, LINE, CUTX, UP } from './tools.js';
import { CUTS, cut as lens, endOf, seam } from './lens.js';
import { why } from './why.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '認識加工', stages = ['看懂加工', '比一比', '割', '鋸和磨', '選方法', '做作品', '小考'];
// [代號, 名稱, 說明, 取景大小, 鏡頭方向, 小卡]
const parts = [
  ['scis', '剪', '剪刀有兩片刀口。適合紙、薄片和細電線，太厚的會剪不動。', [2, 2.3], [.1, 1, .75], 'gap'],
  ['knife', '割', '美工刀只有一片薄薄的刀刃。適合紙板和珍珠板，要分幾次割開。', [2, 2.5], [.1, 1, .7], 'edge'],
  ['saw', '鋸', '鋸子有很多小齒。適合木板、木條和管子，會有木屑，也會留下一條縫。', [2.2, 2.9], [.1, 1, .7], 'seam'],
  ['drill', '鑽', '鑽頭一邊轉一邊往下，做出圓圓的洞。要裝在手電鑽或鑽床上用。', [2, 2.4], [.2, .45, 1]],
  ['sand', '磨', '砂紙和銼刀可以磨掉一點點材料，讓邊邊變平、變光滑。', [2, 2.3], [.1, .8, 1]],
  ['stock', '材料', '從左到右是紙、厚紙板和三塊木板。看看切開的地方，哪幾個旁邊有木屑？', [6, 1.9], [0, .8, 1], 'flute']
];
const PARTKEY = ['scis', 'knife', 'saw', 'drill', 'sand'];
/* 比一比：[代號, 名稱, 材料, 做完的長度（公釐）, 有沒有屑, 結果] */
const TRY = [
  ['scis', '剪', '一條紙', 300, '幾乎沒有', '兩段拼回去，還是 30.0 公分。沒有東西不見。'],
  ['knife', '割', '一條厚紙板', 300, '幾乎沒有', '兩段拼回去，還是 30.0 公分。只是被刀刃擠開。'],
  ['saw', '鋸', '一條木板', 299, '有木屑', '兩段拼回去，只剩 29.9 公分，少了 1 公釐！'],
  ['drill', '鑽', '一條木板', 300, '有木屑', '長度沒有變，可是多了一個洞。洞裡的木頭都變成木屑。'],
  ['sand', '磨', '木板粗粗的邊', 299.5, '有木粉', '邊邊變平了，也短了一點點，大約半公釐。']
];
const GONE = [
  ['量錯了，再量一次就會是 30 公分', '', '再量還是一樣。看看桌上多了什麼？'],
  ['被鋸齒刮掉，變成木屑了', 'ok', '對！木頭變成木屑，留下一條縫。所以用鋸子，要先把這條縫算進去。'],
  ['木板縮起來了', '', '木頭不會因為鋸一下就縮短。看看桌上多了什麼？']
];
const PRESS = [
  ['壓在刀子要經過的線上', '', '刀子會往這邊割過來！手不可以放在刀子前進的路上。', [.5, .6]],
  ['手指超出尺的邊緣', '', '手指超出去，刀子貼著尺割的時候，會削到手指。', [.24, .25]],
  ['壓在尺的中間，手指不超出邊緣', 'ok', '對，尺壓得穩，手指也離刀子遠遠的。', [-.2, 0]]
];
const PASS = [
  ['直接放在桌上，等一下還要用', '', '刀片還露在外面，拿東西的時候就會割到手。', 'desk'],
  ['刀片朝著同學遞過去', '', '刀尖對著人！要先收刀片，放在桌上，再讓同學自己拿。', 'give'],
  ['先把刀片收進去，再放到桌上', 'ok', '對！只要刀子離開手，刀片就要先收進去。', 'in']
];
const TRIM = [
  ['再用鋸子鋸掉 1 公釐', '', '太薄了，鋸子沒有地方咬住，會滑來滑去。'],
  ['用美工刀削掉', '', '木頭太硬，要很用力，刀子容易滑掉割到手。'],
  ['用砂紙慢慢磨到線', 'ok', '對！一點點的木頭，用磨的最剛好，邊邊也會變光滑。']
];
/* 選方法：[代號, 題目, 正確, 做對時的說明, { 其他方法: 為什麼不適合 }]。說明前面有「～」的是也做得到，只是不順手，不算錯 */
const WAY = { cut: '剪', slice: '割', saw: '鋸', drill: '鑽', sand: '磨' };
const JOBS = [
  ['paper', '在圖畫紙上，做出一個圓形。', 'cut', '紙很薄，剪刀可以跟著圓圓的線慢慢轉。轉的是紙，不是剪刀。', { slice: '～美工刀也割得出來，可是彎彎的線容易割歪。有沒有更順手的？', saw: '紙太薄太軟，會被鋸齒勾破。', drill: '鑽頭會把紙捲起來，扯破。', sand: '磨不出一個圓，紙會先破掉。' }],
  ['card', '把厚紙板割成兩半，線是直的。', 'slice', '鐵尺靠著直線，輕輕割幾次就斷了，邊邊很整齊。', { cut: '～剪刀剪得動，可是厚紙板會被壓扁，線也不直。有沒有更好的？', saw: '紙板會被鋸齒勾得毛毛的。', drill: '鑽頭只能做出圓洞。', sand: '要磨很久，邊邊也會爛掉。' }],
  ['foam', '在珍珠板的中間，開一個方形的窗戶。', 'slice', '刀尖可以從中間開始割，四邊都靠著鐵尺，輕輕割幾次。', { cut: '剪刀要從邊邊剪進去，會把外框剪斷。', saw: '鋸子很大，從中間開始不了，珍珠板也會碎成小顆粒。', drill: '鑽頭做出來的是圓洞，不是方形。', sand: '只能磨表面，開不了窗戶。' }],
  ['plank', '把 3 公分厚的木板分成兩半。', 'saw', '木板又厚又硬，要用很多小齒慢慢刮斷。記得先用夾具夾好。', { cut: '剪刀剪不動，硬剪會夾到手，剪刀也會壞。', slice: '木板太厚，美工刀割不斷。太用力，刀片會斷掉彈出來。', drill: '只會做出一個一個的洞。', sand: '要磨掉整條木頭，太久了。' }],
  ['hole', '在木板上做一個圓洞，要讓螺絲穿過去。', 'drill', '鑽頭有很多種粗細，選一支剛剛好的，洞就又圓又直。', { cut: '剪刀剪不進木板中間。', slice: '用刀尖在木頭上挖，刀片會斷，也很容易滑到手。', saw: '鋸子要從邊邊開始，做不出中間的小洞。', sand: '砂紙只能磨表面。' }],
  ['burr', '木板的邊邊粗粗的，有木刺。', 'sand', '順著木紋磨，木刺就不見了。磨的時候要戴口罩。', { cut: '木刺太短太多，剪不完，還會留下尖尖的頭。', slice: '刀子會順著木紋滑走，容易割到手。', saw: '鋸完的邊邊，一樣會粗粗的。', drill: '鑽洞沒辦法把邊邊變平。' }],
  ['pipe', '把塑膠水管變成兩段。', 'saw', '水管又硬又圓，先夾好，再用鋸子慢慢鋸斷。', { cut: '一般的剪刀會把水管壓扁，剪不斷。', slice: '圓圓的管子會滾，刀子很容易滑到手。', drill: '只會在管子上做出一個洞。', sand: '要磨掉整圈，太久了。' }],
  ['wire', '沒有插電的細電線，要剪成兩段。', 'cut', '斜口鉗也是用「剪」的，兩片刀口比剪刀更硬、更厚。', { slice: '電線會滾，刀子很容易滑到手。', saw: '電線太細，會跟著鋸子跑來跑去。', drill: '電線會被鑽頭捲進去，很危險。', sand: '磨很久才會斷，銅線也會散開。' }]
];
const DUTY = [
  ['桌上和地上的木屑', 0, '對！先用刷子刷進畚箕，再倒進木屑桶。不要用嘴吹。', ['', '木屑混進紙類，紙就不能回收了。', '這個盒子只放利的東西。']],
  ['割下來的厚紙板', 1, '對！大塊的先留著，下次還可以用。太小的才回收。', ['木屑桶只放木屑。', '', '這個盒子只放利的東西。']],
  ['折下來的舊刀片', 2, '對！拿給老師，放進有蓋子的刀片盒。直接丟垃圾桶，倒垃圾的人會割到手。', ['刀片混在木屑裡看不到，會割到手！', '刀片會割傷做回收的人！', '']]
];
const BINS = ['木屑桶', '紙類回收', '刀片盒'];
const quiz = [
  ['剪刀是怎麼把紙分開的？', ['兩片刀口錯開，把紙推斷', '用小齒刮掉一條紙', '把紙磨薄'], '兩片刀口要貼緊，才剪得斷。'],
  ['哪一種加工會吃掉一條縫的材料？', ['鋸', '剪', '割'], '鋸齒會刮掉木頭，變成木屑。'],
  ['厚紙板要割出直直的線，用什麼最好？', ['美工刀加鐵尺', '鋸子', '砂紙'], '鐵尺靠著線，輕輕割幾次。'],
  ['要把厚木板分成兩半，用哪一種加工？', ['鋸', '割', '剪'], '木板又厚又硬，美工刀割不斷，還可能斷掉。'],
  ['木板要做一個讓螺絲穿過的圓洞，用哪一種？', ['鑽', '割', '磨'], '鑽頭轉著往下，洞就又圓又直。'],
  ['木板邊邊有木刺，用哪一種？', ['磨', '剪', '鑽'], '砂紙把凸起來的地方刮掉，就變平了。'],
  ['鋸木板的時候，鋸子要放在線的哪裡？', ['線的外面，留 1 公釐', '線的正中間', '線的裡面'], '留一點點，再用砂紙磨到線，長度才會剛好。'],
  ['鋸完多了 1 公釐，怎麼辦？', ['用砂紙磨到線', '再鋸一次', '用美工刀削'], '一點點的木頭，用磨的最剛好。'],
  ['美工刀的刀片要推出幾格？', ['1 到 2 格', '5 格以上', '全部推出來'], '推太長，刀片會彎、會斷。'],
  ['割厚紙板的時候，壓尺的手要放哪裡？', ['尺的中間，不超出邊緣', '刀子前進的路上', '尺的邊緣上'], '手不可以在刀子會經過的地方。'],
  ['厚紙板一次割不斷，怎麼辦？', ['同一條線輕輕多割幾次', '用全身力氣壓下去', '把刀片推長一點'], '太用力，刀子會滑出去，刀片也會斷。'],
  ['刀片鈍了，為什麼更危險？', ['要更用力，容易滑掉', '刀片會變長', '刀片會變熱'], '請老師折掉一格，換新的刀尖。'],
  ['美工刀要放下來以前，先做什麼？', ['把刀片收進去', '把刀片擦亮', '把刀尖朝向同學'], '只要離開手，刀片就要收好。'],
  ['做手機架，為什麼先鑽孔，再鋸成小塊？', ['板子還大，比較好夾', '鑽孔比較好玩', '鋸子要休息'], '小塊的木板不好夾，鑽的時候容易跟著轉。'],
  ['折下來的舊刀片要放哪裡？', ['拿給老師，放進刀片盒', '丟進垃圾桶', '放進紙類回收'], '倒垃圾和做回收的人才不會割到手。']
];

/* ---------- 共用的小工具 ---------- */
const m = makeTools(), A = m.all, D = [.12, 1, .85]; let knob = null, grab = null, anims = [], press = null, zoom = null;
const at = (x, y, z, w, h, d = D) => look(V(x, TY + y, z), w, h, d), anim = (sec, f, done) => anims.push({ t: 0, sec, f, done }), ease = k => k * k * (3 - 2 * k);
const ask = (list, next, show) => ctrl(opts(list.map(([t, ok, w, k]) => btn(t, () => { show?.(k); if (!ok) return bad(w); ctrl(); good('c', w); next(); })), true));
const meter = (t, id, cls = '') => el('div', { className: 'meter ' + cls }, t, el('div', {}, el('i', { id }))), fill = (id, v, hot) => { const e = $(id); if (e) { e.style.width = clamp(v, 0, 1) * 100 + '%'; e.className = hot ? 'hot' : ''; } };
const mix = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
/* 左手：指尖壓住尺 */
const hp = V(0, 0, 0), palm = (x, y, z) => { const snap = !m.left.visible; m.left.visible = true; hp.set(x, y, z); if (snap) m.left.position.copy(hp); };
/* 檢查清單：每一項點一下就改好（或弄壞），全部對了才能往下 */
function checklist(items, next) {
  const draw = () => ctrl(opts(items.map(q => btn(q.name, () => { if (q.once && q.ok) return; q.ok = !q.ok; q.set(q.ok); q.cam?.(); if (q.ok && q.say) say('c', 'happy', q.say, 'good'); beep(q.ok ? 700 : 300); draw(); }, q.ok ? q.good : q.wrong, q.ok))));
  items.forEach(q => q.set(q.ok)); draw(); go('檢查完成', () => { const w = items.find(q => !q.ok); if (w) { w.cam?.(); return bad(w.why); } ctrl(); next(); });
}
/* 照順序做：need 是第幾步 */
function sequence(list, done) {
  let n = 0, busy = false; const draw = () => ctrl(opts(list.map(q => btn(q.t, () => { if (busy || q.need < n) return; if (q.need != n) return bad(q.why); n++; busy = true; draw(); q.act(() => { busy = false; if (n == list.length) { ctrl(); done(); } }); }, q.need < n ? '做好了' : '', q.need < n)))); draw();
}
/* 按住才會動的按鈕：step(dt) 每一格呼叫一次，放開就停 */
function holdBtn(text, step, up) {
  const b = btn(text, () => { }), off = () => { if (!press) return; press = null; m.st.rpm = 0; up?.(); }; b.className += ' trig';
  const on = () => { if (b.isConnected && !press) press = step; };
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); on(); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = b.onblur = off; b.onkeydown = e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); if (!e.repeat) on(); } }; b.onkeyup = off; return b;
}
/* 拖曳：手指在桌面上滑多少，工具就動多少。也可以用按鈕、方向鍵、搖桿 */
function drag(move, keys, tip, top) {
  knob = { move, keys }; ctl.enabled = false; $('stage').classList.add('drag');
  ctrl(...(top || []), el('p', { className: 'tip', textContent: tip }), el('div', { className: 'nudge' + (keys.length < 2 ? ' one' : '') }, ...keys.map(([t, , d]) => { let h = 0; const b = btn(t, () => { }), stop = () => clearInterval(h); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); stop(); knob?.move(d); h = setInterval(() => { if (!knob || !b.isConnected) return stop(); knob.move(d); }, 60); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop; b.onclick = e => { if (!e.detail) knob?.move(d); }; return b; })));
}
const drop = () => { knob = grab = null; ctl.enabled = true; $('stage').classList.remove('drag'); };
const ray = new T.Raycaster(), flat = new T.Plane(V(0, 1, 0), -TY - .1), hit = V(0, 0, 0), cv = R.domElement;
const where = e => { const r = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam); return ray.ray.intersectPlane(flat, hit) ? hit.z : null; };
cv.addEventListener('pointerdown', e => { if (knob && !grab) { const z = where(e); if (z !== null) { grab = { z, id: e.pointerId }; cv.setPointerCapture(e.pointerId); } } });
cv.addEventListener('pointermove', e => { if (!grab || grab.id != e.pointerId || !knob) return; const z = where(e); if (z === null) return; const d = z - grab.z; grab.z = z; knob.move(d); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (grab?.id == e.pointerId) grab = null; });
addEventListener('keydown', e => { const k = knob?.keys.find(q => q[1] == e.key); if (k && !e.target.closest?.('dialog')) { e.preventDefault(); knob.move(k[2]); } });
const speed = { v: 0, m: 0, max: 0, boom: null }, watch = (max, boom) => Object.assign(speed, { v: 0, m: 0, max, boom });

/* ---------- 比一比：五種方法都試一次，再看長度和屑 ---------- */
function compare() {
  put('back'); m.ready(); let i = 0; const got = [];
  const table = () => el('table', { className: 'cmp' }, el('tr', {}, ...['方法', '長度', '屑'].map(t => el('th', { textContent: t }))), ...got.map(([, n, , L, c]) => el('tr', {}, el('td', { textContent: n }), el('td', { textContent: (L / 10).toFixed(L % 1 ? 2 : 1) + ' 公分' }), el('td', { textContent: c }))));
  const pose = (k, d, t) => { const y = m.bar(k, 0, d), run = d > 0 && d < 1, w = run ? Math.sin(t * 9) : 0;
    if (k == 'scis') { m.scis.rotation.set(0, 0, Math.PI / 2); m.scis.position.set(0, y, lerp(1.25, .5, d)); m.snip(run ? .17 + w * .15 : d ? .03 : .3); }
    if (k == 'knife') m.lay(m.knife, 0, y - .05 * d + .01, run ? lerp(-.35, .35, d * 3 % 1) : -.35, 0, -.6);
    if (k == 'saw') { m.saw.rotation.set(-.25, 0, 0); m.saw.position.set(0, y - d * .14 + .02 + (d ? 0 : .1), .25 + w * .55); m.saw.position.y += w * .55 * Math.tan(.25); if (run && Math.random() < .5) m.spit(0, y - .1, .45); }
    if (k == 'drill') { m.drill.position.set(.75, y - d * .14 + (d ? 0 : .15), 0); m.st.spin = run; if (run && Math.random() < .5) m.spit(.75, y, .05); }
    if (k == 'sand') { m.sand.rotation.set(0, 0, Math.PI / 2); m.sand.position.set(1.52, y - .07, w * .25); if (run && Math.random() < .4) m.spit(1.6, y - .05, .3); } };
  const VIEW = k => k == 'drill' ? at(.55, .75, 0, 3, 2.3, [.35, .5, 1]) : k == 'sand' ? at(1.1, .4, .1, 3.1, 2.3, [.6, .6, 1]) : k == 'knife' ? at(0, .2, .2, 3.3, 2.5, [-.9, .7, .6]) : at(0, .5, .35, 3.6, 2.8, [.55, .7, 1]);
  const next = () => {
    const [k, n, what, L, , res] = TRY[i]; m.show(k, 'strip', 'heap', 'blocks', 'mat'); m.scis.rotation.set(0, 0, 0); m.sand.rotation.set(0, 0, 0); let d = 0, t = 0; pose(k, 0, 0); VIEW(k); go(); const z = zoom = lens(k);
    say(i % 2 ? 'a' : 'c', 'normal', i ? `第 ${i + 1} 個：${n}。材料是${what}。按住按鈕看看。` : `這條紙有 30 公分長。用五種方法各試一次，看看會留下什麼。先試「${n}」，按住按鈕。`);
    ctrl(z.el, el('p', { className: 'tip', textContent: '這一關先看工具怎麼動。手要放哪裡，後面再練習。' }), meter('做到多少', 'mP', 'p'), holdBtn('按住，開始' + n, dt => { t += dt; d = Math.min(1, d + dt / 2.6); m.st.rpm = k == 'drill' ? 2 : .6; pose(k, d, t); z.set(d); fill('mP', d); if (d >= 1) { press = null; m.st.rpm = 0; m.st.spin = false; done(); } }, () => { m.st.spin = false; }));
    const done = () => {
      zoom = null; beep(880); const split = k != 'drill' && k != 'sand'; A[k].visible = false; if (split) anim(.5, q => m.bar(k, ease(q) * .25, 1)); ctrl();
      const show = () => { const l = Math.round(L); ctrl(...(k == 'drill' ? [] : [endOf(L, '尺的末端放大看。紅線是長條現在到哪裡。')]), table()); A.ruler.visible = true; A.ruler.position.set(0, TY + (k == 'knife' ? .06 : UP), .62); at(.1, .5, .3, 3.9, 2.7, [.05, 1, .8]); };
      const measure = () => { if (split) anim(.5, q => m.bar(k, (1 - ease(q)) * .25, 1)); got.push(TRY[i]); show(); good(i % 2 ? 'c' : 'a', res); i++; go(i < 5 ? '試下一種' : '想一想', i < 5 ? next : think); };
      say('c', 'normal', split ? '分成兩段了！把兩段拼回去，量量看還有沒有 30 公分。' : k == 'drill' ? '洞鑽好了！看看長條有什麼改變。' : '邊邊磨平了！量量看還有沒有 30 公分。'); go(split ? '拼回去，量一量' : '看看結果', measure); }; };
  const think = () => { m.show('strip', 'heap', 'blocks'); m.bar('saw', .25, 1); at(0, .4, .2, 3.4, 2.4, [.4, .7, 1]); go(); say('c', 'normal', '五種都試過了。鋸完短少的 1 公釐，跑到哪裡去了？'); ask(GONE, () => { ctrl(table(), why('seam')); go('完成', () => finish(1, 'a', '剪和割是把材料推開，幾乎沒有屑。鋸、鑽、磨是刮掉材料，會有屑，也會變少。')); }); };
  next();
}

/* ---------- 割：美工刀 ---------- */
const flatKnife = on => { m.kIn.rotation.z = on ? -Math.PI / 2 : 0; };
const knifeAt = (z, up = 0) => { flatKnife(false); m.lay(m.knife, LINE + .014, TY + .09 + up, z, 0, -.6); };
function cutter() {
  put('back'); m.ready(); m.show('steel', 'plastic', 'card', 'knife', 'mat'); m.lay(A.mat, 0, TY + .025, 0); m.cardAt(0, 0); m.cutLen = 0; m.cutCard(0); m.lay(A.steel, LINE, TY + .11, 0); m.lay(A.plastic, LINE, TY + .11, 0); flatKnife(true); m.lay(m.knife, 1.4, TY + .18, -.2, -.2); m.blade(1, true);
  const ALL = () => at(.1, 0, 0, 4.4, 3.2), VIEW = () => at(.05, .1, .1, 3.5, 2.7, [-.48, 1, .6]); ALL(); say('a', 'normal', '換你練習「割」。我要沿著線，把厚紙板割開。先看看桌上，有三個地方要改。');
  checklist([
    { name: '桌面', ok: false, wrong: '直接在桌上割', good: '墊了切割墊', why: '沒有墊切割墊，桌子會割壞，紙板也會滑。', set: v => { A.mat.visible = v; }, cam: ALL },
    { name: '尺', ok: false, wrong: '塑膠尺', good: '鐵尺', why: '塑膠尺會被刀子削進去，刀子就會爬到手上。要用鐵尺。', set: v => { A.steel.visible = v; A.plastic.visible = !v; }, cam: ALL },
    { name: '刀尖', ok: false, once: true, wrong: '鈍了，有缺角', good: '老師折掉一格了', say: '刀片鈍了，請老師用工具折掉一格。自己不要用手折。', why: '鈍的刀片要很用力才割得動，更容易滑掉。請老師折掉一格。', set: v => { m.blade(1, !v); }, cam: () => at(1.45, .1, .2, 2.2, 1.6) }
  ], length);
  function length() {
    let n = 0; m.blade(0); at(1.45, .1, .25, 2.4, 1.8, [.1, 1, .5]); say('c', 'normal', '東西都對了。現在把刀片推出來，要推幾格才夠？拖動滑桿看看。', 'good');
    const read = el('small'), s = el('input', { type: 'range', min: 0, max: 8, step: 1, value: 0, id: 'len', ariaLabel: '刀片推出幾格' }), f = () => { n = +s.value; m.blade(n); read.textContent = n ? `推出 ${n} 格` : '刀片收在裡面'; beep(500 + n * 40, .04, .05); }; s.oninput = f; f(); ctrl(el('label', { className: 'sl' }, '刀片長度', s, read));
    go('這樣就好', () => { if (!n) return bad('刀片還在裡面，沒辦法割。'); if (n > 2) { crack(); return bad(`推出 ${n} 格太長了。刀片會彎、會斷，斷掉的碎片會彈到臉上。`); } ctrl(); good('c', '對，1 到 2 格就夠了。短短的，刀片不容易斷。'); go('壓住尺', where2); });
  }
  function where2() { VIEW(); go(); say('a', 'normal', '右手拿刀，左手要壓住尺。手要放在哪裡？'); knifeAt(-1.1); m.knife.fist.visible = true; ask(PRESS, () => go('開始割', cut), k => palm(k[0], TY + .1375, k[1])); }
  function cut() {
    let z = -1.1, pass = 0, lock = false; VIEW(); palm(-.2, TY + .1375, 0); knifeAt(z); go(); say('a', 'focus', '刀子貼著尺，慢慢往自己的方向拉。身體站旁邊一點，不要在刀子的正後方。輕輕割三次。');
    const Z = zoom = lens('knife', false, '同一條線，輕輕割三次。每一次只深一點點。'), show = () => { const k = (pass + (z + 1.1) / 2.2) / 3; fill('mP', k); Z.set(k); };
    const begin = () => { watch(5, slip); drag(d => { if (lock || d <= 0) return; z = Math.min(1.1, z + d); speed.m += d; m.cutLen = pass ? 2.2 : z + 1.1; m.cutCard(pass * .5 + .3); knifeAt(z); show(); if (z >= 1.1) next(); }, [['往自己拉', 'ArrowDown', .07]], '按住畫面往下拖，或按住按鈕。鍵盤用向下鍵。', [Z.el, el('div', { className: 'two' }, meter('速度', 'mS'), meter('割開多少', 'mP', 'p'))]); show(); };
    const next = () => { pass++; beep(880); if (pass == 3) { zoom = null; drop(); watch(0); ctrl(); return open(); } lock = true; anim(.5, k => { z = 1.1 - 2.2 * ease(k); knifeAt(z, Math.sin(k * Math.PI) * .5); }, () => { lock = false; z = -1.1; show(); }); say('a', 'happy', pass == 1 ? '第一次只有淺淺的線，這樣就對了。同一條線再割一次。' : '快割開了，最後一次也一樣輕。', 'good'); };
    const slip = () => { zoom = null; drop(); ctrl(); lock = true; crack(); const z0 = z; anim(.35, k => m.lay(m.knife, LINE - k * .22, TY + .15, z0 + k * .35, k * .35, -.5)); bad('太快、太用力，刀子滑出去了！刀子會爬過尺，割到壓尺的手。'); go('換一張紙板再試', () => { m.cutLen = 0; m.cutCard(0); cut(); }); };
    begin();
  }
  function open() { A.steel.visible = false; m.left.visible = false; m.cutCard(1, .001); anim(.8, k => m.cutCard(1, .001 + .35 * ease(k))); m.knife.fist.visible = false; m.blade(2); flatKnife(true); m.lay(m.knife, 2.2, TY + .1, .1, -.15); at(.6, 0, .1, 4.6, 3.2); good('a', '割開了，邊邊很整齊，也沒有屑！我要去拿膠水，美工刀要怎麼辦？'); go(); ask(PASS, () => { finish(2, 'a', '美工刀記三件事：刀片 1 到 2 格、手不在刀子的路上、一放下就收刀片。'); ctrl(why('edge')); }, k => { m.blade(k == 'in' ? 0 : 2); m.lay(m.knife, 2.2, TY + (k == 'give' ? .5 : .1), k == 'give' ? -1.5 : .1, k == 'give' ? .5 : -.15); }); }
}

/* ---------- 鋸和磨：鋸縫要算進去，再磨到線 ---------- */
const TILT = -.3, sawAt = (p, d, x, up = 0) => { m.saw.position.set(x, TY + .2 - d * .2 + up + Math.sin(-TILT) * p, 1.15 + Math.cos(TILT) * p); m.saw.rotation.set(TILT, 0, 0); };
function length2() {
  put('back'); m.ready(); let mm = 0; const CUT = () => at(-3.1, .1, 1.8, 3.7, 3.3, [-.5, .95, .75]), sx = () => CUTX - mm * .03 - .015;
  const choose = () => {
    m.show('board', 'clamps', 'saw'); m.saw.fist.visible = true; mm = 0; at(-3, .15, 1.3, 2.9, 2.3, [-.3, 1, .6]); say('a', 'normal', '我要一塊剛好 20 公分的木板。右邊要留，左邊不要。鋸縫大約 1 公釐，鋸子要放在哪裡？'); const s = seam(), r = el('input', { type: 'range', min: -2, max: 4, step: 1, value: 0, id: 'pos', ariaLabel: '鋸子的位置，往左是遠離要留的那一邊' }), read = el('small'); r.style.direction = 'rtl';
    const f = () => { mm = +r.value; s.set(mm); sawAt(-.3, 0, sx(), .02); m.sawn(mm, 0); read.textContent = `鋸完會是 ${((200 + mm) / 10).toFixed(1)} 公分`; r.ariaValueText = s.el.lastChild.textContent; }; r.oninput = f; f(); ctrl(s.el, el('label', { className: 'sl' }, '左右移動鋸子', r, read));
    go('就鋸這裡', () => { if (mm < 0) return bad(`鋸到線的裡面了！木板會短少 ${-mm} 公釐，鋸掉就接不回來了。`); if (!mm) return bad('剛好貼著線，鋸完是 20 公分沒錯。可是邊邊粗粗的，再磨一磨，就變太短了。'); if (mm > 1) return bad(`多留 ${mm} 公釐，要磨很久，邊邊也容易磨歪。留少一點。`); ctrl(); good('c', '對！在線的外面，留 1 公釐。這 1 公釐是要給砂紙磨的。'); go('開始鋸', saw); });
  };
  const saw = () => { CUT(); go(); let d = 0, t = 0; const z = zoom = lens('saw', false, '鋸子只在線的外面走，線要一直看得到。'); say('a', 'focus', '木板用夾具夾好了。按住按鈕，看著線，慢慢鋸。'); sawAt(-.3, 0, sx());
    ctrl(z.el, meter('鋸了多少', 'mP', 'p'), holdBtn('按住，慢慢鋸', dt => { t += dt; d = Math.min(1, d + dt / 5); m.st.rpm = .8; sawAt(-Math.cos(t * 4) * .6, d, sx()); m.sawn(mm, d); z.set(d); fill('mP', d); if (Math.random() < .5) m.spit(sx(), TY + .12, 1.65); if (d >= 1) { press = null; m.st.rpm = 0; zoom = null; off(); } })); };
  const off = () => { ctrl(); beep(880); m.saw.fist.visible = false; A.saw.visible = false; const o = m.offcut, x = o.position.x; anim(.7, k => { o.position.x = x - ease(k) * .5; o.position.y = TY + .1 - k * k * .3; o.rotation.z = k * .3; }, () => { m.sawn(1, 1, 1, true); at(-2.9, .1, 1.3, 2.6, 2.1, [-.7, .7, .7]); }); good('a', '鋸好了，20.1 公分！邊邊粗粗的，還多 1 公釐。要怎麼去掉？'); ask(TRIM, () => go('拿砂紙', rub)); };
  const rub = () => { let u = 1, t = 0, end = false; m.show('board', 'clamps', 'sand'); m.sand.fist.visible = true; at(-3, .15, 1.35, 3, 2.5, [-.75, .75, .75]); go(); m.sawn(1, 1, 1, true); const pose = () => m.lay(m.sand, CUTX - Math.max(0, u) * .03 - .015, TY + .12, 1.1 - Math.sin(t * 6) * .22, 0, 0, Math.PI / 2), z = zoom = lens('sand', false, '砂紙一次只磨掉一點點，所以最後的 1 公釐交給它。'); pose(); say('a', 'focus', '按住按鈕磨。磨到白色的框框裡，就馬上放開。'); z.set(.02);
    const size = () => { const q = (1.35 - u) / 1.7; $('mG').style.width = clamp(q, 0, 1) * 100 + '%'; $('mG').className = u < -.1 ? 'hot' : ''; $('now').textContent = `現在 ${((200 + u) / 10).toFixed(2)} 公分，要磨到 20.00 公分`; };
    ctrl(z.el, el('div', { className: 'meter p zone rub' }, el('span', { id: 'now' }), el('div', {}, el('i', { id: 'mG' }), el('b'))), holdBtn('按住，來回磨', dt => { if (end) return; t += dt; u -= dt * .3; m.st.rpm = .4; pose(); z.set(clamp(1 - u, .02, .98)); m.sawn(1, 1, u, true); size(); if (Math.random() < .3) m.spit(CUTX - .05, TY + .05, 1.5); if (u < -.3) stop(); }, () => stop())); size();
    const stop = () => { if (end) return; if (u > .1) return say('a', 'normal', '線還在，還沒磨到。再按住一下。'); end = true; press = null; m.st.rpm = 0; zoom = null; ctrl(); if (u < -.1) { bad(`磨過頭了，只剩 ${((200 + u) / 10).toFixed(2)} 公分！木頭磨掉就回不來了，看到線就要停。`); return go('換一塊，再磨一次', rub); } m.sand.fist.visible = A.sand.visible = false; finish(3, 'a', '剛好 20 公分，邊邊也滑滑的！記住：鋸在線的外面，留 1 公釐，再磨到線。'); }; };
  choose();
}

/* ---------- 看材料，選加工方法 ---------- */
function pickWay() {
  put('back'); m.ready(); m.show('jobs'); const list = mix(JOBS); let i = 0;
  const next = () => { const [k, q, a, yes, no] = list[i]; m.show('jobs'); m.job1(k, 0); m.lay(A.jobs, 0, TY, .3, .12); at(.1, .1, .35, 3.8, 2.6, [.15, .85, 1]); go(); say(i % 2 ? 'a' : 'c', 'normal', `第 ${i + 1} 個，共 8 個。${q}要用哪一種？`);
    const o = el('div', { className: 'opts five' }, ...Object.entries(WAY).map(([w, n]) => btn(n, () => { if (w != a) { const t = no[w]; return t[0] == '～' ? say('c', 'focus', t.slice(1)) : bad(t); } anim(.7, r => m.J[k].turn(k == 'hole' || k == 'burr' ? +(r > .5) : ease(r)), () => m.J[k].turn(1)); const z = zoom = lens({ cut: 'scis', slice: 'knife' }[w] || w, true, yes); ctrl(z.el); good(i % 2 ? 'a' : 'c', `對，用「${n}」！`); i++; go(i < 8 ? '下一個' : '完成', () => { zoom = null; i < 8 ? next() : finish(4, 'c', '選方法看三件事：材料多厚多硬、線是直的還是彎的、要切斷還是做洞。'); }); }))); ctrl(o); };
  next();
}

/* ---------- 做作品：排順序，再收拾 ---------- */
function build2() {
  put('back'); m.ready(); m.show('make'); m.lay(m.make, 0, TY, .3, .15); m.stage(0); const VIEW = () => at(.1, .35, .3, 4, 2.7, [.2, .75, 1]); VIEW(); go(); say('a', 'normal', '我要用一塊木板做手機架，還要有一個洞，讓充電線穿過去。四個步驟，要先做哪一個？');
  const step = (n, text, w) => d => { m.stage(n); beep(700); say(w || 'a', 'happy', text, 'good'); later(d, 400); };
  sequence([
    { t: '鋸成兩塊', need: 2, why: '還不行。沒有線，不知道鋸哪裡。有洞的話，要趁板子還大先鑽，比較好夾。', act: step(3, '鋸成兩塊了。鋸完的地方粗粗的。') },
    { t: '磨光滑', need: 3, why: '磨要放最後。現在磨好了，等一下鋸過的地方又變粗了。', act: step(4, '邊邊都滑滑的，不會刺手了。') },
    { t: '量尺寸、畫線', need: 0, why: '', act: step(1, '線畫好了。要鋸的地方，還有洞的中心，都看得到。') },
    { t: '鑽充電線的洞', need: 1, why: '先畫線，才知道洞要鑽在哪裡。', act: step(2, '洞鑽好了！板子還很大，夾得很穩。', 'c') }
  ], () => { m.stage(5); at(0, .75, .3, 3.6, 2.9, [.35, .4, 1]); good('c', '組起來就是手機架！順序記住：畫線、鑽孔、鋸開、磨光滑。'); go('收拾桌子', tidy); });
  function tidy() { let i = 0; m.show('bins', 'trash'); at(0, .25, .1, 5.4, 3, [0, .75, 1]); const next = () => { clearPins(); const [n, ok, yes, no] = DUTY[i]; A.trash.children.forEach((c, j) => { c.visible = j == i; c.position.set(0, 0, 0); }); go(); say('a', 'normal', `${n}，要放到哪裡？點畫面上的位置。`); ctrl(el('p', { className: 'tip', textContent: `第 ${i + 1} 樣，共 3 樣。` }));
      BINS.forEach((b, j) => pin(b, () => V((j - 1) * 1.9, TY + .8, -.7), () => { if (j != ok) return bad(no[j]); clearPins(); ctrl(); const c = A.trash.children[i]; anim(.7, k => c.position.set(ease(k) * (j - 1) * 1.9, Math.sin(k * Math.PI) * .9 + k * .3, -k * 1.5), () => { c.visible = false; }); good('c', yes); i++; i < 3 ? go('下一樣', next) : go('完成', () => finish(5, 'a', '做作品記兩件事：先想好順序再動手，做完把屑、紙板和刀片分開放。')); }, 34)); }; next(); }
}

/* ---------- 每一格畫面 ---------- */
function tick(dt) {
  for (const a of [...anims]) { if (!anims.includes(a)) continue; a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1) { anims = anims.filter(q => q != a); a.done?.(); } }
  press?.(dt); zoom?.step(dt);
  if (knob) for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 1) { const y = g.axes[1]; if (Math.abs(y) > .12) knob?.move(y * dt * 2.4); }
  if (speed.max) { speed.v = lerp(speed.v, speed.m / Math.max(dt, .004), 1 - Math.exp(-dt * 5)); speed.m = 0; fill('mS', speed.v / speed.max, speed.v > speed.max * .65); if (speed.v > speed.max) { const f = speed.boom; watch(0); f(); } }
  if (m.left.visible) m.left.position.lerp(hp, 1 - Math.exp(-dt * 10));
}
function reset() { anims = []; drop(); press = zoom = null; watch(0); m.st.rpm = 0; m.st.spin = false; m.only(); m.rest0(); }

run({
  name: NAME, model: '剪、割、鋸、鑽、磨', key: 'zzz-process-1', scale: 1, machine: m, stages, parts, quiz, wearStage: compare, play: [cutter, length2, pickWay, build2], tick, reset, hum: r => 90 + r * 60,
  hello: '要把材料變成作品，有五種方法：剪、割、鋸、鑽、磨。一起看懂它們怎麼把材料分開，再學會選對方法！',
  metAll: '五種方法都認識了！下一關，每一種都親手試一次。',
  onPart: id => { m.rest0(); m.only(id); zoom = null; if (id) { m.show(...(id == 'stock' ? ['stock'] : [id, 'stock'])); m.st.spin = id == 'drill'; } else m.st.spin = false; },
  partExtra: id => PARTKEY.includes(id) ? [(zoom = lens(id, true)).el] : [],
  after: () => [el('h3', { className: 'more', textContent: '課後：多知道一點' }), el('p', { className: 'tip', textContent: '有興趣再打開，不看也算通過。' }), why('ways', 'laser', 'seam', 'edge', 'gap', 'flute')],
  front: [V(0, 1.15, -.5), 7.4, 4, [0, .55, 1]], launch: [V(0, 1.6, -1.2), 5.8, 4.4, [0, .3, 1]], whole: [V(0, 1, 0), 7, 3.6, [0, .8, 1]],
  test: { get knob() { return knob; }, get press() { return press; }, get anims() { return anims; }, speed, m }
});
