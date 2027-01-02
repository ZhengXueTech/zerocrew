// 「進入生活科技教室」任務：題目文字和操作關卡。共用的部分在 core.js，教室模型在 room.js，原理小卡在 why.js。
import { $, V, Z, T, clamp, lerp, el, chars, look, ctl, act, build, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, dropPin, later, finish, beep, crack, run, reduce, brush, st } from './core.js';
import { makeRoom, TOOLS, TY } from './room.js';
import { why } from './why.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '進入生活科技教室', stages = ['看懂教室', '穿著', '守則', '找位置', '出狀況', '收拾', '小考'];
// [代號, 名稱, 說明, 取景大小, 鏡頭方向, 小卡]
const parts = [
  ['door', '出口', '進教室先看出口在哪裡。門口和走道不可以放東西，要離開時才走得出去。', [3, 2.9], [.9, .35, .7]],
  ['power', '電源總開關', '全部機器的電都從這裡來。機器關不掉的時候，就關這個。', [2, 1.9], [.25, .2, 1], 'elec'],
  ['ext', '滅火器', '火還很小的時候用。前面不可以堆東西，要用時才拿得到。', [2, 2.1], [1, .25, .5]],
  ['kit', '急救箱', '裡面有紗布和膠布。受傷時先告訴老師，再來這裡拿。', [2, 1.8], [.1, .2, 1]],
  ['board', '工具板', '每件工具後面都有自己的影子。看到空的影子，就知道少了哪一件。', [3.4, 2], [.05, .1, 1]],
  ['mach', '機器區', '機器靠牆放，黃線把它圍起來，大家就不會從旁邊走過去。一次只有操作的人可以進到線裡面。', [3.2, 2.9], [.35, .5, 1], 'stop'],
  ['table', '工作桌', '量尺寸、畫線、組裝都在這裡。桌上只放現在要用的東西。', [3.6, 2.2], [.2, .5, 1]],
  ['clean', '清潔角', '掃把、畚箕和木屑桶。離開以前，大家一起把教室掃乾淨。', [2.3, 1.9], [-.9, .4, .5], 'dust']
];
/* 穿著：true 是正確的樣子。[名稱, 正確時的字, 錯誤時的字, 沒弄好時的提醒] */
const WEAR = {
  apron: ['圍裙', '穿好了', '沒有穿', '圍裙可以擋住木屑和膠，也把衣服收好。先穿上。'],
  hair: ['頭髮', '綁好了', '放下來', '低頭的時候，長頭髮會垂到機器上，一下子就被捲進去。先綁好，再收到後面。'],
  sleeve: ['袖口', '收緊了', '垂下來', '寬寬的袖子會勾到工具，也會被機器捲住。扣好，或是捲到手肘。'],
  shoes: ['鞋子', '包住腳的鞋', '拖鞋', '工具掉下來，會直接砸到腳趾。要換成包住整隻腳的鞋子。'],
  jewel: ['手環和吊牌', '拿下來了', '戴著', '手環和吊繩也會被捲住。還沒靠近機器，就先拿下來放好。']
};
const self = ['圍裙穿好，帶子綁在背後', '長頭髮綁好，不會垂到前面', '袖口收緊，外套拉鍊拉好', '穿著包住整隻腳的鞋子', '手環、項鍊、戒指和吊牌都拿下來'];
const TRAP = [['趕快把頭髮拉出來', '', '人的力氣比不過機器，手也會跟著被拉進去。先停機！'], ['馬上按停止鈕，大聲叫老師', 'ok', '對！先讓機器停下來。所以頭髮要在進教室以前就綁好。'], ['等這個洞鑽完再說', '', '一秒就會捲進很長一段，不能等。先停機！']];
/* 守則關：教室裡的八個點。wrong 是有問題的；fix 是怎麼改 */
const SPOTS = [
  { id: 'run', at: () => V(act.c.x, .55, act.c.z + .5), wrong: '阿Z 在走道上跑！會撞到正在用工具的人。', ask: '阿Z 應該怎麼做？', fix: [['用走的，眼睛看前面', 'ok', '對！在教室裡不跑、不推、不玩鬧。'], ['跑小聲一點', '', '小聲還是會撞到人。教室裡一定要用走的。'], ['跑快一點，早點離開走道', '', '跑得越快，越停不下來。']] },
  { id: 'cup', at: () => V(-1.35, TY + .5, .1), wrong: '飲料放在工作桌上！打翻了會弄濕工具和插座，木屑也會掉進去。', ask: '飲料要放在哪裡？', fix: [['拿到教室外面放', 'ok', '對！食物和飲料都不帶進來。口渴就先跟老師說，到外面喝。'], ['放到桌子底下', '', '還是在教室裡，會被踢翻。'], ['蓋上蓋子，留在桌上', '', '還是會吃到沾在手上的粉和膠。不要帶進來。']] },
  { id: 'bag', at: () => V(-2.5, .75, 1.6), wrong: '書包放在出口前面！失火的時候，大家會被絆倒。', ask: '書包要放在哪裡？', fix: [['放到老師規定的地方，走道空出來', 'ok', '對！走道、出口和滅火器前面，都不可以放東西。'], ['靠近牆邊一點就好', '', '還是在出口旁邊，人多的時候一樣會絆倒。'], ['放在滅火器前面', '', '要用滅火器時就拿不到了。']] },
  { id: 'edge', at: () => V(-.35, TY + .1, 1.05), wrong: '手鋸有一半在桌子外面！走過去會勾到，掉下來會割到腳。', ask: '手鋸要怎麼放？', fix: [['平放在桌子中間，不用時掛回去', 'ok', '對！利的工具放中間，刀口不要朝著人。'], ['先放在口袋裡', '', '利的工具放口袋，坐下或彎腰就會刺到自己。'], ['拿在手上走來走去', '', '拿著利的工具走動，會碰到別人。先放回桌子中間。']] },
  { id: 'use', at: () => V(2.25, 1.75, -.85), wrong: '小零還沒學過鑽床，就自己去按開關！', ask: '小零應該怎麼做？', fix: [['先放手，等老師教過、說可以再用', 'ok', '對！沒教過的機器不碰。壞掉的機器也不碰，要告訴老師。'], ['看同學用過就可以用', '', '看過不等於學過。老師還沒教，就不可以用。'], ['按一下馬上關掉就好', '', '按一下就會轉起來了。沒教過，一下都不可以按。']] },
  { id: 'goggles', at: () => V(.5, TY + .35, -.15), ok: '護目鏡放在工作桌中間，等一下就要用。這個沒有問題。' },
  { id: 'board', at: () => V(-.95, 2.1, -2.5), ok: '工具都掛在自己的影子上，一件也沒少。這個沒有問題。' },
  { id: 'ext', at: () => V(-3.4, 1.05, -.3), ok: '滅火器前面空空的，隨時拿得到。這個沒有問題。' }
];
/* 找位置：每個狀況要去哪裡。where 是正確的地方，no 是按錯時的說明 */
const WHERE = [
  ['鑽床一直轉，按停止鈕也沒有用！老師請你去關電。要去哪裡？', 'power', '對！總開關一關，全部的機器都會停。'],
  ['同學的手指割到了，老師請你拿紗布。要去哪裡？', 'kit', '對！拿急救箱給老師，讓老師處理。'],
  ['垃圾桶冒出小小的火，你已經大喊告訴老師了。老師要用的東西在哪裡？', 'ext', '對！滅火器怎麼用，下一個任務「防護與應變」會練習。'],
  ['老師說：「全部的人都離開教室！」要往哪裡走？', 'door', '對！用走的，不推、不跑，也不要回頭拿書包。']
];
const PLACE = { door: ['出口', '要離開教室才往這裡走。再想一想。'], power: ['總開關', '這裡只能關電。再想一想。'], ext: ['滅火器', '這是滅火用的。再想一想。'], kit: ['急救箱', '這裡是紗布和膠布。再想一想。'], board: ['工具板', '這裡只有工具。再想一想。'], clean: ['清潔角', '這裡是掃把和木屑桶。再想一想。'] };
/* 學生自己的教室地圖：四樣東西要標在哪裡 */
const MAP = [['door', '出口', '出'], ['power', '總開關', '電'], ['ext', '滅火器', '火'], ['kit', '急救箱', '急']];
const CASE = {
  hand: [['伸手把木屑撥開', '', '鑽頭還在轉！手會被捲進去。先等它完全停下來。'], ['看著它，等到完全停下來', 'ok', '對！關電以後，它還會自己轉一下子。'], ['用手把鑽頭按住，快點停', '', '絕對不可以！手會被轉動的鑽頭割傷、捲住。']],
  tell: [['自己把機器拆開看看', '', '機器壞了要讓老師處理。自己拆，可能會觸電。'], ['再開一次，看會不會好', '', '已經冒煙了，再開可能會起火。'], ['告訴老師，也提醒同學不要用', 'ok', '對！先停機，再告訴老師。這兩步每次都一樣。']],
  quake: [['馬上衝出教室', '', '搖得很大的時候跑步會跌倒，也會被掉下來的東西打到。'], ['跑到對面去關總開關', '', '先保護自己。不用特別跑過去關電，等搖完再關。'], ['停止鈕就在手邊，順手按掉，馬上躲到桌子下', 'ok', '對！趴下、掩護、穩住。如果停止鈕不在手邊，就直接躲，先保護頭和脖子。']],
  dark: [['站在機器前面等電來', '', '電一來，機器可能馬上自己轉起來，會嚇到你，也會傷到手。'], ['先把機器的開關關掉，再離開機器', 'ok', '對！這樣電來的時候，機器才不會突然自己轉。'], ['趁沒有電，用手清鑽頭', '', '電隨時會來。先關開關，再等老師說可以。']],
  broke: [['偷偷把斷掉的鋸條藏起來', '', '下一個人不知道它壞了，就會受傷。'], ['放回工具板，假裝沒事', '', '壞掉的工具還掛著，別人會拿去用。'], ['拿給老師看，說清楚怎麼斷的', 'ok', '對！工具用久了本來就會壞。老實說，大家才安全。']]
};
const PLUG = [['拉著電線，用力扯出來', '', '電線會被扯斷，裡面的銅線露出來會漏電。'], ['捏住插頭，直直拔出來', 'ok', '對！手要乾，捏住插頭的塑膠。機器也要先關掉才拔。'], ['用腳把電線勾掉', '', '電線會斷，你也可能跌倒。']];
const SWEEP = [['用嘴巴吹掉', '', '木屑會飛進眼睛，也會被吸進鼻子。'], ['用手撥到地上', '', '木屑裡有木刺和小鐵屑，會刺進手裡。'], ['用刷子刷進畚箕', 'ok', '對！用刷子，木屑就不會亂飛。']];
const quiz = [
  ['進教室以前，長頭髮要怎麼辦？', ['綁好，收到後面', '放到前面才看得到', '戴上手套就可以'], '頭髮垂下來，會被機器捲進去。'],
  ['生活科技教室裡要穿什麼鞋子？', ['包住整隻腳的鞋子', '拖鞋', '涼鞋'], '工具掉下來會砸到腳趾。'],
  ['戴著手環和吊牌，可以用機器嗎？', ['要先拿下來', '可以', '拿在手上就好'], '垂下來的東西會被機器捲住。'],
  ['一台你沒學過的機器，可以先試試看嗎？', ['不可以，等老師教過', '可以，按一下就好', '有同學陪就可以'], '沒教過的機器，一下都不可以按。'],
  ['飲料可以帶進生活科技教室嗎？', ['不可以', '有蓋子就可以', '放在地上就可以'], '會弄濕工具和插座，也會吃進粉塵。'],
  ['機器靠牆放，外面圍一圈黃線，是什麼意思？', ['只有操作的人可以站進去', '排隊要站在線裡面', '那是裝飾'], '旁邊的人站太近，會碰到操作的人。'],
  ['機器按停止鈕也關不掉，要關哪裡？', ['電源總開關', '電燈', '門'], '總開關一關，全部的機器都沒有電。'],
  ['按了停止鈕，鑽頭還在轉，怎麼辦？', ['等它完全停下來', '用手按住它', '馬上清木屑'], '關電以後，鑽頭還會自己轉一下子。'],
  ['機器冒煙了，先做什麼？', ['停機，再告訴老師', '再開一次', '拆開來看'], '先停機，再告訴老師。'],
  ['用機器用到一半停電了，先做什麼？', ['關掉機器的開關', '站著等電來', '用手清機器'], '電一來，機器可能會自己轉起來。'],
  ['地震了，停止鈕不在手邊，怎麼辦？', ['馬上躲到桌子下', '跑去關總開關', '跑出教室'], '先保護頭和脖子，搖完再關電。'],
  ['拔插頭的時候，要捏住哪裡？', ['插頭', '電線', '都可以'], '拉電線會把裡面的銅線扯斷。'],
  ['桌上的木屑要怎麼清？', ['用刷子刷', '用嘴巴吹', '用手撥'], '用刷子，木屑才不會飛起來或刺到手。'],
  ['不小心把鋸條弄斷了，怎麼辦？', ['告訴老師', '藏起來', '掛回去'], '下一個人才不會因為壞掉的工具受傷。']
];

/* ---------- 共用的小工具 ---------- */
const m = makeRoom(), S = m.S; let anims = [], knob = null, grab = null, runner = null, crouch = 0, watch = null, tried = 0;
const at = (x, y, z, w, h, d = [.2, .5, 1]) => look(V(x, y, z), w, h, d), anim = (sec, f, done) => anims.push({ t: 0, sec, f, done }), ease = k => k * k * (3 - 2 * k);
const ROOM = () => { m.part.clean.visible = true; at(-.1, .95, -.2, 8, 4.5, [.2, .62, 1]); }, DRILL = () => { m.part.clean.visible = false; at(2.35, 1.15, -1.4, 3.6, 2.9, [.42, .3, 1]); };
const ask = (list, next) => ctrl(opts(list.map(([t, ok, w]) => btn(t, () => { if (!ok) return bad(w); ctrl(); good('c', w); next(); })), true));
const meter = (t, id) => el('div', { className: 'meter' }, t, el('div', {}, el('i', { id }))), fill = (id, v, hot) => { const e = $(id); if (e) { e.style.width = clamp(v, 0, 1) * 100 + '%'; e.className = hot ? 'hot' : ''; } };
const place = (w, x, z, ry) => Object.assign(act[w], { x, z, ry }), away = w => { act[w].x = 30; };
const dot = (label, pos, f, up = 0) => { const p = pin('？', pos, f, up); p.e.classList.add('dot'); p.e.ariaLabel = label; return p; };
const dark = v => { $('stage').classList.toggle('dark', v); };

/* ---------- 小零的頭髮、袖口、鞋子和手環 ---------- */
const HAIR = Z.mat('#5B3A28', { roughness: .75, clearcoat: .15 }), CLOTH = Z.mat('#3E6FA8', { roughness: .9, clearcoat: 0, side: T.DoubleSide }), GOLD = Z.mat('#E8B23A', { roughness: .25, metalness: .6 });
const M = (g, mt, p = [0, 0, 0]) => { const o = new T.Mesh(g, mt); o.position.set(...p); o.castShadow = true; return o; };
function dress(w, c, l) {
  if (!l.fit) return; const q = c.spec.bq, f = l.fit, shell = c.spec.bg.clone(), p = shell.attributes.position, ix = c.spec.bg.index.array, keep = [];
  // 頭髮：蓋住頭頂和後面，面罩露出來
  const has = i => { const y = p.getY(i), z = p.getZ(i); return y > 2.36 || (y > 1.55 && z < -.05); }; for (let i = 0; i < ix.length; i += 3) if (has(ix[i]) && has(ix[i + 1]) && has(ix[i + 2])) keep.push(ix[i], ix[i + 1], ix[i + 2]); shell.setIndex(keep); const cap = M(shell, HAIR); cap.scale.set(1.055, 1.02, 1.055); cap.position.y = -.02; c.body.add(cap);
  const lock = (pts, r) => c.body.add(M(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, r, 10), HAIR), M(new T.SphereGeometry(r, 14, 10), HAIR, pts.at(-1).toArray()), M(new T.SphereGeometry(r, 14, 10), HAIR, pts[0].toArray()));
  if (f.hair) { for (const r of [0, 1, 2]) { const b = M(new T.SphereGeometry(.25 - r * .05, 24, 18), HAIR, [0, 2.3 + r * .03, -.82 - r * .1]); c.body.add(b); } const t = M(new T.TorusGeometry(.17, .05, 10, 28), Z.mats.O, [0, 2.3, -.74]); c.body.add(t); }
  else { for (let i = 0; i < 21; i++) { const a = 1.25 + i / 20 * (Math.PI * 2 - 2.5), o = y => { const v = Z.around(q, a, y); return V(v.x * 1.07, y, v.z * 1.07); }; lock([o(2.05), o(1.7), o(1.3), o(.95 + (i % 2) * .1)], .115); } for (const s of [-1, 1]) { const o = (a, y, k) => { const v = Z.around(q, s * a, y); return V(v.x * k, y, v.z * k); }; lock([o(1.2, 2.25, 1.03), o(1.05, 1.9, 1.1), o(.98, 1.5, 1.14), o(.9, 1.05, 1.16), o(.84, .75, 1.14)], .1); } }
  for (const n of ['L', 'R']) { const g = c['arm' + n], d = g.userData.d, len = Math.hypot(...c.spec.d), q0 = new T.Quaternion().setFromUnitVectors(V(0, -1, 0), d);
    const s = f.sleeve ? M(new T.CylinderGeometry(.175, .19, .2, 28, 1, true), CLOTH) : M(new T.CylinderGeometry(.17, .42, .5, 32, 1, true), CLOTH); s.quaternion.copy(q0); s.position.copy(d).multiplyScalar(len * (f.sleeve ? .5 : .78)); g.add(s);
    if (f.sleeve) { const r = M(new T.TorusGeometry(.19, .03, 10, 28), Z.mats.O); r.quaternion.setFromUnitVectors(V(0, 0, 1), d); r.position.copy(d).multiplyScalar(len * .68); g.add(r); }
    if (!f.jewel && n == 'R') { const r = M(new T.TorusGeometry(.235, .035, 12, 32), GOLD); r.quaternion.setFromUnitVectors(V(0, 0, 1), d); r.position.copy(d).multiplyScalar(len * 1.04); g.add(r); }
    if (!f.shoes) { const k = c['leg' + n], s0 = n == 'L' ? 1 : -1; k.children.slice(1).forEach(x => { x.visible = false; }); const foot = M(new T.SphereGeometry(.24, 28, 18), Z.mat('#E9C6A4', { roughness: .7, clearcoat: 0 }), [s0 * .02, -.33, .1]); foot.scale.set(.95, .55, 1.4); const sole = M(new T.CylinderGeometry(.3, .3, .07, 36), Z.mats.O, [s0 * .02, -.455, .08]); sole.scale.z = 1.35; const strap = M(new T.TorusGeometry(.24, .05, 10, 28, Math.PI), CLOTH, [s0 * .02, -.42, .14]); strap.scale.y = 1; strap.rotation.x = -.25; k.add(foot, sole, strap); for (let i = 0; i < 4; i++) k.add(M(new T.SphereGeometry(.062, 12, 10), foot.material, [s0 * .02 + (i - 1.5) * .105, -.36, .42 - Math.abs(i - 1.5) * .03])); } }
}
/* 被捲住的頭髮：一束連到鑽頭，一圈一圈纏在上面 */
const coil = new T.Group(); for (let i = 0; i < 4; i++) { const r = M(new T.TorusGeometry(.085 + (i % 2) * .02, .035, 10, 28), HAIR, [0, -.12 - i * .05, 0]); r.rotation.x = Math.PI / 2 + .12; coil.add(r); } m.chuck.add(coil);
const snag = new T.Group(); for (const d of [-.05, 0, .05]) snag.add(M(new T.TubeGeometry(new T.CatmullRomCurve3([V(2.4, 1.22 + d, -1.15), V(2.5, 1.3 + d * 1.5, -1.4), V(2.64, 1.33 + d, -1.68), V(2.75, 1.36 + d * .6, -1.8)]), 30, .035, 8), HAIR)); m.root.add(snag);
const fitLook = o => ({ head: '', back: 'fins', card: !o.jewel, tag: !o.jewel, apron: o.apron, skill: false, match: false, help: false, fit: { ...o } });
const OK = { apron: true, hair: true, sleeve: true, shoes: true, jewel: true };

/* ---------- 穿著 ---------- */
function wearStage() {
  const o = { apron: false, hair: false, sleeve: false, shoes: false, jewel: false }; put('dress'); act.a.x = -.2; act.a.z = 2.3; away('c'); act.c.look = {}; build('c'); look(V(-.2, .88, 2.3), 2.5, 2.15, [.12, .12, 1]);
  const on = () => { act.a.look = fitLook(o); build('a'); }, draw = () => ctrl(opts(Object.entries(WEAR).map(([k, [n, y, x]]) => btn(n, () => { o[k] = !o[k]; on(); if (!reduce) act.a.hop = 0; draw(); }, o[k] ? y : x, o[k]))));
  on(); draw(); say('a', 'wow', '要上生活科技課了！我這樣可以進教室嗎？點一點，幫我調整成安全的樣子。');
  go('這樣可以了', () => { const k = Object.keys(WEAR).find(k => !o[k]); if (k) return bad(WEAR[k][3]); ctrl(); go(); good('a', '圍裙、頭髮、袖口、鞋子、飾品，五樣都對了！'); mood('a', 'happy', 'cheer', true); go('萬一忘記綁呢？', trap); });
  const trap = () => { go(); DRILL(); S.spin = 1; m.show(); act.a.look = { ...fitLook({ ...OK, hair: false }), head: 'goggles' }; build('a'); place('a', 2.3, -.75, 2.8); mood('a', 'fail'); snag.visible = coil.visible = true; say('a', 'fail', '想像一下：頭髮沒有綁，被轉動的鑽頭捲住了！第一件事要做什麼？', 'bad'); ask(TRAP, () => { S.spin = 0; m.press(true); snag.visible = false; ctrl(why('hair')); go('換你檢查自己', check); }); };
  const check = () => { coil.visible = false; act.a.look = fitLook(OK); build('a'); place('a', -.2, 2.3, .2); mood('a', 'happy'); look(V(-.2, .88, 2.3), 2.5, 2.15, [.12, .12, 1]); const ok = new Set(), d = () => { ctrl(opts(self.map((t, i) => btn(t, () => { ok.has(i) ? ok.delete(i) : ok.add(i); d(); }, '', ok.has(i))), true)); go('我都做到了', () => finish(1, 'a', '準備好了！以後每次進教室，都先檢查這五樣。'), ok.size < self.length); }; say('c', 'normal', '換你自己。做到的才勾起來。還沒做到，現在就去弄好。'); d(); };
}

/* ---------- 守則：找出五個問題 ---------- */
function rules() {
  m.show('cup', 'bag', 'edge', 'goggles'); ROOM(); const left = new Map(SPOTS.map(s => [s.id, s])), WRONG = 5; let found = 0; act.a.look = { ...act.a.look, head: '' }; build('a');
  place('a', 2.3, -.75, 2.8); mood('a', 'normal', 'point'); place('c', .9, 2.55, -1.2); act.c.pose = 'cheer'; runner = true; go(); let pins = new Map();
  const open = () => { ROOM(); for (const s of left.values()) pins.set(s.id, dot('看看這裡：' + ({ run: '走道', cup: '工作桌左邊', bag: '出口前面', edge: '桌子邊緣', use: '鑽床前面', goggles: '工作桌右邊', board: '工具板', ext: '滅火器' })[s.id], s.at, () => hit(s))); ctrl(el('p', { className: 'tip', textContent: `找到 ${found} 個，共 ${WRONG} 個。點教室裡的「？」看看。` })); };
  const shut = () => { clearPins(); pins.clear(); };
  const hit = s => {
    left.delete(s.id); if (s.ok) { dropPin(pins.get(s.id)); return good('c', s.ok); }
    shut(); const p = s.at(); at(p.x, Math.max(.7, p.y - .5), p.z, 3.4, 2.5, [.2, .5, 1]); runner = false; say('c', 'focus', s.wrong + s.ask); ask(s.fix, () => { found++; fix[s.id](); found < WRONG ? go('繼續找', () => { go(); if (left.has('run')) runner = true; say('c', 'normal', `還有 ${WRONG - found} 個問題，再找找看。`); open(); }) : go('為什麼不能跑？', last); });
  };
  const fix = { run: () => { act.c.pose = 'stand'; place('c', -3, 2.3, .6); }, cup: () => { m.all.cup.visible = false; }, bag: () => { m.all.bag.visible = false; }, edge: () => { m.all.edge.visible = false; }, use: () => { act.a.pose = 'stand'; place('a', .95, 1.95, .3); } };
  const last = () => { shut(); ROOM(); say('a', 'normal', '五個問題都改好了！最後看一下，跑步的人為什麼停不下來。拉拉看。'); const w = why('slip'); w.firstChild.open = true; ctrl(w); go('完成', () => finish(2, 'c', '教室守則記五件事：不奔跑、不吃喝、走道淨空、工具放好、沒教過的不碰。')); };
  say('c', 'normal', '這間教室有五個地方不安全。找找看是哪裡。'); open();
}

/* ---------- 找位置 ---------- */
function find() {
  let i = 0; away('a'); place('c', 1.6, 2.1, -.4); ROOM();
  const next = () => { clearPins(); go(); ROOM(); const [q, key, yes] = WHERE[i]; if (!i) S.spin = 1; say('c', 'normal', `第 ${i + 1} 個，共 4 個。${q}`); ctrl(el('p', { className: 'tip', textContent: '點教室裡的牌子。' })); for (const k in PLACE) pin(PLACE[k][0], m.pos[k], () => { if (k != key) return bad(PLACE[k][1]); clearPins(); ctrl(); if (key == 'power') { m.setPower(false); S.spin = 0; } const p = m.pos[k](), P = parts.find(x => x[0] == k); look(p, P[3][0], P[3][1], P[4]); good('c', yes); go(i < 3 ? '下一個' : '換成你的教室', () => { m.setPower(true); i++; i < 4 ? next() : mine(); }); }, { board: 26, ext: 24, door: -30 }[k] || 0); };
  /* 學生標自己教室的位置。5×4 的外圈都可以點，存在 st.map */
  const mine = () => { clearPins(); ROOM(); const map = st.map = st.map || {}; let cur = MAP.find(([k]) => map[k] === undefined)?.[0] || 'door', own = false;
    const draw = () => { const name = MAP.find(x => x[0] == cur)[1]; const key = el('div', { className: 'keys' }, ...MAP.map(([k, n, s]) => { const b = btn(n, () => { cur = k; draw(); }, map[k] === undefined ? '還沒標' : map[k] < 0 ? '等一下去找' : '標好了', k == cur); b.prepend(el('i', { textContent: s })); return b; }));
      ctrl(key, plan(map, n => { map[cur] = n; step(); }, name), btn(`我不知道${name}在哪裡，等一下去找`, () => { map[cur] = -1; step(); })); go('畫好了', () => finish(3, 'c', Object.values(map).some(x => x < 0) ? '還沒找到的，進教室第一件事就是找出來，再回來標。' : '很好！地圖會放在你的通過卡上，請老師看看對不對。'), MAP.some(([k]) => map[k] === undefined)); };
    const step = () => { beep(660); cur = MAP.find(([k]) => map[k] === undefined)?.[0] || cur; draw(); };
    say('a', 'normal', '你們教室跟這間不一樣。站在教室裡看一圈，把這四樣標在地圖上。上面是黑板那一邊。'); draw(); };
  next();
}
/* 教室平面圖：f 有給就可以點 */
function plan(map, f, name) {
  const g = el('div', { className: 'plan' + (f ? '' : ' show') }); g.append(el('b', { className: 'bb', textContent: '黑板' }));
  for (let n = 0; n < 20; n++) { const r = n / 5 | 0, c = n % 5; if (r > 0 && r < 3 && c > 0 && c < 4) { if (n == 6) g.append(el('b', { className: 'mid', textContent: '工作桌' })); continue; }
    const here = MAP.filter(([k]) => map[k] === n).map(x => x[2]), e = el(f ? 'button' : 'span', {}, ...here.map(t => el('i', { textContent: t }))); if (f) { e.onclick = () => f(n); e.ariaLabel = `${['前面', '中間偏前', '中間偏後', '後面'][r]}，${['最左邊', '左邊', '中間', '右邊', '最右邊'][c]}${here.length ? '，已標' + here.join('、') : ''}。把${name}標在這裡`; } g.append(e); }
  return g;
}

/* ---------- 出狀況 ---------- */
function trouble() {
  const start = () => { m.show(); away('c'); place('a', 2.3, -.75, 2.8); mood('a', 'wow'); S.spin = 1; S.smoke = true; DRILL(); go(); say('a', 'wow', '第 1 個狀況：鑽床發出怪聲，還冒煙了！先按哪裡？點畫面上的位置。', 'bad');
    ctrl(); pin('鑽頭', () => V(2.75, 1.3, -1.85), () => bad('鑽頭在轉，不可以用手碰！先找停止鈕。'), 0); pin('紅色停止鈕', () => V(3.01, .52, -1.5), stopIt, -6); pin('冒煙的馬達', () => V(2.75, 2.05, -2), () => bad('馬達很燙，也有電。先把機器停下來。'), 0); };
  const stopIt = () => { clearPins(); m.press(true); S.spin = 0; S.smoke = false; beep(300, .3); m.st.rpm = 1; say('c', 'focus', '按對了！可是看一下，鑽頭還在轉。現在要做什麼？'); mood('a', 'focus');
    ctrl(meter('鑽頭的轉速', 'mR'), opts(CASE.hand.map(([t, ok, w]) => btn(t, () => { if (!ok) return m.st.rpm > 0 ? bad(w) : bad('鑽頭停了，可是木屑還是要用刷子清，手也不要去按鑽頭。'); ctrl(meter('鑽頭的轉速', 'mR')); const end = () => { watch = null; good('c', w); ctrl(why('stop')); go('停下來了，然後呢？', tell); }; if (m.st.rpm <= 0) return end(); say('c', 'focus', '不要動，眼睛看著鑽頭……'); watch = v => { if (v <= 0) end(); }; })), true)); tried = 1; };
  const tell = () => { tried = 0; go(); say('a', 'normal', '鑽床停了。接下來要怎麼辦？'); ask(CASE.tell, () => go('下一個狀況', quake)); };
  const quake = () => { m.press(false); S.spin = 1; S.shake = reduce ? 0 : 1; place('a', 2.3, -.75, 2.8); mood('a', 'wow'); at(1.1, 1, -.8, 5.4, 3.1, [.3, .35, 1]); go(); say('a', 'wow', '第 2 個狀況：地震！我正在用鑽床，停止鈕就在手邊。怎麼辦？', 'bad'); ask(CASE.quake, () => { S.spin = 0; m.press(true); const p = { ...act.a }; anim(.9, k => { const e = ease(k); place('a', lerp(p.x, -.75, e), lerp(p.z, .3, e), lerp(p.ry, .1, e)); crouch = e; }); at(-.4, .8, .3, 4, 2.4, [.1, .1, 1]); go('搖完了', () => { S.shake = 0; crouch = 0; place('a', -.2, 1.9, .2); go(); say('c', 'normal', '地震停了。先看看有沒有人受傷，把電關掉，再聽老師的話，用走的離開。', 'good'); act.c.x = -1.6; act.c.z = 1.9; act.c.ry = .2; go('下一個狀況', blackout); }); }); };
  const blackout = () => { m.press(false); away('c'); S.spin = 0; m.st.rpm = .3; place('a', 2.3, -.75, 2.8); mood('a', 'wow'); m.setPower(false); dark(true); DRILL(); go(); say('a', 'wow', '第 3 個狀況：鑽洞鑽到一半，突然停電了！鑽床的開關還開著。怎麼辦？', 'bad'); ask(CASE.dark, () => { m.press(true); place('a', .6, 1.9, .3); go('電來了', () => { dark(false); m.setPower(true); go(); say('a', 'happy', '電來了，鑽床乖乖的沒有動，因為開關已經關掉了。', 'good'); go('最後一個狀況', broke); }); }); };
  const broke = () => { m.press(false); m.show('edge'); m.all.edge.position.set(-.4, TY + .01, .45); place('a', -1.6, 1.75, .5); place('c', .6, 1.75, -.4); mood('a', 'fail'); at(-.5, 1, .9, 4, 2.7, [.05, .3, 1]); go(); say('a', 'fail', '第 4 個狀況：我把鋸子弄壞了，好怕被罵。怎麼辦？'); ask(CASE.broke, () => finish(4, 'c', '出狀況記兩步：先停機，再告訴老師。地震就先保護自己。')); };
  start();
}

/* ---------- 收拾離開 ---------- */
function tidy() {
  m.show(); m.tools('table'); m.dusty(true); away('a'); away('c');
  const pull = () => { at(2.2, .8, -2.2, 2.3, 1.7, [-.35, .3, 1]); say('c', 'normal', '下課前 10 分鐘，開始收拾。鑽床已經關掉，也停下來了，插頭要怎麼拔？'); go(); ask(PLUG, () => { anim(.6, k => { m.plug.head.position.z = ease(k) * .4; }); go('下一步：工具歸位', back); }); };
  const back = () => { go(); at(-.85, 1.35, -.6, 3.9, 3, [.02, .42, 1]); let i = 0; const next = () => { clearPins(); if (i == 4) { ctrl(); good('a', '四個影子都蓋住了，一件也沒有少！'); return go('下一步：清木屑', sweep); } const [k, n] = TOOLS[i]; for (const [j] of TOOLS) m.loose[j].position.y = TY + (j == k ? .14 : .01); say('a', 'normal', `${n}要掛在哪裡？看影子的形狀，點工具板上的位置。`); ctrl(el('p', { className: 'tip', textContent: `還有 ${4 - i} 件在桌上。` }));
      TOOLS.forEach(([j], x) => { if (!m.hung[j].visible) dot(`從左邊數第 ${x + 1} 個影子`, () => V(-2 + x * .7, 2.5, -2.5), () => { if (j != k) return bad('影子的形狀不一樣，再看一次。'); m.loose[j].visible = false; m.hung[j].visible = true; beep(880); i++; next(); }); }); }; next(); };
  const sweep = () => { go(); at(-.75, 1, .3, 3.9, 2.5, [.05, .6, 1]); say('c', 'normal', '桌上都是木屑。要怎麼清？'); ask(SWEEP, () => go('拿刷子', stroke)); };
  const stroke = () => { go(); brush.visible = true; brush.scale.setScalar(.8); brush.rotation.y = 0; let x = -2.15, gone = 0; const set = () => { brush.position.set(x, TY + .01, .32); m.dust.forEach(d => { if (!d.visible) return; if (d.position.x < x + .1) { d.position.x = x + .1; d.visible = x < .55; } }); gone = clamp((x + 2.15) / 2.75, 0, 1); fill('mD', gone); if (gone >= 1) { drop(); brush.visible = false; m.dusty(false); good('a', '桌子乾淨了！地上的也要用掃把掃起來，倒進木屑桶。'); ctrl(why('dust')); go('最後一步', leave); } };
    say('a', 'focus', '從左邊刷到右邊，慢慢把木屑推進畚箕。'); hold(d => { x = clamp(x + clamp(d, 0, .12), -2.15, .62); set(); }, [['按住，往右刷', 'ArrowRight', .05]], '按住按鈕，或在畫面上往右拖。鍵盤用右方向鍵。', [meter('清了多少', 'mD')]); set(); };
  const leave = () => { ROOM(); place('a', -1.6, 2, .5); place('c', .2, 2.1, -.2); let n = 0; const L = [['洗手', '手上有粉塵和膠，還沒弄乾淨就拿東西吃，會吃進肚子裡。'], ['請老師檢查', '老師看過、說可以，才能離開。'], ['用走的離開', '']], list = [L[2], L[0], L[1]]; go(); say('c', 'normal', '最後還有三件事。照順序點，先做哪一個？');
    const draw = () => ctrl(opts(list.map(q => { const k = L.indexOf(q); return btn(q[0], () => { if (k < n) return; if (k > n) return bad(L[n][1]); n++; if (n == 3) { m.part.door && finish(5, 'a', '收拾記四步：關機拔插頭、工具歸位、清乾淨、洗手。老師說可以，才離開。'); } else { beep(880); draw(); } }, k < n ? '做好了' : '', k < n); }), true)); draw(); };
  pull();
}
/* 拖曳或按住按鈕左右移動 */
function hold(move, keys, tip, top) {
  knob = { move, keys }; ctl.enabled = false; $('stage').classList.add('drag');
  ctrl(...top, el('p', { className: 'tip', textContent: tip }), el('div', { className: 'nudge one' }, ...keys.map(([t, , d]) => { let h = 0; const b = btn(t, () => { }), stop = () => clearInterval(h); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); stop(); knob?.move(d); h = setInterval(() => { if (!knob || !b.isConnected) return stop(); knob.move(d); }, 50); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop; b.onclick = e => { if (!e.detail) knob?.move(d * 3); }; return b; })));
}
const drop = () => { knob = grab = null; ctl.enabled = true; $('stage').classList.remove('drag'); }, stageEl = $('stage');
stageEl.addEventListener('pointerdown', e => { if (knob && e.target.tagName == 'CANVAS') { grab = { x: e.clientX, id: e.pointerId }; e.target.setPointerCapture(e.pointerId); } });
stageEl.addEventListener('pointermove', e => { if (!grab || grab.id != e.pointerId || !knob) return; knob.move((e.clientX - grab.x) / stageEl.clientWidth * 4); grab.x = e.clientX; });
for (const n of ['pointerup', 'pointercancel']) stageEl.addEventListener(n, e => { if (grab?.id == e.pointerId) grab = null; });
addEventListener('keydown', e => { const k = knob?.keys.find(q => q[1] == e.key); if (k && !e.target.closest?.('dialog')) { e.preventDefault(); knob.move(k[2]); } });

/* ---------- 每一格畫面 ---------- */
function tick(dt, clock) {
  for (const a of [...anims]) { if (!anims.includes(a)) continue; a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1) { anims = anims.filter(q => q != a); a.done?.(); } }
  if (runner && !reduce) { const u = clock * .55 % 2, x = u < 1 ? u : 2 - u; act.c.x = lerp(-1.6, 1.1, x); act.c.ry = u < 1 ? 1.3 : -1.3; act.c.z = 2.55; if (act.c.hop < 0) act.c.hop = 0; }
  chars.a.root.scale.y = chars.a.root.scale.x * (1 - crouch * .5); if (tried) fill('mR', m.st.rpm, true); watch?.(m.st.rpm);
}
function reset() { anims = []; drop(); runner = false; crouch = tried = 0; watch = null; dark(false); m.part.clean.visible = true; coil.visible = snag.visible = false; m.rest(); }

run({
  name: NAME, model: '穿著、守則、安全位置、應變、收拾', key: 'zzz-safety-enter-1', scale: 1, machine: m, stages, parts, self, quiz, wearStage, dress, play: [rules, find, trouble, tidy], tick, reset, hum: r => 80 + r * 60,
  hello: '這是生活科技課的第一個任務！先看懂教室，再學會怎麼安全地進來、動手和離開。',
  metAll: '八個地方都認識了！你們教室的位置可能不一樣，等一下再來找。',
  onPart: id => { act.a.x = act.c.x = id ? 30 : 0; if (!id) { place('a', .2, 2.2, -.1); place('c', 1.5, 2.2, -.3); } S.spin = 0; },
  passMore: () => st.map ? [el('h3', { textContent: '我的教室地圖' }), plan(st.map), el('p', { className: 'legend' }, ...MAP.map(([k, n, s]) => el('span', {}, el('i', { textContent: s }), n + (st.map[k] < 0 ? '（還沒找到）' : ''))))] : [],
  after: () => [el('h3', { className: 'more', textContent: '課後：多知道一點' }), el('p', { className: 'tip', textContent: '有興趣再打開，不看也算通過。' }), why('signs', 'ground', 'elec', 'hair', 'slip', 'stop', 'dust')],
  front: [V(0, 1.1, .2), 8, 4.3, [.1, .42, 1]], launch: [V(0, 1.5, .6), 6.4, 4.2, [0, .3, 1]], whole: [V(-.1, .95, -.2), 8, 4.5, [.2, .62, 1]],
  test: { get knob() { return knob; }, m, T }
});
