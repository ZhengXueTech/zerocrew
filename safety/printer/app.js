// 3D 列印機安全任務（Bambu Lab X1-Carbon Combo）：題目文字和操作關卡。共用的部分在 core.js，機器模型在 printer.js。
import { T, Z, $, V, clamp, lerp, el, look, W, ctl, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, dropPin, hands, brush, later, finish, count, crack, run } from './core.js';
import { makePrinter, TIP, TOP, H } from './printer.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '3D 列印機', stages = ['認識', '穿戴', '檢查', '列印', '狀況', '收工', '小考'];
const parts = [
  ['head', '噴頭', '把塑膠線加熱到兩百多度，擠出來變成作品。最燙、動得最快的就是它，手絕對不碰。', [1.15, .9], [.1, .08, 1]],
  ['bed', '熱床和列印板', '作品黏在這塊板子上，板子下面會加熱。印完要等它涼了，才能拿下來。', [1.35, 1.05], [.15, .3, 1]],
  ['door', '前門', '機器在動的時候，手不可以伸進門裡面。', [1.8, 1.8], [.35, .2, 1]],
  ['screen', '觸控螢幕', '可以選檔案，也會顯示噴頭和熱床的溫度。伸手以前，先看這裡。', [.95, .75], [-.1, .3, 1]],
  ['pause', '停止鍵', '在機器上面右前方，有兩個按鍵。左邊是螢幕鍵，右邊是停止鍵。出狀況就按右邊。', [.9, .7], [.2, .55, 1]],
  ['ams', 'AMS 自動換料盒', '裡面可以放四捲線材，機器會自己換顏色。轉動的時候不要打開來拉線。', [1.7, 1.2], [.3, .5, 1]],
  ['chute', '出料口', '在機器後面。換顏色擠掉的廢料會從這裡掉出來，要記得清。', [1.5, 1.2], [-.35, .25, -1]],
  ['power', '電源開關', '也在機器後面，紅色的就是。旁邊要留空間，手才按得到。', [1.2, .95], [.35, .2, -1]]
];
const wear = { goggles: ['護目鏡', '拿作品和剪支撐的時候，碎片會彈起來。護目鏡要戴上。', true], gloves: ['棉手套', '噴頭動得很快，手套會被勾住、拉進去。操作的時候不戴手套。', false], cape: ['披風', '寬鬆的東西會被捲進機器。披風、外套、圍巾都要先脫掉。', false], card: ['識別證和吊牌', '低頭看機器的時候，吊繩會垂下去被勾住。先拿下來放好。', false] };
const self = ['長頭髮綁好、收好', '袖子捲高，不會垂下來', '項鍊、手環、吊繩拿掉', '窗戶打開，教室有通風'];
const START = [
  ['手伸進去扶著列印板', '', '不行！一開始熱床和噴頭會自己移動，手會被夾到。', 'hand'],
  ['關好前門，手離開機器', 'ok', '對！機器會自己加熱、自己移動，我們只要在外面看。', ''],
  ['趁它加熱，用手擦噴嘴', '', '噴嘴正在加熱，會超過兩百度！碰一下就會燙傷。', 'hand']
];
const WATCH = [
  ['打開門，摸摸看', '', '噴頭有 220 度，還動得很快。印的時候手不可以伸進去。', 'door'],
  ['放著不管，先去上課', '', '剛開始的幾層最容易失敗，要有人看著。', ''],
  ['在旁邊看它印前幾層', 'ok', '對！前幾層黏得很平，後面就比較不會出問題。', '']
];
const TAKE = [
  ['用力把作品扯下來', '', '硬扯會弄壞作品，手也可能被邊邊割到。', ''],
  ['一手壓著，刮刀朝自己推', '', '刮刀一滑就會刺到手。刮刀永遠不朝向自己。', ''],
  ['拿出整塊板子，輕輕彎一彎', 'ok', '對！這塊板子是軟鋼片，彎一彎，作品就會自己鬆開。', 'ok']
];
const quiz = [
  ['3D 列印機最燙的地方是哪裡？', ['噴頭和熱床', '觸控螢幕', '線材盒'], '噴頭會到兩百多度，熱床也有幾十度，都會燙傷。'],
  ['正在列印的時候，可以把手伸進去嗎？', ['不可以', '可以，快一點就好', '戴手套就可以'], '噴頭又燙又快，手和手套都可能被夾到。'],
  ['剛印完，什麼時候可以拿作品？', ['等熱床涼了', '馬上拿', '噴頭停下來就拿'], '太早拿會燙到手，作品也會變形。'],
  ['作品黏在板子上，怎麼拿？', ['拿出板子，輕輕彎一彎', '用力扯', '刮刀朝自己推'], '軟鋼片彎一彎，作品就會鬆開。'],
  ['發現印出一團亂線，先做什麼？', ['按停止鍵', '伸手抓掉', '等它自己好'], '先讓機器停下來，再告訴老師。'],
  ['剛印完，可以馬上關電源嗎？', ['不行，等噴頭降到 50 度以下', '可以，越快越好', '直接拔電源線'], '太早關，散熱風扇會停，料會卡在噴頭裡。'],
  ['列印的時候，教室要怎樣？', ['保持通風', '門窗都關緊', '把機器蓋上布'], '列印會跑出很小的微粒和氣體，要通風。'],
  ['操作列印機的時候，手上應該怎樣？', ['不戴手套', '戴棉手套', '戴毛線手套'], '手套會被移動的零件勾住。'],
  ['開始列印以前，列印板上要怎樣？', ['清空，而且放正', '留著上一個作品', '歪一點沒關係'], '噴頭會撞到板子上的東西。'],
  ['機器旁邊可以放什麼？', ['都不要放，保持空曠', '酒精和衛生紙', '一疊報紙'], '機器會發熱，旁邊不可以放容易燒的東西。'],
  ['聞到燒焦味或看到冒煙，怎麼辦？', ['離開機器，馬上叫老師', '打開門靠近看', '繼續印完'], '有煙就不要靠近，馬上請老師處理。'],
  ['印的時候線材打結了，可以自己用力拉嗎？', ['不行，告訴老師', '可以，用力拉開', '可以，剪斷就好'], '用力拉會讓線材脫落，機器會卡住。']
];

/* ---------- 碎料 ---------- */
const m = makePrinter(), s = m.st, grain = new T.CapsuleGeometry(.02, .12, 4, 8), grainM = [Z.mats.O, Z.mats.W, Z.mat('#3E9B4F')];
const pileC = [[-.7, .24, 1.1], [.8, .24, .9], [-.9, 0, 2.75], [.9, 0, 2.9]], piles = pileC.map(([x, y, z]) => { const g = new T.Group(); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.3, r = Math.random() ** .7 * .3, c = new T.Mesh(grain, grainM[i % 3]); c.castShadow = true; c.position.set(Math.cos(a) * r, .03 + Math.max(0, .12 - r * .4) * Math.random(), Math.sin(a) * r); c.rotation.set(1.4 + Math.random() * .3, a, Math.random() * 3); g.add(c); } g.position.set(x, y, z); g.visible = false; m.root.add(g); return g; });
hands.rotation.y = -Math.PI / 2;
let sweep = null, mode = '', pad = 0, bend = null, hp = 'out', goalP = 1, speed = 0, onDone = null, spag = false;
const hv = [[-1, 2, 5], [1, 2, 5]];
/* 手：plate 是兩手捏住板子左右兩邊，板子彎的時候跟著往下轉；in 是把手伸進機器（錯的示範，只有右手） */
const tilt = new T.Quaternion(), AZ = new T.Vector3(0, 0, 1), SLOPE = .74; // SLOPE：板子邊緣到指尖這一段的平均斜度，用邊緣的斜度指尖會穿出板面
function poseHands(e) {
  const b = bend?.b || 0, p = m.plate.position, hold = hp == 'plate', tg = hold ? [-1, 1].map(k => [k * (1.27 - b * .12), p.y - .025 - b * .68 - .35 * Math.sin(m.plate.rotation.x), p.z + .35]) : [null, [.3, 2.55, 1.15]];
  hands.children.forEach((h, i) => { h.visible = !!tg[i]; if (!tg[i]) return; const k = i ? -1 : 1; for (let j = 0; j < 3; j++) hv[i][j] = lerp(hv[i][j], tg[i][j], e); const [x, y, z] = hv[i]; h.pose(hold ? 'pinch' : 'flat'); h.position.set(z, y, -x); h.rotation.set(hold ? k * Math.atan(SLOPE * b) : 0, hold ? -k * .8 : 0, 0); if (hold) h.quaternion.premultiply(tilt.setFromAxisAngle(AZ, -m.plate.rotation.x)); h.aim(hold ? V(.9, -.12, k * .42) : V(.8, -.32, -.55)); });
}

/* 常用鏡頭 */
const INSIDE = () => look(W(V(0, 2.65, 0)), 1.15, .95, [.08, .12, 1]), PLATE = () => look(W(V(0, 2.1, .3)), 1.3, 1.1, [.2, .42, 1]), WHOLE = () => look(W(V(0, 3.1, 0)), 1.9, 2.5, [.45, .28, 1]), BACK = () => look(W(V(.4, 1.6, -2)), 1.6, 1.3, [.15, .35, -1]), AMSV = () => look(W(V(-.6, TOP + 1, 0)), 1.3, 1, [-.2, .6, 1]), BTN = () => look(W(V(.8, 4.4, 1.7)), 1.1, .85, [.2, .5, 1]);
const layer = p => { s.prog = p; s.yT = TIP - Math.max(0, p) * H; };

/* ---------- 檢查 ---------- */
function check() {
  put('back'); Object.assign(s, { on: 0, plugT: 0, plug: 0, askewT: 1, askew: 1, old: true, tan: true, curls: true, item: false, yT: 1.8, y: 1.8 }); WHOLE();
  const live = () => { if (s.on && s.plugT) { bad('電源開著！機器會突然自己動，手會被夾到。先關掉後面的開關，再伸手。'); BACK(); return true; } };
  const T1 = (f, cam) => () => { if (live()) return; f(); cam(); draw(); };
  const open = () => { s.doorT = .75; PLATE(); };
  const draw = () => ctrl(opts([
    btn('上一個作品', T1(() => { s.old = !s.old; }, open), s.old ? '還黏在板子上' : '拿下來了', !s.old),
    btn('列印板', T1(() => { s.askewT = s.askewT ? 0 : 1; }, open), s.askewT ? '歪的' : '放正了', !s.askewT),
    btn('線材', T1(() => { s.tan = !s.tan; }, AMSV), s.tan ? '纏成一團' : '順順的', !s.tan),
    btn('出料口', T1(() => { s.curls = !s.curls; }, BACK), s.curls ? '塞滿廢料' : '清空了', !s.curls),
    btn('電源線', () => { if (live()) return; s.plugT = s.plugT ? 0 : 1; BACK(); draw(); }, s.plugT ? '插緊了' : '鬆掉了', !!s.plugT),
    btn('電源開關', () => { if (!s.on && !s.plugT) { BACK(); return bad('電源線還沒插好，先把線插緊，再打開開關。'); } s.on = s.on ? 0 : 1; BACK(); draw(); }, s.on ? '開' : '關', !!s.on)
  ]));
  draw(); say('c', 'normal', '上一個人沒有收好就走了。趁電源關著，把機器整理好，最後才打開開關。');
  go('檢查完成', () => {
    if (s.old) { open(); return bad('板子上還有別人的作品，噴頭一動就會撞上去。先拿下來。'); }
    if (s.askewT) { open(); return bad('列印板是歪的，噴頭會刮到它。把它放正、對齊。'); }
    if (s.tan) { AMSV(); return bad('線材纏在一起，印到一半會拉不動。先理順。'); }
    if (s.curls) { BACK(); return bad('出料口塞滿了，新的廢料掉不出來，會卡住噴頭。先清掉。'); }
    if (!s.plugT) { BACK(); return bad('電源線鬆鬆的，會接觸不良、發熱。把它插緊。'); }
    if (!s.on) { BACK(); return say('c', 'happy', '都整理好了，手也離開了。現在可以打開開關。', 'good'); }
    s.doorT = 0; WHOLE(); finish(2, 'a', '都對了！板子清空放正、線材順、出料口空，手離開才開電源。');
  });
}

/* ---------- 列印：開始 → 看前幾層 → 等涼 → 彎板子 ---------- */
const ask = (list, act3, next) => ctrl(opts(list.map(([t, ok, why, k]) => btn(t, () => { act3(k); if (!ok) return bad(why); good('c', why); ctrl(); next(); })), true));
const heat = () => Object.assign(s, { nozT: 220, bedT: 55 });
function printing() {
  put('back'); layer(0); s.item = true; s.label = '準備列印'; INSIDE(); go(); say('a', 'happy', '檔案選好了，要用橘色的 PLA 印一個 Z。按下開始以後，我的手要放哪裡？');
  ask(START, k => { hands.visible = k == 'hand'; hp = 'in'; s.doorT = k == 'hand' ? .8 : 0; }, () => go('倒數開始列印', () => { go(); hands.visible = false; heat(); s.label = '加熱中'; say('c', 'focus', '看螢幕，噴頭要熱到 220 度，熱床要 55 度。'); count(() => { s.noz = Math.max(s.noz, 215); s.run = true; s.label = '列印中'; goalP = .35; speed = .07; onDone = null; watch(); }); }));
}
function watch() {
  INSIDE(); say('a', 'wow', '開始印了！為了看清楚，這裡變快很多，真的要印好幾十分鐘。現在我該做什麼？');
  ask(WATCH, k => { s.doorT = k == 'door' ? .8 : 0; hands.visible = k == 'door'; hp = 'in'; if (k == 'door') later(() => { s.doorT = 0; hands.visible = false; }, 1800); }, () => { hands.visible = false; s.doorT = 0; goalP = 1; speed = .16; onDone = cool; });
}
function cool() {
  mode = 'cool'; Object.assign(s, { run: false, label: '列印完成', nozT: 25, bedT: 25, cool: .55, yT: 2 }); s.bed = 55; PLATE(); go(); say('a', 'happy', '印好了！看溫度，你覺得什麼時候可以拿？');
  ctrl(el('div', {}, el('div', { className: 'meter' }, el('span', { id: 'tN' }), el('div', {}, el('i', { id: 'mN' }))), el('div', { className: 'meter' }, el('span', { id: 'tB' }), el('div', {}, el('i', { id: 'mB' }))), el('p', { textContent: '這裡降溫變快了，真的要等好幾分鐘。', style: 'font-size:15px;color:var(--gray)' })));
  go('現在拿出來', () => { if (s.bed > 30) { s.doorT = .8; return bad(`熱床還有 ${Math.round(s.bed)} 度！會燙到手，作品也會變形。再等一下。`); } mode = ''; s.doorT = 1; good('c', '熱床涼了，可以拿了。作品還黏在板子上，要怎麼拿下來？'); go(); ask(TAKE, k => { if (k) s.free = true; }, () => { hands.visible = true; hp = 'plate'; look(W(V(0, 3.1, 4.6)), 1.35, 1.05, [.15, .45, 1]); bend = { b: 0, k: 0, over: 0, out: 0 }; go('開始彎板子', flex); }); });
}
function flex() {
  mode = 'flex'; pad = 0; s.free = true; bend = { b: 0, k: 0, over: 0, out: bend?.out || 0 }; m.item.position.set(0, 0, 0); m.item.rotation.set(0, 0, 0); ctl.enabled = false; hands.visible = true; hp = 'plate'; say('a', 'focus', '圓鈕慢慢往上推，板子就會彎。彎到綠色那一段停住，等作品鬆開，不要彎到底。');
  const p = el('div', { id: 'pad', tabIndex: 0, ariaLabel: '彎板子。鍵盤按住向上鍵' }, el('span', { textContent: '彎', style: 'z-index:1' }), el('b', { className: 'zone' }), el('i', { style: 'top:92px' })); p.setAttribute('role', 'application');
  ctrl(el('div', { className: 'cut' }, el('div', {}, el('div', { className: 'meter' }, '彎的力道', el('div', {}, el('i', { id: 'mS' }))), el('div', { className: 'meter' }, '作品鬆開', el('div', { className: 'p' }, el('i', { id: 'mP' }))), el('p', { id: 'hint', textContent: '也可以按住鍵盤的向上鍵', style: 'font-size:15px;color:var(--gray)' })), p));
  const set = e => { const r = p.getBoundingClientRect(); pad = clamp((.79 - (e.clientY - r.top) / r.height) / .58, 0, 1); };
  p.onpointerdown = e => { p.setPointerCapture(e.pointerId); set(e); }; p.onpointermove = e => { if (p.hasPointerCapture(e.pointerId)) set(e); }; p.onpointerup = p.onpointercancel = () => { pad = 0; }; go();
}
const keys = new Set(); let padGame = false;
addEventListener('keydown', e => { if (mode == 'flex' && e.key == 'ArrowUp') { keys.add(e.key); e.preventDefault(); } }); addEventListener('keyup', e => { if (keys.delete(e.key)) pad = 0; }); addEventListener('blur', () => { if (keys.size) pad = 0; keys.clear(); });
function stepFlex(dt) {
  if (keys.has('ArrowUp')) pad = Math.min(.62, pad + dt * .7); for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 1) { const y = -g.axes[1]; if (y > .12) { padGame = true; pad = y; } else if (padGame) { padGame = false; pad = 0; } }
  const c = bend; c.b = lerp(c.b, pad, 1 - Math.exp(-dt * 6)); const ok = c.b > .42 && c.b < .82; if (ok) c.k += dt / 2.2; c.over = c.b > .88 ? c.over + dt : 0; m.item.position.y = Math.min(1, c.k) * .05; m.item.rotation.z = Math.min(1, c.k) * .06;
  const a = $('mS'); if (a) { a.style.width = c.b * 100 + '%'; a.className = c.b > .82 ? 'hot' : ''; $('mP').style.width = clamp(c.k, 0, 1) * 100 + '%'; const h = $('hint'), t = c.b > .82 ? '太彎了，回來一點！' : ok ? '很好，停在這裡' : pad > .05 ? '再彎一點點' : ''; if (t && h.textContent != t) h.textContent = t; document.querySelector('#pad i').style.transform = `translateY(${-pad * 87}px)`; }
  if (c.over > .35) { mode = 'pop'; c.t = 0; pad = 0; ctl.enabled = true; ctrl(); crack(); bad('啪！彎太大力，作品彈飛了，板子也可能折壞。輕輕彎就好。'); go('再試一次', flex); }
  else if (c.k >= 1) { mode = 'lift'; c.t = 0; pad = 0; ctl.enabled = true; ctrl(); finish(3, 'a', '作品自己鬆開了！等它涼、拿出板子、輕輕彎，手就不會受傷。'); }
}

/* ---------- 狀況 ---------- */
function trouble() {
  put('back'); Object.assign(s, { run: true, rpm: 1, noz: 220, bed: 55, label: '列印中', item: true }); heat(); layer(.18); s.y = s.yT; goalP = .3; speed = .03; INSIDE(); go(); ctrl(); say('a', 'focus', '印得好順，再等一下就……');
  let off = false;
  const draw = () => ctrl(opts([
    btn('伸手把線抓掉', () => bad(off ? '噴頭停了，可是還有兩百多度！不能摸，先告訴老師。' : '不可以！噴頭有 220 度，還在動。會燙傷，也會被撞到。')),
    btn('告訴老師', () => { if (!off) return bad('要告訴老師，但先按停止鍵。不然線會越積越多，把噴頭包住。'); INSIDE(); finish(4, 'c', '順序正確：按停止鍵、手不伸進去、告訴老師。噴頭上的塑膠由老師來清。'); }),
    btn('直接拔電源線', () => bad(off ? '先不要拔。風扇還要幫噴頭散熱，太早斷電，料會卡在裡面。' : '沒有冒煙的話，先按停止鍵。突然斷電，風扇也會停，噴頭會卡料。')),
    btn('按停止鍵', () => { if (off) return; off = true; spag = false; Object.assign(s, { run: false, hold: true, label: '已停止' }); BTN(); good('a', '按右上角的停止鍵，機器停了！可是噴頭還很燙。接下來呢？', 'focus'); draw(); later(INSIDE, 1500); }, off ? '已按' : '', off)
  ]));
  later(() => { spag = true; s.item = false; crack(); mood('a', 'fail'); say('a', 'fail', '哇！作品沒有黏住，線亂噴，變成一團炒麵了！我該先做什麼？', 'bad'); draw(); }, 2200);
}

/* ---------- 收工 ---------- */
function tidy() {
  put('back'); Object.assign(s, { noz: 200, bed: 40, nozT: 25, bedT: 25, cool: .8, label: '冷卻中', doorT: 1, item: false, yT: 1.4, y: 1.4 }); piles.forEach(p => { p.visible = true; p.scale.setScalar(1); }); const TV = () => look(W(V(0, 1.6, 1)), 1.7, 1.6, [.2, .5, 1]); TV(); let off = false, un = false, left = 4;
  say('a', 'normal', '今天印完了，裡面和桌上都是碎料。要怎麼收才對？先看看螢幕上的溫度。'); go(); const tag = pin('', () => W(V(-1.02, 4.3, 2.1)), null, 30); tag.live = true; hot = tag;
  const draw = () => ctrl(opts([
    btn('趁熱用手擦噴嘴', () => bad('噴嘴會燙傷！熱的時候清噴嘴是老師的工作。')),
    btn('用刷子掃碎料', () => { if (!off) return bad('機器還開著，會突然動起來。先等它涼、關掉開關。'); if (!un) return bad('還沒拔電源線。清潔的時候也要先拔線。'); TV(); brush.visible = true; brush.position.set(1.6, .2, 3); ctrl(); good('c', '對。點「掃」，把四堆碎料掃乾淨。'); pileC.forEach(([x, y, z], i) => { const p = pin('掃', () => W(V(x, y + .1, z)), () => { if (sweep) return; dropPin(p); sweep = { i, t: 0 }; if (!--left) later(() => { brush.visible = false; s.doorT = 0; WHOLE(); finish(5, 'a', '收好了！等它涼、關開關、拔電源線、清碎料。下一個人來就能直接用。'); }, 1000); }); }); }),
    btn('拔掉電源線', () => { if (un) return; if (!off) return bad('先等噴頭降溫，關掉開關，再拔電源線。'); un = true; s.plugT = 0; BACK(); say('a', 'happy', '電源線拔掉了。'); draw(); later(TV, 1500); }, un ? '已拔掉' : '', un),
    btn('關掉電源開關', () => { if (off) return; if (s.noz > 50) return bad(`噴頭還有 ${Math.round(s.noz)} 度！等它降到 50 度以下再關。太早關，風扇會停，料會卡住。`); off = true; s.on = 0; dropPin(tag); hot = null; BACK(); good('a', '噴頭涼了才關，做得好。開關在機器後面。'); draw(); later(TV, 1500); }, off ? '已關' : '', off)
  ]));
  draw();
}
let hot = null;

/* ---------- 每一格畫面 ---------- */
function tick(dt) {
  if (s.run && s.item && s.prog < goalP) { layer(Math.min(goalP, s.prog + speed * dt)); if (s.prog >= 1 && onDone) { const f = onDone; onDone = null; f(); } }
  if (spag) s.mess = Math.min(1, s.mess + dt * .5);
  if (mode == 'cool' && $('mN')) { for (const [t, b, v, n, mx] of [['tN', 'mN', s.noz, '噴頭', 220], ['tB', 'mB', s.bed, '熱床', 60]]) { $(t).textContent = `${n} ${Math.round(v)} 度`; $(b).style.width = clamp(v / mx * 100, 0, 100) + '%'; $(b).className = v > (mx > 100 ? 50 : 30) ? 'hot' : ''; } }
  if (hot) { const t = `噴頭 ${Math.round(s.noz)} 度`; if (hot.e.textContent != t) { hot.e.textContent = t; hot.w = 0; } }
  if (mode == 'flex') stepFlex(dt);
  if (bend && s.free) { bend.out = Math.min(1, bend.out + dt * 1.1); const k = bend.out, e = k * k * (3 - 2 * k); m.plate.position.set(0, lerp(2, 2.9, e), 4.6 * e); m.plate.rotation.set(.12 * e, 0, 0); if (mode != 'flex') bend.b = lerp(bend.b, 0, 1 - Math.exp(-dt * 5)); m.bend(bend.b); if (mode == 'pop') { const t = bend.t += dt; m.item.position.set(t * .9, t * 4 - t * t * 2.4, -t * .6); m.item.rotation.set(t * 5, t * 3, t * 6); m.item.visible = t < 1.7; } if (mode == 'lift') { bend.t += dt; m.item.position.y = .05 + (1 - Math.exp(-bend.t * 3)) * .55; m.item.rotation.y = bend.t * .5; m.item.rotation.z = 0; } }
  if (hands.visible) poseHands(1 - Math.exp(-dt * 10)); else { hv[0] = [-1, 2.4, 5.5]; hv[1] = [1, 2.4, 5.5]; }
  if (sweep) { sweep.t += dt / .85; const [x, y, z] = pileC[sweep.i], k = sweep.t; brush.position.set(x + .15 + Math.sin(k * Math.PI * 3) * .18, y + .02, z + k * .3); const p = piles[sweep.i]; p.scale.setScalar(Math.max(.01, 1 - k)); p.position.z = z + k * .3; if (k >= 1) { p.visible = false; p.position.z = z; sweep = null; } }
}
function reset() { mode = ''; sweep = hot = onDone = null; spag = false; bend = null; pad = 0; goalP = 1; keys.clear(); hp = 'in'; piles.forEach((p, i) => { p.visible = false; p.position.z = pileC[i][2]; p.scale.setScalar(1); }); brush.scale.setScalar(.8); m.bend(0); m.item.position.set(0, 0, 0); m.item.rotation.set(0, 0, 0); Object.assign(s, { run: false, on: 1, plugT: 1, noz: 25, nozT: 25, bed: 25, bedT: 25, cool: 1, doorT: 0, label: '', askewT: 0, askew: 0, old: false, tan: false, curls: false, mess: 0, item: true, free: false, hold: false }); layer(1); s.yT = 2; }

run({
  name: NAME, model: 'Bambu Lab X1-Carbon Combo（AMS）', key: 'zzz-printer-1', scale: .36, machine: m, stages, parts, wear, self, quiz, play: [check, printing, trouble, tidy], tick, reset, hum: r => 90 + r * 130,
  hello: '這次換 3D 列印機！它很聰明，可是噴頭超過兩百度，還跑得很快。陪我過完七關，再來印作品吧！',
  metAll: '八個零件都認識了！最重要的是停止鍵在右上角，還有伸手以前先看溫度。',
  onPart: id => { s.doorT = id == 'bed' ? .9 : id == 'door' ? .35 : 0; s.curls = id == 'chute'; s.run = id == 'head'; s.yT = id == 'head' ? TIP - H : 2; },
  front: [V(0, 1.3, 1), 4.9, 3.4, [.1, .22, 1]], launch: [V(0, 1.5, 1), 4.9, 4.2, [.1, .2, 1]], whole: [V(0, 1.1, 0), 1.9, 2.6, [.45, .28, 1]],
  test: { get bend() { return bend; }, get mode() { return mode; }, set pad(v) { pad = v; } }
});
