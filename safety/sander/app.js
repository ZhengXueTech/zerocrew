// 砂帶圓盤機安全任務（力山 REXON BD-46A）：題目文字和操作關卡。共用的部分在 core.js，機器模型在 sander.js。
import { T, Z, $, V, clamp, lerp, el, look, W, ctl, act, build, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, dropPin, hands, brush, later, finish, count, crack, run } from './core.js';
import { makeSander, DZ, DY, FX, TY, BT, SZ, IZ } from './sander.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '砂帶圓盤機', stages = ['認識', '穿戴', '檢查', '打磨', '狀況', '收工', '小考'];
const parts = [
  ['disc', '圓盤（砂盤）', '會轉的砂紙盤，用來磨邊、倒角。只能用往下轉的那半邊，手不能碰。', [1.5, 1.3], [1, .15, -.1]],
  ['belt', '砂帶', '一圈會跑的砂紙，用來磨平面、去毛邊、除鏽。它會把材料往擋板的方向帶。', [2.7, 1.7], [.75, .8, -.35]],
  ['table', '工作台', '用圓盤的時候，材料要平放在這裡。它可以傾斜，磨出斜角。', [2.2, 1.6], [1, .7, .3]],
  ['stop', '擋板', '用砂帶的時候，材料要靠著它，才不會被砂帶帶走。', [1.7, 1.3], [.8, .7, -.6]],
  ['track', '砂帶調整鈕', '砂帶跑歪的時候用它調整。這個由老師來調。', [1.6, 1.2], [1, .3, -.35]],
  ['port', '集塵口', '接上吸塵器，把木屑吸走。就算接了，口罩還是要戴。', [1.5, 1.2], [1, .1, -.5]],
  ['switch', '開關', '在機器正面。紅色按下去是開，黃色按下去是關。先記住黃色在哪裡。', [1.4, 1.1], [1, .15, -.1]],
  ['plug', '插頭', '換砂帶、調整或清潔之前，一定先拔掉它。', [2.11, 1.49], [.3, .7, 1]]
];
const wear = { goggles: ['護目鏡', '磨下來的顆粒會飛進眼睛，護目鏡要戴上。', true], mask: ['防塵口罩', '打磨會產生很細的粉塵，吸進去傷身體。防塵口罩要戴上。', true], gloves: ['棉手套', '手套碰到轉動的砂紙，會把手一起拉過去。這台機器不戴手套。', false], cape: ['披風', '寬鬆的東西會被捲進去。披風、外套、圍巾都要先脫掉。', false], card: ['識別證和吊牌', '低頭看的時候，吊繩會垂下去被捲住。先拿下來放好。', false] };
const self = ['長頭髮綁好、收好', '袖子捲高，不會垂下來', '項鍊、手環、吊繩拿掉', '護目鏡和防塵口罩戴好'];
const SIDE = [
  ['右邊，往上轉的那半邊', '', '右半邊往上轉，會把木板掀起來，彈到你身上。', 'up'],
  ['左邊，往下轉的那半邊', 'ok', '對！左半邊往下轉，會把木板壓在工作台上，最穩。', ''],
  ['哪一邊都可以', '', '不行！往上轉的那半邊會把木板掀起來。先看清楚轉的方向。', 'up']
];
const HOLD = [
  ['拿在空中，慢慢靠近圓盤', '', '沒有東西撐著，木板一碰到圓盤就會被拉走。', 'air'],
  ['用手指捏著一小塊木頭', '', '太小塊了，手指會碰到砂紙。小東西要用夾具，或改用手工磨。', 'tiny'],
  ['平放在工作台上，兩手握後面', 'ok', '對，木板貼緊工作台，手離圓盤遠遠的。', 'ok']
];
const BELT = [
  ['從右邊的滾筒塞進去', '', '木板的頭碰到滾筒，會馬上被彈開。不可以把木板的頭對著滾筒。', 'roll'],
  ['靠著擋板，平平放上去', 'ok', '對！擋板會擋住木板。手指放在木板上面，不要碰到砂帶。', 'ok'],
  ['不用擋板，手拉住就好', '', '砂帶跑得很快，手拉不住，木板會被帶走。一定要靠著擋板。', 'free']
];
const quiz = [
  ['用圓盤的時候，木板要放哪一邊？', ['往下轉的那半邊', '往上轉的那半邊', '兩邊都可以'], '往下轉會把木板壓在工作台上，往上轉會把木板掀起來。'],
  ['用砂帶磨平面，木板要靠著什麼？', ['擋板', '自己的手', '右邊的滾筒'], '砂帶會把木板帶走，要靠擋板擋住。'],
  ['打磨的時候，臉上要戴什麼？', ['護目鏡和防塵口罩', '只要護目鏡', '都不用戴'], '顆粒會飛進眼睛，細粉塵會吸進身體。'],
  ['木板燒焦、冒煙，通常是為什麼？', ['壓太用力，或停在同一個地方', '木板太長', '開關沒按好'], '輕輕壓，一直左右移動，就不會燒焦。'],
  ['工作台和圓盤中間的縫隙，應該怎樣？', ['很小，大約 1.6 毫米以內', '越大越好', '可以放進一根手指'], '縫隙太大，木板或手指會被拉進去。'],
  ['砂帶有裂口，怎麼辦？', ['不要開機，請老師換', '先用完再說', '用膠帶黏起來'], '有裂口的砂帶一轉就可能斷掉、甩出來。'],
  ['砂帶跑歪了，先做什麼？', ['關掉開關', '用手推回去', '繼續磨'], '轉動的砂帶會磨傷手，先關機。'],
  ['要磨鐵片以前，要先做什麼？', ['清掉木屑，再問老師', '直接開始磨', '在旁邊多放幾張紙'], '磨鐵會噴火花，碰到木屑可能會起火。'],
  ['磨鐵片的時候，鐵片變燙了，怎麼辦？', ['先離開砂帶，放涼再磨', '戴棉手套繼續', '壓更用力快點磨完'], '金屬很快就會變燙，要停下來冷卻。'],
  ['很小的零件，可以用手捏著磨嗎？', ['不行，要用夾具或手工磨', '可以，小心一點就好', '可以，戴手套就好'], '零件太小，手指離砂紙太近。'],
  ['插上插頭以前，要先看什麼？', ['開關是關著的', '圓盤有沒有在轉', '同學有沒有在看'], '開關開著就插電，機器會突然動起來。'],
  ['機器轉著，想離開一下，怎麼辦？', ['關機，等停了再離開', '很快回來就不用關', '請同學看著'], '機器轉動時，操作的人不能離開。']
];

/* ---------- 木板、粉塵 ---------- */
const m = makeSander(), s = m.st, LEN = 1.8, WT = .28, AIM = .16, LEFT = DZ + .38;
const top = (() => { const c = document.createElement('canvas'); c.width = 900; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#E9C48F'; g.fillRect(0, 0, 900, 300); g.strokeStyle = '#D2A468'; g.globalAlpha = .45; for (let i = 0; i < 11; i++) { g.lineWidth = 2 + i % 3 * 2; g.beginPath(); for (let x = 0; x <= 900; x += 30) g.lineTo(x, i * 30 + Math.sin(x / 170 + i) * 9); g.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return Z.mat('#ffffff', { map: t, roughness: .8, clearcoat: 0 }); })(), side = Z.mat('#D9AE76', { roughness: .8, clearcoat: 0 });
const plank = (l, h, d) => { const p = new T.Mesh(new T.BoxGeometry(l, h, d), [side, side, top, side, side, side]); p.castShadow = p.receiveShadow = true; return p; };
// work：給圓盤用，原點在木板前端；work2：給砂帶用
const work = new T.Group(), body = plank(1, WT, .46), line = new T.Mesh(new T.BoxGeometry(.016, .004, .46), Z.mats.D), burn = new T.Mesh(new T.BoxGeometry(.07, WT + .012, .47), new T.MeshStandardMaterial({ color: '#2A1406', transparent: true, opacity: 0, roughness: 1 })); line.position.set(AIM + .012, WT / 2 + .001, 0); work.add(body, line, burn); m.root.add(work);
const L2 = 1.7, work2 = plank(.84, WT, L2); work2.geometry.rotateY(0); m.root.add(work2);
const N = 120, grain = new T.BoxGeometry(.025, .02, .025), grainM = Z.mat('#DDB27A', { roughness: 1, clearcoat: 0 }), dust = new T.InstancedMesh(grain, grainM, N), DP = Array.from({ length: N }, () => ({ l: 0, x: 0, y: -9, z: 0, a: 0, vx: 0, vy: 0, vz: 0 })); dust.frustumCulled = false; m.root.add(dust); let di = 0;
const spit = (x, y, z, vx, vy, vz) => { const r = () => (Math.random() - .5) * .6; Object.assign(DP[di = (di + 1) % N], { l: 1, x, y, z, vx: vx + r(), vy: vy + r(), vz: vz + r(), a: Math.random() * 6 }); };
const pileC = [[1.45, 2.05, TY], [1.75, .95, TY], [1.35, .35, 0], [0, -1.0, BT]], piles = pileC.map(([x, z, y]) => { const g = new T.Group(); for (let i = 0; i < 70; i++) { const a = Math.random() * 6.3, r = Math.random() ** .7 * .26, c = new T.Mesh(grain, grainM); c.scale.setScalar(1.3 + Math.random()); c.position.set(Math.cos(a) * r, .02 + Math.max(0, .14 - r * .5) * Math.random(), Math.sin(a) * r); c.rotation.set(Math.random(), a, Math.random()); g.add(c); } g.position.set(x, y + .01, z); g.visible = false; m.root.add(g); return g; });
let sweep = null, mode = '', pad = { x: 0, y: 0 }, cut = null, hp = 'disc', fly = null, beltT = 0;
const hv = [[2.6, 2.6, 2.4], [2.6, 2.6, .8]];
/* 手的位置：每隻手 [x, y, z, 轉向, 側傾, 前臂方向]。
   圓盤：兩手在木板最後面的兩側，前臂往操作者直直回來。砂帶：操作者站在圓盤右邊，兩隻前臂都往右後方，不從圓盤前面橫過 */
const HP = {
  ok: () => { const x = work.position.x + LEN - .3, y = TY + .33; return [[x, y, cut.z + .31, 0, .75, [.9, .32, .22]], [x, y, cut.z - .31, 0, -.75, [.9, .32, -.22]]]; },
  air: () => HP.ok().map(q => [q[0], q[1] + .55, ...q.slice(2)]),
  tiny: () => [[FX + .8, TY + WT + .08, cut.z, 0, 0, [.9, .34, .2]], [2.05, TY + .08, cut.z - .95, 0, 0, [.9, .34, -.2]]],
  belt: () => { const x = work2.position.x + .36, y = BT + WT + .085; return [[x, y, .12, .3, 0, [.82, .36, -.3]], [x, y, -.55, .3, 0, [.82, .36, -.46]]]; }
};
const newCut = () => { cut = { a: 0, p: 0, px: 0, z: LEFT, v: 0, heat: 0, on: false }; };
const place = () => { const l = LEN - cut.a; body.scale.x = l; body.position.x = cut.a + l / 2; line.visible = cut.a < AIM; burn.position.x = cut.a + .034; burn.material.opacity = clamp((cut.heat - .45) * 1.5, 0, .9); work.position.set(FX + .012 - cut.a + (1 - Math.min(1, cut.p / .15)) * .16, TY + WT / 2, cut.z); work.rotation.set(0, 0, 0); };
const toss = kind => { fly = { t: 0, kind }; crack(); };

/* 常用鏡頭 */
const DISC = () => look(W(V(FX + .5, DY - .05, DZ + .15)), 1.75, 1.45, [1, .62, -.12]), SIDEV = () => look(W(V(FX, DY + .05, DZ)), 1.6, 1.35, [1, .22, -.06]), BELTV = () => look(W(V(.25, BT + .1, .1)), 2.5, 1.8, [.7, .8, .55]), PLUG = () => look(W(m.pos.plug()), 1.9, 1.4, [.3, .75, 1]), WHOLE = () => look(V(.2, .9, .15), 3.5, 2.5, [1, .5, .1]), SW = () => look(W(m.pos.switch()), 1.3, 1.1, [1, .15, -.1]);

/* ---------- 檢查 ---------- */
function check() {
  put('back'); Object.assign(s, { plugT: 0, plug: 0, run: true, gapT: 1, gap: 1, looseT: 1, loose: 1, tear: true }); let dirty = true; piles.forEach((p, i) => { p.visible = i < 3; }); WHOLE();
  const live = () => { if (s.plugT) { bad('插頭插著！這時候手不能去碰砂帶和圓盤。先拔掉插頭。'); PLUG(); return true; } };
  const T1 = (f, cam) => () => { if (live()) return; f(); cam(); draw(); };
  const GAP = () => look(W(V(FX + .3, TY + .1, DZ - .35)), 1.4, 1.1, [.3, .75, -1]), STOP = () => look(W(V(.2, BT + .15, SZ)), 1.5, 1.2, [.8, .6, -.6]), TEAR = () => look(W(V(.35, BT, -.5)), 1.5, 1.2, [.8, .8, -.2]), DUST = () => look(W(V(1.3, 1.5, 1.3)), 2.2, 1.7, [1, .8, .2]);
  const draw = () => ctrl(opts([
    btn('插頭', () => { if (s.plugT) { s.plugT = 0; PLUG(); return draw(); } s.plugT = 1; PLUG(); draw(); if (s.run) later(() => { bad('哇！機器突然動起來了！開關一直是開著的。插電以前，一定要先看開關。'); s.plugT = 0; SW(); draw(); }, 900); }, s.plugT ? '插著' : '沒有插', !!s.plugT),
    btn('砂帶', T1(() => { if (s.tear) { s.tear = false; good('c', '發現裂口就請老師換，做得好。自己不要換。'); } }, TEAR), s.tear ? '邊邊有裂口，請老師換' : '老師換好了', !s.tear),
    btn('工作台縫隙', T1(() => { s.gapT = s.gapT ? 0 : 1; }, GAP), s.gapT ? '離圓盤很遠' : '貼近圓盤，沒有碰到', !s.gapT),
    btn('擋板', T1(() => { s.looseT = s.looseT ? 0 : 1; }, STOP), s.looseT ? '歪的，沒鎖緊' : '鎖緊了', !s.looseT),
    btn('機器上的木屑', T1(() => { dirty = !dirty; piles.forEach((p, i) => { p.visible = dirty && i < 3; }); }, DUST), dirty ? '堆了很多' : '清乾淨了', !dirty),
    btn('開關', () => { if (live()) return; s.run = !s.run; SW(); draw(); }, s.run ? '按在紅色（開）' : '按在黃色（關）', !s.run)
  ]));
  draw(); say('c', 'normal', '上一個人走得很急，這台機器有好幾個地方不對。全部處理好、插上電，再按「檢查完成」。');
  go('檢查完成', () => {
    if (s.plugT && s.run) return;
    if (s.tear) { TEAR(); return bad('砂帶邊邊有裂口，一轉就可能斷掉、甩出來。請老師換一條。'); }
    if (s.gapT) { GAP(); return bad('工作台離圓盤太遠，木板或手指會被拉進縫隙。要調到很近，但不能碰到。'); }
    if (s.looseT) { STOP(); return bad('擋板是鬆的，擋不住木板。把它鎖緊。'); }
    if (dirty) { DUST(); return bad('木屑還堆在機器上。如果有人磨鐵噴出火花，木屑可能會起火。先清乾淨。'); }
    if (s.run) { SW(); return bad('開關還按在紅色，一插電就會動。先按黃色關掉。'); }
    if (!s.plugT) { PLUG(); return say('c', 'happy', '機器都弄好了，開關也關著。現在可以插上插頭了。', 'good'); }
    WHOLE(); finish(2, 'a', '都對了！砂帶完整、縫隙很小、擋板鎖緊、木屑清掉，開關關著才插電。');
  });
}

/* ---------- 打磨：選半邊 → 選拿法 → 磨到線 → 砂帶 ---------- */
const ask = (list, act3, next) => ctrl(opts(list.map(([t, ok, why, k]) => btn(t, () => { act3(k); if (!ok) return bad(why); good('c', why); ctrl(); next(); })), true));
function sand() {
  put('back'); newCut(); place(); work.visible = false; m.part.gauge.visible = false; m.part.arrow.visible = true; s.run = true; SIDEV();
  const L = pin('左半邊', () => W(V(FX, DY + .1, DZ + .42)), null), Rr = pin('右半邊', () => W(V(FX, DY + .1, DZ - .42)), null); for (const p of [L, Rr]) p.e.classList.add('flat');
  say('a', 'wow', '先看圓盤怎麼轉。箭頭是轉的方向，木板要放在哪一邊磨？'); go();
  ask(SIDE, k => { if (k) { cut.z = DZ - .42; cut.p = .15; place(); work.visible = true; toss('up'); } else { fly = null; work.visible = false; } }, () => { s.run = false; go('接著選拿法', hold); });
}
function hold() {
  clearPins(); m.part.arrow.visible = false; s.run = false; newCut(); place(); work.visible = true; hands.visible = true; hp = 'disc'; DISC(); go(); say('a', 'normal', '我要把木板磨到鉛筆線。手要怎麼拿？');
  ask(HOLD, k => { fly = null; newCut(); hp = k == 'ok' ? 'disc' : k; body.scale.set(1, 1, 1); place(); if (k == 'tiny') { body.scale.x = .42; body.position.x = .21; } }, () => go('倒數開機', () => { go(); say('c', 'focus', '先讓木板離開圓盤再開機。等圓盤轉穩了，才慢慢靠過去。'); count(() => { s.run = true; later(ready, 1200); }); }));
}
function ready() {
  mode = 'cut'; pad = { x: -.1, y: 0 }; ctl.enabled = false; say('a', 'focus', '圓鈕往上推，木板會碰到圓盤。輕輕推，同時左右慢慢移動，不要跑到右半邊。');
  const p = el('div', { id: 'pad', tabIndex: 0, ariaLabel: '推木板。鍵盤用向上鍵靠近圓盤，左右鍵移動' }, el('span', { textContent: '圓盤在這邊' }), el('i', { style: 'top:88px' })); p.setAttribute('role', 'application');
  ctrl(el('div', { className: 'cut' }, el('div', {}, el('div', { className: 'meter' }, '木板溫度', el('div', {}, el('i', { id: 'mS' }))), el('div', { className: 'meter' }, '磨到鉛筆線', el('div', { className: 'p' }, el('i', { id: 'mP' }))), el('p', { id: 'hint', textContent: '鍵盤：按住向上鍵，再按左右鍵', style: 'font-size:15px;color:var(--gray)' })), p));
  const set = e => { const r = p.getBoundingClientRect(); pad.x = clamp(((e.clientX - r.left) / r.width - .5) / .33, -1, 1); pad.y = clamp((.76 - (e.clientY - r.top) / r.height) / .52, 0, 1); };
  p.onpointerdown = e => { p.setPointerCapture(e.pointerId); set(e); }; p.onpointermove = e => { if (p.hasPointerCapture(e.pointerId)) set(e); }; p.onpointerup = p.onpointercancel = () => { pad.y = 0; }; go();
}
const keys = new Set(), AK = ['ArrowUp', 'ArrowLeft', 'ArrowRight'];
addEventListener('keydown', e => { if (mode == 'cut' && AK.includes(e.key)) { keys.add(e.key); e.preventDefault(); } }); addEventListener('keyup', e => { if (keys.delete(e.key) && e.key == 'ArrowUp') pad.y = 0; }); addEventListener('blur', () => { if (keys.size) pad.y = 0; keys.clear(); });
let padGame = false;
function input(dt) { const d = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0); pad.x = clamp(pad.x + d * dt * 1.5, -1, 1); if (keys.has('ArrowUp')) pad.y = .5; for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 1) { const y = -g.axes[1], x = g.axes[0]; if (y > .12 || Math.abs(x) > .12) { padGame = true; pad.y = Math.max(0, y); pad.x = x; } else if (padGame) { padGame = false; pad.y = 0; } } return pad; }
const zAt = x => LEFT - x * .62;
function stepCut(dt) {
  const c = cut, q = input(dt), z0 = c.z; c.p = lerp(c.p, q.y, 1 - Math.exp(-dt * 9)); c.z = lerp(c.z, zAt(q.x), 1 - Math.exp(-dt * 7)); c.v = lerp(c.v, Math.abs(c.z - z0) / dt, 1 - Math.exp(-dt * 3.5));
  const push = Math.max(0, (c.p - .15) / .85), still = clamp(1 - c.v / .22, 0, 1); c.on = push > .01;
  c.heat = Math.max(0, c.heat + ((push * (.1 + .75 * still) + Math.max(0, push - .6) * 1.4) - c.heat * (c.on ? .28 : .7)) * dt);
  if (c.on) { c.a += push * .026 * dt * (1 - still * .5); if (Math.random() < push * 1.4) spit(FX + .03, TY + .2, c.z + (Math.random() - .5) * .4, .5, -1.2, .1); }
  place(); const a = $('mS'); if (a) { a.style.width = clamp(c.heat * 100, 0, 100) + '%'; a.className = c.heat > .6 ? 'hot' : ''; $('mP').style.width = clamp(c.a / AIM * 100, 0, 100) + '%'; const h = $('hint'), t = c.z < DZ + .16 && c.on ? '太右邊了，回左半邊！' : c.heat > .6 ? (push > .6 ? '太用力了，輕一點！' : '停太久了，左右移動！') : c.on ? (still > .6 ? '不要停在同一個地方' : '很好，保持這樣') : ''; if (t && h.textContent != t) h.textContent = t; document.querySelector('#pad i').style.transform = `translate(${q.x * 48}px,${-q.y * 78}px)`; }
  const stopAll = () => { mode = ''; s.run = false; pad.y = 0; ctl.enabled = true; ctrl(); }, again = () => { fly = null; newCut(); place(); hands.visible = true; s.run = true; go(); later(ready, 700); };
  if (c.on && c.z < DZ - .04) { stopAll(); hands.visible = false; toss('up'); bad('啊！跑到右半邊，木板被往上掀，彈走了。只用往下轉的左半邊。'); go('換一塊木板再試', again); }
  else if (c.heat > 1) { stopAll(); crack(); bad(push > .6 ? '冒煙了！壓太用力，木板燒焦了。輕輕碰著就好，讓砂紙慢慢磨。' : '冒煙了！停在同一個地方，木板燒焦了。要一直左右移動。'); go('換一塊木板再試', again); }
  else if (c.a >= AIM) { stopAll(); c.p = 0; place(); good('a', '剛好磨到線！木板先離開圓盤，再關機。接下來換上面的砂帶。'); go('用砂帶磨平面', belt); }
}
function belt() {
  hands.visible = false; work.visible = false; work2.visible = true; restBelt(); work2.visible = false; s.run = false; BELTV(); go(); say('c', 'normal', '這一面還有毛邊，要用砂帶磨平。砂帶會往左邊的擋板跑，木板要怎麼放？');
  ask(BELT, k => { fly = null; work2.visible = true; restBelt(); hands.visible = k == 'ok'; hp = 'belt'; if (k == 'ok') return BELTV(); if (k == 'roll') { work2.position.z = IZ - .95; look(W(V(.3, BT + .2, IZ - .5)), 2.7, 1.9, [1, .5, -.15]); } else { work2.position.z = -.6; BELTV(); } s.run = true; toss(k); later(() => { s.run = false; }, 1500); }, () => go('開機，磨平面', () => { go(); s.run = true; say('a', 'focus', '輕輕壓著，手指抬高，不碰砂帶……'); beltT = 3.5; }));
}
const restBelt = () => { work2.position.set(0, BT + WT / 2 + .004, SZ - L2 / 2 - .015); work2.rotation.set(0, 0, 0); };

/* ---------- 狀況 ---------- */
function trouble() {
  put('back'); work.visible = false; work2.visible = true; restBelt(); m.part.gauge.visible = true; Object.assign(s, { run: true, rpm: 1 }); hands.visible = true; hp = 'belt'; BELTV(); go(); ctrl(); say('a', 'focus', '砂帶磨得很順，再一下就好了……');
  let off = false, un = false; const moving = () => s.rpm > 0;
  const draw = () => ctrl(opts([
    btn('用手把砂帶推回去', () => bad(!off ? '不可以！砂帶一碰就會磨掉皮。手先離開，關掉開關。' : moving() ? '還在轉，等它完全不動。' : !un ? '還沒拔插頭，開關被碰到就會再轉起來。' : '調整砂帶是老師的工作。先告訴老師。')),
    btn('告訴老師', () => { if (!un) return bad(!off ? '要告訴老師，但先把機器關掉，不能讓它自己轉。' : moving() ? '等砂帶完全停下來，再離開機器。' : '先拔掉插頭，再去找老師。'); BELTV(); finish(4, 'c', '順序完全正確：關開關、等它停、拔插頭、告訴老師。砂帶由老師來調。'); }),
    btn('拔掉插頭', () => { if (un) return; if (!off) return bad('先按機器正面的黃色開關，那個最快。'); if (moving()) return bad('砂帶還在轉，先看著它完全停下來，再去拔插頭。'); un = true; s.plugT = 0; PLUG(); good('a', '插頭拔掉了，現在不會突然轉起來。最後呢？'); draw(); later(BELTV, 1500); }, un ? '已拔掉' : '', un),
    btn('關掉開關', () => { if (off) return; off = true; s.run = false; SW(); good('a', '按下黃色，關掉了！可是砂帶還在跑，先看著它停。', 'focus'); draw(); later(BELTV, 1300); }, off ? '已關' : '', off)
  ]));
  later(() => { s.skewT = 1; hands.visible = false; work2.visible = false; crack(); mood('a', 'fail'); say('a', 'fail', '咦？發出刮擦的聲音，砂帶一直往旁邊跑，快要掉出來了！我該先做什麼？', 'bad'); draw(); }, 2200);
}

/* ---------- 收工 ---------- */
function tidy() {
  put('back'); Object.assign(s, { run: true, rpm: 1 }); work.visible = work2.visible = false; m.part.gauge.visible = false; piles.forEach(p => { p.visible = true; p.scale.setScalar(1); }); const TV = () => look(W(V(.9, 1.7, .7)), 2.7, 2.1, [1, .8, .1]); TV(); let off = false, un = false, left = 4;
  say('a', 'normal', '磨好了，木板也收走了。機器上都是木屑和粉塵，要怎麼收才安全？'); go();
  const draw = () => ctrl(opts([
    btn('用手抹掉粉塵', () => bad(off && un ? '砂紙會刮手，粉塵也會飛起來。用刷子。' : '機器還沒關好，手不能靠近砂帶和圓盤！')),
    btn('拿下口罩，用嘴吹', () => bad('粉塵會飛進眼睛、吸進身體。口罩要戴到清完為止，用刷子掃。')),
    btn('用刷子掃', () => { if (!off) return bad('機器還在轉，刷子會被拉進去。先關開關。'); if (!un) return bad('還沒拔插頭。清潔的時候也要先拔插頭。'); TV(); brush.visible = true; brush.position.set(2.2, TY, 1.6); ctrl(); good('c', '對。點「掃」，把四堆木屑掃乾淨，不要留在機器上。'); pileC.forEach(([x, z, y], i) => { const p = pin('掃', () => W(V(x, y + .1, z)), () => { if (sweep) return; dropPin(p); sweep = { i, t: 0 }; if (!--left) later(() => { brush.visible = false; WHOLE(); finish(5, 'a', '收好了！關機、拔插頭、清木屑。下次有人磨鐵，也不怕火花碰到木屑。'); }, 1000); }); }); }),
    btn('拔掉插頭', () => { if (un) return; if (!off) return bad('先關開關再拔插頭。不然下次一插電，機器就會自己動。'); if (s.rpm > 0) return bad('圓盤還沒停，等它完全不動再拔插頭。'); un = true; s.plugT = 0; PLUG(); say('a', 'happy', '插頭拔掉了。'); draw(); later(TV, 1300); }, un ? '已拔掉' : '', un),
    btn('關掉開關', () => { if (off) return; off = true; s.run = false; say('a', 'happy', '按下黃色關掉了，等它慢慢停下來。'); draw(); }, off ? '已關' : '', off)
  ]));
  draw();
}

/* ---------- 每一格畫面 ---------- */
const M4 = new T.Matrix4(), Q4 = new T.Quaternion(), E4 = new T.Euler(), P3 = V(0, 0, 0), ONE = V(1, 1, 1);
function tick(dt) {
  if (mode == 'cut') stepCut(dt);
  if (fly) { const t = fly.t += dt * .8, k = fly.kind; if (k == 'up') { work.position.set(FX + .1 + t * 2.4, TY + WT / 2 + t * 4.2 - t * t * 2.2, DZ - .42 - t * .8); work.rotation.z = t * 7; if (t > 1.6) { work.visible = false; fly = null; } } else { const d = k == 'roll' ? -1 : 1, u = Math.max(0, t - .35); work2.position.set(u * 1.6, BT + WT / 2 + u * 3 - u * u * 1.8, (k == 'roll' ? IZ - .95 + Math.min(t, .35) * .3 : -.6 + Math.min(t, .35) * 2.4) + d * u * 2.6); work2.rotation.set(d * u * 5, u * 2, 0); if (t > 1.7) { work2.visible = false; fly = null; } } }
  if (beltT > 0) { beltT -= dt; work2.position.x = Math.sin(beltT * 3) * .03; if (Math.random() < .7) spit((Math.random() - .5) * .8, BT + .03, SZ - .1, .6, .7, .5); if (beltT <= 0) { s.run = false; hands.visible = false; finish(3, 'a', '磨得又平又滑！圓盤用往下轉的半邊，砂帶要靠擋板。磨完先拿開木板，再關機。'); } }
  if (hands.visible) { const tg = (HP[hp] || HP.ok)(), e = 1 - Math.exp(-dt * (mode == 'cut' ? 30 : 12)); if (hp == 'air') work.position.y = TY + WT / 2 + .55; hands.children.forEach((h, i) => { const [, , , yaw, roll, dir] = tg[i]; for (let j = 0; j < 3; j++) hv[i][j] = lerp(hv[i][j], tg[i][j], e); h.position.set(...hv[i]); h.rotation.set(roll, yaw, 0, 'YXZ'); h.aim(V(...dir)); }); }
  DP.forEach((p, i) => { if (p.l > 0) { p.l -= dt * .9; p.x += p.vx * dt; p.z += p.vz * dt; p.vy -= dt * 4; p.y += p.vy * dt; if (p.y < TY + .02 && p.y > TY - .15 && p.x > FX + .02 && p.x < FX + 1.6 && p.z < DZ + 1.4) { p.y = TY + .02; p.vx *= .8; p.vz *= .8; p.vy = 0; } } M4.compose(P3.set(p.x, p.l > 0 ? p.y : -9, p.z), Q4.setFromEuler(E4.set(p.a, p.a * 2, 0)), ONE); dust.setMatrixAt(i, M4); }); dust.instanceMatrix.needsUpdate = true;
  if (sweep) { sweep.t += dt / .85; const [x, z, y] = pileC[sweep.i], k = sweep.t; brush.position.set(x + .25 + k * .3, y + .02, z + Math.sin(k * Math.PI * 3) * .18); const p = piles[sweep.i]; p.scale.setScalar(Math.max(.01, 1 - k)); p.position.x = x + k * .35; if (k >= 1) { p.visible = false; p.position.x = x; sweep = null; } }
}
function reset() { mode = ''; sweep = fly = null; beltT = 0; pad = { x: 0, y: 0 }; keys.clear(); hp = 'disc'; piles.forEach((p, i) => { p.visible = false; p.position.x = pileC[i][0]; p.scale.setScalar(1); }); work.visible = work2.visible = false; m.part.gauge.visible = true; m.part.arrow.visible = false; brush.scale.setScalar(.75); Object.assign(s, { run: false, plugT: 1, gapT: 0, looseT: 0, tear: false, skewT: 0, skew: 0 }); newCut(); }

run({
  name: NAME, model: '力山 REXON BD-46A', key: 'zzz-sander-1', scale: .55, machine: m, stages, parts, wear, self, quiz, play: [check, sand, trouble, tidy], tick, reset, hum: r => 60 + r * 90,
  hello: '這次換砂帶圓盤機！它可以打磨、倒角、除鏽、去毛邊。陪我過完七關，再站到機器前面吧！',
  metAll: '八個零件都認識了！最重要的是黃色是關，還有手指永遠不碰砂紙。',
  onPart: id => { s.run = id == 'disc' || id == 'belt'; m.part.arrow.visible = id == 'disc'; },
  front: [V(-.1, 1.1, 1), 5.3, 3.3, [.42, .3, 1]], launch: [V(0, 1.5, 1), 4.9, 4.2, [.1, .2, 1]], whole: [V(.2, .9, .15), 3.5, 2.5, [1, .5, .1]],
  test: { get cut() { return cut; }, get mode() { return mode; }, get pad() { return pad; } }
});
