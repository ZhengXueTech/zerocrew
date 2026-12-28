// 組裝工具任務：題目文字和操作關卡。共用的部分在 core.js，工具模型在 tools.js。
// 四種工具做同一件作品：小火箭發射台。起子鎖支架 → 鎚子釘名牌、敲木樁 → 鉗子裝螺帽、剪電線 → 六角板手固定火箭。
import { $, V, clamp, lerp, el, look, act, mood, put, say, ctrl, btn, opts, go, bad, good, later, finish, beep, crack, run, ctl, R } from './core.js';
import { makeTools, TY, B, FOOT, SCREWS, NUT, NAIL, POST, CUT, HEX, HEXTOP } from './tools.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '組裝工具', stages = ['認識', '穿戴', '起子', '鎚子', '鉗子', '六角板手', '小考'];
const parts = [
  ['ph', '十字起子', '尖端是十字形，用來轉十字螺絲。有大有小，最常用的是 2 號。', [1.7, 2.7], [.1, 1, .6]],
  ['sl', '一字起子', '尖端是扁平的，用來轉一字螺絲。它不是撬棒，也不是鑿子。', [1.7, 2.7], [.1, 1, .6]],
  ['ham', '羊角鎚', '鋼做的鎚頭很硬，用來敲釘子。後面像羊角的地方可以拔釘子。', [2, 3.4], [.1, 1, .6]],
  ['mal', '橡膠槌', '槌頭是軟的，敲木頭不容易留下凹痕，適合把零件敲緊。', [2, 3.4], [.1, 1, .6]],
  ['wmal', '木槌', '槌頭是木頭做的，比鋼鎚軟。敲木頭零件的時候，可以用它，也可以用橡膠槌。', [2, 3.4], [.1, 1, .6]],
  ['nip', '尖嘴鉗', '嘴巴又細又長，可以伸進很窄的地方夾小零件。', [1.6, 2.6], [.1, 1, .6]],
  ['cut', '斜口鉗', '嘴巴是兩片刀口，用來剪電線。不能剪鋼絲，刀口會缺角。', [1.6, 2.3], [.1, 1, .6]],
  ['keys', '六角板手組', '形狀像 L，兩端都是六角形。每一支的粗細都不同，要找剛好的那一支。', [2, 2.2], [.1, 1, .7]],
  ['goggles', '護目鏡', '釘子會彈、剪斷的線頭會飛。動手以前先戴上。', [2, 1.5], [.2, .5, 1]]
];
const wear = { apron: ['工作圍裙', '圍裙可以把衣服收好，也擋住髒汙，要先穿好。', true], goggles: ['護目鏡', '釘子和剪斷的線頭都會飛，護目鏡一定要戴。', true], gloves: ['棉手套', '棉手套會滑，握不穩鎚子和起子。除非老師發專用手套，不然不戴。', false], cape: ['披風', '寬鬆的東西會勾到工具。披風、外套、圍巾都要先脫掉。', false], card: ['識別證和吊牌', '低頭的時候，吊牌會垂到工具前面。先拿下來放好。', false] };
const self = ['口袋是空的，沒有放起子或釘子', '長頭髮綁好、收好', '袖口收好，不會垂到桌上', '穿包住腳趾的鞋子', '知道旁邊有誰，離多遠'];
/* 每一題：[選項, 'ok' 或空白, 說明, 畫面代號] */
const PICK1 = [
  ['一字起子', '', '螺絲頭是十字的，一字起子只碰到一條溝，一轉就會滑出來。', 'sl'],
  ['小的十字起子（1 號）', '', '太小了，放進去會晃。用力轉會把十字溝磨圓，螺絲就再也轉不動。', 'ph1'],
  ['大的十字起子（2 號）', 'ok', '對！尖端把溝塞滿，搖一搖也不會晃，這樣才轉得動。', 'ph']
];
const HOLD = [
  ['左手抓著木板，手放在螺絲旁邊', '', '起子滑掉的時候，會直接刺到左手。', 'hand'],
  ['用夾具把木板夾在桌上', 'ok', '對！木板夾緊了，左手就不用放在起子前面。', 'clamp'],
  ['先轉轉看，會動再說', '', '木板會跟著轉，起子就滑出去了。先固定，再動手。', 'none']
];
const PICK2 = [
  ['十字起子', '', '這顆螺絲只有一條溝，十字的尖端放不進去。', 'ph'],
  ['窄的一字起子', '', '太窄了，只碰到溝的中間，會把溝挖壞。尖端要和溝一樣寬。', 'sl1'],
  ['寬的一字起子', 'ok', '對！寬度和溝一樣，厚度也剛好。', 'sl']
];
const PRY = [
  ['拿來撬開油漆罐的蓋子', '', '起子不是撬棒。尖端會斷，斷掉的鋼片會飛出來。'],
  ['放進口袋，等一下還要用', '', '彎腰或跌倒的時候會刺到自己。'],
  ['放回工具盤，尖端都朝同一邊', 'ok', '對！下一個人拿的時候才不會刺到手。']
];
const PICK3 = [
  ['橡膠槌', '', '橡膠是軟的，敲釘子會彈開，釘子也會刺進橡膠裡。', 'mal'],
  ['木槌', '', '釘子比木頭硬，釘帽會把槌面敲出凹洞。', 'wmal'],
  ['羊角鎚', 'ok', '對！釘子是鋼做的，要用硬的鋼鎚。', 'ham'],
  ['起子的握把', '', '起子不是鎚子，握把會裂開，手也會滑下去撞到釘子。', 'ph']
];
const PINCH = [
  ['整隻手握住釘子，靠近釘帽', '', '手指就在鎚子下面，敲偏一點就會敲到手。', 'high'],
  ['兩隻手指捏住釘子，手放低', 'ok', '對！手指離釘帽遠一點。釘子站穩了，手就要馬上拿開。', 'low'],
  ['不用扶，用力敲下去就好', '', '沒有人扶，釘子會倒、會彈出去，可能飛到臉上。', 'none']
];
const PICK4 = [
  ['羊角鎚，用力敲', '', '鋼鎚太硬，木樁的頭被敲出凹痕了。', 'ham'],
  ['橡膠槌', 'ok', '對！橡膠是軟的，可以把木樁敲緊，又不容易留下凹痕。用木槌也可以。', 'mal'],
  ['木槌', 'ok', '對！木槌比鋼鎚軟，可以把木樁敲緊，又不容易留下凹痕。用橡膠槌也可以。', 'wmal']
];
const PUTHAM = [
  ['放在桌邊，握柄伸出來', '', '有人走過去碰到握柄，鎚子就會掉下來砸到腳。', 'edge'],
  ['整支放在桌子裡面', 'ok', '對！握柄不伸出桌邊，就不會被碰掉。', 'in'],
  ['丟給同學，請他收好', '', '鎚子很重，不可以用丟的。放在桌上，讓同學自己拿。', 'in']
];
const PICK5 = [
  ['直接用手指', '', '縫太窄了，手指伸不進去，硬塞會被夾傷、割傷。', 'hand'],
  ['斜口鉗', '', '斜口鉗的嘴巴是刀口，會夾傷螺帽，刀口也會缺角。', 'cut'],
  ['尖嘴鉗', 'ok', '對！嘴巴又細又長，剛好可以把螺帽送進去。', 'nip']
];
const TIGHT = [
  ['用尖嘴鉗夾住，用力轉', '', '鉗子會滑，把螺帽的六個角磨圓，以後就轉不開了。鉗子是用來夾的，不是用來轉的。', 'nip'],
  ['用一樣大的開口板手', 'ok', '對！轉螺帽要用板手，開口剛好包住兩邊。', 'spanner'],
  ['用斜口鉗咬住，慢慢轉', '', '刀口會把螺帽咬壞，也會缺角。', 'cut']
];
const BEFORE = [
  ['直接剪，動作快一點就好', '', '電還通著！兩條線被刀口碰在一起會短路，會冒火花、發燙。', 'on'],
  ['先把電池拿出來', 'ok', '對！剪電線以前一定要先斷電。插在牆上的電線不可以碰，要交給大人。', 'off'],
  ['握橡膠把手就不會有事', '', '一般的橡膠套只是比較好握，不能保證防電。一定要先斷電。', 'on']
];
const PICK6 = [
  ['尖嘴鉗', '', '尖嘴鉗主要是夾東西，用前面的嘴巴夾，只會把電線壓扁。', 'nip'],
  ['斜口鉗', 'ok', '對！兩片刀口剛好可以把電線剪齊。', 'cut'],
  ['用美工刀慢慢割', '', '電線是圓的，會滾，刀子很容易滑到手上。', 'none']
];
const TAIL = [
  ['不用管它，剪了再撿', '', '剪斷的那一段會彈出去，可能飛到眼睛裡。', 'none'],
  ['線頭朝著自己，看得比較清楚', '', '線頭剛好會彈到臉上。要朝著桌面，臉不要靠太近。', 'none'],
  ['左手捏住要剪掉的那一段', 'ok', '對！捏住了就不會飛。手指離刀口遠一點，線頭朝桌面。', 'hold']
];
const SIZE = [
  ['4 號', '', '放得進去，可是會晃。一用力就會把六角洞磨圓。', 'key4'],
  ['5 號', 'ok', '對！放得進去，又不會晃，就是這一支。', 'keyS'],
  ['6 號', '', '太粗了，插不進去。不可以用鎚子硬敲進去。', 'key6']
];
const ARM = [
  ['長的那一端插進去，轉短的', '', '短短的不好出力，手會很痛，也鎖不緊。這個方法適合一開始快快轉。', 'long'],
  ['短的那一端插進去，拉長的', 'ok', '對！手離螺絲越遠越省力，這就是槓桿。', 'short'],
  ['套一根鐵管，讓它更長', '', '力氣會太大，板手會彎，螺絲也會斷。', 'short']
];
const quiz = [
  ['螺絲頭是十字的，要用哪一支起子？', ['剛好塞滿十字溝的十字起子', '一字起子也可以', '小一點的十字起子'], '尖端塞滿溝，才不會滑、不會磨壞。'],
  ['轉螺絲的時候，起子要怎麼拿？', ['和螺絲成一直線，往下壓著轉', '斜斜的比較好看', '輕輕碰到就好'], '歪掉或沒有壓住，起子就會滑出來。'],
  ['小木板要鎖螺絲，怎麼固定最安全？', ['用夾具夾在桌上', '用左手抓著', '放在大腿上'], '起子滑掉的時候，手和腿都會被刺到。'],
  ['想把螺絲鎖緊，要往哪邊轉？', ['順時針', '逆時針', '都可以'], '順時針是鎖緊，逆時針是放鬆。'],
  ['可以用一字起子撬開蓋子嗎？', ['不可以', '小心一點就可以', '蓋子很緊才可以'], '尖端會斷，碎片會飛出來。'],
  ['拿起鎚子，第一件事要檢查什麼？', ['鎚頭有沒有鬆掉', '鎚子是什麼顏色', '握柄長不長'], '鎚頭鬆了，揮的時候會飛出去。'],
  ['釘子剛開始敲，要怎麼敲？', ['輕輕敲，讓它站穩', '用最大的力氣', '用鎚子的側面敲'], '釘子站穩，手拿開以後才可以用力。'],
  ['釘子站穩以後，手要握在鎚柄的哪裡？', ['靠近尾端', '靠近鎚頭', '握住鎚頭'], '握在尾端比較省力，也敲得準。'],
  ['木樁要敲緊，又不想留下凹痕，用哪一支？', ['橡膠槌或木槌', '鋼做的羊角鎚', '起子的握把'], '橡膠和木頭都比鋼軟，比較不會敲傷木頭。'],
  ['螺帽要放進很窄的縫，用哪一支？', ['尖嘴鉗', '斜口鉗', '鎚子'], '尖嘴鉗的嘴巴又細又長。'],
  ['可以用鉗子把螺帽轉緊嗎？', ['不可以，要用板手', '可以，用力夾就好', '可以，慢慢轉就好'], '鉗子會滑，會把螺帽的角磨圓。'],
  ['剪電線以前，第一步做什麼？', ['先斷電，把電池拿出來', '把電線拉緊', '把手沾濕'], '通電的時候剪，會短路、冒火花。'],
  ['剪電線的時候，要剪掉的那一段怎麼辦？', ['用手捏住，朝著桌面', '讓它飛出去', '朝著自己的臉'], '線頭會彈，要小心眼睛。'],
  ['六角板手要插多深？', ['插到底', '插一半', '碰到就好'], '沒有插到底，會把六角洞磨圓。'],
  ['六角板手比洞小一點，放進去會晃，可以用嗎？', ['不可以，換剛好的', '可以，用力一點', '可以，轉慢一點'], '尺寸不對，會磨壞螺絲和工具。']
];

/* ---------- 共用的小工具 ---------- */
const m = makeTools(), A = m.all, D = [.1, 1, .85]; let knob = null, held = null, anims = [], press = null, wob = null, lit = false;
const at = (x, y, z, w, h, d = D) => look(V(x, TY + y, z), w, h, d), anim = (sec, f, done) => anims.push({ t: 0, sec, f, done }), ease = k => k * k * (3 - 2 * k);
const ask = (list, next, show) => ctrl(opts(list.map(([t, ok, why, k]) => btn(t, () => { anims = []; wob = null; show?.(k, ok); if (!ok) return bad(why); ctrl(); good('c', why); next(); })), true));
function checklist(items, next) {
  const draw = () => ctrl(opts(items.map(q => btn(q.name, () => { if (q.once && q.ok) return; q.ok = !q.ok; q.set(q.ok); q.cam?.(); if (q.ok && q.say) say('c', 'happy', q.say, 'good'); beep(q.ok ? 700 : 300); draw(); }, q.ok ? q.good : q.wrong, q.ok))));
  items.forEach(q => q.set(q.ok)); draw(); go('檢查完成', () => { const w = items.find(q => !q.ok); if (w) { w.cam?.(); return bad(w.why); } ctrl(); next(); });
}
const meter = (t, id, cls = '') => el('div', { className: 'meter ' + cls }, t, el('div', {}, el('i', { id }))), fill = (id, v, hot) => { const e = $(id); if (e) { e.style.width = clamp(v, 0, 1) * 100 + '%'; e.className = hot ? 'hot' : ''; } };
/* 有白框的量表：要停在 lo 到 hi 之間 */
const zone = (t, id, lo, hi) => { const b = el('b'); b.style.left = lo * 100 + '%'; b.style.width = (hi - lo) * 100 + '%'; return el('div', { className: 'meter p zone' }, t, el('div', {}, el('i', { id }), b)); };
const slider = (label, id, max, value, f) => { const read = el('small'), s = el('input', { type: 'range', min: 0, max, step: 1, value, id, ariaLabel: label }), g = () => { read.textContent = f(+s.value); beep(400 + s.value / max * 300, .04, .04); }; s.oninput = g; g(); return el('label', { className: 'sl' }, label, s, read); };
/* 拖曳：在畫面上滑，或按住按鈕、按方向鍵。axis：x 左右、y 上下。move 收到的是「步」 */
function drag(move, keys, tip, top = [], axis = 'x') {
  knob = { move, keys, axis }; ctl.enabled = false; $('stage').classList.add('drag');
  ctrl(...top, el('p', { className: 'tip', textContent: tip }), el('div', { className: 'nudge' + (keys.length < 2 ? ' one' : '') }, ...keys.map(([t, , d]) => { let h = 0; const b = btn(t, () => { }), stop = () => clearInterval(h); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); stop(); knob?.move(d); h = setInterval(() => { if (!knob || !b.isConnected) return stop(); knob.move(d); }, 60); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop; b.onclick = e => { if (!e.detail) knob?.move(d); }; return b; })));
}
const drop = () => { knob = held = null; ctl.enabled = true; $('stage').classList.remove('drag'); };
const cv = R.domElement, px = e => knob.axis == 'x' ? e.clientX : -e.clientY;
cv.addEventListener('pointerdown', e => { if (knob && !held) { held = { p: px(e), id: e.pointerId }; cv.setPointerCapture(e.pointerId); } });
cv.addEventListener('pointermove', e => { if (!held || held.id != e.pointerId || !knob) return; const p = px(e), d = p - held.p; held.p = p; if (d) knob.move(d / 14); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (held?.id == e.pointerId) held = null; });
addEventListener('keydown', e => { const k = knob?.keys.find(q => q[1] == e.key); if (k && !e.target.closest?.('dialog')) { e.preventDefault(); knob.move(k[2]); } });
/* 按住再放開的大按鈕 */
function holdBtn(text, on, off) {
  const b = btn(text, () => { }); b.className += ' trig'; b.style.touchAction = 'none'; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); on(); }; b.onpointerup = b.onpointercancel = b.onblur = off;
  b.onkeydown = e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); if (!e.repeat) on(); } }; b.onkeyup = off; return b;
}
/* 量力氣：按住往上加，放開結算 */
function power(text, note, id, lo, hi, rate, onMove, done, extra = []) {
  let q = 0, live = false, over = false; const end = () => { if (!live || over) return; live = false; press = null; over = true; done(q, () => { q = 0; over = false; fill(id, 0); onMove(0); }); };
  ctrl(...extra, zone(note, id, lo, hi), holdBtn(text, () => { if (live || over) return; live = true; press = dt => { q = Math.min(1, q + dt * rate); fill(id, q, q > hi); onMove(q); if (q >= 1) end(); }; }, end));
}

/* ---------- 起子 ---------- */
const DEG = Math.PI / 180;
const SX = i => SCREWS[i][0], SZ = i => SCREWS[i][1], headY = (i, up) => FOOT - .012 + up + .034;
function hideDrivers() { for (const n of ['ph', 'ph1', 'sl', 'sl1']) { A[n].visible = false; m[n].fist.visible = false; } }
function screwing() {
  put('back'); m.show('kit'); m.build(2); const ALL = () => at(-.1, .3, .85, 4.6, 3.2), NEAR = i => at(SX(i) + .05, .5, SZ(i), 1.6, 1.25, [.15, .62, 1]);
  ALL(); say('a', 'normal', '今天要組一座小火箭發射台！第一步，把橘色支架鎖在木板上。'); go('看看螺絲', () => pick(0));
  const hover = (i, k, ok) => { hideDrivers(); const t = m[k]; t.visible = true; const y = headY(i, .16), wrong = !ok; anim(.5, q => m.stand(t, SX(i), y + .35 * (1 - ease(q)), SZ(i)), () => { if (wrong) { crack(); wob = c => m.stand(t, SX(i) + Math.sin(c * 9) * .012, y + (k == 'sl' || k == 'ph' ? .03 : 0), SZ(i), Math.sin(c * 9) * 9); } }); };
  function pick(i) { go(); m.screw(1 - i, i ? 0 : .16); NEAR(i); say('a', 'focus', i ? '換第二顆。這顆只有一條溝，要用哪一支？' : '第一顆螺絲的頭是十字形的溝。要用哪一支起子？'); ask(i ? PICK2 : PICK1, () => go(i ? '開始轉' : '下一步', () => i ? straight(1) : fix()), (k, ok) => hover(i, k, ok)); }
  function fix() {
    go(); hideDrivers(); ALL(); say('c', 'normal', '起子選好了。先別急著轉，木板要怎麼固定？'); let id = 0;
    ask(HOLD, () => go('拿起起子', () => straight(0)), k => { A.clamps.visible = k == 'clamp'; A.flatL.visible = false; m.kit.rotation.y = 0; if (k == 'hand') m.flatL.position.set(-1.5, B - .03, 1.15), A.flatL.visible = true; if (k == 'none') { const n = ++id; crack(); anim(.9, q => { if (n == id) m.kit.rotation.y = -Math.sin(q * Math.PI) * .08; }); } });
  }
  function straight(i) {
    const t = i ? m.sl : m.ph; let lean = 28, f = 0; go(); m.kit.rotation.y = 0; A.flatL.visible = false; A.clamps.visible = true; hideDrivers(); t.visible = t.fist.visible = true; t.spin.rotation.z = t.fist.rotation.z = 0;
    at(SX(i) + .35, 1.05, SZ(i), 3.5, 3, [-.45, .42, 1]); const pose = () => m.stand(t, SX(i), headY(i, .16), SZ(i), lean); pose(); say('a', 'focus', i ? '一樣先扶正，再壓住。' : '轉以前先做兩件事：把起子扶正，再往下壓住。拉動兩個滑桿。');
    ctrl(slider('起子的角度', 'lean', 28, 0, v => { lean = 28 - v; pose(); return lean < 3 ? '和螺絲成一直線' : `歪了 ${lean} 度`; }), slider('往下壓的力氣', 'push', 10, 0, v => { f = v; return v < 5 ? (v ? '太輕了，會滑' : '沒有壓') : v < 9 ? '壓住了，尖端不會跳出來' : '太用力，手會很快就累'; }));
    go('開始轉', () => { if (lean > 3) return bad('起子歪歪的，尖端只碰到一邊，會滑出來，也會把溝磨壞。先扶正。'); if (f < 5) { crack(); anim(.4, q => { t.position.x = SX(i) + Math.sin(q * Math.PI) * .12; }, pose); return bad('沒有壓住，一轉起子就跳出來了！要一邊往下壓、一邊轉。'); } if (f > 8) return bad('不用壓到這麼大力，尖端不會跳出來就好。太用力，滑掉的時候會更危險。'); turn(i, t); });
  }
  function turn(i, t) {
    let a = 0, warned = false; const N = i ? 540 : 900; go(); at(SX(i) + .35, 1, SZ(i), 3.5, 3, [-.5, .7, 1]); say('a', 'focus', '壓住，往順時針轉。從上面看，跟時鐘的指針同一個方向。');
    const f = d => {
      a = clamp(a + d * 9, -60, N); const k = Math.max(0, a) / N, up = .16 * (1 - k) + (a < 0 ? -a / 60 * .01 : 0); m.screw(i, up, a * DEG); m.stand(t, SX(i), headY(i, up), SZ(i)); t.spin.rotation.z = -a * DEG;
      const c = ((a % 80) + 80) % 80; t.fist.rotation.z = -(c < 68 ? c / 68 * 60 - 30 : 30 - (c - 68) / 12 * 60) * DEG;      // 轉一段，手放鬆退回來再轉
      fill('mT', k); if (d < 0 && !warned) { warned = true; say('c', 'normal', '這是逆時針，螺絲會變鬆、跑上來。要鎖緊，就往順時針轉。', 'bad'); } if (k >= 1) { drop(); ctrl(); done(i, t); }
    };
    drag(f, [['逆時針 ↺', 'ArrowLeft', -1.2], ['順時針 ↻', 'ArrowRight', 1.2]], '按住按鈕，或在畫面上左右拖。鍵盤用左右鍵。', [meter('鎖進去多少', 'mT', 'p')]);
  }
  function done(i, t) {
    beep(880); good('a', i ? '第二顆也鎖好了，支架一點都不會晃！' : '轉不動了，就停。鎖緊了，再用力反而會把螺絲轉壞。'); if (!i) return go('第二顆螺絲', () => { hideDrivers(); pick(1); });
    go('收工具', () => { go(); hideDrivers(); A.clamps.visible = false; ALL(); A.sl.visible = A.ph.visible = true; const lay = (o, z) => { o.position.set(2.1, TY + .15, z); o.quaternion.identity(); o.position.x = z ? 2.5 : 2.05; o.position.z = -1.2; o.spin.rotation.z = 0; }; lay(m.ph, 0); lay(m.sl, 1); at(.6, .2, .3, 5.4, 3.6); say('c', 'normal', '起子用完了，要怎麼處理？'); ask(PRY, () => finish(2, 'a', '起子記三件事：選剛好的、扶正壓住、木板先夾好。')); });
  }
}

/* ---------- 鎚子 ---------- */
const HAMY = -.32;                                         // 鎚柄往右前方伸，才不會撞到左手
const hamAt = (h, x, y, z, up = 0, lift = 0) => { h.position.set(x, y + up, z); h.rotation.set(0, -HAMY, 0); h.set(h.at, lift); };
function hammering() {
  let d = 0; put('back'); m.show('kit', 'ham'); m.build(3); m.screw(0, 0); const ALL = () => at(.1, .3, .7, 4.8, 3.4), NAILV = () => at(.05, .55, 1.5, 3.4, 2.7, [-.35, .8, 1]), h = m.ham, WHO = () => at(.9, .5, .4, 7.2, 4.6);
  h.set(2.35, 0); h.position.set(2.0, TY + .13, -1.3); h.rotation.set(0, 0, Math.PI / 2); WHO(); say('a', 'normal', '接下來要釘名牌。鎚子是揮的，揮以前先檢查三個地方。');
  checklist([
    { name: '鎚頭', ok: false, once: true, wrong: '搖一搖，會鬆動', good: '老師換了一支', say: '鎚頭鬆了，交給老師換，做得好。', why: '鎚頭鬆了，揮的時候會整個飛出去。拿給老師換一支。', set: v => { wob = v ? null : c => { h.head.rotation.x = Math.sin(c * 8) * .12; h.head.position.z = Math.sin(c * 8) * .03; }; if (v) { h.head.rotation.x = h.head.position.z = 0; } }, cam: () => at(1.7, .1, -.2, 3, 3.2) },
    { name: '旁邊的人', ok: false, wrong: '阿Z 站得很近', good: '退到後面去了', why: '鎚子往後揮的時候會打到旁邊的人。請他退到碰不到的地方。', set: v => { [act.c.x, act.c.z, act.c.ry] = v ? [1.3, -2.75, -.2] : [3.75, .7, -1.1]; }, cam: WHO },
    { name: '木板', ok: false, wrong: '斜斜的，伸出桌邊', good: '平放在桌子裡面', why: '木板有一邊懸空，一敲就會翻起來。要平放，底下整片碰到桌子。', set: v => { m.kit.rotation.y = v ? 0 : .22; m.kit.position.z = v ? 0 : .42; }, cam: ALL }
  ], pick);
  function pick() { wob = null; h.head.rotation.x = h.head.position.z = 0; NAILV(); A.ham.visible = false; say('a', 'normal', '名牌上有一根釘子還沒敲進去。要用什麼敲？'); go(); ask(PICK3, () => go('扶住釘子', hold), (k, ok) => {
    A.ham.visible = A.mal.visible = A.wmal.visible = false; hideDrivers(); const y = m.nailTop(0); if (k == 'ph') { m.ph.visible = true; const p = V(NAIL.x, y + 1, NAIL.z + .1); m.ph.position.set(p.x, y + .15, p.z - 1.9); m.ph.quaternion.identity(); if (!ok) crack(); return; }
    const t = m[k]; t.visible = true; t.set(2.35, 0); anim(.7, q => hamAt(t, NAIL.x, y, NAIL.z, 0, .5 * (1 - ease(q))), () => { if (!ok) { crack(); anim(.5, q => hamAt(t, NAIL.x, y, NAIL.z, 0, Math.abs(Math.sin(q * 6)) * .25 * (1 - q))); } }); }); }
  function hold() {
    go(); hideDrivers(); A.mal.visible = A.wmal.visible = false; h.set(1.55, 0); A.ham.visible = h.fist.visible = true; hamAt(h, NAIL.x, m.nailTop(0), NAIL.z, 0, .45); say('a', 'normal', '右手拿鎚子，左手要怎麼扶釘子？');
    ask(PINCH, () => go('輕輕敲', () => tap(0)), k => { m.nail(0); A.pinchL.visible = k != 'none'; m.pinchL.position.set(NAIL.x, k == 'high' ? NAIL.y + .33 : NAIL.y + .15, NAIL.z); if (k == 'none') { crack(); anim(.8, q => { m.nail(0, q * 1.2); m.nail0.position.x += q * .5; m.nail0.position.y += Math.sin(q * Math.PI) * .5; }, () => m.nail(0)); } });
  }
  /* 揮一下：q 是舉多高 */
  const strike = (t, tx, ty, tz, lift, hit, after) => anim(.13, q => hamAt(t, tx, ty(), tz, 0, lift * (1 - q * q)), () => { hit(); anim(.35, q => hamAt(t, tx, ty(), tz, 0, .3 * ease(q)), after); });
  function tap(n) {
    go(); NAILV(); m.nail(d); A.pinchL.visible = true; m.pinchL.position.set(NAIL.x, NAIL.y + .15, NAIL.z); hamAt(h, NAIL.x, m.nailTop(d), NAIL.z, 0, .3); say('a', 'focus', n ? '站得比較穩了，再輕輕敲一下。' : '剛開始要輕輕敲。按住把鎚子舉起來，到白框裡就放開。');
    power('按住舉高，放開敲下', '舉多高（白框是輕輕的）', 'mH', .18, .45, .5, q => hamAt(h, NAIL.x, m.nailTop(d), NAIL.z, 0, .3 + q * .75), (q, again) => {
      if (q < .18) { say('a', 'normal', '太輕了，釘子沒有動。再舉高一點點。'); return again(); }
      ctrl(); if (q > .45) return strike(h, NAIL.x, () => m.nailTop(d), NAIL.z, .3 + q * .75, () => { crack(); m.nail(d, .5); }, () => { bad('太用力了！釘子還沒站穩就被敲歪，差一點敲到手指。剛開始一定要輕。'); go('換一根釘子再敲', () => { d = 0; tap(0); }); });
      strike(h, NAIL.x, () => m.nailTop(d), NAIL.z, .3 + q * .75, () => { d += .12; m.nail(d); beep(520, .08); }, () => n < 1 ? tap(n + 1) : slide());
    });
  }
  function slide() {
    m.pinchL.visible = false; good('a', '釘子自己站穩了，左手拿開！接下來要用力敲。'); go(); let p = 0; const set = v => { p = v / 20; h.set(.85 + p * 1.5, .3); hamAt(h, NAIL.x, m.nailTop(d), NAIL.z, 0, .3); return p < .4 ? '靠近鎚頭' : p < .8 ? '在握柄中間' : '在握柄尾端'; };
    at(.45, .55, 2.0, 4, 3, [-.85, .8, .8]); go('移動右手', () => { say('c', 'normal', '敲釘子要用力的時候，右手要握在哪裡？拉動滑桿試試看。'); ctrl(slider('握的位置', 'hold', 20, 9, set)); go('握這裡', () => { if (p < .8) return bad(p < .4 ? '太靠近鎚頭了，揮不出力，手也容易撞到木板。' : '再往後一點。握在尾端，鎚頭走得比較遠，同樣的力氣敲得比較深。'); ctrl(); good('c', '對，握在尾端最省力，這就是槓桿。'); go('用力敲', () => hit(0)); }); });
  }
  function hit(n) {
    go(); m.nail(d); h.set(2.35, .3); at(.45, .95, 1.9, 4.4, 3.9, [-.85, .7, .8]); hamAt(h, NAIL.x, m.nailTop(d), NAIL.z, 0, .3); say('a', 'focus', n ? (n > 1 ? '最後一下，把釘帽敲平。' : '很好，再一下。') : '眼睛看著釘帽，鎚面要平平地打在釘帽上。舉到白框裡再放開。');
    power('按住舉高，放開敲下', '舉多高（白框是剛剛好）', 'mH', .5, .78, .55, q => hamAt(h, NAIL.x, m.nailTop(d), NAIL.z, 0, .3 + q * .9), (q, again) => {
      if (q < .5) { say('a', 'normal', '太輕了，釘子沒什麼動。舉高一點。'); return again(); }
      ctrl(); if (q > .78) return strike(h, NAIL.x, () => m.nailTop(d), NAIL.z, .3 + q * .9, () => { crack(); m.nail(d, .6); }, () => { bad('舉太高、太用力，敲歪了，釘子彎掉了！用羊角那一邊拔出來，換一個位置重敲。'); go('換一根釘子，再敲', () => { d = .24; hit(0); }); });
      strike(h, NAIL.x, () => m.nailTop(d), NAIL.z, .3 + q * .9, () => { d = n > 1 ? 1 : d + .27; m.nail(d); beep(420, .1); }, () => { if (n < 2) return hit(n + 1); good('a', '釘好了，釘帽和木頭一樣平！'); go('還有一根木樁', wood); });
    });
  }
  function wood() {
    let soft = m.mal;                                      // 學生選的那一支：橡膠槌或木槌
    go(); A.ham.visible = h.fist.visible = false; const P = () => m.postTop(0), VIEW = () => at(1.05, .95, 1.1, 3.9, 3.4, [-.75, .8, 1]); VIEW(); say('a', 'normal', '這根木樁要敲進洞裡。它是木頭，表面已經磨好了，要用哪一支？');
    ask(PICK4, () => go('敲緊木樁', () => tamp(0)), (k, ok) => { A.ham.visible = A.mal.visible = A.wmal.visible = false; m.dent.visible = false; const t = m[k]; t.set(2.35, .5); t.visible = true; if (ok) { soft = t; t.fist.visible = true; hamAt(t, POST.x, P(), POST.z, 0, .3); return; } anim(.35, q => hamAt(t, POST.x, P(), POST.z, 0, .8 * (1 - q * q)), () => { crack(); m.dent.visible = true; anim(.6, q => hamAt(t, POST.x, P(), POST.z, 0, .75 * ease(q))); }); });
    function tamp(n) {
      const t = soft, y = () => m.postTop(p); let p = n / 2; go(); m.dent.visible = false; t.visible = t.fist.visible = true; hamAt(t, POST.x, y(), POST.z, 0, .3); say('a', 'focus', n ? '再一下就到底了。' : '槌面平平地打在木樁的正上方。');
      power('按住舉高，放開敲下', '舉多高（白框是剛剛好）', 'mH', .3, .7, .5, q => hamAt(t, POST.x, y(), POST.z, 0, .3 + q * .8), (q, again) => { if (q < .3) { say('a', 'normal', '太輕了，木樁沒有動。'); return again(); } ctrl(); if (q > .7) return strike(t, POST.x, y, POST.z, .3 + q * .8, crack, () => { bad(t == m.mal ? '橡膠槌會彈回來，太用力會打到自己。輕一點，多敲幾下。' : '太用力了，木樁可能會裂開。輕一點，多敲幾下。'); go('再敲一次', () => tamp(n)); }); strike(t, POST.x, y, POST.z, .3 + q * .8, () => { p = (n + 1) / 2; m.post(p); beep(260, .12); }, () => n ? store() : tamp(1)); });
    }
  }
  function store() {
    for (const t of [m.mal, m.wmal]) t.visible = t.fist.visible = false; const lay = k => { const e = k == 'edge'; h.set(2.35, 0); A.ham.visible = true; h.position.set(e ? 2.35 : 2.35, TY + .13, e ? .3 : -1.45); h.rotation.set(0, 0, Math.PI / 2); }; lay('in'); at(.7, .1, .6, 6, 4); good('a', '木樁敲緊了，沒有留下凹痕！鎚子要放哪裡？'); go();
    ask(PUTHAM, () => finish(3, 'a', '鎚子記三件事：先檢查鎚頭、先輕再重、握在尾端。'), lay);
  }
}

/* ---------- 鉗子 ---------- */
const nipAt = (t, k) => { t.position.set(NUT.x, NUT.y + k * .25, NUT.z + .02 + k * 1.1); t.rotation.set(-.12, 0, 0); };
const cutAt = (deg, up = 0) => { const a = -.18 + deg * DEG; m.cut.position.set(CUT.x, CUT.y + up, CUT.z - .1); m.cut.rotation.set(-.12, a, 0, 'YXZ'); };
function plying() {
  go(); put('back'); m.show('kit'); m.build(4); m.wire('none'); m.nutAt(-.3, B + .04, 1.05); m.nut.rotation.z = Math.PI / 2; const ALL = () => at(0, .3, .85, 4.4, 3.1), GAP = () => at(-.45, .45, 1.1, 3, 2.4, [.55, 1.15, .75]); GAP(); say('a', 'normal', '支架中間要裝一顆螺帽，可是縫好窄。要用什麼把螺帽送進去？');
  const nutUp = () => { m.nut.rotation.z = 0; };
  ask(PICK5, () => go('夾住螺帽', carry), (k, ok) => {
    A.nip.visible = A.cut.visible = A.pinchL.visible = m.nip.fist.visible = false; m.nut.rotation.z = Math.PI / 2; m.nutAt(-.3, B + .04, 1.05); if (k == 'hand') { crack(); m.pinchL.position.set(-.62, B + .42, .92); A.pinchL.visible = true; return; }
    const t = m[k]; t.visible = true; t.open(.1); t.position.set(-.3, B + .1, 1.02); t.rotation.set(-.35, 0, 0); if (!ok) crack();
  });
  function carry() {
    let k = 1; const t = m.nip; go(); GAP(); A.pinchL.visible = A.cut.visible = false; t.visible = t.fist.visible = true; t.open(.095); nutUp(); say('a', 'focus', '輕輕夾住螺帽的兩邊，慢慢送進縫裡，對準螺絲。');
    const f = d => { k = clamp(k - d * .035, 0, 1); nipAt(t, k); t.updateMatrixWorld(true); const p = t.localToWorld(V(0, 0, .02)); m.nutAt(p.x, p.y, p.z); fill('mN', 1 - k); if (k <= 0) { drop(); ctrl(); good('a', '對準了！先用鉗子扶著，讓螺帽套進螺絲。'); m.nutAt(-.78, NUT.y, NUT.z); go('把螺帽轉緊', tight); } }; f(0);
    drag(f, [['往裡面送', 'ArrowUp', 1]], '按住按鈕，或在畫面上往上拖。鍵盤用向上鍵。', [meter('送進去多少', 'mN', 'p')], 'up');
  }
  function tight() {
    go(); GAP(); m.nip.visible = false; say('c', 'normal', '螺帽套上去了，還是鬆的。要怎麼轉緊？'); ask(TIGHT, () => go('下一步：電線', wire), (k, ok) => {
      A.nip.visible = A.cut.visible = A.spanner.visible = false; m.nip.fist.visible = false; if (k == 'spanner') { const s = m.spanner; s.visible = true; s.position.set(-.78, NUT.y, NUT.z); anim(1.6, q => { const a = Math.sin(q * Math.PI * 3) * .12; s.rotation.set(-.12 + a, 0, 0); m.nut.rotation.x = q * 2; }); return; }
      const t = m[k]; t.visible = true; t.open(.095); t.position.set(-.78, NUT.y, NUT.z + .02); wob = c => { t.rotation.set(-.12, 0, Math.sin(c * 7) * .3); }; crack();
    });
  }
  function wire() {
    go(); wob = null; A.spanner.visible = A.nip.visible = A.cut.visible = false; m.wire('long'); at(.2, .3, 1.15, 2.9, 2.2, [0, .8, 1]); say('a', 'normal', '換電線。這條紅線太長了，要從白色記號的地方剪掉。剪以前要先做什麼？');
    ask(BEFORE, () => go('選工具', tool), k => { m.cells.visible = k != 'off'; if (k != 'off') crack(); });
  }
  function tool() { go(); m.cells.visible = false; say('c', 'normal', '電池拿出來了。要用哪一支剪？'); ask(PICK6, () => go('準備剪', tail), (k, ok) => { A.nip.visible = A.cut.visible = false; m.cut.fist.visible = m.nip.fist.visible = false; if (k == 'none') return crack(); const t = m[k]; t.visible = true; t.open(.16); if (k == 'cut') cutAt(0); else { t.position.set(CUT.x, CUT.y, CUT.z - .1); t.rotation.set(-.12, -.18, 0, 'YXZ'); crack(); } }); }
  function tail() { go(); m.cut.visible = m.cut.fist.visible = true; m.cut.open(.16); cutAt(0); at(-.1, .35, 1.5, 3.6, 2.8, [-.15, 1, .75]); say('a', 'normal', '剪斷的那一小段會彈出去。要怎麼辦？'); ask(TAIL, () => go('對準電線', square), k => { A.wireL.visible = k == 'hold'; m.wireL.position.set(CUT.x - .6, CUT.y - .005, CUT.z); if (k != 'hold') { crack(); anim(.9, q => { m.wB.position.set(CUT.x - q * 1.6, CUT.y + Math.sin(q * Math.PI) * 1, CUT.z + q * .5); m.wB.rotation.z = q * 5; }, () => { m.wB.position.copy(CUT); m.wB.rotation.set(0, 0, 0); }); } else { m.wB.position.copy(CUT); m.wB.rotation.set(0, 0, 0); } }); }
  function square() {
    let a = 40; go(); say('a', 'focus', '刀口要和電線垂直，切口才會平。轉一轉斜口鉗。'); m.cut.open(.16); ctrl(slider('斜口鉗的方向', 'ang', 40, 0, v => { a = 40 - v; cutAt(a); return a < 4 ? '和電線垂直' : `歪了 ${a} 度`; }));
    go('就這樣剪', () => { if (a >= 4) return bad('斜斜地剪，線頭會尖尖的，會刺手，刀口也容易歪掉。轉到垂直再剪。'); go(); cutAt(0); say('a', 'focus', '慢慢握緊，一次剪斷。不要左右搖。'); let q = 0, on = false; ctrl(meter('握緊', 'mC', 'p'), holdBtn('按住慢慢握緊', () => { on = true; press = dt => { q += dt * .8; m.cut.open(.16 * (1 - Math.min(1, q))); fill('mC', q); if (q >= 1) { press = null; ctrl(); snip(); } }; }, () => { if (on && q < 1) press = null; on = false; })); });
  }
  function snip() { beep(1200, .06); m.wire('cut'); m.wB.visible = true; m.wireL.visible = true; const p0 = m.wB.position.clone(), h0 = m.wireL.position.clone(); anim(.8, k => { const e = ease(k); m.wB.position.copy(p0).add(V(-e * .35, e * .1, e * .15)); m.wireL.position.copy(h0).add(V(-e * .35, e * .1, e * .15)); m.cut.open(.16 * e); cutAt(0, e * .12); }, () => { m.cut.visible = m.wireL.visible = m.wB.visible = false; ALL(); finish(4, 'a', '切口平平的，線頭也沒有亂飛，剪下來的線要丟進回收桶。鉗子記三件事：會夾、會剪，但是不拿來轉螺帽。'); }); }
}

/* ---------- 六角板手 ---------- */
const GRIP = .9;                                           // 手從右前方來捏六角板手
const HX = HEX[0][0], HZ = HEX[0][1], BOT = B + .03 + .03;   // 洞底
const keyAt = (o, up, yaw = 0) => { o.position.set(HX, BOT + up, HZ); o.rotation.set(0, -yaw, 0); };
function hexing() {
  go(); put('back'); m.show('kit'); m.build(6); m.wire('cut'); m.hex(0, null); m.hex(1, null); const ALL = () => at(.2, .5, .75, 4.6, 3.3), NEAR = () => at(HX + .1, .35, HZ, 1.7, 1.35, [.35, .8, 1]); ALL(); go(); mood('a', 'happy', 'cheer', true); say('a', 'happy', '小火箭來了！它要站在發射台上，用兩顆六角螺絲固定。');
  anim(1.8, q => m.rocketAt(1.6 * (1 - ease(q)), q < .96), () => { m.rocketAt(0); m.hex(0, .2); m.hex(1, .2); go('看看螺絲', size); });
  const off = () => { for (const n of ['key4', 'key6', 'keyS', 'keyL']) A[n].visible = false; m.keyS.fist.visible = m.keyL.fist.visible = false; };
  function size() { go(); mood('a', 'normal'); NEAR(); say('a', 'focus', '螺絲頭上的洞是六角形的。要用幾號的六角板手？'); ask(SIZE, () => go('插進去', deep), (k, ok) => { off(); const o = m[k]; o.visible = true; const y = k == 'key6' ? .27 : .2; anim(.5, q => keyAt(o, y + .4 * (1 - ease(q)), .5), () => { if (k == 'key4') { crack(); wob = c => { keyAt(o, y, .5 + Math.sin(c * 9) * .16); o.rotation.z = Math.sin(c * 9) * .05; }; } if (k == 'key6') crack(); }); }); }
  function deep() { let v = 0; off(); const o = m.keyL; o.visible = true; go(); NEAR(); say('a', 'normal', '先把長的那一端插進去，可以轉得比較快。要插多深？'); ctrl(slider('插進去多少', 'deep', 10, 0, n => { v = n; keyAt(o, .2 + .075 * (1 - v / 10)); return v == 10 ? '到底了' : v ? '還沒到底' : '剛碰到洞口'; })); go('這樣就好', () => { if (v < 10) return bad('沒有插到底，只有前面一點點在出力，會把六角洞磨圓。再插深一點。'); spin(o); }); }
  function spin(o) {
    let a = 0, warned = false; const N = 1080; go(); at(HX + .1, .7, HZ, 3, 2.5, [-.55, .7, 1]); o.fist.visible = true; say('a', 'focus', '用手指快快轉，把螺絲轉到底。往哪個方向才是鎖緊？');
    const f = d => { a = clamp(a + d * 11, -60, N); const k = Math.max(0, a) / N, up = .2 * (1 - k); m.hex(0, up, a * DEG); keyAt(o, up, a * DEG); const c = ((a % 90) + 90) % 90; o.fist.rotation.y = GRIP + a * DEG - (c < 74 ? c / 74 * 60 - 30 : 30 - (c - 74) / 16 * 60) * DEG; fill('mT', k); if (d < 0 && !warned) { warned = true; say('c', 'normal', '這是逆時針，會變鬆。順時針才是鎖緊。', 'bad'); } if (k >= 1) { drop(); ctrl(); beep(880); good('a', '用手指轉不動了，可是還不夠緊。'); go('把它鎖緊', arm); } }; f(0);
    drag(f, [['逆時針 ↺', 'ArrowLeft', -1.2], ['順時針 ↻', 'ArrowRight', 1.2]], '按住按鈕，或在畫面上左右拖。鍵盤用左右鍵。', [meter('轉進去多少', 'mT', 'p')]);
  }
  function arm() { go(); off(); m.keyL.fist.rotation.y = GRIP; at(HX + .35, .4, HZ + .1, 2.7, 2.2, [.2, .9, .9]); say('c', 'normal', '最後要鎖緊，六角板手怎麼拿最省力？'); ask(ARM, () => go('慢慢拉緊', pull), k => { off(); const o = k == 'long' ? m.keyL : m.keyS; o.visible = true; keyAt(o, 0, k == 'long' ? 0 : .1); if (k == 'long') o.fist.visible = true; }); }
  function pull() {
    const o = m.keyS, Y0 = .1, Y1 = 1.05; off(); o.visible = o.fist.visible = true; keyAt(o, 0, Y0); m.hex(0, 0, 0); at(HX + .5, .45, HZ + .35, 3.3, 2.7, [-.35, 1, .75]); go(); say('a', 'focus', '往自己的方向慢慢拉。變緊了就停，停在白框裡。');
    power('按住慢慢拉', '有多緊（到白框裡就放開）', 'mK', .6, .82, .42, q => { const y = lerp(Y0, Y1, q); keyAt(o, 0, y); m.hex(0, 0, y - Y0); }, (q, again) => { if (q < .6) { say('a', 'normal', '還有一點鬆，再拉緊一點。'); return again(); } ctrl(); if (q > .82) { crack(); anim(.25, k => keyAt(o, 0, lerp(Y0, Y1, q) + k * .5)); bad('太緊了！螺絲的牙被轉壞，變成空轉。鎖緊就停，不是越用力越好。'); return go('換一顆螺絲再鎖', pull); } good('a', '剛剛好！不會晃，也沒有轉壞。'); go('另一顆也鎖好', last); });
  }
  function last() { go(); off(); at(.35, .45, .85, 2.8, 2.3, [0, .8, 1]); anim(1.4, q => m.hex(1, .2 * (1 - q), q * 12), () => { beep(880); at(0, .6, .7, 4.8, 3.4, [.1, .5, 1]); mood('c', 'happy', 'cheer', true); finish(5, 'a', '發射台完成！六角板手記三件事：尺寸剛好、插到底、鎖緊就停。小考全對，小火箭就發射。'); }); }
}

/* ---------- 每一格畫面 ---------- */
let up = 0;
function tick(dt, clock) {
  for (const a of [...anims]) { if (!anims.includes(a)) continue; a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1 && anims.includes(a)) { anims = anims.filter(q => q != a); a.done?.(); } }
  if (press) press(dt); if (wob) wob(clock);
  if (knob) for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 1) { const v = knob.axis == 'x' ? g.axes[0] : -g.axes[1]; if (Math.abs(v) > .12) knob?.move(v * dt * 20); }
  if (lit && act.a.fly >= 0) { up += dt * (.5 + up * 1.1); m.fly(Math.min(9, up)); }        // 小考通過，小火箭一起升空
}
function reset(i) { anims = []; drop(); press = wob = null; up = 0; lit = i == 6; m.kit.rotation.y = m.kit.position.z = 0; m.nut.rotation.set(0, 0, 0); m.ham.head.rotation.x = m.ham.head.position.z = 0; m.keyL.fist.rotation.y = GRIP; m.key4.rotation.z = 0; if (i == 6) { m.show('kit'); m.build(6); } else m.rest(); }

run({
  name: NAME, model: '起子、鎚子、鉗子、六角板手', key: 'zzz-assembly-1', scale: 1, machine: m, stages, parts, wear, self, quiz, afterWear: next => next(), play: [screwing, hammering, plying, hexing], tick, reset, hum: r => 90 + r * 40,
  hello: '陪我組一座小火箭發射台吧！會用到起子、鎚子、鉗子和六角板手。最後小考全對，小火箭就會發射。',
  metAll: '八樣東西都認識了！每一種工具都只做自己的工作，選對就成功一半。',
  onPart: id => { m.rest(); if (id) m.show(id); },
  front: [V(-.2, 1.15, -.5), 7.6, 4, [0, .55, 1]], launch: [V(0, 1.75, -.6), 6, 4.8, [0, .3, 1]], whole: [V(-.2, 1, 0), 7.6, 3.6, [0, .8, 1]],
  test: { get knob() { return knob; }, get anims() { return anims; } }
});
