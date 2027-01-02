// 工具保養任務：題目文字和操作關卡。共用的部分在 core.js，模型在 tools.js。
import { $, V, clamp, lerp, el, T, cam, R, look, ctl, act, build, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, later, finish, beep, crack, run } from './core.js';
import { makeTools, TY } from './tools.js';
import { lens, show } from './lens.js';
import { why } from './why.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '工具保養', stages = ['認識', '穿戴', '健檢', '防鏽', '清銼刀', '大機器', '小考'];
const parts = [
  ['brush', '毛刷', '把灰塵、木屑、金屬屑刷掉。不要用嘴巴吹，也不要用手撥。', [2.6, 1.8], [.1, 1, .7]],
  ['cloth', '乾布', '把水和手汗擦乾，再把油擦成薄薄一層。', [1.8, 1.3], [0, 1, .7]],
  ['oil', '防鏽油', '薄薄塗在鐵做的工具上，水就碰不到鐵。一兩滴就夠了。', [2.2, 2], [.1, .6, 1]],
  ['card', '銼刀刷', '上面是短短的鋼絲，專門把卡在銼刀齒縫裡的碎屑刷出來。', [2.4, 1.7], [0, 1, .6]],
  ['chalk', '粉筆', '先塗在銼刀上，碎屑就比較不會卡住。', [1.9, 1.3], [0, 1, .6]],
  ['tag', '停用牌', '工具壞了，就掛上這張牌，交給老師。別人才不會拿去用。', [1.5, 1.2], [0, 1, .4]],
  ['chest', '工具箱', '保養好的工具，擦乾淨再收進來。箱子裡要乾燥。', [3, 1.8], [.1, .7, 1]]
];
const wear = { apron: ['工作圍裙', '油和灰塵會弄髒衣服，圍裙要先穿好。', true], goggles: ['護目鏡', '刷下來的金屬屑會彈起來。護目鏡要戴上。', true], mask: ['口罩', '刷的時候灰塵會飛起來，口罩要戴好。', true], gloves: ['棉手套', '棉手套會勾到鋸齒，也會吸油、變滑。先拿下來。', false], cape: ['披風', '寬鬆的衣服會勾到工具。披風、外套都要先脫掉。', false], card: ['識別證和吊牌', '吊牌會垂到工具上，先拿下來放好。', false] };
const self = ['護目鏡和口罩都戴好了', '頭髮綁好，手鍊和手錶拿下來了', '機器都關機了，插頭拔掉、電池拿出來', '我知道哪些事要請老師做'];

const KEEP = ok => [['可以用', ok], ['不可以用，掛停用牌', !ok]];
const BADTOOL = [
  ['掛著停用牌，交給老師', 'ok', '對！老師會修好或換新的。下一個人也不會拿錯。'],
  ['用膠帶纏一纏，繼續用', '', '膠帶抓不住鬆掉的鎚頭，也擋不住電。壞掉的工具要交給老師。'],
  ['放回原來的地方，不說', '', '下一個同學拿去用，就會受傷。要掛停用牌，交給老師。']
];
const OILS = [
  ['不用上油，擦乾就好', '', '現在乾淨了，可是教室潮濕，過幾天還是會生鏽。要再塗一點油。'],
  ['倒滿整支尺', '', '油太多會黏灰塵，手也會滑。一兩滴，再用布擦開就好。'],
  ['一兩滴，再用布擦開', 'ok', '對！薄薄一層就能擋住水。']
];
const STORE = [
  ['放在洗手槽旁邊', '', '那裡很潮濕，油也會被水沖掉。要收在乾燥的地方。'],
  ['用濕布包起來', '', '濕布一直碰著鐵，會鏽得更快！'],
  ['放進乾燥的工具箱', 'ok', '對！乾淨、乾燥、有一層油，就不容易生鏽。']
];
const SAWQ = [
  ['用手指抹一抹鋸齒', '', '鋸齒很利，手指會割傷！鋸齒用毛刷刷。'],
  ['鋸齒用毛刷刷，收的時候套好或掛起來', 'ok', '對！手和布都不要去擦鋸齒。套好或掛起來，鋸齒才不會撞鈍。'],
  ['跟其他工具丟在一起', '', '鋸齒會撞鈍，也會割到拿工具的人。要套好或掛起來。']
];
const DIR = [
  ['順著斜斜的齒刷', 'ok', '對！刷毛順著齒縫進去，碎屑才刷得出來。'],
  ['橫橫的刷過去', '', '橫著刷，刷毛只滑過齒尖，碎屑還卡在裡面。要看清楚齒往哪邊斜。'],
  ['拿去敲虎鉗，把碎屑震掉', '', '銼刀很硬、很脆，敲下去會斷，碎片會飛出來。要用銼刀刷。']
];
const FOIL = [
  ['塗一層防鏽油', '', '銼刀有油會打滑，碎屑也更容易黏住。銼刀不上油。'],
  ['不上油，保持乾燥就好', 'ok', '對！銼刀是少數不上油的鋼鐵工具。收在乾燥的地方就好。'],
  ['用水沖乾淨', '', '水會讓銼刀生鏽。用銼刀刷刷乾淨就好。']
];
const OFFQ = [
  ['直接用毛刷刷，快一點', '', '機器可能突然動起來，手會被捲進去！要先關機、拔插頭。'],
  ['關機、等它停下來、拔插頭', 'ok', '對！三件事都做完，機器就不會突然動起來。'],
  ['按暫停就好', '', '別人碰到按鈕，機器又會動了。插頭也要拔掉。']
];
/* 誰來做：ok＝s 學生、t 老師 */
const WHO = [
  ['用毛刷清機器外面（已經拔插頭）', 's', '關機、拔掉插頭以後，學生可以用毛刷清外面。'],
  ['換線鋸機的鋸條', 't', '鋸條裝錯會斷掉飛出來，要老師換。'],
  ['砂帶塞住了，用清潔膠條清', 't', '機器要開著才能清，手離砂帶很近，由老師做。'],
  ['把工具擦乾，塗一點油', 's', '這個你剛剛已經學會了。'],
  ['打開機器外殼，修裡面', 't', '裡面有電，拆錯會觸電，由老師處理。'],
  ['發現壞掉，掛停用牌', 's', '每個人都可以掛，掛好馬上告訴老師。']
];
const quiz = [
  ['鎚子的鎚頭會晃，要怎麼辦？', ['掛停用牌，交給老師', '輕輕敲就好', '用膠帶纏住'], '揮的時候鎚頭會飛出去。'],
  ['電烙鐵的電線破皮，看得到銅線，可以用嗎？', ['不可以，掛停用牌', '可以，不要碰到就好', '可以，包衛生紙'], '碰到會觸電。'],
  ['銼刀的木柄掉了，可以先用嗎？', ['不可以，交給老師裝好', '可以，小心一點', '可以，用布包著'], '尖尖的尾巴會刺進手掌。'],
  ['鐵碰到哪兩樣東西，就會生鏽？', ['水和空氣', '油和布', '木頭和紙'], '少了一樣，就不容易生鏽。'],
  ['鋼尺用完，要照什麼順序保養？', ['刷灰塵、擦乾、塗薄薄的油', '塗油、沖水、收起來', '沖水、直接收起來'], '要先乾淨、先乾，油才有用。'],
  ['防鏽油要塗多少？', ['薄薄一層', '越厚越好', '滴到桌上都是'], '太多會黏灰塵，手也會滑。'],
  ['鉗子很難打開，要在哪裡滴一滴油？', ['中間的轉軸', '握把', '夾東西的嘴巴'], '握把有油會滑，轉軸有油才好轉。'],
  ['鋸子的鋸齒要怎麼清？', ['用毛刷刷', '用手指抹', '用嘴巴吹'], '鋸齒很利，不可以用手。'],
  ['鋸子要怎麼收？', ['掛起來或套好', '丟在工具箱底下', '泡在水裡'], '鋸齒才不會撞鈍，也不會割到人。'],
  ['銼刀的齒縫塞住了，用什麼清？', ['銼刀刷', '防鏽油', '鎚子'], '短短的鋼絲可以進到齒縫裡。'],
  ['用銼刀刷，要往哪個方向刷？', ['順著斜斜的齒', '橫橫的', '隨便刷'], '順著齒，刷毛才進得去。'],
  ['下面哪一種工具不可以上油？', ['銼刀', '鋼尺', '鉗子的轉軸'], '銼刀有油會打滑，也更容易塞住。'],
  ['銼刀為什麼要分開放？', ['互相碰到，齒會撞壞', '會黏在一起', '顏色會混在一起'], '銼刀的齒很硬，也很脆。'],
  ['銼以前先塗粉筆，有什麼用？', ['碎屑比較不會卡住', '銼刀會變長', '比較香'], '粉筆灰先住進齒縫裡。'],
  ['機器上的木屑，要怎麼清？', ['關機、拔插頭，再用毛刷', '用嘴巴用力吹', '一邊開機一邊用手撥'], '先確定不會突然動起來。'],
  ['砂帶機的砂帶塞住了，誰來清？', ['老師', '同學', '自己'], '要開著機器清，所以由老師做。'],
  ['3D 列印機的底板，要怎麼拿？', ['拿旁邊，不摸中間', '用手掌壓中間', '用舌頭舔一下'], '手油會讓東西黏不住。']
];
/* 阿Z 的示範：[這一步的標題, 說明和小技巧]，一步一頁，動作跟著這一頁演 */
const DEMO = {
  nip: [
    ['刷掉灰塵', '鉗子的縫也會卡灰塵。先打開，再用毛刷刷轉軸的地方。'],
    ['在轉軸滴一滴油', '油滴在中間的轉軸，不是握把。握把有油，手會滑。'],
    ['開開關關幾次', '開關五、六次，油就會流進縫裡。變得好開，就是流進去了。'],
    ['擦掉多的油', '用乾布把外面擦一擦，只留薄薄一層。沾過油的布，交給老師收，不要揉成一團亂丟。']
  ],
  file: [
    ['換另外一面', '銼刀兩面都有齒，翻過來也要看。這一面的齒也是斜的，先看清楚方向。'],
    ['順著齒，把它刷乾淨', '一小段一小段刷，從前面刷到後面。對著光看，齒縫裡沒有亮亮的碎屑，就是乾淨了。'],
    ['塗上粉筆', '用粉筆在齒上輕輕塗一層。下次銼鋁管，碎屑就比較不會卡住，也比較好刷。'],
    ['一格一格分開放', '銼刀的齒很硬、很脆，互相碰到會缺角。所以一支放一格，不要疊在一起。']
  ],
};

/* ---------- 共用的小工具 ---------- */
const m = makeTools(), A = m.all, D = [.12, 1, .85]; let knob = null, grab = null, anims = [], zoom = null, sim = null;
const at = (x, y, z, w, h, d = D) => look(V(x, TY + y, z), w, h, d), anim = (sec, f, done) => anims.push({ t: 0, sec, f, done }), ease = k => k * k * (3 - 2 * k);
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


/* 阿Z 一步一步示範：按一下，出現這一步的說明，同時演這一步；演完才能按下一步。plays[i](演完時呼叫) */
function demo(z, steps, text, plays, next) {
  let i = -1, busy = false; zoom = z; say('c', 'happy', text, 'good');
  const b = btn('開始示範', () => { if (busy) return; if (i == steps.length - 1) { zoom = null; ctrl(); return next(); } i++; busy = true; z.tip(steps[i][1], `第 ${i + 1} 步／共 ${steps.length} 步：${steps[i][0]}`); draw(); plays[i](() => { busy = false; draw(); }); });
  const draw = () => { b.textContent = i < 0 ? '開始示範' : busy ? '看阿Z 做' : i == steps.length - 1 ? '看完了，繼續' : '下一步'; b.disabled = busy; }; b.className = 'go'; go(); ctrl(z.el, b); draw();
}


const bar = (t, id) => el('div', { className: 'meter' }, t, el('div', {}, el('i', { id })));
/* 阿Z 的手把工具帶過來、帶走 */
const fly = (o, p, yaw, pitch, done, sec = .6) => { o.fist.visible = true; anim(sec, k => m.point(o, p, yaw, pitch, 0, .9 * (1 - ease(k))), done); }, away = (o, p, yaw, pitch, done, sec = .5) => anim(sec, k => m.point(o, p, yaw, pitch, 0, .9 * ease(k)), () => { o.visible = false; o.fist.visible = false; done?.(); });
const OL = [1.0, .55];                                 // 油瓶的方向：往右、斜斜拿

/* ---------- 健檢 ---------- */
function check() {
  put('back'); m.clear(); m.show('ham', 'nip', 'file', 'iron', 'stand', 'rule', 'bin'); m.S.cord = [[1.75, 1.42], [1.2, 1.22], [.55, 1.42], [.15, 1.38]]; m.S.wound = true; m.lay(m.bin, 0, TY, -1.12); m.lay(m.ham, -2.5, TY + .12, -.35, .1, 0, -Math.PI / 2); m.ham.scale.setScalar(.72); m.lay(m.nip, -1.4, TY + .1, .1, .05, 0, Math.PI / 2); m.lay(m.file, -.62, TY, .32, 0); m.file.scale.setScalar(.68); m.handle(false); m.fillFile({ c: .6 }); m.ironRest(1.95, -.35); m.lay(m.rule, .85, TY, .33, Math.PI / 2 - .05); m.rule.scale.setScalar(.4); m.fillRule({ d: .3, w: .3 });
  const ALL = () => at(0, .25, .1, 6.2, 3.4, [0, 1, .75]); ALL();
  say('a', 'normal', '工具箱好久沒有整理了！先幫工具做健康檢查：哪些還能用，哪些要停用？');
  const list = [
    { k: 'ham', n: '鎚子', ok: false, cam: () => at(-2.4, .2, .3, 2.5, 2.2, [.1, 1, .6]), play: k => m.loose(Math.sin(k * Math.PI * 6) * (1 - k * .3)), ask: '小零拿起鎚子搖一搖，鎚頭會晃。可以用嗎？', yes: '鎚頭鬆了！用力一揮，鎚頭會飛出去打到人。', no: '對！鎚頭鬆了，用力一揮就會飛出去。' , card: 'inertia' },
    { k: 'nip', n: '鉗子', ok: true, cam: () => at(-1.4, .15, .8, 2, 1.8, [0, 1, .55]), play: k => m.open(Math.sin(k * Math.PI * 2) ** 2 * .2), ask: '鉗子開開看，很順。嘴巴沒有缺角，握把的套子也沒破。可以用嗎？', yes: '對！沒有壞，可以用。等一下再幫它滴一點油。', no: '它沒有壞喔。看一看、開一開，都很正常，可以用。' },
    { k: 'file', n: '銼刀', ok: false, cam: () => at(-.6, .1, .6, 2, 2.2, [.1, 1, .6]), play: k => { m.file.rotation.y = Math.sin(k * Math.PI * 2) * .12; }, ask: '銼刀的後面尖尖的，木柄不見了。可以用嗎？', yes: '沒有木柄，用力推的時候，尖尖的尾巴會刺進手掌！', no: '對！沒有木柄，尖尖的尾巴會刺進手掌。老師會裝好。' },
    { k: 'rule', n: '鋼尺', ok: true, cam: () => at(.85, .05, .33, 1.6, 2, [.1, 1, .4]), play: () => { }, ask: '鋼尺是直的，數字也看得清楚，只是濕濕的、有灰塵。可以用嗎？', yes: '對！它沒有壞，只是髒了。等一下就來擦乾淨。', no: '它沒有壞喔，只是髒了。擦乾淨、塗一點油，就可以繼續用。' },
    { k: 'iron', n: '電烙鐵', ok: false, cam: () => at(1.1, .1, 1.05, 2.6, 1.8, [.1, 1, .5]), play: () => { }, ask: '從頭到尾看一遍電線。咦，中間有一段看得到銅線！可以用嗎？', yes: '電線破皮了！手碰到銅線會觸電。', no: '對！電線破皮，碰到會觸電。插頭也不可以插上去。' }
  ];
  const TAG = { ham: [-2.5, .95, .12, .34], file: [-.62, .35, -.08, .07], iron: [1.35, .82, .1, .1] }; let i = 0;
  const one = () => {
    if (i == list.length) return end(); const q = list[i]; go(); clearPins(); q.cam(); say(i % 2 ? 'c' : 'a', 'focus', `第 ${i + 1} 樣，${q.n}：${q.ask}`); anim(1.6, k => q.play(k));
    ctrl(opts([...KEEP(q.ok).map(([t, r]) => btn(t, () => { if (!r) return bad(q.ok ? q.no : q.yes); ctrl(...(q.card ? [why(q.card)] : [])); good('c', q.ok ? q.yes : q.no); if (!q.ok) { const o = A['tag_' + q.k], [x, z, r2, y] = TAG[q.k]; o.visible = true; anim(.5, k => m.lay(o, x, TY + y + (1 - ease(k)) * .9, z, r2)); beep(520, .1); } i++; go(i < list.length ? `下一樣：${list[i].n}` : '五樣都看完了', one); })), btn('再看一次', () => anim(1.6, k => q.play(k)))]));
  };
  const end = () => { go(); ALL(); say('a', 'normal', '鎚子、銼刀、電烙鐵都掛上停用牌了。接下來要怎麼辦？'); ask(BADTOOL, () => { const P = [['ham', -.55, -1.0, 1.4], ['file', 0, -1.05, 1.57], ['iron', .5, -.9, 1.5]], from = P.map(([k]) => ({ p: m[k].position.clone(), r: m[k].rotation.y, t: A['tag_' + k].position.clone() })); m.S.cord = null; m.S.wound = false; m.S.noCord = true; A.stand.visible = false; anim(1.6, k => P.forEach(([n, x, z, r], j) => { const q = ease(k), h = Math.sin(k * Math.PI) * 1.0, o = m[n]; o.scale.setScalar(lerp(n == 'file' ? .68 : n == 'ham' ? .72 : 1, n == 'ham' ? .4 : .48, q)); o.position.set(lerp(from[j].p.x, x - .5, q), lerp(from[j].p.y, TY + .12 + j * .02, q) + h, lerp(from[j].p.z, z + (j - 1) * .22, q)); o.rotation.y = lerp(from[j].r, r, q); A['tag_' + n].position.set(lerp(from[j].t.x, x, q), lerp(from[j].t.y, TY + .44, q) + h, lerp(from[j].t.z, -.9, q)); A['tag_' + n].scale.setScalar(lerp(1, .8, q)); }), () => finish(2, 'a', '壞掉的交給老師了。健檢記三件事：看一圈、搖一搖、壞了就掛停用牌。')); }); };
  study('check', '開始檢查', one);
}

/* ---------- 防鏽 ---------- */
const X = u => (u - .5) * m.RL, RZ = .1, SURF = TY + .035;
function rusting() {
  put('back'); m.clear(); m.show('rule', 'brush', 'cloth', 'oil', 'chest'); m.lay(m.chest, 0, TY, -1.15); m.lay(m.rule, 0, TY, RZ); m.fillRule({ d: .75, w: .6 }); m.rest.brush(-2.5, .75, .1); m.rest.cloth(-1.4, 1.1, .2); m.rest.oil(2.5, -.2); const ALL = () => at(0, .3, .1, 6, 3, [0, 1, .8]), WORK = () => at(.1, .15, .35, 4.9, 2.5, [.05, 1, .75]); ALL();
  say('c', 'normal', '鋼尺濕濕的，又有灰塵。放著不管，明天就會開始生鏽。先看看鐵為什麼會生鏽。'); study('rust', '換我來保養', () => wipe('brush'));
  const MODE = {
    brush: { t: '第一步，用毛刷把灰塵刷掉。從左邊刷到右邊。', id: 'm1', bar: '刷乾淨了多少', tip: '在畫面上左右滑，或按住下面的按鈕。', f: s => { s.d = Math.max(0, s.d - .2); }, v: () => 1 - m.avg('d') / .75, done: '灰塵刷掉了！可是尺上還有水珠。', next: () => wipe('dry'), go: '換乾布擦' },
    dry: { t: '第二步，用乾布把水擦乾。每一段都要擦到。', id: 'm1', bar: '擦乾了多少', tip: '左右滑動乾布，每一段都要擦到。', f: s => { s.w = Math.max(0, s.w - .16); }, v: () => 1 - m.avg('w') / .6, done: '擦乾了，亮亮的！這樣就可以收了嗎？', next: oil, go: '想一想' },
    oil: { t: '第三步，用布把油擦開，擦成薄薄一層。', id: 'm1', bar: '塗到油的地方', tip: '左右滑動，把油帶到每一段。', f: s => { s.o = Math.min(1, s.o + .14); }, v: () => m.avg('o'), done: '薄薄一層，亮亮的，不會滴下來，剛剛好！', next: store, go: '收起來' }
  };
  function wipe(k) {
    const q = MODE[k], tool = k == 'brush' ? m.brush : m.cloth, z = zoom = lens('metal'); let u = .12, lift = 0, over = false; WORK(); m.rest.brush(-2.5, .75, .1); m.rest.cloth(-1.4, 1.1, .2); tool.fist.visible = true; go(); say('a', 'focus', q.t); z.write(k == 'oil' ? '油擦過的地方，水珠就會滑走。' : k == 'dry' ? '水珠不見了，鐵就不會生鏽。' : '灰塵會吸住水氣，所以要先刷掉。');
    const place = () => { if (k == 'brush') m.lay(m.brush, X(u), SURF, RZ, .35 + Math.sin(u * 30) * .06); else m.lay(m.cloth, X(u), SURF, RZ, Math.sin(u * 24) * .1); }, upd = () => { z.set({ dust: m.avg('d'), water: m.avg('w'), oil: m.avg('o') }); fill('m1', q.v()); }; place();
    drag(d => { if (over) return; const u0 = u; u = clamp(u + clamp(d, -.3, .3) / m.RL, .03, .97); const mv = Math.abs(u - u0); if (mv < .0005) return; place(); m.wipe(u, q.f, .085); if (k == 'brush' && Math.random() < .5 && m.avg('d') > .05) m.spit(X(u) + Math.sign(d) * .2, SURF + .03, RZ, 0, 1, Math.sign(d) * .5); upd();
      if (q.v() > .94) { over = true; m.fillRule(k == 'brush' ? { w: .6 } : k == 'dry' ? {} : { o: 1 }); upd(); drop(); zoom = null; ctrl(z.el); tool.fist.visible = false; m.rest.brush(-2.5, .75, .1); m.rest.cloth(-1.4, 1.1, .2); good('c', q.done); go(q.go, q.next); } }, [['← 往左', 'ArrowLeft', -.16], ['往右 →', 'ArrowRight', .16]], q.tip, [z.el, bar(q.bar, 'm1')], 'x'); upd();
  }
  function oil() {
    go(); WORK(); say('a', 'normal', '尺乾淨了。要不要塗防鏽油？塗多少？'); ask(OILS, () => { ctrl(); const P = V(-.9, SURF + .5, RZ); fly(m.oil, P, ...OL, () => { let n = 0; const one = () => { A.drop.visible = true; const x = -.9; anim(.45, k => A.drop.position.set(x, SURF + .48 - k * k * .46, RZ), () => { A.drop.visible = false; beep(600, .06); m.wipe((x + m.RL / 2) / m.RL, s => { s.o = Math.min(1, s.o + .5); }, .03); if (++n < 2) return one(); away(m.oil, P, ...OL, () => { m.oil.visible = true; m.rest.oil(2.5, -.2); wipe('oil'); }); }); }; one(); }); });
  }
  function store() { go(); ALL(); say('a', 'normal', '鋼尺保養好了。要收在哪裡？'); ask(STORE, () => { anim(1.2, k => { const q = ease(k); m.rule.position.set(0, TY + Math.sin(k * Math.PI) * 1.1 + q * .2, lerp(RZ, -1.15, q)); m.rule.scale.setScalar(1 - q * .52); }); ctrl(why('rust', 'film')); go('接著保養鉗子', plier); }); }
  function plier() {
    go(); const z = lens('joint'), N = () => { m.lay(m.nip, 0, TY + .1, -.35, 0, 0, Math.PI / 2); }; m.rule.visible = false; m.nip.visible = true; N(); m.open(.05); m.dirt(1); z.set({ dirt: 1, oil: 0, a: .05 }); const C = V(0, TY + .24, .05); at(.1, .25, .3, 3.2, 2.2, [.05, 1, .8]); m.rest.brush(-2.5, .75, .1); m.rest.cloth(-1.6, .7, .2);
    demo(z, DEMO.nip, '剛剛都是你做的，這次換我。鉗子有轉軸，多了一個小步驟。', [
      done => { anim(.4, k => { m.open(.05 + k * .15); z.set({ a: .05 + k * .15 }); }, () => { const P = C.clone().setY(TY + .2); m.brush.fist.visible = true; anim(2.4, k => { const q = Math.min(1, k * 5), w = Math.sin(k * 34) * .12; m.lay(m.brush, P.x + w, P.y + (1 - ease(q)) * .8, P.z, .5); if (k > .2) { m.dirt(1.25 - k * 1.3); z.set({ dirt: Math.max(0, 1.25 - k * 1.3) }); if (Math.random() < .2) m.spit(.15, TY + .22, .1, 0, 1, .4); } }, () => { m.dirt(0); z.set({ dirt: 0 }); m.rest.brush(-2.5, .75, .1); done(); }); }); },
      done => { const P = V(0, TY + .62, .05); fly(m.oil, P, ...OL, () => { A.drop.visible = true; anim(.6, k => { A.drop.position.set(0, TY + .6 - k * k * .4, .05); z.set({ drop: k }); }, () => { A.drop.visible = false; beep(600, .06); z.set({ drop: null, oil: .3 }); away(m.oil, P, ...OL, () => { m.oil.visible = true; m.rest.oil(2.5, -.2); done(); }); }); }); },
      done => anim(3, k => { const a = .1 + Math.sin(k * Math.PI * 10) * .1; m.open(a); z.set({ a, oil: .3 + k * .7 }); }, done),
      done => { m.cloth.fist.visible = true; anim(2.4, k => { const q = Math.min(1, k * 5); m.lay(m.cloth, Math.sin(k * 20) * .12, TY + .22 + (1 - ease(q)) * .8, .0, .2); z.set({ cloth: k > .2, a: lerp(.1, .02, k) }); m.open(.1 * (1 - k)); }, () => { z.set({ cloth: 0 }); m.rest.cloth(-1.6, .7, .2); done(); }); }
    ], saw);
  }
  function saw() { go(); ALL(); anim(1, k => { const q = ease(k); m.nip.position.set(0, TY + .1 + Math.sin(k * Math.PI) * .9 + q * .12, lerp(-.35, -1.35, q)); m.nip.scale.setScalar(1 - q * .4); m.nip.rotation.y = q * 1.5; }); say('a', 'normal', '最後考考你：鋸子也會生鏽，可是它有鋸齒。要怎麼清、怎麼收？'); ask(SAWQ, () => { finish(3, 'a', '鋼尺和鉗子都亮晶晶！防鏽記三件事：刷乾淨、擦乾、塗薄薄一層油。'); ctrl(why('friction')); }); }
}

/* ---------- 清銼刀 ---------- */
const FZ = .0, ANG = Math.atan(.5 * m.FW / m.FW), FT = TY + .085, FV = u => FZ + (u - .5) * m.FL;
function filing() {
  put('back'); m.clear(); m.show('file', 'card', 'chalk', 'rack'); m.lay(m.file, -.1, TY, FZ); m.fillFile({ c: .9 }); m.rest.card(1.9, -.1, .1); m.rest.chalk(1.5, -1.1, .9); m.lay(m.rack, -2.0, TY, -.35); m.rack.scale.setScalar(.72); const ALL = () => at(0, .25, .3, 5.8, 3.4, [0, 1, .75]), WORK = () => at(.1, .1, .1, 2.5, 2.9, [.05, 1, .45]); ALL();
  say('a', 'normal', '這支銼刀磨過鋁管，怎麼推都滑滑的，磨不動。放大看看怎麼了。'); study('card', '換我來清', () => { WORK(); say('c', 'normal', '看清楚，這支銼刀的齒往右上方斜。銼刀刷要怎麼刷？'); ask(DIR, () => work()); });
  const put2 = (u, w, h = 0) => m.lay(m.card, -.1 + w * Math.cos(ANG), FT + h, FV(u) - w * Math.sin(ANG), .62);
  function work() {
    const z = zoom = lens('teeth'); let u = .06, ph = 0, over = false; WORK(); m.file.fist.visible = m.card.fist.visible = true; go(); say('a', 'focus', '左手握木柄，右手拿銼刀刷。順著斜斜的齒，從前面慢慢刷到後面。'); z.write('碎屑從齒縫裡掉出來了。看到亮亮的就再刷一次。'); const upd = () => { z.set({ c: m.favg('c') / .9, go: 1 }); fill('m1', 1 - m.favg('c') / .9); }; put2(u, 0);
    drag(d => { if (over) return; const mv = Math.min(.25, Math.abs(d)); u = clamp(u + clamp(d, -.25, .25) / m.FL, .03, .97); ph += mv * 16; put2(u, Math.sin(ph) * .12); m.comb(u, s => { s.c = Math.max(0, s.c - mv * 1.9); }, .13); if (Math.random() < .5 && m.favg('c') > .05) m.spit(.15, FT + .03, FV(u), 1, 1, .4); upd();
      if (m.favg('c') < .05) { over = true; m.fillFile({}); upd(); drop(); zoom = null; m.card.fist.visible = m.file.fist.visible = false; m.rest.card(1.9, -.1, .1); ctrl(z.el, why('clog')); good('a', '齒縫乾淨了，又看得到一條一條的齒！'); go('翻到另外一面', back); } }, [['↑ 往前', 'ArrowUp', -.1], ['↓ 往後', 'ArrowDown', .1]], '在畫面上前後滑，或按住下面的按鈕。', [z.el, bar('刷乾淨了多少', 'm1')]); upd();
  }
  function back() {
    go(); WORK(); const z = lens('teeth'); z.set({ c: 0, go: 0 }); m.file.fist.visible = false;
    demo(z, DEMO.file, '你那一面刷得很乾淨！另外一面換我，順便教你兩個小技巧。', [
      done => { anim(.5, k => m.flip(k), () => { m.fillFile({ c: .8 }); z.set({ c: .9 }); anim(.5, k => m.flip(1 - k), done); }); },
      done => { m.card.fist.visible = m.file.fist.visible = true; anim(.5, k => put2(.06, 0, .7 * (1 - ease(k))), () => anim(4, k => { const u = lerp(.04, .96, k); put2(u, Math.sin(k * 70) * .12); m.comb(u, s => { s.c = Math.max(0, s.c - .1); }, .07); z.set({ c: m.favg('c'), go: 1 }); if (Math.random() < .2) m.spit(.15, FT + .03, FV(u), 1, 1, .4); }, () => { m.fillFile({}); z.set({ c: 0, go: 0 }); m.card.fist.visible = false; m.rest.card(1.9, -.1, .1); done(); })); },
      done => { m.chalk.fist.visible = true; const P = V(0, 0, 0); anim(3, k => { const q = Math.min(1, k * 7), u = lerp(.05, .95, k); P.set(-.1 + Math.sin(k * 50) * .13, FT + .02, FV(u)); m.point(m.chalk, P, .95, .62, 0, .8 * (1 - ease(q))); m.comb(u, s => { s.k = Math.min(.8, s.k + .2); }, .07); z.set({ chalk: Math.min(1, k * 1.5) }); }, () => { m.rest.chalk(1.5, -1.1, .9); done(); }); },
      done => { m.file.fist.visible = false; ALL(); const p = m.file.position.clone(); anim(1.3, k => { const q = ease(k); m.file.position.set(lerp(p.x, -2.0, q), TY + Math.sin(k * Math.PI) * .9 + q * .1, lerp(p.z, -.42, q)); m.file.scale.setScalar(lerp(1, .5, q)); }, done); }
    ], last);
  }
  function last() { go(); ALL(); say('a', 'normal', '鋼尺塗了防鏽油。那銼刀呢？'); ask(FOIL, () => finish(4, 'c', '銼刀又變利了！清銼刀記三件事：順著齒刷、不上油、一支一支分開放。')); }
}

/* ---------- 機器 ---------- */
function machines() {
  put('back'); m.clear(); m.show('brush', 'cloth', 'chest'); m.lay(m.chest, 0, TY, -.8); m.rest.brush(-1.9, .1, .1); m.rest.cloth(1.7, .4, .15); const ALL = () => at(0, .35, 0, 6, 3.5, [0, .85, 1]); go(); ALL();
  say('a', 'normal', '小工具都保養好了。教室裡的鑽床、線鋸機、砂帶機也有木屑，清它們以前，要先做什麼？');
  ask(OFFQ, () => go('看看大機器怎麼保養', () => { go(); study('machine', '誰來做？', who); }));
  function who() {
    go(); ALL(); say('c', 'normal', '有些事學生可以做，有些要老師做。每一項點一下，換成對的人。'); const a = WHO.map(() => 0), N = ['還沒選', '學生可以做', '請老師做'], K = ['', 's', 't'];
    const draw = () => { ctrl(opts(WHO.map(([t], i) => btn(t, () => { a[i] = a[i] % 2 + 1; beep(a[i] == 1 ? 660 : 440, .08); draw(); }, N[a[i]], a[i] > 0)))); go('選好了', () => { const i = WHO.findIndex((q, j) => K[a[j]] != q[1]); if (i >= 0) return bad(a[i] ? `「${WHO[i][0]}」再想想：${WHO[i][2]}` : '還有沒選到的，每一項都要點。'); final(); }, a.includes(0)); }; draw();
  }
  function final() {
    go(); ctrl(); m.show('chest', 'rule', 'nip', 'file', 'rocket'); m.lay(m.chest, 0, TY, -.5); m.chest.scale.setScalar(1.25); m.fillRule({ o: 1 }); m.fillFile({}); m.handle(true); m.stick(.05, TY + .95, -.76); m.rule.scale.setScalar(.38); m.lay(m.nip, -.7, TY + .55, -.45, 0, -1.35, 0); m.nip.scale.setScalar(.7); m.lay(m.file, .72, TY + .5, -.4, 0, -1.3); m.file.scale.setScalar(.55); at(0, .75, 0, 4.8, 3.2, [.1, .35, 1]);
    anim(1.5, k => { m.glow(ease(k)); m.lay(m.rocket, 1.9, TY + .08 + Math.sin(k * Math.PI) * .6, .1, k * Math.PI * 2); }, () => finish(5, 'a', '工具箱煥然一新！記三件事：先斷電、用毛刷、不確定就問老師。電烙鐵和手電鑽的保養，在電路工具和手電鑽任務裡。'));
  }
}

/* ---------- 每一格畫面 ---------- */
function tick(dt, clock) {
  for (const a of [...anims]) { if (!anims.includes(a)) continue; a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1) { anims = anims.filter(q => q != a); a.done?.(); } }
  if (knob) for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 1) { const y = g.axes[knob.axis == 'x' ? 0 : 1]; if (Math.abs(y) > .12) knob?.move(y * dt * 1.2); }
  if (sim) sim(dt); if (zoom) zoom.step(dt);
}
function reset() { anims = []; drop(); zoom = sim = null; m.rest0(); }

run({
  name: NAME, model: '手工具和教室機器的保養', key: 'zzz-care-2', scale: 1, machine: m, stages, parts, wear, self, quiz, afterWear: tie, play: [check, rusting, filing, machines], tick, reset, hum: r => 90,
  hello: '我的工具箱好久沒有整理了，有的髒髒的，有的壞掉了。陪我一起，讓工具恢復健康！',
  metAll: '都認識了！這些就是照顧工具的好幫手。下一關先把自己穿戴好。',
  onPart: () => { },
  front: [V(-.1, 1.25, -.5), 7.6, 4, [0, .55, 1]], launch: [V(0, 1.6, -1.2), 5.8, 4.4, [0, .3, 1]], whole: [V(-.1, 1.2, 0), 7.2, 3.6, [0, .8, 1]],
  test: { get knob() { return knob; }, get anims() { return anims; }, get sim() { return sim; }, m }
});
