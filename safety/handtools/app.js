// 手工具安全任務：題目文字和操作關卡。共用的部分在 core.js，工具模型在 tools.js。
import { $, V, clamp, lerp, el, T, cam, R, look, ctl, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, later, finish, beep, crack, run, act, build } from './core.js';
import { makeTools, TY, SEG, SPOTS, LINE, CUTX, JOINT } from './tools.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '手工具', stages = ['認識', '圍裙', '美工刀', '手鋸', '熱熔膠', '電烙鐵', '小考'];
const parts = [
  ['apron', '工作圍裙', '擋住木屑、膠和髒汙，也把衣服收好。帶子要在背後綁緊，不能垂在前面。', [2, 2.9], [.25, .12, 1]],
  ['goggles', '護目鏡', '刀片會斷、木屑會飛、焊錫會噴。動手以前先戴上。', [2, 1.5], [.2, .5, 1]],
  ['knife', '美工刀', '刀片可以一格一格推出來。只推出 1 到 2 格，用完馬上收進去。', [2.2, 1.6], [.1, 1, .6]],
  ['mat', '切割墊和鐵尺', '墊子保護桌面，也讓紙不會滑。割直線要靠鐵尺，塑膠尺會被刀子削掉。', [2.7, 2], [0, 1, .5]],
  ['saw', '雙面鋸', '兩邊都有鋸齒，拿的時候只握木柄。這種鋸子是往回拉的時候在切。', [4.8, 2], [0, 1, .5]],
  ['clamp', 'F 型夾', '把木板夾在桌上，手就不用靠近鋸子。', [2.2, 1.7], [.1, 1, .7]],
  ['gun', '熱熔膠槍', '槍嘴和流出來的膠都很燙。插上電就開始加熱，不用的時候要立在架上。', [2.4, 2], [1, .45, .6]],
  ['iron', '電烙鐵', '金屬的部分大約 400 度，只能握橘色握把。不用的時候要插回架子。', [2.4, 2], [1, .6, .6]]
];
const wear = { apron: ['工作圍裙', '木屑和熱膠會掉在衣服上，圍裙要先穿好。', true], goggles: ['護目鏡', '刀片碎片、木屑和焊錫都可能飛進眼睛，護目鏡要戴上。', true], gloves: ['棉手套', '棉手套會滑，握不穩刀子和鋸子，沾到熱膠也脫不快。除非老師發專用手套，不然不戴。', false], cape: ['披風', '寬鬆的東西會勾到工具，也會碰到烙鐵。披風、外套、圍巾都要先脫掉。', false], card: ['識別證和吊牌', '低頭的時候，吊牌會垂到刀子和烙鐵前面。先拿下來放好。', false] };
const self = ['圍裙帶子綁在背後，沒有垂下來', '圍裙口袋是空的，沒有放刀子或剪刀', '長頭髮綁好、收好', '袖口收好，不會垂到桌上', '穿包住腳趾的鞋子'];
const TIE = [
  ['在前面打一個大蝴蝶結', '', '結和帶子垂在前面，會勾到鋸子，也會碰到烙鐵。'],
  ['在背後綁緊，帶子收好', 'ok', '對！前面平平的，沒有東西會勾到。'],
  ['不用綁，掛在脖子上就好', '', '圍裙會盪來盪去，彎腰的時候會蓋到工具。']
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
const FIX = [
  ['左手用力按住就好', '', '鋸子一拉，木板就會跟著動，手會滑到鋸齒旁邊。', 'hand'],
  ['用兩個夾具夾在桌上', 'ok', '對！夾緊了，木板不會轉，手也不用靠近鋸子。', 'clamp'],
  ['先鋸鋸看，會動再說', '', '等木板跳起來就來不及了。先固定，才可以拿鋸子。', 'none']
];
const SIDE = [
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
const JOIN = [
  ['用手指把膠抹平', '', '膠流出來的時候還很燙，會黏在手指上，甩也甩不掉。'],
  ['手拿著 Z 的上面，壓上去不動', 'ok', '對！手指離膠遠遠的，壓住等它變硬。'],
  ['靠近一點，用嘴吹涼', '', '臉不可以靠近熱膠和槍嘴。放著等一下就好。']
];
const BURN = [
  ['馬上把膠撕掉', '', '膠黏在皮膚上，硬撕會把皮一起撕下來。先降溫。'],
  ['塗牙膏或醬油', '', '這些東西不能降溫，還可能讓傷口感染。'],
  ['馬上沖冷水，同時請同學找老師', 'ok', '對！用流動的冷水一直沖，至少 15 分鐘。膠不要硬撕，讓老師或護理師處理。']
];
const GUNOFF = [
  ['把剩下的膠條從後面拔出來', '', '裡面的膠還是融化的，硬拔會流到手上，槍也會壞掉。'],
  ['拔掉插頭，馬上收進抽屜', '', '槍嘴還很燙，會燙到東西，也可能燒起來。'],
  ['拔掉插頭，立在架上，等它變涼', 'ok', '對！拔插頭以後，還要等一陣子才會涼。旁邊放一張「還很燙」的牌子更好。']
];
const FALL = [
  ['伸手接住它', '', '大約 400 度！抓到就是嚴重燙傷。掉了就讓它掉。', 'catch'],
  ['用腳去擋', '', '會燙穿鞋子，也可能彈到別人。腳趕快退開。', 'foot'],
  ['往後退，讓它掉下去', 'ok', '對！東西壞了可以再買，手燙傷很難好。', 'back']
];
const quiz = [
  ['圍裙的帶子要綁在哪裡？', ['背後，綁緊收好', '前面，打大蝴蝶結', '不用綁'], '帶子垂在前面，會勾到鋸子，也會碰到烙鐵。'],
  ['圍裙的口袋可以放美工刀嗎？', ['不可以', '刀片朝下就可以', '放一下子可以'], '彎腰或跌倒的時候會刺到自己。'],
  ['美工刀的刀片要推出幾格？', ['1 到 2 格', '5 格以上', '全部推出來'], '推太長，刀片會彎、會斷。'],
  ['壓尺的手要放哪裡？', ['尺的中間，不超出邊緣', '刀子前進的路上', '尺的邊緣上'], '手不可以在刀子會經過的地方。'],
  ['厚紙板一次割不斷，怎麼辦？', ['輕輕多割幾次', '用全身力氣壓下去', '把刀片推長一點'], '太用力，刀子會滑出去，刀片也會斷。'],
  ['美工刀要放下來以前，先做什麼？', ['把刀片收進去', '把刀片擦亮', '把刀尖朝向同學'], '只要離開手，刀片就要收好。'],
  ['鋸木板以前，木板要怎麼固定？', ['用夾具夾在桌上', '用手按住', '用膝蓋頂著'], '木板會動，手就會滑到鋸齒旁邊。'],
  ['木板快要鋸斷了，要怎麼做？', ['扶住要掉的那塊，放慢', '加快速度', '用手折斷'], '突然斷開，鋸子會衝出去。'],
  ['熱熔膠槍暫時不用，要怎麼放？', ['立在架上', '橫著放在桌上', '拿在手上等'], '橫著放，熱膠會流出來。'],
  ['被熱熔膠燙到，第一步做什麼？', ['沖流動的冷水', '把膠撕掉', '塗牙膏'], '先降溫，至少沖 15 分鐘，也要告訴老師。'],
  ['電烙鐵可以握哪裡？', ['只有握把', '金屬桿', '哪裡都可以'], '金屬的部分大約 400 度。'],
  ['烙鐵從桌上掉下去，怎麼辦？', ['往後退，讓它掉', '伸手接住', '用腳擋'], '接住它，手會嚴重燙傷。'],
  ['焊接完，吃點心以前要做什麼？', ['用肥皂洗手', '用紙巾擦一擦', '吹一吹手'], '有些焊錫含鉛，沾在手上會吃進肚子。'],
  ['發現電線破皮，怎麼辦？', ['不要插電，拿給老師', '用膠帶黏一黏繼續用', '小心一點用'], '破皮的電線會讓人觸電。']
];

/* ---------- 共用的小工具 ---------- */
const m = makeTools(), S = m.S, A = m.all, D = [.12, 1, .85]; let knob = null, grab = null, anims = [], press = null, wob = null;
const at = (x, y, z, w, h, d = D) => look(V(x, TY + y, z), w, h, d), anim = (sec, f, done) => anims.push({ t: 0, sec, f, done }), ease = k => k * k * (3 - 2 * k);
const ask = (list, next, show) => ctrl(opts(list.map(([t, ok, why, k]) => btn(t, () => { show?.(k); if (!ok) return bad(why); ctrl(); good('c', why); next(); })), true));
/* 左手（平放壓著），模型在 tools.js 的 flatHand */
const hp = V(0, 0, 0), palm = (x, y, z, snap, press = false) => { m.left.flat.visible = !press; m.left.press.visible = press; if (!m.left.visible) snap = true; m.left.visible = true; hp.set(x, y, z); if (snap) m.left.position.copy(hp); };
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
const setPlug = on => { S.plug = on ? 1 : 0; };
const wires = (...pts) => { S.route = pts; };

/* ---------- 圍裙：穿好以後綁帶子（core.js 的穿戴關會呼叫） ---------- */
function tie(next) { say('c', 'normal', '該穿的都穿對了！圍裙還有兩條帶子，要怎麼綁？'); go(); ask(TIE, () => go('換我檢查自己', next)); }

/* ---------- 美工刀 ---------- */
const flatKnife = on => { m.kIn.rotation.z = on ? -Math.PI / 2 : 0; };   // 平放在桌上的時候，看得到刀片的側面
const knifeAt = (z, up = 0) => { flatKnife(false); m.lay(m.knife, LINE + .014, TY + .09 + up, z, 0, -.6); };
function cutter() {
  put('back'); m.ready(); m.show('steel', 'plastic', 'card', 'knife', 'mat'); m.lay(A.mat, 0, TY + .025, 0); m.cardAt(0, 0); m.cutLen = 0; m.cutCard(0); m.lay(A.steel, LINE, TY + .11, 0); m.lay(A.plastic, LINE, TY + .11, 0); flatKnife(true); m.lay(m.knife, 1.4, TY + .18, -.2, -.2); m.blade(1, true);
  const ALL = () => at(.1, 0, 0, 4.4, 3.2), VIEW = () => at(.05, .1, .1, 3.5, 2.7, [-.48, 1, .6]); ALL(); say('a', 'normal', '我要沿著線，把厚紙板割開。先看看桌上，有三個地方要改。');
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
  function where2() { VIEW(); go(); say('a', 'normal', '右手拿刀，左手要壓住尺。手要放在哪裡？'); knifeAt(-1.1); m.knife.fist.visible = true; ask(PRESS, () => go('開始割', cut), k => palm(k[0], TY + .1375, k[1], false, true)); }
  function cut() {
    let z = -1.1, pass = 0, lock = false; VIEW(); palm(-.2, TY + .1375, 0, false, true); knifeAt(z); go(); say('a', 'focus', '刀子貼著尺，慢慢往自己的方向拉。輕輕割，紙板厚，要割三次。');
    const show = () => { fill('mP', (pass + (z + 1.1) / 2.2) / 3); }, begin = () => { watch(5, slip); drag(d => { if (lock || d <= 0) return; z = Math.min(1.1, z + d); speed.m += d; m.cutLen = pass ? 2.2 : z + 1.1; m.cutCard(pass * .5 + .3); knifeAt(z); show(); if (z >= 1.1) next(); }, [['往自己拉', 'ArrowDown', .07]], '按住畫面往下拖，或按住按鈕。鍵盤用向下鍵。', [el('div', { className: 'two' }, meter('速度', 'mS'), meter('割開多少', 'mP', 'p'))]); show(); };
    const next = () => { pass++; beep(880); if (pass == 3) { drop(); watch(0); ctrl(); return open(); } lock = true; anim(.5, k => { z = 1.1 - 2.2 * ease(k); knifeAt(z, Math.sin(k * Math.PI) * .5); }, () => { lock = false; z = -1.1; show(); }); say('a', 'happy', pass == 1 ? '第一次只有淺淺的線，這樣就對了。同一條線再割一次。' : '快割開了，最後一次也一樣輕。', 'good'); };
    const slip = () => { drop(); ctrl(); lock = true; crack(); const z0 = z; anim(.35, k => m.lay(m.knife, LINE - k * .22, TY + .15, z0 + k * .35, k * .35, -.5)); bad('太快、太用力，刀子滑出去了！刀子會爬過尺，割到壓尺的手。'); go('換一張紙板再試', () => { m.cutLen = 0; m.cutCard(0); cut(); }); };
    begin();
  }
  function open() { A.steel.visible = false; m.left.visible = false; m.cutCard(1, .001); anim(.8, k => m.cutCard(1, .35 * ease(k))); m.knife.fist.visible = false; m.blade(2); flatKnife(true); m.lay(m.knife, 2.2, TY + .1, .1, -.15); at(.6, 0, .1, 4.6, 3.2); good('a', '割開了，邊邊很整齊！我要去拿膠水，美工刀要怎麼辦？'); ask(PASS, () => finish(2, 'a', '美工刀記三件事：刀片 1 到 2 格、手不在刀子的路上、一放下就收刀片。'), k => { m.blade(k == 'in' ? 0 : 2); m.lay(m.knife, 2.2, TY + (k == 'give' ? .5 : .1), k == 'give' ? -1.5 : .1, k == 'give' ? .5 : -.15); }); }
}

/* ---------- 手鋸 ---------- */
const TILT = -.3; let stroke = 0;
const sawAt = (p, d, up = 0, x = CUTX) => { stroke = p; const y = TY + .2 - d * .2 + up; m.saw.position.set(x, y + Math.sin(-TILT) * p, 1.15 + Math.cos(TILT) * p); m.saw.rotation.set(TILT, 0, 0); };
function sawing() {
  put('back'); m.ready(); m.show('board', 'saw'); m.sawn(0); m.saw.rotation.set(0, Math.PI / 2, 0); m.saw.position.set(-1, TY + .02, -.4); m.sIn.rotation.z = Math.PI / 2; const ALL = () => at(-1.6, .1, 1, 5.6, 3.6, [-.25, .8, 1]), CUT = () => at(-3.1, .1, 1.8, 3.7, 3.3, [-.5, .95, .75]); ALL(); go(); say('a', 'normal', '我要把左邊這一段鋸下來，線已經畫好了。木板要怎麼固定？');
  let bump = 0; const still = () => { A.board.position.set(0, 0, 0); A.board.rotation.set(0, 0, 0); };
  ask(FIX, () => go('拿起鋸子', side), k => { m.left.visible = false; A.clamps.visible = k == 'clamp'; still(); if (k == 'hand') palm(-2.5, TY + .3, 1.35, true); if (k != 'clamp') { crack(); const id = ++bump; anim(.9, q => { if (id != bump) return; const s = Math.sin(q * Math.PI); A.board.rotation.y = -s * .1; A.board.position.set(-s * .1, s * .12, s * .25); }); } });
  function side() { go(); still(); m.flip(0); m.saw.position.set(-3, TY + .55, 1.1); m.saw.rotation.set(0, Math.PI / 2, 0); at(-1.7, .85, 1.1, 4.8, 2.4, [0, .12, 1]); say('c', 'normal', '雙面鋸有兩種鋸齒，一邊粗、一邊細。我們要橫著把木紋切斷，哪一邊朝下？'); ask(SIDE, () => go('對準線', begin), k => m.flip(k)); }
  function begin() { go(); m.flip(0); m.saw.fist.visible = true; sawAt(-.3, 0, .02); CUT(); say('a', 'normal', '鋸子放在線的外側。第一下要怎麼開始？'); ask(START, () => { palm(-4.1, TY + .3, 1.4); m.sawn(.06); sawAt(-.3, .06); go('開始鋸', () => work(.06)); }, k => { if (k == 'under') { palm(CUTX, TY + .3, 1.75, true); return; } m.left.visible = false; if (k == 'jump') { crack(); anim(.7, q => sawAt(-.3 + q * .5, 0, Math.sin(q * Math.PI) * .45, CUTX + Math.sin(q * Math.PI) * .4), () => sawAt(-.3, 0, .02)); } }); }
  function work(d0) {
    let d = d0, p = -.3, end = d0 >= .8; go(); if (end) palm(-4.1, TY + .3, 1.4); else m.left.visible = false; CUT(); say(end ? 'c' : 'a', 'focus', end ? '左手扶好了。現在放輕、放慢，把最後一點鋸完。' : '木板有夾具夾著，左手離開。往回拉的時候用力，往前推的時候放鬆。');
    watch(end ? 4.5 : 9, () => { drop(); ctrl(); crack(); const p0 = p; if (end) { m.off.rotation.z = .3; m.off.position.y -= .1; bad('太快了！木板突然斷開，邊邊裂掉，鋸子也衝出去。最後一定要慢。'); } else { anim(.5, q => sawAt(p0 + q * .4, d, Math.sin(q * Math.PI) * .4, CUTX + q * .35)); bad('太快了，鋸子從溝裡跳出來！慢慢拉長長的一下，比快快鋸更省力。'); } go('重新對準，再鋸', () => { m.sawn(d); work(d0); }); });
    drag(z => { const n = clamp(p + z, -.85, .85); if (n == p) return; const dz = n - p; p = n; speed.m += Math.abs(dz); if (dz > 0) { d = Math.min(1, d + dz * .085); if (Math.random() < .6) m.spit(CUTX, TY + .12, 1.65); } sawAt(p, d); m.sawn(d); fill('mP', d); if (!end && d >= .8) { drop(); ctrl(); watch(0); return ending(); } if (d >= 1) { drop(); ctrl(); watch(0); off(); } }, [['往回拉', 'ArrowDown', .1], ['往前推', 'ArrowUp', -.1]], '按住畫面，上下來回拖。鍵盤用向下鍵拉、向上鍵推。', [el('div', { className: 'two' }, meter('速度', 'mS'), meter('鋸了多少', 'mP', 'p'))]); fill('mP', d);
  }
  function ending() { say('a', 'wow', '只剩一點點就斷了！最後這一點，要怎麼鋸？'); ask(ENDING, () => { palm(-4.1, TY + .3, 1.4); go('慢慢鋸完', () => work(.8)); }); }
  function off() { const f = m.off; anim(1, k => { f.position.set(CUTX - .475 - ease(k) * .3, TY + .1 - ease(k) * .05, 1.15 + ease(k) * .1); palm(-4.1 - ease(k) * .3, TY + .28, 1.4); }, () => { m.left.visible = false; m.saw.fist.visible = false; A.board.visible = A.clamps.visible = false; lay('mid'); at(.4, -.1, .6, 6, 4); good('a', '漂亮，沒有裂開！鋸子用完了，要放在哪裡？'); ask(PUTSAW, () => finish(3, 'a', '手鋸記三件事：先夾緊、先鋸一條淺溝、最後扶著慢慢鋸。'), lay); }); }
  function lay(k) { m.flip(0); m.sheath.visible = k == 'in'; m.sIn.rotation.z = Math.PI / 2; m.sIn.position.y = 0; if (k == 'leg') { m.saw.position.set(1.7, 1.02, 2.05); m.saw.rotation.set(Math.PI / 2 - .25, 0, 0); m.saw.rotation.x = -(Math.PI / 2 - .3); return; } m.saw.rotation.set(0, k == 'edge' ? 0 : Math.PI / 2, 0); m.saw.position.set(k == 'edge' ? 1.2 : -1, TY + .02, k == 'edge' ? 1.3 : 0); }
}

/* ---------- 熱熔膠 ---------- */
const BX = -.3, BZ = .15, gunRest = () => { m.gunRest(2, -.75); m.gun.fist.visible = false; };
const gunAt = (i, up = 0) => { m.lay(m.gun, BX + SPOTS[i][0], TY + .2 + up, BZ + SPOTS[i][1], .12, -.95); };
function glue() {
  put('back'); m.ready(); m.show('gun', 'gunStand', 'socket', 'plug', 'cord', 'pad', 'base', 'zed', 'scraps', 'burnt'); m.lay(A.socket, 2, TY, -1.4); wires(V(2.75, TY + .05, .1), V(2.75, TY + .05, -.9)); m.lay(A.pad, BX, TY + .02, BZ); m.lay(m.base, BX, TY + .11, BZ); m.lay(m.zed, -2.3, TY + .01, .3, .2); m.lay(A.scraps, 1.35, TY + .01, -.5); m.blobs.forEach(b => { b.visible = false; }); A.burnt.position.set(2.72, TY + .06, -.3);
  const ALL = () => at(.3, .2, -.1, 5.6, 3.6); ALL(); say('a', 'normal', '我要把 Z 黏在木牌上。插電以前先看一遍，有四個地方不對。');
  checklist([
    { name: '膠槍', ok: false, wrong: '橫躺在桌上', good: '立在架上', why: '橫躺著，熱膠會從槍嘴一直流出來，還會燙到桌子。要立在架上。', set: v => { if (v) gunRest(); else { m.lay(m.gun, 1.7, TY + .2, -.3, .5); m.gun.rotation.set(0, .5, Math.PI / 2); } A.gunStand.visible = true; m.lay(A.gunStand, 2, TY, -.75); }, cam: ALL },
    { name: '電線', ok: false, once: true, wrong: '有一段破皮', good: '老師換了一支', say: '電線破皮，拿給老師換，做得好。不要用膠帶黏一黏就用。', why: '電線破皮，露出裡面的銅線，插電會觸電。拿給老師換。', set: v => { A.burnt.visible = !v; }, cam: () => at(2.3, .1, -.4, 2.6, 2) },
    { name: '工作的地方', ok: false, wrong: '木牌直接放桌上', good: '下面墊了耐熱墊', why: '熱膠會滴下來，桌上要先鋪耐熱墊。', set: v => { A.pad.visible = v; m.base.position.y = TY + (v ? .11 : .07); }, cam: ALL },
    { name: '膠槍旁邊', ok: false, wrong: '堆了很多碎紙', good: '清乾淨了', why: '碎紙碰到很燙的槍嘴，可能會燒起來。先清掉。', set: v => { A.scraps.visible = !v; }, cam: ALL }
  ], () => { say('c', 'happy', '都對了。插上插頭，等它加熱。大約要 5 分鐘，我幫你快轉。', 'good'); go('插上插頭', () => { go(); setPlug(1); at(1.4, .3, -.4, 4.4, 3); ctrl(meter('膠槍溫度', 'mT', 'p')); anim(2.8, k => fill('mT', k), () => { ctrl(); good('a', '夠熱了！現在槍嘴和膠都很燙，只能握橘色的地方。'); go('拿起膠槍', () => dab(0)); }); }); });
  function dab(i) {
    let q = 0, busy = false; at(.1, .5, .2, 3.8, 2.7, [-1, .6, .75]); m.gun.fist.visible = true; gunAt(i); const b = m.blobs[i], size = () => { const r = .06 + q * .17; b.visible = q > 0; b.scale.set(r, r * .55, r); b.position.set(SPOTS[i][0], .07, SPOTS[i][1]); gunAt(i, q * .06); fill('mG', q, q > .75); }; say('a', 'focus', `第 ${i + 1} 點，一共 3 點。按住扳機擠膠，到中間那一段就放開。`);
    const hb = btn('按住扳機', () => { }), on = () => { if (!busy) press = { step(dt) { q += dt * .42; size(); m.gun.trig.position.z = .87; if (q > 1) { off(); over(); } } }; }, off = () => { if (!press) return; press = null; m.gun.trig.position.z = .82; if (busy || q > 1) return; if (q > .75) return over(); if (q < .4) return say('a', 'normal', '還太少，黏不牢。再按一下，多擠一點。'); busy = true; ctrl(); beep(880); later(() => i < 2 ? dab(i + 1) : join(), 450); };
    const over = () => { busy = true; ctrl(); bad('擠太多了！熱膠會從旁邊流出來，壓的時候就會燙到手指。慢慢擠，早一點放開。'); go('擦掉再擠一次', () => { q = 0; size(); go(); dab(i); }); };
    hb.style.touchAction = 'none'; hb.className += ' trig'; hb.onpointerdown = e => { hb.setPointerCapture(e.pointerId); on(); }; hb.onpointerup = hb.onpointercancel = off; hb.onkeydown = e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); if (!e.repeat) on(); } }; hb.onkeyup = off; hb.onblur = off;
    ctrl(el('div', { className: 'meter p zone' }, '膠的大小（到白框裡就放開）', el('div', {}, el('i', { id: 'mG' }), el('b'))), hb); go(); size();
  }
  function join() { gunRest(); ALL(); say('c', 'happy', '膠槍先放回架上，再來黏。膠還是燙的，Z 要怎麼黏上去？', 'good'); ask(JOIN, () => { const a = m.zed.position.clone(); anim(1, k => { m.zed.position.lerpVectors(a, V(BX, TY + .2, BZ), ease(k)); m.zed.position.y += Math.sin(k * Math.PI) * .6; m.zed.rotation.y = .2 * (1 - k); }, () => { palm(BX, TY + .44, BZ + .12, true); at(.1, .2, .2, 3.8, 2.8); }); go('等膠變硬', burn); }); }
  function burn() { m.left.visible = false; go(); crack(); mood('a', 'fail'); at(.3, .2, -.1, 5.6, 3.6); say('a', 'fail', '好燙！槍嘴滴下來的膠黏到我的手指了！第一步要做什麼？', 'bad'); ask(BURN, () => { A.pad.visible = m.base.visible = m.zed.visible = false; A.tap.visible = true; m.lay(m.tap, -1.2, TY, .1); palm(-1.2, TY + .5, .35, true); at(-1, .7, 0, 3.8, 3); later(() => ctrl(el('p', { className: 'tip', textContent: '國民健康署的步驟：沖、脫、泡、蓋、送。沖 15 到 30 分鐘。' })), 50); go('膠槍要怎麼收？', close); }); }
  function close() { A.tap.visible = m.left.visible = false; m.base.visible = m.zed.visible = A.pad.visible = true; ctrl(); ALL(); say('c', 'normal', '小零沒事了。膠槍還插著電，要怎麼收？'); go(); ask(GUNOFF, () => { setPlug(0); later(() => finish(4, 'a', '膠槍記三件事：不用就立在架上、手不碰熱膠、燙到先沖冷水。'), 900); }); }
}

/* ---------- 電烙鐵 ---------- */
const IX = 1.75, IZ = -.75, ironRest = () => { m.ironRest(IX, IZ); m.iron.fist.visible = false; };
const ironAt = (k = 0) => { m.iron.position.copy(JOINT).add(V(k * .5, k * .5, k * .3)); m.iron.rotation.set(-.55, .75, 0, 'YXZ'); m.iron.fist.visible = true; };
const wireAt = k => { m.wire.position.copy(JOINT).add(V(-.05 - k * .5, .01 + k * .35, 0)); };
function soldering() {
  put('back'); m.ready(); m.show('iron', 'stand', 'sponge', 'socket', 'plug', 'cord', 'pcb', 'fan', 'smoke'); A.smoke.position.copy(JOINT); m.lay(A.socket, 1.9, TY, -1.42); m.lay(A.pcb, 0, TY, 0); m.lay(A.fan, -2, TY, -.7, .9); ironRest(); m.wet(false); S.smoking = 0; S.hot = 0; const ALL = () => at(.1, .3, -.1, 5.8, 3.7), SET = () => at(1.4, .3, -.4, 3.6, 2.7); ALL(); say('a', 'normal', '我要把零件的腳焊在電路板上。烙鐵會熱到大約 400 度，插電以前先看一遍，有四個地方不對。');
  checklist([
    { name: '電線', ok: false, wrong: '垂到桌子外面', good: '收在桌子裡面', why: '電線垂在桌邊，有人勾到，烙鐵就會飛出來。收到桌子裡面。', set: v => { v ? wires(V(2.7, TY + .05, .3), V(2.75, TY + .05, -.8)) : wires(V(2.2, TY + .06, 1.6), V(2.35, .25, 2.2), V(2.6, .3, 2.15), V(2.75, TY + .06, 1.55), V(2.8, TY + .05, 0)); }, cam: ALL },
    { name: '海綿', ok: false, wrong: '乾的', good: '沾濕了，擰乾', why: '海綿是乾的，熱烙鐵一擦就會燒焦。要先沾濕。', set: v => m.wet(v), cam: SET },
    { name: '口罩', ok: false, wrong: '沒有戴', good: '戴好了', why: '焊接會冒煙，要戴口罩，少吸一點煙的微粒。口罩擋不住煙裡的氣體，所以也要通風。', set: v => { for (const w of ['a', 'c']) { act[w].look = { ...act[w].look, mask: v }; build(w); } }, cam: ALL },
    { name: '通風', ok: false, wrong: '電風扇沒開', good: '把煙吹離臉', why: '焊接會冒煙，吸進去會不舒服。先打開窗戶和電風扇，把煙帶走。', set: v => { S.fanOn = v; }, cam: ALL }
  ], () => { say('c', 'happy', '準備好了，插上插頭加熱。', 'good'); go('插上插頭', () => { go(); setPlug(1); SET(); ctrl(meter('烙鐵溫度', 'mT', 'p')); anim(2.4, k => { fill('mT', k); S.hot = k; }, () => { ctrl(); grip(); }); }); });
  function grip() { at(1.75, .45, -.2, 3, 2.4, [1, .6, .45]); say('a', 'wow', '烙鐵熱了，看起來卻跟冷的一樣！要拿哪裡？點畫面上的位置。'); const P = z => () => m.iron.localToWorld(V(0, 0, z)); go();
    pin('金屬桿', P(.45), () => bad('這裡大約 400 度！看起來沒有變紅，也一樣會燙傷。'), 0); pin('握把', P(1.7), () => { clearPins(); m.iron.fist.visible = true; good('c', '對，只握橘色的握把，手指不超過黑色的圈。'); go('開始焊', join); }, 0); pin('電線', P(2.45), () => bad('拉電線，烙鐵會亂甩。要握握把。'), -50); }
  function join() {
    at(.2, .4, .3, 3, 2.4); ironAt(1); A.wire.visible = true; wireAt(1); go(); say('a', 'focus', '護目鏡戴著，臉不要在正上方。照順序做：先加熱接點，再送錫，再拿開錫，最後拿開烙鐵。');
    const mv = (f, a, b, done) => anim(.6, k => f(lerp(a, b, ease(k))), done);
    sequence([
      { t: '拿開焊錫', need: 2, why: '順序不對。錫要先融化，流滿接點，才可以拿開。', act: d => mv(wireAt, 0, 1, () => { say('a', 'happy', '錫先拿開，烙鐵再多停一下下。', 'good'); d(); }) },
      { t: '烙鐵碰住接點', need: 0, why: '', act: d => { mv(ironAt, 1, 0); ctrlHeat(d); } },
      { t: '拿開烙鐵', need: 3, why: '順序不對。錫還在上面的時候先拿開烙鐵，錫會黏住。', act: d => mv(ironAt, 0, 1, d) },
      { t: '送焊錫進去', need: 1, why: '接點還是冷的，錫化不開。先用烙鐵加熱接點。', act: d => { S.smoking = 1; mv(wireAt, 1, 0, () => { A.solder.visible = true; anim(1.1, k => { m.solder.scale.set(.3 + k * .75, .3 + k * .75, .3 + k * .75); }, () => { say('a', 'wow', '錫融化了，亮亮的！煙也被風扇帶走了。', 'good'); d(); }); }); } },
      { t: '用手指摸摸看熱了沒', need: -1, why: '不可以摸！接點和烙鐵都很燙。' }
    ], () => { S.smoking = 0; good('c', '像一座小火山，亮亮的，焊得很好！剛焊好的地方還很燙，不要摸。'); A.wire.visible = false; go('下一步', fall); });
    const ctrlHeat = d => { say('a', 'focus', '數三秒，讓接點變熱……'); anim(1.8, () => { }, () => { say('a', 'happy', '接點熱了。', 'good'); d(); }); };
  }
  function fall() {
    A.sponge.visible = true; m.iron.fist.visible = false; wires(V(2.6, TY + .05, 1), V(2.75, TY + .05, -.8)); wob = t => { m.iron.position.set(1.1, TY + .14, 1.35); m.iron.rotation.set(.18 + Math.sin(t * 9) * .04, 0, 0, 'YXZ'); }; m.iron.position.set(1.1, TY + .14, 1.35); at(1, -.2, 1.2, 4.6, 3.4, [.35, .5, 1]); mood('a', 'fail'); crack(); go(); say('a', 'fail', '糟糕，我沒有放回架子，烙鐵滾到桌邊，要掉下去了！怎麼辦？', 'bad');
    ask(FALL, () => { m.left.visible = false; wob = null; const p = m.iron.position.clone(); anim(.7, k => { m.iron.position.set(1.1, lerp(p.y, .2, k * k), lerp(p.z, 1.75, k)); m.iron.rotation.set(.18 - k * .18, k * .6, 0, 'YXZ'); }, crack); go('接下來怎麼收？', close); }, k => { if (k == 'catch') palm(1.1, TY + .05, 2.2, true); else m.left.visible = false; });
  }
  function close() {
    go(); at(1, -.2, .6, 5, 4, [.3, .55, 1]); say('c', 'normal', '烙鐵還插著電，躺在地上。照順序把它處理好。');
    sequence([
      { t: '握著握把，放回架子', need: 1, why: n => '還插著電，它會一直很燙，地板也會燒焦。先拔插頭。', act: d => { wires(V(2.7, TY + .05, .3), V(2.75, TY + .05, -.8)); ironRest(); m.iron.fist.visible = true; ALL(); say('c', 'happy', '放回架子了。金屬還很燙，不要碰。', 'good'); later(() => { m.iron.fist.visible = false; d(); }, 900); } },
      { t: '用肥皂洗手', need: 3, why: '要洗手，但是先把烙鐵處理好。', act: d => { A.tap.visible = true; m.lay(m.tap, -1, TY, .3); A.pcb.visible = A.solder.visible = false; palm(-1, TY + .5, .55, true); at(-.8, .6, .2, 4.2, 3.2); say('c', 'happy', '有些焊錫含鉛，吃東西以前一定要洗手。', 'good'); later(d, 1800); } },
      { t: '拔掉插頭', need: 0, why: '', act: d => { setPlug(0); say('c', 'happy', '先斷電，它才不會繼續加熱。', 'good'); later(d, 700); } },
      { t: '等它變涼', need: 2, why: '先拔插頭，再放回架子，然後才等它涼。', act: d => { anim(1.6, k => { S.hot = 1 - k; }, () => { say('c', 'happy', '涼了才可以收起來。真的要等好幾分鐘。', 'good'); d(); }); } },
      { t: '抓電線把它拉上來', need: -1, why: '不可以拉電線，烙鐵會甩到人，電線也會斷。' }
    ], () => finish(5, 'a', '電烙鐵記三件事：只握握把、不用就放回架子、掉了不要接。'));
  }
}

/* ---------- 每一格畫面 ---------- */
let padOn = false;
function tick(dt, clock) {
  for (const a of [...anims]) { if (!anims.includes(a)) continue; a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1) { anims = anims.filter(q => q != a); a.done?.(); } }
  if (press) press.step(dt); if (wob) wob(clock);
  if (knob) for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 1) { const y = g.axes[1]; if (Math.abs(y) > .12) knob?.move(y * dt * 2.4); }
  if (speed.max) { speed.v = lerp(speed.v, speed.m / Math.max(dt, .004), 1 - Math.exp(-dt * 5)); speed.m = 0; fill('mS', speed.v / speed.max, speed.v > speed.max * .65); if (speed.v > speed.max) { const f = speed.boom; watch(0); f(); } }
  m.st.rpm = lerp(m.st.rpm, knob && m.saw.visible ? Math.min(3, speed.v * .5) : 0, 1 - Math.exp(-dt * 12));
  if (m.left.visible) m.left.position.lerp(hp, 1 - Math.exp(-dt * 10));
}
function reset() { anims = []; drop(); press = wob = null; watch(0); A.board.position.set(0, 0, 0); A.board.rotation.set(0, 0, 0); m.rest(); }

run({
  name: NAME, model: '美工刀、手鋸、熱熔膠槍、電烙鐵', key: 'zzz-handtools-1', scale: 1, machine: m, stages, parts, wear, self, quiz, afterWear: tie, play: [cutter, sawing, glue, soldering], tick, reset, hum: r => 90 + r * 40,
  hello: '手工具沒有馬達，可是最常害人受傷的就是它們！穿上圍裙，陪我練習美工刀、手鋸、熱熔膠槍和電烙鐵吧。',
  metAll: '八樣東西都認識了！兩樣會割，兩樣會燙。下一關先把自己穿戴好。',
  onPart: id => { m.rest(); if (id) m.show(...{ mat: ['mat', 'steel'], gun: ['gun', 'gunStand'], iron: ['iron', 'stand', 'sponge'] }[id] || [id]); },
  front: [V(-.2, 1.15, -.5), 7.6, 4, [0, .55, 1]], launch: [V(0, 1.6, -1.2), 5.8, 4.4, [0, .3, 1]], whole: [V(-.2, 1, 0), 7.6, 3.6, [0, .8, 1]],
  test: { get knob() { return knob; }, get anims() { return anims; }, speed, S }
});
