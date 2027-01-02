// 手電鑽任務：題目文字和操作關卡。共用的部分在 core.js，模型在 tools.js。
import { $, V, clamp, lerp, el, T, cam, R, look, ctl, act, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, later, finish, beep, crack, run } from './core.js';
import { makeTools, TY, BH, BK, LEG, HX, HZ } from './tools.js';
import { lens, show, ventLens } from './lens.js';
import { why } from './why.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '手電鑽', stages = ['認識', '穿戴', '裝鑽頭', '鑽孔', '鎖螺絲', '收拾', '小考'];
const parts = [
  ['chuck', '夾頭', '裡面有三個爪子，轉緊就會夾住鑽頭。它會跟著鑽頭一起轉，手不可以靠近。', [2, 1.6], [-.8, .7, -.2]],
  ['ring', '扭力環', '數字是鎖螺絲用的。轉到鑽頭的圖案，才是鑽孔用的。', [1.8, 1.4], [-.4, 1, .2]],
  ['gear', '檔位', '1 比較慢、比較有力。2 比較快。要等它停下來，才可以換檔。', [1.8, 1.4], [-.4, 1, .5]],
  ['rev', '正逆轉開關', '決定往哪邊轉。推到正中間，扳機就按不下去，不用的時候要鎖在中間。', [1.8, 1.4], [-1, .3, .3]],
  ['trig', '扳機', '按得越深，轉得越快。還沒對準以前，手指不要放在上面。', [1.8, 1.5], [-1, .2, -.35]],
  ['batt', '電池', '換鑽頭以前，要先把電池拿下來，機器才不會突然轉起來。', [2.2, 1.7], [-.7, .4, .8]],
  ['bits', '鑽頭和起子頭', '銀色的鑽木頭，金色的鑽金屬，最右邊的是鎖螺絲用的起子頭。', [2.2, 1.6], [0, 1, .7]],
  ['clamps', '夾具', '把木板緊緊夾在桌上。沒有夾住的話，木板會跟著鑽頭一起轉，打到手。', [2.8, 2], [0, 1, .7]]
];
const wear = { apron: ['工作圍裙', '木屑會噴到衣服上，圍裙要先穿好。', true], goggles: ['護目鏡', '木屑會往上飛，鑽頭也可能斷掉，護目鏡要戴上。', true], mask: ['口罩', '鑽木頭會有細細的木粉，口罩要戴好。', true], gloves: ['棉手套', '棉手套會被轉動的鑽頭捲進去，連手一起拉過去。用手電鑽的時候不戴。', false], cape: ['披風', '寬鬆的東西會被鑽頭捲住。披風、外套、圍巾都要先脫掉。', false], card: ['識別證和吊牌', '低頭的時候，吊牌的帶子會垂到鑽頭旁邊，被捲進去。先拿下來放好。', false] };
const self = ['護目鏡和口罩都戴好了', '圍裙帶子綁在背後，沒有垂下來', '長頭髮綁好、收好', '袖口收好，手鍊和手錶拿下來', '穿包住腳趾的鞋子'];
/* 每一題：[選項, 對的寫 'ok', 說明, 畫面代號] */
const FIRST = [
  ['直接把鑽頭拔出來', '', '手指可能碰到扳機，機器會突然轉起來。', ''],
  ['先把電池拿下來', 'ok', '對！沒有電，就算不小心碰到扳機，也不會轉。', 'ok'],
  ['用手抓住夾頭，再按扳機', '', '夾頭一轉，手就會被扭傷。手不可以抓著會轉的地方按扳機。', '']
];
const WHICH = [
  ['銀色的木工鑽頭', 'ok', '對！中間的小尖刺會先刺住木頭，鑽頭就不會滑走。', 'wood'],
  ['金色的金屬鑽頭', '', '它也鑽得動，可是一開始容易滑走。鑽木頭有更適合的。', 'metal'],
  ['最右邊的起子頭', '', '它是鎖螺絲用的，沒有刀口，不能鑽洞。', 'driver']
];
const LEFT = [
  ['壓在洞的旁邊', '', '手太靠近了！鑽頭一滑就會鑽到手。木板已經夾好，不用手壓。'],
  ['從木板下面往上托', '', '鑽頭會鑽穿木板，直接鑽到下面的手！'],
  ['托住手電鑽的電池', 'ok', '對！手離鑽頭最遠，鑽機突然甩一下也抓得住。']
];
const START = [
  ['先對準記號，再輕輕按扳機', 'ok', '對！尖刺先對準十字，慢慢轉。鑽出一個小坑以後，再加快。'],
  ['先轉到最快，再壓下去', '', '鑽頭會在木板上亂跑，刮出一條痕跡，也可能滑到手邊。'],
  ['用力壓住，再按到底', '', '壓得太用力，鑽頭會彎，也會鑽歪。']
];
const STUCK = [
  ['一直按著扳機，等它自己通過', '', '鑽機會突然甩一下，扭到手。馬達也會燙。'],
  ['放開扳機，切到反轉，慢慢退出來', 'ok', '對！先讓它停，再切換方向，慢慢退出來。把木屑清掉再鑽。'],
  ['抓住夾頭，用力左右搖', '', '手不可以抓夾頭。一搖，鑽頭就斷了。']
];
const OUT = [
  ['讓它繼續慢慢轉，直直拉出來', 'ok', '對！轉著出來，木屑會一起帶出來，也不會卡住。'],
  ['先停下來，再用力拔', '', '停在洞裡，鑽頭會被木屑卡住，硬拔會弄斷。'],
  ['往旁邊扳一扳再拉', '', '鑽頭很脆，往旁邊扳就會斷，洞也會變大。']
];
const TORQUE = [
  ['先用小的數字，不夠再加', 'ok', '對！從小的開始，螺絲才不會一下子鎖過頭。', 0],
  ['直接轉到最大的數字', '', '力氣太大，螺絲頭會陷進木頭，木板可能裂開。', 4],
  ['轉到鑽頭的圖案', '', '那是鑽孔用的，到底了也不會停。螺絲會一直往下鑽，木板就裂開了。', 5]
];
const TAPE = [
  ['從夾頭往下量 2.5 公分', '', '從夾頭量不準。鑽頭插得深一點或淺一點，結果就不一樣。要從尖端量。', .27],
  ['從鑽頭的尖端往上量 2.5 公分', 'ok', '對！尖端到膠帶下面的邊，就是洞的深度。', .25],
  ['貼在鑽頭最上面，比較好貼', '', '這樣要鑽到 5 公分深才會碰到膠帶。腳只有 3.4 公分厚，早就鑽穿了！', .5]
];
const CLICK = [
  ['一直按著，讓它繼續喀喀喀', '', '再按也不會往下走，只會把螺絲頭磨壞。'],
  ['放開扳機，把數字調大一點', 'ok', '對！螺絲頭還凸出來，表示力氣不夠。停下來，加一點再試。'],
  ['拿鎚子把螺絲敲下去', '', '螺絲是用轉的，用敲的會把木頭撐裂。']
];
const DOWN = [
  ['還在轉，先放著再說', '', '還在轉的鑽頭碰到桌子，鑽機會跳起來。', ''],
  ['放開扳機，等它完全停下來，再放下', 'ok', '對！等它停，把開關推到中間鎖住，再放到桌上。', 'ok'],
  ['用手握住夾頭，讓它快點停', '', '夾頭和鑽頭會刮傷手，也會捲住手。讓它自己停。', '']
];
const SWEEP = [
  ['用嘴巴吹掉', '', '木粉會飛進眼睛，旁邊的同學也會吸到。'],
  ['用手掌撥到地上', '', '木屑裡有小木刺，會刺進手裡，地板也會變滑。'],
  ['用毛刷掃起來，木粉用吸塵器吸', 'ok', '對！慢慢掃，不要讓木粉飛起來。收好以後，記得洗手。']
];
const STORE = [
  ['跟螺絲一起放在鐵盒裡', '', '螺絲是金屬，碰到電池的接點會短路，可能會很燙，甚至起火。'],
  ['放回老師指定的地方，離開螺絲和鐵製品', 'ok', '對！電池的接點不可以碰到金屬。摔過、變形、很燙的電池，要馬上拿給老師。'],
  ['放在窗邊曬太陽', '', '電池怕熱，曬太陽會壞掉，也可能有危險。']
];
const quiz = [
  ['手電鑽的散熱孔為什麼要清？', ['馬達才不會太熱', '轉起來比較好看', '會變輕'], '塞住了，熱就跑不掉。'],
  ['清手電鑽的時候，可以用什麼？', ['毛刷和乾布', '水和洗碗精', '酒精和汽油'], '水和酒精會弄壞機器。'],
  ['手電鑽的電池燙燙的，要怎麼辦？', ['先放涼，再充電', '馬上充電', '放進冰箱'], '太燙的時候充電，會傷電池。'],
  ['電池膨脹了，要怎麼辦？', ['不要用，馬上告訴老師', '壓平再用', '丟進垃圾桶'], '膨脹的電池可能會起火。'],
  ['換鑽頭以前，第一步要做什麼？', ['把電池拿下來', '按一下扳機試試看', '用手抓住夾頭'], '沒有電，機器才不會突然轉起來。'],
  ['用手電鑽的時候，為什麼不戴棉手套？', ['會被鑽頭捲進去', '會弄髒手套', '手會流汗'], '手套一被捲住，手也會一起被拉進去。'],
  ['鑽木板的時候，木板要怎麼固定？', ['用夾具夾在桌上', '用手壓在洞的旁邊', '請同學用手扶著'], '沒有夾住，木板會跟著鑽頭一起轉，打到手。'],
  ['木板下面為什麼要墊一塊廢木板？', ['邊邊才不會裂出木刺', '木板會比較香', '鑽頭會轉得比較快'], '墊板頂住纖維，也會保護桌子。'],
  ['鑽孔的時候，扭力環要轉到哪裡？', ['鑽頭的圖案', '最小的數字', '哪裡都可以'], '轉到數字，鑽到一半會喀喀喀停下來。'],
  ['剛開始鑽的時候，扳機要怎麼按？', ['輕輕按，慢慢轉', '馬上按到底', '一按一放，按很快'], '先慢慢鑽出一個小坑，鑽頭才不會滑走。'],
  ['鑽到一半鑽不動，還冒出很多木屑，怎麼辦？', ['把鑽頭提起來，讓木屑跑出來', '用全身的力氣壓下去', '用手指把木屑挖出來'], '木屑塞在溝裡，鑽頭就切不到木頭。'],
  ['鑽頭卡在木板裡，怎麼辦？', ['放開扳機，切到反轉，慢慢退出來', '一直按著扳機', '抓住夾頭左右搖'], '一直按著，鑽機會甩一下，扭到手。'],
  ['木板快要鑽穿了，要怎麼做？', ['放輕、放慢，把鑽機抓穩', '加快，趕快鑽完', '用左手托住木板下面'], '快鑽穿的時候最容易卡住、甩一下。'],
  ['正逆轉開關推到正中間，會怎麼樣？', ['扳機按不下去，鎖住了', '轉得最快', '電池會掉下來'], '不用的時候鎖在中間，碰到扳機也不會轉。'],
  ['鎖螺絲的時候，扭力環的數字要怎麼選？', ['先用小的，不夠再加', '一開始就用最大的', '轉到鑽頭的圖案'], '力氣太大，螺絲頭會陷下去，木板會裂。'],
  ['鎖螺絲以前，為什麼要先鑽導孔？', ['木頭比較不會裂開', '螺絲會變長', '木板會變輕'], '沒有導孔，螺絲會像楔子一樣把木頭撐開。'],
  ['在鑽頭上貼膠帶，可以用來做什麼？', ['知道洞鑽到多深了', '讓鑽頭比較不會燙', '讓鑽頭轉得比較快'], '膠帶碰到木頭，就表示深度到了。'],
  ['用膠帶做深度記號，要從哪裡開始量？', ['鑽頭的尖端', '夾頭', '鑽頭的正中間'], '尖端到膠帶下面的邊，就是洞的深度。'],
  ['鎖螺絲的時候聽到喀喀喀，要怎麼做？', ['放開扳機，看看螺絲鎖平了沒', '繼續按，按久一點', '把電池拔掉再插回去'], '喀喀喀表示到了設定的力氣，再按也不會前進。'],
  ['鑽頭剛用完，可以馬上用手摸嗎？', ['不行，可能很燙', '可以', '吹一吹就可以'], '鑽頭跟木頭摩擦會變熱，等涼了再拿。'],
  ['鑽孔的時候，左手托住離鑽頭最遠的電池，是為什麼？', ['離得遠，比較省力，也比較安全', '電池比較漂亮', '電池會掉下來'], '力矩＝力 × 力臂。手離得越遠，越容易撐住。'],
  ['1 檔和 2 檔有什麼不同？', ['1 檔慢又有力，2 檔快', '1 檔快，2 檔慢', '只有聲音不一樣'], '鎖螺絲用 1 檔，鑽小洞用 2 檔。'],
  ['用完的電池要怎麼放？', ['離開螺絲和金屬的東西', '跟螺絲放在同一個鐵盒', '放在窗邊曬太陽'], '金屬碰到接點會短路，可能會起火。'],
  ['鑽完了，手電鑽要怎麼放下？', ['等它完全停下來再放', '還在轉就先放著', '用手握住夾頭讓它停'], '還在轉的時候碰到桌子，會跳起來。']
];
/* 小技巧：做到一半，阿Z 接手以後講的 */
const TIPS = {
  bore: ['從前面看一次，再從旁邊看一次，兩邊都是直的，洞才會直。可以在旁邊立一支直角規當參考。', '要鑽很粗的洞，先用細的鑽頭鑽一個小洞，再換粗的。這樣比較好對準，也比較省力。'],
  screw: ['起子頭要直直對準螺絲。歪歪的會滑開，把十字磨壞。', '多顆螺絲不要一次鎖緊。先全部鎖到一半，對齊了，再一顆一顆鎖到底。']
};

/* ---------- 共用的小工具 ---------- */
const m = makeTools(), A = m.all, D = [.12, 1, .85]; let knob = null, grab = null, anims = [], zoom = null, auto = null, sim = null;
const at = (x, y, z, w, h, d = D) => look(V(x, TY + m.root.position.y + y, z), w, h, d), anim = (sec, f, done) => anims.push({ t: 0, sec, f, done }), ease = k => k * k * (3 - 2 * k);
const ask = (list, next, show) => ctrl(opts(list.map(([t, ok, why, k]) => btn(t, () => { show?.(k); if (!ok) return bad(why); ctrl(); good('c', why); next(); })), true));
/* 檢查清單：每一項點一下就改好（或弄壞），全部對了才能往下 */
function checklist(items, next) {
  const draw = () => ctrl(opts(items.map(q => btn(q.name, () => { if (q.once && q.ok) return; q.ok = !q.ok; q.set(q.ok); q.cam?.(); if (q.ok && q.say) say('c', 'happy', q.say, 'good'); beep(q.ok ? 700 : 300); draw(); }, q.ok ? q.good : q.wrong, q.ok))));
  items.forEach(q => q.set(q.ok)); draw(); go('檢查完成', () => { const w = items.find(q => !q.ok); if (w) { w.cam?.(); return bad(w.why); } ctrl(); next(); });
}
/* 照順序做：need 是第幾步；-1 是錯的做法 */
function sequence(list, done) {
  let n = 0, busy = false; const total = list.filter(q => q.need >= 0).length;
  const draw = () => ctrl(opts(list.map(q => btn(q.t, () => { if (busy || q.need >= 0 && q.need < n) return; if (q.need != n) return bad(typeof q.why == 'function' ? q.why(n) : q.why); n++; busy = true; draw(); q.act(() => { busy = false; if (n == total) { ctrl(); done(); } }); }, q.need >= 0 && q.need < n ? '做好了' : '', q.need >= 0 && q.need < n)))); draw();
}
/* 拖曳：手指在桌面上滑多少，工具就動多少。也可以用按鈕、方向鍵、搖桿 */
function drag(move, keys, tip, top, axis = 'z') {
  knob = { move, keys, axis }; ctl.enabled = false; $('stage').classList.add('drag');
  ctrl(...(top || []), el('p', { className: 'tip', textContent: tip }), el('div', { className: 'nudge' + (keys.length < 2 ? ' one' : '') }, ...keys.map(([t, , d]) => { let h = 0; const b = btn(t, () => { }), stop = () => clearInterval(h); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); stop(); knob?.move(d); h = setInterval(() => { if (!knob || !b.isConnected) return stop(); knob.move(d); }, 60); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop; b.onclick = e => { if (!e.detail) knob?.move(d); }; return b; })));
}
const drop = () => { knob = grab = null; ctl.enabled = true; $('stage').classList.remove('drag'); };
const ray = new T.Raycaster(), flat = new T.Plane(V(0, 1, 0), -TY - .1), hit = V(0, 0, 0), cv = R.domElement;
const where = e => { const r = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam); return ray.ray.intersectPlane(flat, hit) ? hit[knob?.axis || 'z'] : null; };
cv.addEventListener('pointerdown', e => { if (knob && !grab) { const z = where(e); if (z !== null) { grab = { z, id: e.pointerId }; cv.setPointerCapture(e.pointerId); } } });
cv.addEventListener('pointermove', e => { if (!grab || grab.id != e.pointerId || !knob) return; const z = where(e); if (z === null) return; const d = z - grab.z; grab.z = z; knob.move(d); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (grab?.id == e.pointerId) grab = null; });
addEventListener('keydown', e => { const k = knob?.keys.find(q => q[1] == e.key); if (k && !e.target.closest?.('dialog')) { e.preventDefault(); knob.move(k[2]); } });
const meter = (t, id, cls = '') => el('div', { className: 'meter ' + cls }, t, el('div', {}, el('i', { id }))), fill = (id, v, hot) => { const e = $(id); if (e) { e.style.width = clamp(v, 0, 1) * 100 + '%'; e.className = hot ? 'hot' : ''; } };
/* 「看一看」動畫：一頁一頁按，看完才往下走 */
function study(kind, last, next) {
  const s = zoom = show(kind); let i = 0; ctrl(s.el);
  const page = () => go(i < s.n - 1 ? '下一個' : last, () => { if (++i < s.n) { s.to(i); page(); } else { if (zoom == s) zoom = null; ctrl(); next(); } }); page();
}

function tie(next) { good('c', '都穿對了！換你檢查自己。'); go('換我檢查自己', next); ctrl(); }

/* ---------- 往下鑽、往下鎖 ----------
   d 是真的做到多少（0 到 1），h 是手壓到多少：h 比 d 大就是在用力，h 比 d 小就是提起來了。
   lv 是扳機：0 放開、1 輕輕按、2 按到底。轉得越快、越用力，d 就走得越快；木屑塞住就走不動。 */
const SPIN = [0, 11, 26], NAMES = ['放開', '輕輕按', '按到底'];
function bore({ see, d0, d1, pos, prog, tip, label, clog = false, light = false, skid, boom, done, tips, mark }) {
  const F = .14, z0 = zoom = lens(see); let d = d0, h = d0 - (clog ? .12 : 0), lv = 0, c = 0, over = 0, warn = 0, slip = 0;
  const end = () => { sim = auto = null; if (zoom == z0) zoom = null; }, f = () => lv ? clamp((h - d) / F, 0, 1.2) : 0;
  const force = el('div', { className: 'meter zone' }, '壓多用力', el('div', {}, el('i', { id: 'mF' }), el('b'))), top = () => [z0.el, el('div', { className: 'two' }, force, meter(label, 'mP', 'p'))];
  const trig = el('div', { className: 'seg', role: 'group', ariaLabel: '扳機' }); const pull = n => { if (n == 2 && skid && d < .1) { pull(0); h = d0 - .1; return skid(); } if (mark && !n && d > .9) return stop(() => done(d)); if (mark && !n && lv && d > .15) say('c', 'normal', '膠帶還沒碰到木頭，再往下鑽一點點。'); lv = n; m.trig(n); draw(); beep([220, 440, 620][n], .06, .06); }, draw = () => trig.replaceChildren(el('span', { textContent: '扳機' }), ...NAMES.map((t, i) => btn(t, () => pull(i), undefined, i == lv)));
  const place = () => { pos(Math.min(h, d), d); z0.set({ d, h, f: f(), spin: SPIN[lv], clog: clog ? c : 0 }); fill('mP', (d - d0) / (d1 - d0)); fill('mF', f(), f() > .8); };
  const push = z => { if (!lv && z > 0 && h >= d) { if (!warn) { warn = 1; say('c', 'normal', '還沒有轉喔！先選「輕輕按」扳機，再往下壓。'); } return; } h = clamp(h + z * .085, d0 - .3, d + F * 1.15); };
  const hand = () => { drag(push, [['往下壓', 'ArrowDown', .09], ['往上提', 'ArrowUp', -.13]], tip, [...top(), trig]); draw(); place(); };
  const stop = g => { end(); drop(); ctrl(); m.st.spin = 0; lv = 0; m.trig(0); g(d); };
  sim = dt => {
    m.st.spin = lerp(m.st.spin, SPIN[lv], 1 - Math.exp(-dt * 9)); const p = f(), cut = lv && p > .12;
    if (cut) { const r = (lv == 1 ? .26 : .4) * p * (clog ? 1 - Math.min(1, c) ** 2 * .92 : 1) * (auto && tips ? auto.k : 1) * (mark ? .7 : 1), n = Math.min(mark ? 1.3 : d1, d + r * dt); if (mark && d < .93 && n >= .93) beep(990, .2); if (clog) c = Math.min(1.15, c + (n - d) * (mark ? 1.9 : 3.1)); prog(n, n - d); d = n; }
    if (clog && h < d - .08) { if (c > .3 && lv) m.spit(-HX, m.drill.position.y + .1, HZ, 1); c = Math.max(0, c - dt * 2.2); }
    over = p > .95 ? over + dt : 0; if (lv && light && lv == 2 && d > d0 + .01) return stop(() => boom('fast', d)); if (over > .7) return stop(() => boom('push', d));
    if (see == 'screw' && lv && p < .1 && d > .02) { slip += dt; if (slip > 1.6) { slip = -3; say('c', 'normal', '起子頭快滑開了！一邊轉，一邊往下壓著。'); } } else slip = Math.min(0, slip + dt);
    place(); if (mark && d > 1.17) return stop(() => boom('deep', d)); if (!mark && d >= d1 - 1e-6) return stop(() => { beep(880); done(d); }); if (tips && !auto && knob && d >= (d0 + d1) / 2) take();
  };
  function take() {
    drop(); beep(660); const N = tips.length, m0 = d, goal = i => m0 + (d1 - m0) * (i + 1) / (N + .3); let i = -1, w = 0;
    const next = btn('下一個小技巧', () => { if (i < 0) return; if (++i < N) tell(); else { next.disabled = true; next.textContent = '快做完了'; } }); next.className = 'go';
    const tell = () => { z0.tip(tips[i], `小技巧 ${i + 1}／${N}`); next.disabled = false; next.textContent = i < N - 1 ? '下一個小技巧' : '看完了，繼續'; };
    say('c', 'happy', '你做得很好！後半換我來，你看小畫面，學幾個小技巧。', 'good');
    ctrl(...top(), el('div', { className: 'opts auto' }, btn('我想自己做完', () => { auto = tips = null; h = d; pull(0); z0.tip(); say('a', 'focus', '好，你來！先按扳機，再往下壓。'); hand(); }), next)); next.disabled = true; lv = see == 'screw' ? 1 : 2; m.trig(lv); let lift = 0;
    auto = dt => { if (i < 0 && z0.read()) { i = 0; tell(); } const g = i < N ? goal(Math.max(0, i)) : 2; if (clog && c > .7 && !lift) lift = 1; if (lift) { lift += dt; h = d - .26 * Math.sin(Math.min(1, (lift - 1) / 1.3) * Math.PI); if (lift > 2.3) lift = 0; } else if (d < g) h = lerp(h, d + F * .5, 1 - Math.exp(-dt * 6)); else if (clog) { w += dt; h = d - .13 * (1 - Math.cos(w * 2)); } else h = lerp(h, d + F * .05, 1 - Math.exp(-dt * 6)); }; auto.k = see == 'screw' ? .6 : .5;
  }
  go(); h = clog ? h : d0; hand(); prog(d, 0);
}

/* ---------- 裝鑽頭 ---------- */
const SIDE = () => at(.3, .25, .15, 4.4, 2.6, [-.05, 1, .5]), NOSE = () => at(-.75, .35, -.3, 2.3, 1.5, [-.15, 1, .55]);
function bitStage() {
  put('back'); m.ready(); m.show('drill', 'bits'); m.lay(m.tray, -1.7, TY, .75, .1); m.tool('driver'); m.jawFit(); m.ring(5); m.rev(1); m.gear(2); m.side(-1, -.35); SIDE();
  say('a', 'normal', '我要做一個小火箭展示台。先鑽孔，再鎖螺絲。現在裝的是起子頭，要換成鑽頭。第一步做什麼？'); go();
  ask(FIRST, () => anim(.9, k => m.battery(0, 0, -ease(k) * 1.1), () => { beep(330); m.battery(0, 0, -1.1); go('看看有哪些鑽頭', () => { m.tool(''); m.jaws(1); at(-1.7, .15, .7, 2.3, 1.6, [0, 1, .5]); say('a', 'normal', '電池拿下來了，起子頭也拿下來了。盒子裡有三支，先看看哪裡不一樣。'); study('bits', '換我選', pick); }); }));
  function pick() { go(); say('c', 'normal', '我們要在木板上鑽洞。要選哪一支？'); ask(WHICH, () => { for (const k in m.loose) m.loose[k].visible = k != 'wood'; go('裝到夾頭上', fit); }); }
  function fit() {
    let tilt = .14, inn = 0, tight = false; const set = () => { m.tool('wood', inn, tilt); m.jaws(tight ? 0 : .7); }; NOSE(); say('a', 'normal', '我裝好了！可是看起來怪怪的。有三個地方不對。', 'happy');
    checklist([
      { name: '鑽頭的深度', ok: false, wrong: '只插進去一點點', good: '插到底了', why: '只插一點點，夾不牢，轉起來會飛出去。要插到底。', set: v => { inn = v ? 1 : 0; set(); }, cam: NOSE },
      { name: '鑽頭的位置', ok: false, wrong: '歪歪的，卡在兩個爪子中間', good: '在三個爪子的正中間', why: '鑽頭歪歪的，轉起來會一直晃，洞會變大，鑽頭也會斷。', set: v => { tilt = v ? 0 : .14; set(); }, cam: NOSE },
      { name: '夾頭', ok: false, wrong: '還鬆鬆的', good: '轉緊了', why: '夾頭沒有轉緊，鑽頭會在裡面打滑，或是掉出來。', set: v => { tight = v; set(); if (v) { const r = m.rotor.rotation.y; anim(.5, k => { m.rotor.rotation.y = r - ease(k) * 3; }); } }, cam: NOSE }
    ], () => { good('c', '都對了！先輕輕拉一下鑽頭，不會動才算夾緊。'); ctrl(why('jaws')); go('裝回電池，試轉一下', test); });
  }
  function test() { ctrl(); go(); SIDE(); anim(.9, k => m.battery(0, 0, -(1 - ease(k)) * 1.1), () => { m.battery(0); beep(330); say('a', 'focus', '鑽頭朝著沒有人的地方，輕輕按一下扳機，看它會不會晃。'); go('輕輕按一下', () => { go(); NOSE(); sim = dt => { m.st.spin = lerp(m.st.spin, 14, 1 - Math.exp(-dt * 6)); }; m.trig(1); later(() => { sim = null; m.st.spin = 0; m.trig(0); m.rev(0); finish(2, 'a', '轉得很穩，沒有晃！換鑽頭記三件事：先拿電池、插在正中間、轉緊再試轉。'); }, 2200); }); }); }
}

/* ---------- 鑽孔 ---------- */
const TOPY = TY + BK + BH, DEEP = BH + .05, boreAt = h => m.down(-HX, TOPY - h * DEEP, HZ), EYE = () => at(-.75, 1.05, .75, 3.7, 3.3, [.85, .5, .85]), LOW = () => at(-.7, .95, .7, 3.3, 3.1, [.95, .42, .8]), PANEL = () => at(.1, 1.3, .0, 3.3, 2.6, [-.55, .8, .75]);
function drilling() {
  put('back'); m.ready(); m.show('drill'); m.tool('wood'); m.jawFit(); m.ring(1); m.rev(-1); m.gear(1); m.stand(0, -1); at(.1, 1.3, .0, 3.3, 2.6, [-.55, .8, .75]);
  say('a', 'normal', '鑽孔以前，先看懂機器上的三個開關。'); study('ctrl', '換我來設定', () => {
    say('c', 'normal', '我們要在木板上鑽小洞。幫我把三個開關都調對。'); const RING = () => at(0, 1.75, -.6, 1.9, 1.5, [-.3, 1, .25]);
    checklist([
      { name: '正逆轉開關', ok: false, wrong: '反轉', good: '正轉', why: '反轉的時候，刀口是背對木頭的，鑽不進去，只會磨到發燙。', set: v => m.rev(v ? 1 : -1), cam: () => at(0, 1.35, .3, 1.9, 1.5, [-.8, .5, .35]) },
      { name: '扭力環', ok: false, wrong: '數字 5', good: '鑽頭的圖案', why: '轉到數字的話，鑽到一半就會喀喀喀停下來。鑽孔要用鑽頭的圖案。', set: v => m.ring(v ? 5 : 1), cam: RING },
      { name: '檔位', ok: false, wrong: '1 檔：慢', good: '2 檔：快', why: '鑽小洞要用 2 檔，轉得快，洞比較乾淨。', set: v => m.gear(v ? 2 : 1), cam: RING }
    ], () => { good('c', '都對了！調好以後，換我們看看木板。'); ctrl(why('gear')); go('去看木板', wood); });
  });
  function wood() {
    m.show('board', 'back', 'clamps', 'drill'); m.bores(0); m.ready(); let bk = false; m.stand(2.1, -1.3); const ALL = () => at(0, .25, .55, 4.4, 2.8, [-.35, .8, 1]); ctrl(); say('a', 'normal', '木板上的十字，是要鑽洞的地方。開始以前，有兩個地方不對。');
    const low = () => { m.back.visible = bk; m.board.position.y = TY + (bk ? BK : 0); m.clamps.children.forEach(c => { c.position.y = m.board.position.y + BH; }); }; m.clampAt(TOPY, false);
    checklist([
      { name: '木板下面', ok: false, wrong: '直接放在桌上', good: '墊了一塊廢木板', why: '沒有墊板，會鑽到桌子，木板底下也會裂出木刺。', set: v => { bk = v; low(); }, cam: ALL },
      { name: '木板', ok: false, wrong: '只是放著', good: '用兩個夾具夾住', why: '沒有夾住，鑽頭一咬到木頭，整塊木板就會跟著轉，打到手。', set: v => { m.clamps.visible = v; low(); }, cam: ALL }
    ], () => { good('c', '墊好了，也夾好了。右手握住握把，那左手要放在哪裡？'); m.show('drill', 'board', 'back', 'clamps'); EYE(); boreAt(-1.2); m.fist.visible = true; go(); ask(LEFT, () => { m.cup.visible = true; go('準備鑽', start); ctrl(why('backer', 'react')); }); }); ALL();
  }
  function start() { go(); boreAt(-.15); LOW(); say('c', 'normal', '鑽頭直直站好了。第一下要怎麼開始？'); ask(START, () => go('開始鑽', () => work(.0, .5))); }
  function work(d0, d1) {
    m.show('drill', 'board', 'back', 'clamps', 'pile'); m.hands(true); m.lay(m.pile, -HX, TOPY, HZ); LOW(); m.rev(1); const end = d0 > .8;
    say(end ? 'c' : 'a', 'focus', end ? '快鑽穿了！扳機只要輕輕按，兩隻手抓穩。' : d0 ? '木屑一多就提起來，讓它跑出來，再往下鑽。' : '扳機先選「輕輕按」，再慢慢往下壓。白框裡的力氣剛剛好。');
    bore({ see: 'bore', d0, d1, clog: true, light: end, tips: d0 < .45 ? TIPS.bore : null, label: '鑽了多少', tip: '按住畫面往下拖是壓，往上拖是提起來。鍵盤用上下鍵。', pos: h => boreAt(h), prog: (d, n) => { m.pileAt(.1 + d * .9); if (n && Math.random() < .5) m.spit(-HX, TOPY + .05, HZ); },
      skid: () => { crack(); anim(.5, k => m.down(-HX + Math.sin(k * 9) * .12 * (1 - k), TOPY + .02, HZ)); bad('一開始就按到底，鑽頭在木板上滑走了！先輕輕按，鑽出一個小坑再加快。'); },
      boom: (k, d) => { crack(); anim(.5, q => { boreAt(d); m.drill.rotation.y = Math.sin(q * Math.PI) * (k == 'fast' ? .3 : 0); m.drill.rotation.z = Math.sin(q * Math.PI * 3) * .03 * (1 - q); }, () => boreAt(d)); bad(k == 'fast' ? '鑽穿的那一下，鑽機甩了一下！快鑽穿的時候，扳機只能輕輕按。' : '壓太用力了，鑽頭都彎了！讓鑽頭自己切，只要輕輕往下壓。'); go('放輕，再鑽', () => work(d, d1)); },
      done: () => end ? out() : d1 < .6 ? stuck() : work(.86, 1) });
  }
  function stuck() { crack(); anim(.35, k => { m.drill.rotation.y = Math.sin(k * Math.PI * .5) * .22; }); say('a', 'fail', '哇！鑽頭卡住了，鑽機甩了一下！還好我有用兩隻手。怎麼辦？', 'bad'); go(); ask(STUCK, () => { m.rev(-1); anim(1.6, k => { m.st.spin = k < 1 ? -7 : 0; boreAt(lerp(.5, -.4, ease(k))); m.drill.rotation.y = .22 * (1 - ease(k)); }, () => { m.st.spin = 0; go('切回正轉，繼續鑽', () => work(.5, .86)); ctrl(why('spiral')); }); }); }
  function out() { m.st.spin = 8; sim = () => { m.st.spin = 8; }; boreAt(1); good('a', '鑽穿了！鑽頭還在洞裡慢慢轉。接下來要怎麼拿出來？'); go(); ask(OUT, () => { anim(1.3, k => boreAt(lerp(1, -1.4, ease(k))), () => { sim = null; m.st.spin = 0; m.hands(false); m.show('board', 'back', 'clamps', 'pile'); m.bores(1); at(-.5, .25, .5, 2.8, 2, [-.3, 1, .7]); let n = 1; const more = () => { if (n >= 4) return finish(3, 'a', '另外三個洞也用一樣的方法鑽好了！鑽孔記三件事：木板夾好、先慢再快、快鑽穿時放輕。'); m.bores(++n); beep(500 + n * 60, .08); later(more, 450); }; at(0, .2, .55, 3.8, 2.6, [-.25, 1, .6]); later(more, 500); }); }); }
}

/* ---------- 鎖螺絲 ---------- */
const DECK = TY + LEG + BH, UP0 = m.SL - .2, upAt = d => lerp(UP0, .012, d), driveAt = (d, up = 0) => { m.screwAt(0, upAt(d)); m.screws.children[0].rotation.y = m.rotor.rotation.y; m.down(-HX, DECK + upAt(d) + up, HZ); };
function screwing() {
  put('back'); m.ready(); m.show('drill', 'board', 'legs', 'clamps', 'screws'); m.stack(); m.clamps.visible = false; m.bores(4); for (let i = 0; i < 4; i++) m.screwAt(i, null); m.tool('driver'); m.jawFit(); m.rev(1); m.gear(2); m.ring(0); m.stand(2.1, -1.3); m.board.position.y = TY + LEG + .7; const ALL = () => at(0, .55, .55, 4.4, 3, [-.35, .7, 1]); ALL();
  m.pilots(0); say('a', 'normal', '木板的洞鑽好了。要鎖在兩支腳上面，腳也要先鑽洞。'); study('hole', '來鑽導孔', measure);
  /* 膠帶做深度記號：量、貼、鑽到膠帶就停 */
  const PD = .25, TIP = () => at(-.72, .38, -.28, 1.75, 1.2, [-.1, 1, .6]);
  function measure() {
    m.show('drill', 'gauge'); m.tool('pilot'); m.jawFit(); m.ring(5); m.battery(0, 0, -1.1); m.side(-1, -.35); m.lay(m.all.gauge, -1, TY, -.21); TIP();
    say('a', 'normal', '腳只有 3.4 公分厚，不可以鑽穿！螺絲會進去 2 公分多，所以導孔鑽 2.5 公分，比螺絲深一點點。用膠帶做記號，就知道什麼時候要停。');
    study('tape', '換我來貼', () => { go(); say('c', 'normal', '電池拿下來了，也換成細一點的鑽頭。導孔要 2.5 公分深，膠帶要貼在哪裡？'); ask(TAPE, () => { TIP(); anim(1.4, k => m.tape(PD, ease(k)), () => { beep(500); go('裝回電池，去鑽導孔', () => { go(); ctrl(); anim(.7, k => m.battery(0, 0, -(1 - ease(k)) * 1.1), () => { m.battery(0); beep(330); pilot(0); }); }); }); }, k => m.tape(k)); });
  }
  const legAt = h => m.down(-HX, TY + LEG - h * PD, HZ), NEAR = () => at(-.75, .75, .6, 2.8, 2.5, [.95, .38, .8]);
  function pilot(d0) {
    m.show('drill', 'legs', 'clamps', 'pile'); m.pilots(0); m.clampAt(TY + LEG); m.lay(m.pile, -HX, TY + LEG, HZ); m.tape(PD); m.hands(true); legAt(-.2); NEAR(); say('a', 'focus', '一樣先輕輕按，再往下壓。眼睛看藍色的膠帶，它一碰到木頭，就按「放開」！');
    bore({ see: 'tape', d0, d1: 1, mark: true, clog: true, label: '鑽了多少', tip: '按住畫面往下拖是壓，往上拖是提起來。', pos: h => legAt(h), prog: (d, n) => { m.pileAt(.1 + Math.min(1, d) * .5); if (n && Math.random() < .5) m.spit(-HX, TY + LEG + .05, HZ); },
      skid: () => { crack(); anim(.5, k => m.down(-HX + Math.sin(k * 9) * .08 * (1 - k), TY + LEG + .02, HZ)); bad('一開始就按到底，鑽頭在木頭上滑走了！先輕輕按，鑽出一個小坑再加快。'); },
      boom: (k, d) => { crack(); legAt(d); bad(k == 'deep' ? '鑽太深了！膠帶被木頭頂到滑上去，再鑽就穿了。膠帶一碰到木頭，就要放開。' : '壓太用力了，鑽頭都彎了！輕輕往下壓就好。'); go(k == 'deep' ? '膠帶重新量好，再試一次' : '放輕，再鑽', () => pilot(k == 'deep' ? 0 : d)); },
      done: d => { good('a', '停得剛剛好！膠帶碰到木頭，洞就是 2.5 公分深，沒有鑽穿。'); go('把鑽頭拿出來', () => { go(); m.st.spin = 8; sim = () => { m.st.spin = 8; }; anim(1, k => legAt(lerp(Math.min(1, d), -1.6, ease(k))), () => { sim = null; m.st.spin = 0; m.hands(false); m.show('legs', 'clamps', 'pile'); m.pilots(1); at(0, .2, .55, 3.8, 2.6, [-.25, 1, .6]); let n = 1; const more = () => { if (n >= 4) { say('c', 'happy', '另外三個也用同一個記號，每個洞都一樣深。接下來換成起子頭，鎖螺絲。', 'good'); return go('把木板放上去', deckOn); } m.pilots(++n); beep(500 + n * 60, .08); later(more, 450); }; later(more, 500); }); }); } });
  }
  function deckOn() { go(); ctrl(); m.tape(null); m.tool('driver'); m.jawFit(); m.ring(0); m.show('drill', 'board', 'legs', 'screws'); m.stand(2.1, -1.3); m.board.position.y = TY + LEG + .7; ALL();
    anim(.8, k => { m.board.position.y = TY + LEG + (1 - ease(k)) * .7; }, () => { m.clampAt(DECK); beep(330); say('c', 'normal', '木板和腳的洞都對齊了。換檔位：鎖螺絲要用慢又有力的那一檔。'); m.show('drill'); m.stand(0, -1); PANEL(); checklist([{ name: '檔位', ok: false, wrong: '2 檔：快', good: '1 檔：慢又有力', why: '2 檔太快，力氣也比較小，起子頭容易滑開，把螺絲頭磨壞。', set: v => m.gear(v ? 1 : 2), cam: () => at(0, 1.75, -.6, 1.9, 1.5, [-.3, 1, .25]) }], () => { go(); at(0, 1.75, -.6, 1.9, 1.5, [-.3, 1, .25]); say('c', 'normal', '再來是扭力環。第一顆螺絲，要先轉到哪裡？'); ask(TORQUE, () => { m.ring(0); go('對準螺絲', () => drive(0, .6)); ctrl(why('pilot')); }, k => m.ring(k)); }); });
  }
  const CLOSE = () => at(-.7, 1.1, .7, 3.3, 3.1, [.95, .42, .8]);
  function drive(d0, d1) {
    m.show('drill', 'board', 'legs', 'clamps', 'screws'); m.hands(true); CLOSE(); driveAt(d0); const last = d0 > .5;
    say('a', 'focus', last ? '數字調大一點了。輕輕按扳機，壓著它，再鎖一次。' : '起子頭插進十字裡，直直的。輕輕按扳機，一邊轉一邊往下壓。');
    bore({ see: 'screw', d0, d1, light: true, tips: last ? null : TIPS.screw, label: '鎖了多少', tip: '按住畫面往下拖，一直輕輕壓著。鍵盤用向下鍵。', pos: (h, d) => driveAt(d, Math.max(0, d - h) * .6), prog: () => { },
      boom: (k, d) => { crack(); anim(.5, q => { driveAt(d, Math.sin(q * Math.PI) * .12); m.drill.rotation.z = Math.sin(q * Math.PI) * .06; }); bad(k == 'fast' ? '轉太快了，起子頭滑出來，螺絲頭會磨壞！鎖螺絲只要輕輕按。' : '壓太用力了，木板都彎了！壓著不讓它滑開就好。'); go('重新對準', () => drive(d, d1)); },
      done: () => clicks(last) });
  }
  function clicks(last) { const z = zoom = lens('screw'), d = last ? 1 : .6; z.set({ d, h: d, f: .4, spin: 5, click: true }); for (let i = 0; i < 7; i++) later(() => beep(150, .04, .25), i * 130); anim(.9, k => { driveAt(d, Math.abs(Math.sin(k * 22)) * .012); }); ctrl(z.el); m.ring(last ? 2 : 0);
    if (!last) { say('a', 'wow', '喀喀喀！不會往下走了。可是螺絲頭還凸在外面，怎麼辦？'); go(); ctrl(z.el, opts(CLICK.map(([t, ok, y]) => btn(t, () => { if (!ok) return bad(y); zoom = null; ctrl(why('clutch')); good('c', y); m.ring(2); go('再鎖一次', () => drive(.6, 1)); })), true)); }
    else { good('a', '喀喀喀！螺絲頭跟木板一樣平了，剛剛好。'); go('放開扳機', () => { zoom = null; go(); ctrl(); anim(.8, k => driveAt(1, ease(k) * .9), () => { m.hands(false); m.show('board', 'legs', 'clamps', 'screws'); ALL(); let n = 1; const more = () => { if (n >= 4) { m.clamps.visible = false; return finish(4, 'a', '四顆都鎖好了！鎖螺絲記三件事：先有導孔、數字從小開始、聽到喀喀喀就放開。'); } const i = n++; anim(.45, k => { m.screwAt(i, upAt(ease(k))).rotation.y = -k * 18; }, more); beep(500 + n * 60, .08); }; more(); }); }); } }
}

/* ---------- 收拾 ---------- */
const deck = (s, x, z) => { for (const o of [m.board, m.legs, m.screws]) o.scale.setScalar(s); m.legs.position.set(x, TY, z); m.board.position.set(x, TY + LEG * s, z); m.screws.position.set(x, TY * (1 - s), z); };
function tidy() {
  put('back'); m.ready(); m.show('drill', 'board', 'legs', 'screws', 'bits', 'pile', 'charger'); m.stack(); m.clamps.visible = false; m.bores(4); for (let i = 0; i < 4; i++) m.screwAt(i, .012); m.tool('wood'); m.jawFit(); m.ring(5); m.gear(2); m.rev(1); for (const k in m.loose) m.loose[k].visible = k != 'wood';
  deck(.6, -2.1, -1.1); m.lay(m.tray, -1.9, TY, 1.05, .08); m.lay(m.charger, -.45, TY, -1.15); m.lay(m.pile, -.5, TY + .01, 1.0); m.pile.scale.setScalar(2.2); m.pileAt(1);
  const P = k => m.down(.75, TY + .55 + (1 - k) * .3, -.3); P(0); m.hands(true); m.st.spin = 14; sim = () => { m.st.spin = 14; }; at(.4, 1.1, .4, 4.6, 3.3, [.5, .6, 1]);
  say('a', 'normal', '鑽完了！我放開扳機，可是鑽頭還在轉一下下。可以放到桌上了嗎？'); go(); ask(DOWN, () => { let s = 14; sim = dt => { s *= Math.exp(-dt * 2.2); m.st.spin = s; }; anim(1.8, () => { }, () => { sim = null; m.st.spin = 0; m.rev(0); m.hands(false); m.side(.1, -.45); go('換下鑽頭', off); }); });
  function off() { go(); at(.4, .2, .25, 5, 3, [-.05, 1, .5]); say('c', 'normal', '鑽頭要拿下來收好。請照順序按。');
    sequence([
      { t: '轉鬆夾頭，拿下鑽頭', need: 2, why: n => n ? '鑽頭剛用完，還很燙！先等它變涼。' : '電池還在上面！碰到扳機，機器就會轉。先拿電池。', act: d => { m.jaws(.7); anim(.9, k => { m.tool('wood', 1 - ease(k) * 1.6); }, () => { m.tool(''); m.loose.wood.visible = true; beep(500); d(); }); } },
      { t: '拿下電池', need: 0, why: '', act: d => anim(.8, k => m.battery(0, 0, -ease(k) * 1.1), d) },
      { t: '用濕布把鑽頭弄涼', need: -1, why: '手會碰到鑽頭，濕布也會讓它生鏽。放著等它自己變涼就好。', act: d => d() },
      { t: '等鑽頭變涼', need: 1, why: '要先拿下電池，再等它變涼。', act: d => { const P = pin('還很燙', () => m.drill.localToWorld(V(0, .3, 0)), null, 40); later(() => { clearPins(); beep(440); d(); }, 1400); } }
    ], () => { good('a', '鑽頭放回盒子裡了。電池要放在哪裡？'); go(); ask(STORE, () => { anim(.9, k => { m.battery(0, 0, -1.1 + Math.sin(k * 3) * .1, 0); m.batt.visible = k < .95; }, () => { m.charger.visible = true; go('清手電鑽', care); }); }); }); }
  /* 清手電鑽：刷散熱孔、擦外面 */
  function care() {
    const X0 = -1.0, Z0 = -.12, TX = X0 + 2.1, TYY = TY + .69, NEAR = () => at(.75, .3, .05, 3.5, 2.6, [.1, 1, .8]), rest = () => { m.lay(m.brush, 2.35, TY, -.25, .05); m.brush.fist.visible = false; m.lay(m.cloth, 2.3, TY, -1.3, .1); m.cloth.fist.visible = false; };
    go(); m.show('drill', 'board', 'legs', 'screws', 'bits', 'pile', 'charger', 'brush', 'cloth');  m.batt.visible = false; m.grit(1); rest(); anim(.6, k => m.side(lerp(.1, X0, ease(k)), lerp(-.45, Z0, ease(k))));
    at(.2, .2, 0, 5.4, 3.2, [0, 1, .7]); say('c', 'normal', '電池拿掉了，按到扳機也不會轉，可以安心清手電鑽。先看看要注意什麼。'); study('care', '換我來清', brushIt);
    function brushIt() {
      const z = zoom = ventLens(); let u = 0, g = 1, over = false; NEAR(); m.brush.fist.visible = true; const place = () => m.lay(m.brush, TX + u, TYY, Z0, .5), upd = () => { z.set(g); fill('m1', 1 - g); }; place(); go(); say('a', 'focus', '用毛刷左右刷，把散熱孔和機身上的木屑刷下來。');
      drag(d => { if (over) return; const o = u; u = clamp(u + clamp(d, -.2, .2), -.5, .4); const mv = Math.abs(u - o); if (!mv) return; g = Math.max(0, g - mv * .22); place(); m.grit(g); if (Math.random() < .5) m.spit(TX + u, TYY, Z0 + .2, 1); upd();
        if (g < .04) { over = true; m.grit(0); z.set(0); drop(); zoom = null; rest(); ctrl(z.el); good('c', '散熱孔通了！最後用乾布把外面擦一擦。'); go('用乾布擦', wipeIt); } }, [['← 往左', 'ArrowLeft', -.14], ['往右 →', 'ArrowRight', .14]], '在畫面上左右滑，或按住下面的按鈕。', [z.el, el('div', { className: 'meter' }, '刷乾淨了多少', el('div', {}, el('i', { id: 'm1' })))], 'x'); upd();
    }
    function wipeIt() { go(); ctrl(); NEAR(); say('a', 'normal', '只用乾的布。水、酒精和汽油都不可以用，會弄壞機器。'); m.cloth.fist.visible = true; anim(2.4, k => m.lay(m.cloth, TX - .15 + Math.sin(k * 16) * .2, TYY + (1 - ease(Math.min(1, k * 5))) * .8, Z0 + .1, .15), () => { rest(); good('a', '亮晶晶！下次用的時候，馬達也不會太熱。'); ctrl(why('vent')); go('清桌上的木屑', clean); }); }
  }
  function clean() { go(); ctrl(); m.grit(0); m.batt.visible = false; m.show('board', 'legs', 'screws', 'bits', 'pile', 'charger', 'brush', 'drill'); m.batt.visible = false; m.side(.1, -.45); m.lay(m.brush, .75, TY, .3, .3); at(-.3, .2, .4, 4.8, 3, [.1, 1, .8]); say('c', 'normal', '桌上還有木屑，要怎麼清？'); ask(SWEEP, () => { m.brush.fist.visible = true; anim(1.5, k => { m.lay(m.brush, -.9 + k * 1.1, TY + .03, 1.0 + Math.sin(k * 20) * .06, .25); m.pile.position.x = -.5 + Math.max(0, k - .25) * .8; m.pile.scale.setScalar(Math.max(.01, 2.2 * (1 - Math.max(0, k - .6) * 2.5))); }, () => { m.pile.visible = false; m.brush.fist.visible = false; go('看看完成的作品', final); }); }); }
  function final() { go(); ctrl(); m.pile.scale.setScalar(1); m.show('board', 'legs', 'screws', 'rocket'); deck(1, 0, -.65); at(0, 1, -.1, 4.4, 3.2, [.15, .4, 1]); anim(1.3, k => m.lay(m.rocket, 0, DECK + .08 + (1 - ease(k)) * .8, 0, ease(k) * Math.PI * 2), () => finish(5, 'a', '小火箭有自己的展示台了！收拾記三件事：先拿掉電池、鑽頭涼了再拿、清乾淨才收。')); }
}

/* ---------- 每一格畫面 ---------- */
function tick(dt, clock) {
  for (const a of [...anims]) { if (!anims.includes(a)) continue; a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1) { anims = anims.filter(q => q != a); a.done?.(); } }
  if (knob) for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 1) { const y = g.axes[knob.axis == 'x' ? 0 : 1]; if (Math.abs(y) > .12) knob?.move(y * dt * 2.4); }
  if (auto) auto(dt); if (sim) sim(dt); if (zoom) zoom.step(dt); m.st.rpm = Math.min(3, Math.abs(m.st.spin) / 8);
}
function reset() { anims = []; drop(); zoom = auto = sim = null; m.st.spin = 0; for (const o of [m.board, m.legs, m.screws]) { o.position.set(0, 0, 0); o.scale.setScalar(1); } m.pile.scale.setScalar(1); for (const k in m.loose) m.loose[k].visible = true; m.rest0(); }

run({
  name: NAME, model: '充電式手電鑽', key: 'zzz-powerdrill-1', scale: 1, machine: m, stages, parts, wear, self, quiz, afterWear: tie, play: [bitStage, drilling, screwing, tidy], tick, reset, hum: r => 90 + r * 60,
  hello: '我的小火箭需要一個展示台！要用手電鑽鑽四個洞，再鎖上螺絲。陪我一起做，也一起學會保護自己的手。',
  metAll: '手電鑽的每個部分都認識了！等一下每一個都會用到。下一關先把自己穿戴好。',
  onPart: () => { },
  front: [V(-.1, 1.25, -.5), 7.6, 4, [0, .55, 1]], launch: [V(0, 1.6, -1.2), 5.8, 4.4, [0, .3, 1]], whole: [V(-.1, 1.2, 0), 7.2, 3.6, [0, .8, 1]],
  test: { get knob() { return knob; }, get anims() { return anims; }, get sim() { return sim; }, m }
});
