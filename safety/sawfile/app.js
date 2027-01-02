// 鋸切與銼磨任務：題目文字和操作關卡。共用的部分在 core.js，工具模型在 tools.js。
import { $, V, clamp, lerp, el, T, cam, R, look, ctl, act, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, later, finish, beep, crack, run } from './core.js';
import { makeTools, TY, BLADE, CUTX, SAWX, TUBE, TCUT, VTOP } from './tools.js';
import { lens, show } from './lens.js';
import { why } from './why.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '鋸切與銼磨', stages = ['認識', '穿戴', '手鋸', '手線鋸', '折鋸', '弓形鋸', '銼磨', '小考'];
const parts = [
  ['saw', '手鋸', '鋸木板用的。這把是雙面鋸，兩邊都有鋸齒，拿的時候只握木柄。', [3.2, 2], [0, 1, .6]],
  ['fret', '手線鋸', '鋸條很細，可以鋸出彎彎的線。鋸齒要朝下，往下拉的時候在切。', [3.4, 2.4], [0, 1, .7]],
  ['pin', 'V 形鋸台', '夾在桌邊用的木板。作品放在上面，鋸條在 V 形缺口裡上下動。', [2.6, 2.4], [0, 1, .6]],
  ['fold', '折鋸', '鋸木條用的，往回拉的時候在切。不用的時候可以折進握柄，打開以後一定要卡緊。', [4.4, 2], [0, 1, .6]],
  ['hack', '弓形鋸', '鋸金屬用的。鋸齒要朝前，往前推的時候在切，跟鋸木頭的折鋸相反。兩隻手一起拿。', [4, 2.2], [0, 1, .6]],
  ['vise', '虎鉗', '把材料緊緊夾住。有它幫忙，兩隻手才能都拿工具。', [2.4, 2], [.3, .6, 1]],
  ['file', '銼刀', '磨掉金屬的毛邊。木柄要裝好才可以用，不然尖尖的尾巴會刺到手。', [3.6, 1.8], [0, 1, .6]],
  ['sand', '砂紙和木塊', '把砂紙包在木塊上，磨出來才會平，也不會磨到手指。', [2, 1.5], [.2, .8, 1]],
  ['brush', '毛刷', '金屬屑又尖又利，要用毛刷掃，不可以用手撥，也不可以用嘴吹。', [2.2, 1.5], [.2, .8, 1]]
];
const wear = { apron: ['工作圍裙', '木屑和金屬屑會掉在衣服上，圍裙要先穿好。', true], goggles: ['護目鏡', '鋸條會斷，碎屑會飛，護目鏡要戴上。', true], mask: ['口罩', '鋸木頭和磨砂紙會有很細的木粉，口罩要戴好。', true], gloves: ['棉手套', '棉手套會被鋸齒勾住，把手拉過去。拿鋸子的時候不戴。', false], cape: ['披風', '寬鬆的東西會勾到鋸子。披風、外套、圍巾都要先脫掉。', false], card: ['識別證和吊牌', '低頭的時候，吊牌會垂到鋸齒旁邊。先拿下來放好。', false] };
const self = ['護目鏡和口罩都戴好了', '圍裙帶子綁在背後，沒有垂下來', '長頭髮綁好、收好', '袖口收好，不會垂到桌上', '穿包住腳趾的鞋子'];
/* 每一題：[選項, 對的寫 'ok', 說明, 畫面代號]。FIX 到 PUTSAW 是手鋸關 */
const FIX = [
  ['左手用力按住就好', '', '鋸子一拉，木板就會跟著動，手會滑到鋸齒旁邊。', 'hand'],
  ['用兩個夾具夾在桌上', 'ok', '對！夾緊了，木板不會轉，手也不用靠近鋸子。', 'clamp'],
  ['先鋸鋸看，會動再說', '', '等木板跳起來就來不及了。先固定，才可以拿鋸子。', 'none']
];
const TOOTH = [
  ['粗的那一邊', '', '粗齒是順著木紋切的。橫著切會把木頭撕裂，也比較容易卡住。', 1],
  ['細的那一邊', 'ok', '對！要把木紋切斷，用細齒，切口才整齊。', 0]
];
const START = [
  ['一開始就用力往回拉', '', '還沒有溝，鋸子會跳起來，滑到旁邊去。', 'jump'],
  ['手指放在線的正上方，幫忙對準', '', '手指就在鋸齒下面！手只能放在鋸子旁邊，不可以在線上。', 'under'],
  ['輕輕來回幾下，先鋸出一條淺溝', 'ok', '對。溝會帶住鋸子。有溝以後，左手就移開。', 'ok']
];
const ENDING = [
  ['加快速度，一口氣鋸斷', '', '最後會突然斷開，鋸子會衝出去，木板也會裂掉。'],
  ['左手扶住要掉的那一塊，放輕放慢', 'ok', '對！扶著，它就不會自己斷裂，掉下來砸到腳。'],
  ['剩一點點，用手折斷', '', '木板會從邊邊撕裂，斷口的木刺也會刺到手。']
];
const PUTSAW = [
  ['靠在桌邊，伸出來一點比較好拿', '', '有人走過去就會撞到鋸齒。', 'edge'],
  ['平放在桌子裡面，套上護套', 'ok', '對，不會伸出桌邊，也不會被踢到。', 'in'],
  ['立著靠在桌腳旁邊', '', '鋸子會倒下來，也會割到別人的腳。', 'leg']
];
const FRETHAND = [
  ['壓在鋸條的正前方', '', '鋸條就是往這邊切過去的！手不可以放在鋸齒前面。', 'front'],
  ['壓在鋸條的旁邊，離遠一點', 'ok', '對！木板壓得穩，手指也不在鋸齒前面。', 'side'],
  ['不用壓，一隻手鋸就好', '', '木板會跟著鋸子上下跳，鋸條一下就斷了。', 'none']
];
const TURN = [
  ['停下來，把鋸子用力轉過去', '', '鋸條很細，硬轉就會扭斷，斷掉的鋸條會彈出來。', 'snap'],
  ['用力往前推，硬鋸過去', '', '往前推得太用力，鋸條會彎、會斷。', 'snap'],
  ['鋸子一直上下動，慢慢轉木板', 'ok', '對！鋸子留在原地上下動，轉的是木板，鋸條就不會扭到。', 'ok']
];
const SNAPPED = [
  ['馬上用手把碎片撿起來', '', '斷掉的鋸條又細又尖，會刺進手指。不要用手撿。'],
  ['停下來，大家不要動，請老師處理', 'ok', '對！碎片可能掉在桌上或地上，讓老師收好，再換新的鋸條。'],
  ['剩下的半條還能用，繼續鋸', '', '斷掉的鋸條沒有固定，會刺到手。一定要換新的。']
];
const OPEN = [
  ['抓住鋸齒，把它拉開', '', '鋸齒很利，一拉就割到手。要碰只能碰鋸背，就是沒有齒的那一邊。'],
  ['按住開關，捏著鋸背慢慢打開', 'ok', '對！手只碰握柄和沒有齒的鋸背，慢慢打開。'],
  ['用力甩一下，把它甩開', '', '旁邊的同學會被鋸子打到，鋸子也可能彈回來。']
];
const LOCK = [
  ['直接開始鋸', '', '沒有卡緊的話，鋸到一半會突然折回來，夾到手指。'],
  ['聽到喀一聲，再輕輕壓鋸背，看會不會折回來', 'ok', '對！卡緊了才可以用。會晃、會折回來，就拿給老師看。'],
  ['用膠帶把它黏住', '', '膠帶黏不住。卡不緊的折鋸不能用，拿給老師。']
];
const SIDE = [
  ['朝前面，要往前推才會切', '', '再看一次，齒尖是斜斜地朝右邊，就是自己這邊。'],
  ['朝自己，要往回拉才會切', 'ok', '對！這把折鋸往回拉才會切。別把鋸子可能不一樣，每次都要自己看。'],
  ['不用看，兩邊都會切', '', '齒尖是斜的，只有往齒尖那邊動才會切。']
];
const STUCK = [
  ['用全身的力氣拉出來', '', '鋸子會突然彈出來，打到自己，鋸身也會彎掉。'],
  ['把握柄左右扭一扭', '', '一扭，鋸身就彎了，也可能斷掉。'],
  ['停下來，順著縫輕輕退出來，扶正再鋸', 'ok', '對！鋸子歪了，兩邊都被縫頂住。退出來扶正，就好拉了。']
];
const CLOSE = [
  ['手指放在握柄的溝裡，接住鋸子', '', '鋸齒就是折進這條溝！手指在這裡會被夾到，也會割到。', 'groove'],
  ['頂著桌子，用力壓回去', '', '鋸子會滑掉，也會突然折回來。', ''],
  ['按住開關，捏著鋸背慢慢折，手指離開溝', 'ok', '對！折好以後，鋸齒都收在握柄裡，就不會割到人。', 'ok']
];
const NOTCH = [
  ['用手指貼著鋸條，幫忙對準', '', '鋸子一滑，就會割到手指。手指不可以當尺。'],
  ['先用銼刀銼一個小缺口，再輕輕開始鋸', 'ok', '對！鋸條卡在缺口裡，就不會在圓圓的管子上滑來滑去。'],
  ['一開始就用最大的力氣推', '', '管子又圓又滑，鋸子會跳到旁邊去，打到虎鉗或手。']
];
const PICK = [
  ['馬上用手撿起來看', '', '剛鋸好的地方會燙，邊邊也很利，會割到手。'],
  ['等它變涼，戴工作手套再拿', 'ok', '對！拿的時候放下鋸子，戴工作手套。毛邊等一下用銼刀磨掉。'],
  ['用嘴吹一吹再拿', '', '一吹，金屬屑就飛進眼睛。邊邊還是很利。']
];
const CHIPS = [
  ['用嘴吹掉', '', '金屬屑會飛進眼睛，也會飛到同學臉上。', ''],
  ['用手掌撥到地上', '', '金屬屑像小刺，會刺進手裡。', ''],
  ['用毛刷掃到畚箕裡', 'ok', '對！掃乾淨，再倒進老師指定的桶子。', 'ok']
];
const HOLD = [
  ['用指尖壓著一小張砂紙磨', '', '指尖會磨破皮，木頭也會凹一塊。'],
  ['把砂紙包在木塊上，手握著木塊', 'ok', '對！木塊是平的，磨出來也會平，手也不會碰到砂紙。'],
  ['砂紙放在手掌心，用力搓', '', '手掌會磨破，力氣也不平均。']
];
const GRITS = [
  ['先用 240 號，再用 120 號', '', '順序反了。最後用 120 號，會留下比較深的刮痕。'],
  ['先用 120 號，再用 240 號', 'ok', '對！先用號碼小的磨平，再用號碼大的磨光滑。'],
  ['只用 240 號就好', '', '240 號的顆粒太細，粗粗的地方要磨很久。']
];
const WIPE = [
  ['用嘴把木粉吹走', '', '木粉會飛起來，自己和同學都會吸進去。'],
  ['用乾掃把用力掃', '', '用力掃，細細的木粉也會飛起來。'],
  ['用吸塵器吸，或用濕布擦', 'ok', '對！木粉不會飛起來。收好以後，記得洗手。']
];
const quiz = [
  ['用手鋸鋸木板以前，木板要怎麼固定？', ['用夾具夾在桌上', '用手按住', '用膝蓋頂著'], '木板會動，手就會滑到鋸齒旁邊。'],
  ['雙面鋸有粗齒和細齒。要橫著把木紋切斷，用哪一邊？', ['細齒', '粗齒', '兩邊都一樣'], '粗齒是順著木紋切的，橫著切會把木頭撕裂。'],
  ['拿到一把鋸子，怎麼知道往哪邊動才會切？', ['看齒尖朝哪一邊', '看握柄的顏色', '都往前推就對了'], '齒尖朝哪邊，往那邊動才會切。'],
  ['手鋸的第一下要怎麼開始？', ['輕輕來回，先鋸出一條淺溝', '用力往回拉', '手指放在線上幫忙對準'], '淺溝會帶住鋸子，鋸子就不會跳開。'],
  ['手線鋸的鋸齒要朝哪裡？', ['朝下，往握把那邊', '朝上', '哪邊都可以'], '往下拉的時候在切，木板才會貼緊鋸台。'],
  ['用手線鋸要轉彎，怎麼做？', ['鋸子上下動，慢慢轉木板', '停下來硬轉鋸子', '用力往前推'], '硬轉會把細細的鋸條扭斷。'],
  ['用手線鋸鋸彎線，木板要邊鋸邊轉，所以不用夾具夾，改用左手壓。左手要放哪裡？', ['鋸條的旁邊，離遠一點', '鋸條的正前方', '不用壓木板'], '鋸條會一直往前切，手放在正前方就會被鋸到。'],
  ['鋸條斷掉了，怎麼辦？', ['停下來，請老師處理', '用手撿碎片', '用剩下的半條繼續鋸'], '斷掉的鋸條很尖，會刺到手。'],
  ['折鋸打開以後，先檢查什麼？', ['有沒有卡緊', '顏色漂不漂亮', '重不重'], '沒有卡緊，會突然折回來夾到手。'],
  ['鋸子卡在木頭裡，怎麼辦？', ['停下來，順著縫退出來，扶正再鋸', '用全身力氣拉', '左右扭一扭'], '硬拉，鋸子會突然彈出來。'],
  ['木條快鋸斷了，左手要做什麼？', ['從下面托住要掉的那一塊', '放在鋸子的正下方', '用力把木條往下壓'], '托住了，木條才不會突然斷開或掉下去。'],
  ['收折鋸的時候，手指不可以放在哪裡？', ['握柄的溝裡', '握柄的外面', '鋸背上'], '鋸齒會折進溝裡。'],
  ['用弓形鋸鋸金屬管，鋸齒要朝哪裡？', ['朝前，離開自己', '朝後，朝向自己', '朝上'], '鋸金屬的弓形鋸，往前推的時候在切。'],
  ['金屬管要怎麼夾在虎鉗上？', ['要鋸的地方靠近鉗口', '要鋸的地方離鉗口很遠', '用手扶著就好'], '離太遠，管子會一直抖，鋸條也容易斷。'],
  ['剛鋸好的金屬管，可以馬上用手摸嗎？', ['不行，會燙，邊邊也很利', '可以', '吹一吹就可以'], '等它變涼，戴工作手套再拿。'],
  ['銼刀沒有木柄，可以用嗎？', ['不可以，拿給老師', '小心一點就可以', '包衛生紙就可以'], '尖尖的尾巴會刺進手掌。'],
  ['桌上有金屬屑，要怎麼清？', ['用毛刷掃', '用嘴吹', '用手撥'], '金屬屑會飛進眼睛，也會刺進手裡。'],
  ['用砂紙磨木頭，要往哪個方向磨？', ['順著木紋', '跟木紋垂直', '一直畫圈圈'], '順著木紋，才不會刮出一條一條的痕跡。'],
  ['一樣的力，為什麼尖的東西比較容易切進去？', ['碰到的面積小，壓力大', '尖的東西比較重', '尖的東西比較冷'], '壓力＝力 ÷ 受力面積，面積越小，壓力越大。'],
  ['夾具夾得越緊，木條越不容易滑動，是因為什麼？', ['摩擦力可以變得更大', '木條變輕了', '桌子變硬了'], '壓得越緊，摩擦力可以撐住的力就越大。'],
  ['砂紙的號碼越大，代表什麼？', ['顆粒越細，磨得越光滑', '顆粒越粗，磨得越快', '砂紙越大張'], '先用號碼小的磨平，再用號碼大的磨光滑。'],
  ['磨完的木粉要怎麼清？', ['用吸塵器吸，或用濕布擦', '用嘴吹', '用乾掃把用力掃'], '不要讓木粉飛起來。']
];

R.localClippingEnabled = true; // 鋁管的鋸縫用切面做
/* ---------- 共用的小工具 ---------- */
const m = makeTools(), A = m.all, D = [.12, 1, .85]; let knob = null, grab = null, anims = [], press = null, wob = null;
const at = (x, y, z, w, h, d = D) => look(V(x, TY + m.root.position.y + y, z), w, h, d), anim = (sec, f, done) => anims.push({ t: 0, sec, f, done }), ease = k => k * k * (3 - 2 * k);
const ask = (list, next, show) => ctrl(opts(list.map(([t, ok, why, k]) => btn(t, () => { show?.(k); if (!ok) return bad(why); ctrl(); good('c', why); next(); })), true));
/* 左手（平放壓著）：ry 是手的方向 */
const hp = V(0, 0, 0), palm = (x, y, z, snap, ry = -.6) => { if (!m.left.visible) snap = true; m.left.visible = true; m.left.rotation.y = ry; hp.set(x, y, z); if (snap) m.left.position.copy(hp); };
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
const meter = (t, id, cls = '') => el('div', { className: 'meter ' + cls }, t, el('div', {}, el('i', { id }))), fill = (id, v, hot) => { const e = $(id); if (e) { e.style.width = clamp(v, 0, 1) * 100 + '%'; e.className = hot ? 'hot' : ''; } };
/* 速度太快就會滑掉 */
const speed = { v: 0, m: 0, max: 0, boom: null };
const watch = (max, boom) => Object.assign(speed, { v: 0, m: 0, max, boom });
/* 穿戴關最後（core.js 會呼叫） */
function tie(next) { good('c', '都穿對了！換你檢查自己。'); go('換我檢查自己', next); ctrl(); }

/* 上下來回的動作：p 在 -a 到 a 之間。cut 是哪個方向在切（1＝往下拉或往回拉，-1＝往前推） */
let zoom = null, auto = null;
/* tips：做到一半以後，由阿Z接手自動做完，一次講一個小技巧。學生按「下一個」才換，不會自己跑掉；沒有 tips 就全部自己做 */
function strokes({ a, cut, see, rate, d0 = 0, d1 = 1, max, pos, prog, boom, keys, tip, label, done, tips }) {
  let p = 0, d = d0; const z0 = zoom = lens(see, () => speed.max ? speed.v / speed.max : 0), end = () => { auto = null; if (zoom == z0) zoom = null; };
  const top = () => [z0.el, el('div', { className: 'two' }, meter('速度', 'mS'), meter(label, 'mP', 'p'))], show = () => fill('mP', (d - d0) / (d1 - d0));
  const step = (n, r, cap = d1) => { const dz = n - p, on = dz * cut > 0; if (!dz) return; p = n; speed.m += Math.abs(dz); if (on) { d = Math.max(d, Math.min(cap, d + Math.abs(dz) * r)); prog(d, Math.abs(dz)); } pos(p, d, on); z0.set(p, d, on, Math.abs(dz)); show(); if (d >= d1 - 1e-6) { end(); drop(); ctrl(); watch(0); beep(880); done(p); } };
  const hand = () => { drag(z => { step(clamp(p + z, -a, a), rate); if (tips && knob && d >= (d0 + d1) / 2) take(); }, keys, tip, top()); show(); };
  function take() {
    drop(); beep(660); const N = tips.length, m0 = d, goal = i => m0 + (d1 - m0) * (i + 1) / (N + .3), beat = a * 2.6 + .5, slow = (goal(0) - m0) / (7 / beat * 2 * a); let i = -1, w = Math.asin(clamp(p / a, -1, 1));
    const next = btn('下一個小技巧', () => { if (i < 0) return; if (++i < N) tell(); else { next.disabled = true; next.textContent = '快做完了'; } }); next.className = 'go';
    const tell = () => { z0.tip(tips[i], `小技巧 ${i + 1}／${N}`); next.disabled = false; next.textContent = i < N - 1 ? '下一個小技巧' : '看完了，繼續'; };
    say('c', 'happy', '你做得很好！後半換我來，你看小畫面，學幾個小技巧。', 'good');
    ctrl(...top(), el('div', { className: 'opts auto' }, btn('我想自己做完', () => { auto = null; tips = null; z0.tip(); say('a', 'focus', '好，你來！一樣慢慢的。'); hand(); }), next)); next.disabled = true; show();
    auto = dt => { w += dt * Math.PI * 2 / beat; if (i < 0 && z0.read()) { i = 0; tell(); } i < N ? step(a * Math.sin(w), slow, goal(Math.max(0, i))) : step(a * Math.sin(w), (d1 - m0) / (2 * a)); };
  }
  go(); watch(max, () => { end(); drop(); ctrl(); crack(); boom(p, d); }); hand(); pos(p, d, true); prog(d, 0); z0.set(p, d, true, 0);
}
/* 「看一看」動畫：一頁一頁按，看完才往下走 */
function study(kind, last, next) {
  const s = zoom = show(kind); let i = 0; ctrl(s.el);
  const page = () => go(i < s.n - 1 ? '下一個' : last, () => { if (++i < s.n) { s.to(i); page(); } else { if (zoom == s) zoom = null; ctrl(); next(); } }); page();
}
/* 小技巧的文字 */
const TIPS = {
  hand: ['鋸子放斜一點，不要整片平平地壓在木板上，比較好拉，也看得到線。', '用鋸子的整段來鋸，拉長長的一下。短短的來回，只有中間的齒會變鈍。'],
  fret1: ['手臂放鬆，讓整條鋸條都用到。只用中間一小段，那裡會特別快變鈍。', '鋸在線的外面一點點，不要壓在線上。最後再用砂紙慢慢磨到線。'],
  fret2: ['轉彎的時候手不要停。鋸子在原地上下動，木板一次只轉一點點。', '彎太急，轉不過去？先把旁邊不要的木頭鋸掉一小塊，就有空間可以轉。'],
  fold: ['手肘往正後方拉，鋸子才會走直線。眼睛從鋸子的正上方看。', '鋸在線的旁邊，不要壓在線上。鋸縫也有寬度，會吃掉一點木頭。'],
  hack: ['一下一下拉長，讓整條鋸條都用到，鋸齒才不會只磨鈍中間。', '手推直，不要左右扭。鋸條又薄又硬，一扭就容易斷。'],
  file: ['往前推的時候，也慢慢往旁邊移一點點，磨出來的面會更平。', '小齒塞滿金屬屑，就磨不動了。用銼刀刷順著齒的方向刷乾淨。'],
  sand: ['邊邊和尖角輕輕帶過就好，磨太多會變圓。', '把木板拿到燈光旁邊，從側面看。還有刮痕的地方，再多磨幾下。']
};
const PULL = [['往下拉', 'ArrowDown', .07], ['往上推', 'ArrowUp', -.07]], BACK = [['往回拉', 'ArrowDown', .09], ['往前推', 'ArrowUp', -.09]], FWD = [['往前推', 'ArrowUp', -.09], ['往回拉', 'ArrowDown', .09]];

/* ---------- 手鋸：從「手工具」搬過來，鋸火箭的底座 ---------- */
const STILT = -.3, sawAt = (p, d, up = 0, x = SAWX) => { m.saw.position.set(x, TY + .2 - d * .2 + up + Math.sin(-STILT) * p, 1.15 + Math.cos(STILT) * p); m.saw.rotation.set(STILT, 0, 0); };
function handsaw() {
  put('back'); m.ready(); m.show('board', 'saw'); m.sawn(0); const flat = z => { m.flip(0); m.sIn.rotation.z = Math.PI / 2; m.lay(m.saw, -1, TY + .03, z, Math.PI / 2); }; flat(-.4);
  const ALL = () => at(-1.6, .1, 1, 5.6, 3.6, [-.25, .8, 1]), CUT = () => at(-3.1, .1, 1.8, 3.7, 3.3, [-.5, .95, .75]); ALL(); go(); say('a', 'normal', '先做小火箭的底座。我要把左邊這一段鋸下來，線已經畫好了。木板要怎麼固定？');
  let bump = 0; const still = () => m.lay(A.board, 0, 0, 0), grip = on => { A.stickClamps.visible = on; if (on) pairs([-1.5, TY + .2, 1.15], [-2.4, TY + .2, 1.15]); };
  ask(FIX, () => go('拿起鋸子', side), k => { m.left.visible = false; grip(k == 'clamp'); still(); if (k == 'hand') palm(-2.5, TY + .3, 1.35, true, 0); if (k != 'clamp') { crack(); const id = ++bump; anim(.9, q => { if (id != bump) return; const s = Math.sin(q * Math.PI); m.lay(A.board, -s * .1, s * .12, s * .25, -s * .1); }); } });
  function side() { go(); bump++; still(); m.flip(0); m.lay(m.saw, -3, TY + .55, 1.1, Math.PI / 2); at(-1.7, .85, 1.1, 4.8, 2.4, [0, .12, 1]); say('c', 'normal', '雙面鋸有兩種鋸齒，一邊粗、一邊細。我們要橫著把木紋切斷，哪一邊朝下？'); ask(TOOTH, () => go('先看鋸齒', dir), k => m.flip(k)); }
  function dir() { m.flip(0); m.lay(m.saw, SAWX, TY + .6, 1.1); at(SAWX, .85, 1.2, 2.9, 1.7, [-1, .04, .06]); say('c', 'normal', '先停一下！每次拿到鋸子，都要先看齒尖朝哪一邊。'); study('dir', '對準線', begin); } // 從左邊看：前面在左、自己在右，跟小圖一樣
  function begin() { go(); m.saw.fist.visible = true; sawAt(-.3, 0, .02); CUT(); say('a', 'normal', '鋸子放在線的外側，留 1 公釐給砂紙磨。第一下要怎麼開始？'); ask(START, () => { palm(-4.1, TY + .3, 1.4, false, 0); m.sawn(.06); sawAt(-.3, .06); go('開始鋸', () => work(.06, .8)); }, k => { if (k == 'under') return palm(SAWX - .3, TY + .3, 1.3, true, -1); m.left.visible = false; if (k == 'jump') { crack(); anim(.7, q => sawAt(-.3 + q * .5, 0, Math.sin(q * Math.PI) * .45, SAWX + Math.sin(q * Math.PI) * .4), () => sawAt(-.3, 0, .02)); } }); }
  function work(d0, d1) {
    CUT(); m.saw.fist.visible = true; const end = d0 >= .8; if (end) palm(-4.1, TY + .3, 1.4, false, 0); else m.left.visible = false; say(end ? 'c' : 'a', 'focus', end ? '左手扶好了。現在放輕、放慢，把最後一點鋸完。' : '木板有夾具夾著，左手離開。往回拉的時候用力，往前推的時候放鬆。');
    strokes({ tips: end ? null : TIPS.hand, see: 'hand', a: .85, cut: 1, rate: .085, d0, d1, max: end ? 4.5 : 9, keys: BACK, tip: '按住畫面，上下來回拖。鍵盤用向下鍵拉、向上鍵推。', label: '鋸了多少', pos: (p, d) => sawAt(p, d), prog: (d, n) => { m.sawn(d); if (n && Math.random() < .6) m.spit(SAWX, TY + .12, 1.65); },
      boom: (p, d) => { if (end) { m.boardOff.rotation.z = .3; m.boardOff.position.y -= .1; bad('太快了！木板突然斷開，邊邊裂掉，鋸子也衝出去。最後一定要慢。'); } else { anim(.5, q => sawAt(p + q * .4, d, Math.sin(q * Math.PI) * .4, SAWX + q * .35)); bad('太快了，鋸子從溝裡跳出來！慢慢拉長長的一下，比快快鋸更省力。'); } go('重新對準，再鋸', () => work(d, d1)); }, done: () => end ? off() : ending() });
  }
  function ending() { say('a', 'wow', '只剩一點點就斷了！最後這一點，要怎麼鋸？'); go(); ask(ENDING, () => { palm(-4.1, TY + .3, 1.4, false, 0); go('慢慢鋸完', () => work(.8, 1)); }); }
  function off() { const f = m.boardOff; anim(1, k => { f.position.set(SAWX - .475 - ease(k) * .3, TY + .1 - ease(k) * .05, 1.15 + ease(k) * .1); palm(-4.1 - ease(k) * .3, TY + .28, 1.4, false, 0); }, () => { m.show('saw'); lay('mid'); at(.4, -.1, .6, 6, 4); good('a', '漂亮，沒有裂開！鋸子用完了，要放在哪裡？'); ask(PUTSAW, () => finish(2, 'a', '手鋸記三件事：先夾緊、先鋸一條淺溝、最後扶著慢慢鋸。'), lay); }); }
  function lay(k) { flat(0); m.sheath.visible = k == 'in'; if (k == 'leg') return m.lay(m.saw, 1.7, 1.02, 2.05, 0, -(Math.PI / 2 - .3)); if (k == 'edge') m.lay(m.saw, 1.2, TY + .03, 1.3); }
}

/* ---------- 手線鋸：桌子抬高，小零阿Z 站到桌上 ---------- */
const LIFT = 1.95, fretAt = p => m.lay(m.fret, BLADE.x, BLADE.y - p, BLADE.z);
function fretsaw() {
  put('back'); m.ready(); m.lift(LIFT); for (const [w, x] of [['a', -1.9], ['c', 1.9]]) Object.assign(act[w], { x, z: -.85, y: TY + LIFT, ry: x < 0 ? .35 : -.35 });
  m.show('fret', 'pin', 'ply', 'pinClamps'); m.lay(m.pin, 0, TY, 0); m.plyAt(0); fretAt(0); m.pinClamps.children.forEach((c, i) => { c.scale.set(1, .9, 1); c.position.set(i ? 1.78 : -1.78, TY + .14, 1.25); });
  const ALL = () => at(.1, -.3, 2.2, 5.4, 4.4, [-.75, .5, 1]), NEAR = () => at(.05, .1, 2.15, 3.4, 2.8, [.5, 1.2, .55]), SIDE = () => at(0, 0, 2.6, 3.2, 2.5, [-1, .2, .12]); ALL();
  say('a', 'normal', '我要鋸出小火箭的尾翼，邊邊是彎的，所以用手線鋸。開始以前，有三個地方不對。'); let down = false, tight = false;
  checklist([
    { name: '鋸齒的方向', ok: false, wrong: '朝上', good: '朝下，往握把那邊', why: '鋸齒朝上，往上推的時候會把木板掀起來。要朝下。', set: v => { down = v; m.fretBlade(down, tight); }, cam: () => at(0, 0, 2.3, 1.5, 1.3, [-1, .15, .1]) },
    { name: '鋸條', ok: false, wrong: '鬆鬆的', good: '拉緊了', why: '鋸條鬆鬆的，會亂跑，也很容易斷。請老師幫忙拉緊。', set: v => { tight = v; m.fretBlade(down, tight); }, cam: SIDE },
    { name: '鋸台', ok: false, wrong: '只是放著，會滑', good: '用夾具夾在桌邊', why: '鋸台沒有夾住，一拉就會滑走。用夾具夾緊。', set: v => { m.pinClamps.visible = v; }, cam: ALL }
  ], () => { NEAR(); say('c', 'normal', '都對了。這次夾具夾的是鋸台，不是木板。木板等一下要轉彎，所以用左手壓著。左手要放在哪裡？', 'good'); m.fret.fist.visible = true; go(); ask(FRETHAND, () => { go('開始鋸', () => cut(0, .5)); ctrl(why('press')); }, k => { if (k == 'none') m.left.visible = false; else k == 'front' ? palm(.05, TY + .31, 1.35, false, -.5) : palm(-.95, TY + .31, 1.8, false, -.12); }); });
  const holdPly = d => palm(lerp(-.95, -.55, d), TY + .31, lerp(1.8, 3.05, d), false, lerp(-.12, .1, d)); // 左手跟著木板走，一直在鋸條旁邊
  function cut(d0, d1) {
    NEAR(); m.snap(false); m.fret.fist.visible = true; holdPly(d0); say('a', 'focus', d0 ? '鋸子在原地上下動，木板會慢慢轉。不要急，讓鋸條自己切。' : '鋸條站直，往下拉的時候在切。輕輕的、慢慢的，不用往前推。');
    strokes({ see: 'fret', a: .42, cut: 1, rate: .05, d0, d1, max: 4.5, keys: PULL, tip: '按住畫面，上下來回拖。鍵盤用向下鍵拉、向上鍵推。', label: '鋸了多少', tips: d1 < 1 ? TIPS.fret1 : TIPS.fret2, pos: fretAt, prog: (d, n) => { m.plyAt(d); holdPly(d); if (n && Math.random() < .5) m.spit(BLADE.x, TY + .1, BLADE.z); },
      boom: (p, d) => { m.snap(true); m.fret.fist.visible = false; bad('太快了，鋸條斷掉了！還好你有戴護目鏡。'); go('接下來怎麼辦？', () => { go(); say('c', 'normal', '鋸條斷了，碎片掉在附近。第一步要做什麼？'); ask(SNAPPED, () => go('換好新鋸條，再鋸', () => cut(d, d1))); }); }, done: () => d1 < 1 ? turn() : off() });
  }
  function turn() { say('a', 'wow', '鋸到彎彎的地方了！要怎麼轉彎？'); go(); ask(TURN, () => { go('慢慢轉彎', () => cut(.5, 1)); ctrl(why('kerf')); }, k => { m.snap(k == 'snap'); if (k == 'snap') crack(); }); }
  function off() { m.left.visible = false; m.fret.fist.visible = false; m.fret.visible = false; m.line.visible = m.kerf.visible = false; anim(1, k => { m.rest.position.y = 0; m.ply.fin.position.set(ease(k) * .55, ease(k) * .6, ease(k) * .45); }, () => finish(3, 'a', '尾翼鋸好了！手線鋸記三件事：齒朝下、手不在鋸齒前面、轉彎時轉木板。')); ALL(); }
}

/* 夾具放在哪裡 */
const pairs = (...at) => m.stickClamps.children.forEach((c, i) => { c.visible = !!at[i]; if (at[i]) c.position.set(...at[i]); });

/* ---------- 折鋸 ---------- */
const TILT = -.28, foldAt = (p, d, up = 0) => { m.fold.rotation.set(TILT, 0, 0); m.fold.position.set(CUTX, TY + .26 - d * .34 + up + Math.sin(-TILT) * p, 1.25 + Math.cos(TILT) * p); };
function folding() {
  put('back'); m.ready(); m.show('fold'); m.openFold(0); m.foldIn.rotation.z = Math.PI / 2; m.foldIn.position.set(0, 0, 0); m.lay(m.fold, 0, TY + .7, -1.5); const SHOW = () => at(.1, .7, -.1, 4.6, 4.2, [-.25, 1, .6]); SHOW();
  say('a', 'normal', '接下來鋸火箭的身體，是一根木條，用折鋸。折鋸現在收在握柄裡，要怎麼打開？'); go(); ask(OPEN, () => { m.fold.fist.visible = true; anim(1.2, k => m.openFold(ease(k)), () => { beep(300, .08, .2); go('打開了，然後呢？', lock); }); });
  function lock() { go(); say('c', 'normal', '鋸子打開了。開始鋸以前，還要做什麼？'); ask(LOCK, () => go('去鋸木條', ready)); }
  function ready() { m.show('fold', 'stick', 'stickClamps'); pairs([-1.6, TY + .34, 1.25], [-2.4, TY + .34, 1.25]); m.foldIn.rotation.z = 0; m.fold.fist.visible = true; m.cradle.visible = false; m.stickCut(.05); foldAt(0, .05); CUT(); say('a', 'normal', '木條夾好了，淺溝也鋸好了。要鋸的地方伸出桌邊一點點，才不會鋸到桌子。', 'happy'); go('先看鋸齒', () => { TEETH(); side(); }); ctrl(why('clamp', 'grain')); }
  const TEETH = () => { foldAt(0, 0, .5); m.fold.rotation.x = 0; at(CUTX, .6, .95, 2.9, 1.7, [-1, .04, .06]); }; // 從左邊看：前面在左、自己在右，跟小圖一樣
  function side() { go(); say('c', 'normal', '換了一把鋸子，要再看一次鋸齒。右邊是自己這邊，折鋸的齒尖朝哪一邊？'); ask(SIDE, () => { ctrl(why('clamp', 'grain')); go('開始鋸', () => { foldAt(0, .05); work(.05, .5); }); }); }
  const CUT = () => at(-3.05, .1, 1.9, 4, 3.4, [-.55, .9, .75]);
  function work(d0, d1) {
    CUT(); m.fold.fist.visible = true; const end = d0 > .8; m.left.visible = false; m.cradle.visible = end; say(end ? 'c' : 'a', 'focus', end ? '快斷了！左手從下面托住要掉的那一塊。鋸子放輕、放慢。' : '往回拉的時候在切，往前推的時候放鬆。拉長長的，不用快。');
    strokes({ tips: d0 < .1 ? TIPS.fold : null, see: 'fold', a: .75, cut: 1, rate: .09, d0, d1, max: end ? 5 : 9, keys: BACK, tip: '按住畫面，上下來回拖。鍵盤用向下鍵拉、向上鍵推。', label: '鋸了多少', pos: (p, d) => foldAt(p, d), prog: (d, n) => { m.stickCut(d); if (n && Math.random() < .6) m.spit(CUTX, TY + .2, 1.5); },
      boom: (p, d) => { anim(.5, q => foldAt(p, d, Math.sin(q * Math.PI) * .4)); bad(end ? '太快了！最後會突然斷開，鋸子會衝出去。' : '太快了，鋸子從溝裡跳出來！慢慢拉長長的一下，更省力。'); go('重新對準，再鋸', () => work(d, d1)); }, done: () => end ? off() : d1 < .6 ? stuck() : work(.84, 1) });
  }
  function stuck() { crack(); m.fold.rotation.set(TILT, -.05, .07); say('a', 'fail', '咦？鋸子卡住了，拉不動！怎麼辦？', 'bad'); ask(STUCK, () => { foldAt(0, .5); go('扶正了，繼續鋸', () => work(.5, .84)); ctrl(why('bind')); }); go(); }
  function off() { const f = m.stickOff; anim(.9, k => { f.position.x = CUTX - .825 - ease(k) * .35; f.position.y = TY + .17 - ease(k) * .06; }, () => { m.show('fold'); m.fold.fist.visible = false; m.foldIn.rotation.z = Math.PI / 2; m.lay(m.fold, 0, TY + .7, -1.5); SHOW(); good('a', '鋸斷了，很整齊！折鋸用完要收起來，怎麼折？'); const P = pin('握柄的溝', m.groove, null, 30); ask(CLOSE, () => { m.fold.fist.visible = false; clearPins(); anim(1.2, k => m.openFold(1 - ease(k)), () => finish(4, 'a', '折鋸記三件事：打開要卡緊、快斷時托住木頭、折回去時手指離開溝。')); }); }); }
}

/* ---------- 弓形鋸 ---------- */
const hackAt = (p, d, up = 0) => m.lay(m.hack, TCUT, TUBE.y + .135 - d * .27 + up, p);
function hacksaw() {
  put('back'); m.ready(); m.show('vise', 'pipe', 'hack'); m.jaw.position.z = 0; let fwd = false, tight = false, x = 1.75; m.hack.rotation.set(0, 0, 0); m.lay(m.hack, 2.45, TY + .12, .1, 0, 0, -1.35); m.pipeCut(x, 0);
  const ALL = () => at(.75, .6, .1, 5.2, 3.6, [.35, .75, 1]), CUT = () => at(.7, .95, .25, 4, 3, [.75, .8, .75]), SAW = () => at(2.3, .2, .1, 3.6, 2.4, [.1, 1, .45]); ALL();
  say('a', 'normal', '小火箭的噴嘴是鋁管，是金屬。鋸金屬要換成弓形鋸。先看看鋸齒哪裡不一樣。');
  const LAID = [2.45, TY + .12, .1, 0, 0, -1.35]; m.hackBlade(true, true); m.hack.rotation.set(0, 0, 0); m.lay(m.hack, 1.75, TY + 2.2, .2); at(1.75, 2.05, .1, 3.4, 2, [1, .05, .04]); // 從右邊看：前面在右、自己在左，跟小圖一樣
  study('teeth', '去檢查弓形鋸', () => { m.lay(m.hack, ...LAID); ALL(); say('a', 'normal', '要用弓形鋸鋸金屬了。先看一遍，有四個地方不對。');
  checklist([
    { name: '鋸齒的方向', ok: false, wrong: '朝後', good: '朝前', why: '弓形鋸往前推的時候在切，鋸齒要朝前，也就是離開自己的方向。', set: v => { fwd = v; m.hackBlade(fwd, tight); }, cam: SAW },
    { name: '鋸條', ok: false, wrong: '鬆鬆的', good: '拉緊了', why: '鋸條太鬆會扭來扭去，一用力就斷。請老師幫忙轉緊。', set: v => { tight = v; m.hackBlade(fwd, tight); }, cam: SAW },
    { name: '要鋸的地方', ok: false, wrong: '離虎鉗太遠', good: '靠近虎鉗', why: '離虎鉗太遠，管子會一直抖，鋸條就容易斷。', set: v => { x = v ? TCUT : 1.75; m.pipeCut(x, 0); tilt(); }, cam: ALL },
    { name: '虎鉗', ok: false, wrong: '沒有轉緊', good: '轉緊了', why: '虎鉗沒有轉緊，管子會跟著鋸子轉。再轉緊一點。', set: v => { loose = !v; m.jaw.position.z = v ? 0 : .12; m.screw.rotation.z = v ? .9 : 0; tilt(); }, cam: ALL }
  ], start); }); var loose;
  function tilt() { m.pipe.rotation.z = loose ? -.12 : 0; }
  function start() { CUT(); m.hack.fist.visible = m.hack.left.visible = true; hackAt(0, 0, .35); say('c', 'normal', '都對了。右手握住握把，左手扶住鋸子前面。管子圓圓滑滑的，第一下要怎麼開始？', 'good'); go(); ask(NOTCH, () => { m.pipeCut(TCUT, .06); hackAt(0, .06); go('開始鋸', () => work(.06, .8)); ctrl(why('torque', 'teeth')); }); }
  function work(d0, d1) {
    CUT(); m.hack.fist.visible = m.hack.left.visible = true; const end = d0 >= .8; say(end ? 'c' : 'a', 'focus', end ? '快斷了！最後一點放輕、放慢，不要用力壓。' : '往前推的時候輕輕壓，往回拉的時候放鬆。一秒鐘不要超過一下。');
    strokes({ tips: end ? null : TIPS.hack, see: 'hack', a: .85, cut: -1, rate: .07, d0, d1, max: end ? 4 : 6.5, keys: FWD, tip: '按住畫面，上下來回拖。鍵盤用向上鍵推、向下鍵拉。', label: '鋸了多少', pos: (p, d, c) => hackAt(p, d), prog: (d, n) => { m.pipeCut(TCUT, d); if (n && Math.random() < .6) m.spit(TCUT, TUBE.y - .1, 0, true); },
      boom: (p, d) => { anim(.5, q => hackAt(p, d, Math.sin(q * Math.PI) * .25)); bad(end ? '太快了！管子突然斷開，手會撞到虎鉗。' : '太快了，鋸條又熱又抖，很容易斷！慢慢推，用整條鋸條來切。'); go('放慢，再鋸', () => work(d, d1)); }, done: () => end ? off() : work(.8, 1) });
  }
  function off() { const f = m.pipeOff; anim(.55, k => { f.position.set(TCUT + .1 + k * .5, -k * k * (TUBE.y - TY - .13), 0); f.rotation.z = -Math.PI / 2 - Math.sin(k * Math.PI) * .5; }, () => { crack(); m.hack.fist.visible = m.hack.left.visible = false; m.lay(m.hack, 2.45, TY + .12, -.1, 0, 0, -1.35); f.position.x = TCUT + .35; f.position.z = .75; ALL(); good('a', '鋸斷了，掉在桌上。我可以把它撿起來嗎？'); go(); ask(PICK, () => { finish(5, 'a', '弓形鋸記三件事：齒朝前、夾緊又靠近虎鉗、快斷時放慢。'); ctrl(why('heat')); }); }); }
}

/* ---------- 銼磨 ---------- */
const LOW = -.12, fileAt = (p, up = 0) => m.lay(m.file, .0, TY + LOW + 1.5 + up, -.1 + p);
function filing() {
  put('back'); m.ready(); m.show('vise', 'post', 'file'); m.burr(1); m.screw.rotation.z = .9; m.lay(m.file, 1.6, TY + .01, -.2, -.15); const ALL = () => at(.6, .6, .1, 5, 3.6, [.15, .7, 1]), CUT = () => at(.1, 1.35, .3, 3.8, 2.8, [.75, .95, .6]); ALL();
  say('a', 'normal', '管子的邊邊有毛邊，很利，要用銼刀磨掉。有兩個地方不對。');
  checklist([
    { name: '銼刀', ok: false, once: true, wrong: '沒有木柄，尾巴尖尖的', good: '老師裝好木柄了', say: '沒有木柄的銼刀拿給老師，做得好。尖尖的尾巴會刺進手掌。', why: '銼刀沒有木柄，用力推的時候，尖尖的尾巴會刺進手掌。拿給老師裝好。', set: v => m.handle(v), cam: () => at(1.7, .1, .4, 3.4, 2.2, [.1, 1, .6]) },
    { name: '鋁管', ok: false, wrong: '夾得太高', good: '只露出一點點', why: '露出太多，磨的時候會一直抖，還會吱吱叫。往下夾一點。', set: v => m.postAt(v ? LOW : .5), cam: ALL }
  ], () => { CUT(); m.file.fist.visible = m.file.left.visible = true; fileAt(0); say('c', 'normal', '都對了。右手握木柄，左手壓住銼刀前面，兩隻手一起用。', 'good'); go('開始銼', () => work(0)); });
  function work(d0) {
    CUT(); m.file.fist.visible = m.file.left.visible = true; say('a', 'focus', '往前推的時候磨，回來的時候放鬆。銼刀要拿平。');
    strokes({ tips: TIPS.file, see: 'file', a: .55, cut: -1, rate: .14, d0, max: 6, keys: FWD, tip: '按住畫面，上下來回拖。鍵盤用向上鍵推、向下鍵拉。', label: '磨掉多少', pos: (p, d, c) => fileAt(p, (1 - d) * .05 + (c ? 0 : .03)), prog: (d, n) => { m.burr(1 - d); if (n && Math.random() < .5) m.spit(0, TY + LOW + 1.45, .1, true); },
      boom: (p, d) => { anim(.5, q => fileAt(p - q * .2, Math.sin(q * Math.PI) * .3)); bad('太快了，銼刀滑出去，手會撞到鋁管！慢慢推，推到底再回來。'); go('放慢，再銼', () => work(d)); }, done: chips });
  }
  function chips() { m.show('vise', 'post', 'chips', 'brush'); m.lay(m.chips, .9, TY, .75); m.lay(m.brush, 2, TY, .3, .3); at(.7, .5, .4, 4, 3, [.1, .9, 1]); good('a', '毛邊不見了！可是桌上掉了很多金屬屑，要怎麼清？'); go(); ask(CHIPS, () => { const b = m.brush; anim(1.6, k => { m.lay(b, .2 + k * 1.5, TY + .03, .7 + Math.sin(k * 20) * .06, .25); m.chips.position.x = .9 + Math.max(0, k - .25) * 1.2; m.chips.scale.setScalar(Math.max(.01, 1 - Math.max(0, k - .6) * 2.5)); }, () => { m.chips.visible = false; m.chips.scale.setScalar(1); go('換磨木頭', wood); }); }); }
  const SX = -.1, SZ = .75;
  function wood() { m.show('ply', 'sand', 'stickClamps'); pairs([-.9, TY + .12, 1.2]); m.rest.visible = m.line.visible = m.kerf.visible = false; m.ply.fin.position.set(0, 0, 0); m.ply.scale.setScalar(1.7); m.lay(m.ply, SX - .8 * 1.7 + .7, TY, SZ - .8 * 1.7 + .75); m.lay(m.sand, 1.6, TY, .3, .2); at(.1, .1, .5, 4.2, 3.1, [-.25, 1, .6]); go(); say('a', 'normal', '最後把木頭尾翼磨光滑。換成砂紙，要怎麼拿？'); ask(HOLD, () => { m.sand.fist.visible = true; sandAt(0); go('砂紙號碼怎麼看？', () => { m.sand.fist.visible = false; m.lay(m.sand, 1.6, TY, .3, .2); say('a', 'normal', '砂紙有很多種，要先看號碼。'); study('grit', '換我選砂紙', pick); }); }); }
  function pick() { go(); say('c', 'normal', '尾翼現在粗粗的。桌上有 120 號和 240 號，要怎麼用？'); ask(GRITS, () => { m.sand.fist.visible = true; sandAt(0); go('木紋是哪個方向？', grain); ctrl(why('grit')); }); }
  const sandAt = p => m.lay(m.sand, .1, TY + .12, .68 + p);
  function grain() { go(); say('c', 'normal', '看看木頭上的線，這就是木紋。砂紙要往哪個方向磨？'); ask([['順著木紋，前後磨', 'ok', '對！順著木紋磨，表面才會光滑。', 0], ['跟木紋垂直，左右磨', '', '會刮出一條一條的痕跡，越磨越粗。', 1], ['隨便畫圈圈', '', '圈圈會留下很多刮痕。', 2]], () => go('開始磨', () => rub(0)), k => { const id = {}; grain.id = id; anim(1.4, q => { if (grain.id != id) return; const s = Math.sin(q * Math.PI * 4) * .25 * (1 - q); k == 2 ? m.lay(m.sand, .1 + s, TY + .12, .68 + Math.cos(q * Math.PI * 4) * .2 * (1 - q)) : k ? m.lay(m.sand, .1 + s, TY + .12, .68) : sandAt(s); }); }); }
  function rub(d0) { say('a', 'focus', '輕輕壓著，前後來回磨。尾翼用夾具夾好了，左手不用放在砂紙旁邊。'); strokes({ tips: TIPS.sand, see: 'sand', a: .32, cut: 1, rate: .18, d0, max: 7, keys: BACK, tip: '按住畫面，上下來回拖。鍵盤也可以用上下鍵。', label: '磨了多少', pos: p => sandAt(p), prog: (d, n) => { if (n && Math.random() < .5) m.spit(.1, TY + .16, .9); }, boom: (p, d) => { bad('太快了，木粉都飛起來了！輕一點、慢一點。'); go('放慢，再磨', () => { go(); rub(d); }); }, done: wipe }); }
  function wipe() { m.sand.fist.visible = m.stickClamps.visible = false; m.lay(m.sand, 1.6, TY, .3, .2); good('a', '摸起來好光滑！桌上都是木粉，要怎麼清？'); ask(WIPE, () => go('把火箭組起來', rocket)); }
  function rocket() { go(); m.ply.scale.setScalar(1); m.show('rocket'); at(0, 1, 0, 4.4, 3.4, [.1, .35, 1]); m.rocket.scale.setScalar(.9); anim(1.4, k => m.lay(m.rocket, 0, TY + .14 + (1 - ease(k)) * .8, .4, ease(k) * Math.PI * 2 + .35), () => finish(6, 'a', '底座、尾翼、身體、噴嘴都是你做的！銼磨記三件事：銼刀要有木柄、碎屑用毛刷、砂紙順著木紋。')); }
}

/* ---------- 每一格畫面 ---------- */
let padOn = false;
function tick(dt, clock) {
  for (const a of [...anims]) { if (!anims.includes(a)) continue; a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1) { anims = anims.filter(q => q != a); a.done?.(); } }
  if (press) press.step(dt); if (auto) auto(dt); if (zoom) zoom.step(dt); if (wob) wob(clock);
  if (knob) for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 1) { const y = g.axes[1]; if (Math.abs(y) > .12) knob?.move(y * dt * 2.4); }
  if (speed.max) { speed.v = lerp(speed.v, speed.m / Math.max(dt, .004), 1 - Math.exp(-dt * 5)); speed.m = 0; fill('mS', speed.v / speed.max, speed.v > speed.max * .65); if (speed.v > speed.max) { const f = speed.boom; watch(0); f(); } }
  m.st.rpm = lerp(m.st.rpm, knob && (A.saw.visible || A.fret.visible || A.fold.visible || A.hack.visible) ? Math.min(3, speed.v * .5) : 0, 1 - Math.exp(-dt * 12));
  if (m.left.visible) m.left.position.lerp(hp, 1 - Math.exp(-dt * 10));
}
function reset() { anims = []; drop(); press = wob = zoom = auto = null; watch(0); m.ply.scale.setScalar(1); m.rest0(); }

run({
  name: NAME, model: '手鋸、手線鋸、折鋸、弓形鋸、銼刀、砂紙', key: 'zzz-sawfile-2', scale: 1, machine: m, stages, parts, wear, self, quiz, afterWear: tie, play: [handsaw, fretsaw, folding, hacksaw, filing], tick, reset, hum: r => 90 + r * 40,
  hello: '我想自己做一架小火箭！要鋸底座、尾翼、木條和鋁管，再把邊邊磨光滑。陪我一起做，也一起學會保護自己的手。',
  metAll: '九樣東西都認識了！四把鋸子長得不一樣，等一下會用到。下一關先把自己穿戴好。',
  onPart: id => { m.rest0(); if (id) m.show(id); },
  front: [V(-.1, 1.15, -.5), 7.6, 4, [0, .55, 1]], launch: [V(0, 1.6, -1.2), 5.8, 4.4, [0, .3, 1]], whole: [V(-.1, 1, 0), 7.2, 3.6, [0, .8, 1]],
  test: { get knob() { return knob; }, get anims() { return anims; }, speed, m }
});
