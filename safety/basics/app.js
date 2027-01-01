// 防護與應變任務：題目文字和操作關卡。共用的部分在 core.js，模型在 gear.js。
import { $, V, clamp, lerp, el, T, chars, look, ctl, act, build, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, later, finish, beep, crack, run, reduce } from './core.js';
import { makeGear, TY, FX } from './gear.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '防護與應變', stages = ['認識', '穿戴', '手套', '口罩耳罩', '滅火', '受傷', '小考'];
const parts = [
  ['goggles', '護目鏡', '木屑、碎片和焊錫都會飛。只要開始動手，就要戴上。旁邊的人也要戴。', [2, 1.5], [.2, .5, 1]],
  ['mask', '防塵口罩', '磨木頭有粉塵，焊接會冒煙，吸進去都傷身體。口罩要蓋住鼻子和嘴巴。', [2, 1.5], [.2, .6, 1]],
  ['muffs', '耳罩', '很吵的機器會傷耳朵，而且聽力壞了不會好。耳罩要把整個耳朵包住。', [2, 1.8], [.2, .4, 1]],
  ['apron', '工作服或圍裙', '擋住木屑和膠，也把衣服收好。帶子綁在背後。', [2, 2.9], [.25, .12, 1]],
  ['gloves', '耐熱手套', '拿很燙的東西才戴。手套有很多種，有些工作戴了反而更危險。', [2.2, 1.7], [0, 1, .7]],
  ['kit', '急救箱', '裡面有紗布和膠布。先記住它放在教室的哪裡。', [2.2, 1.7], [.1, .4, 1]],
  ['ext', '滅火器', '火還很小的時候用。拉開插梢才壓得動。壓力錶的針要在綠色那一格。', [2, 2.4], [.1, .25, 1]],
  ['power', '電源總開關', '一關掉，整間教室的機器都會停。有人觸電的時候，先關這個。', [2, 1.9], [.1, .3, 1]]
];
const wear = {
  apron: ['工作服或圍裙', '木屑和熱膠會掉在衣服上。工作服或圍裙要先穿好。', true],
  goggles: ['護目鏡', '你不動手，旁邊的人也在動手。護目鏡進教室就要準備好。', true],
  gloves: ['棉手套', '還不知道要做什麼工作，先不要戴手套。手套碰到會轉的機器，會把手捲進去。', false],
  cape: ['披風', '寬鬆的東西會勾到工具，也會被機器捲進去。披風、外套、圍巾都要先脫掉。', false],
  card: ['識別證和吊牌', '低頭的時候，吊繩會垂到機器上。先拿下來放好。', false]
};
const self = ['我知道滅火器放在哪裡', '我知道急救箱放在哪裡', '我知道總開關和出口在哪裡', '長頭髮綁好，袖口收好', '穿包住腳趾的鞋子'];
const HANDS = [['bare', '不戴手套'], ['work', '棉紗工作手套'], ['heat', '耐熱手套']];
/* 每一件工作：正確的手，和三種手的說明 */
const JOBS = [
  { id: 'drill', name: '用鑽床鑽洞', ask: '我要用鑽床鑽洞，木板已經夾好了。手上要戴什麼？', ok: 'bare', why: { bare: '對！會轉的機器，手套會被捲進去，所以不戴。木板用夾具夾，手也不用靠近。', work: '手套被鑽頭捲走了！真的鑽床會把整隻手一起拉進去。', heat: '手套被鑽頭捲走了！越厚的手套，越容易勾到。' } },
  { id: 'hot', name: '拿剛加熱的壓克力', ask: '壓克力剛用加熱器烤軟，我要把它拿起來。手上要戴什麼？', ok: 'heat', why: { heat: '對！很燙的東西要戴耐熱手套。拿的時候也不要碰到紅紅的加熱線。', bare: '好燙！剛烤軟的壓克力看起來沒有變，其實會燙傷手。', work: '棉紗手套擋不住熱，一下子就燙到手了。要用耐熱手套。' } },
  { id: 'sheet', name: '搬有毛邊的鐵片', ask: '這塊鐵片剛剪好，邊邊都是尖尖的毛邊。我要把它搬到另一張桌子。手上要戴什麼？', ok: 'work', why: { work: '對！機器沒有在轉，搬很利的東西就戴工作手套。', bare: '毛邊像刀子一樣，直接抓會割傷手。', heat: '耐熱手套太厚，抓不穩，鐵片掉下去會砸到腳。用工作手套就好。' } },
  { id: 'sander', name: '用砂盤磨木頭', ask: '這塊木頭有點刺手，我要用砂盤把它磨平。手上要戴什麼？', ok: 'bare', why: { bare: '對！砂盤也會轉，所以不戴手套。木頭會刺手，就先用砂紙把刺磨掉。', work: '手套被砂盤捲走了！木頭刺手，也不可以戴手套用機器。', heat: '手套被砂盤捲走了！機器在轉，什麼手套都不可以戴。' } }
];
const LEAVE = [
  ['戴著手套去開鑽床，比較快', '', '忘記脫手套最危險！要用機器以前，先看看自己的手。'],
  ['把手套脫下來，放好，再去用鑽床', 'ok', '對！換工作的時候，手套也要跟著換。'],
  ['只脫一隻', '', '一隻也會被捲進去。要用會轉的機器，兩隻都脫掉。']
];
/* 三件工作要戴的東西（true 要戴、false 不用戴；remind 是忘記戴時的提醒，不算犯錯）：goggles 護目鏡、mask 口罩、ears 耳罩；noise 是多吵 */
const GEAR = [['goggles', '護目鏡'], ['mask', '防塵口罩'], ['ears', '耳罩']];
const WORK = [
  { id: 'block', noise: .22, hear: '平常講話就聽得到', ask: '第 1 件工作：我要用砂紙，自己用手磨木板。', need: { goggles: true, mask: true, ears: false }, why: { goggles: '磨下來的木屑會飛進眼睛，要戴護目鏡。', mask: '看，木屑粉飄起來了！要戴防塵口罩。', ears: '這個工作很安靜。戴了耳罩，反而聽不到別人提醒你。' }, good: '對！安靜，可是有粉塵，所以戴護目鏡和口罩。' },
  { id: 'sander', noise: .92, hear: '旁邊的人要大聲喊才聽得到', ask: '第 2 件工作：我站在很吵的砂盤機旁邊磨木頭。', need: { goggles: true, mask: true, ears: true }, why: { goggles: '機器磨下來的顆粒飛得更快，要戴護目鏡。', mask: '機器磨出來的粉塵更多，要戴防塵口罩。', ears: '隔一隻手臂的距離，還要大聲喊才聽得到，就是太吵了。要戴耳罩。' }, good: '對！又有粉塵又吵，三樣都要戴。站在旁邊看的人也一樣。' },
  { id: 'solder', noise: .16, hear: '平常講話就聽得到', ask: '第 3 件工作：我要用電烙鐵焊電路板。', need: { goggles: true, mask: true, ears: false }, remind: { mask: '提醒你，口罩也要戴！焊接會冒煙，戴口罩可以少吸一點煙的微粒。' }, why: { goggles: '焊錫會噴，要戴護目鏡。', ears: '焊接很安靜，不用戴耳罩。' }, good: '對！焊錫會噴，要戴護目鏡；會冒煙，要戴口罩。可是口罩擋不住煙裡的氣體，不能只靠它。' }
];
const SMOKE = [
  ['戴了防塵口罩，煙就不用管', '', '防塵口罩擋得住木屑粉，擋不住焊煙裡的氣體。戴著口罩，也要把煙帶走。'],
  ['打開窗戶和風扇，把煙帶離臉', 'ok', '對！口罩戴著，也要這樣做。教室有吸煙機，就先用吸煙機。頭也不要伸到煙的上面。'],
  ['靠近一點，用嘴把煙吹走', '', '臉靠得更近，會吸進更多煙。頭要離煙遠一點。']
];
const FIT = [
  ['拉到下巴，要說話比較方便', '', '鼻子和嘴巴都露出來了，跟沒戴一樣。'],
  ['蓋住嘴巴就好，鼻子露出來才能呼吸', '', '我們用鼻子呼吸，粉塵就從鼻子吸進去了。'],
  ['蓋住鼻子和嘴巴，再壓緊鼻子上的鐵條', 'ok', '對！旁邊沒有縫，粉塵才不會跑進去。']
];
const DEAF = [
  ['戴著耳罩就不用管別人', '', '有人叫你停，你會聽不到。先約好手勢，眼睛也要常常看旁邊。'],
  ['先和同學約好「停」的手勢', 'ok', '對！看到停的手勢，馬上關機器。關機以後再把耳罩拿下來說話。'],
  ['開著機器，把耳罩拉開聽', '', '手離開了工作，耳朵也沒有保護到。要先關機器，再拿下耳罩。']
];
const FIRST = [
  ['自己先偷偷把火弄熄', '', '火長大得很快。沒有人知道，就沒有人來幫你。'],
  ['大喊「失火了」，馬上告訴老師', 'ok', '對！先讓大家都知道。老師會決定要滅火，還是要離開。'],
  ['先收書包', '', '東西不重要，先告訴大家。']
];
const STAND = [
  ['火的另一邊，靠著牆', '', '火在你和出口的中間！火變大，你就出不去了。', 'far'],
  ['緊緊靠在火的旁邊，比較好瞄準', '', '太近了，火會燒到衣服。火花和紙片也會被吹到你身上。', 'near'],
  ['出口和火的中間，背後就是出口', 'ok', '對！滅不掉的時候，一轉身就可以離開。', 'safe']
];
const PULL = [
  ['用力壓下握把', '', '壓不動！插梢還卡在握把裡。'],
  ['拉開安全插梢', 'ok', '拉開了！插梢拿掉，握把才壓得下去。'],
  ['把瓶子倒過來搖一搖', '', '不用搖，火不會等你。先拉插梢。']
];
const AFTER = [
  ['火滅了，趕快去上課', '', '紙箱裡面可能還很燙，會再燒起來。'],
  ['用手翻開紙箱看看', '', '裡面還很燙，會燙傷，也可能又冒出火。'],
  ['在安全的地方看著，讓老師來確定', 'ok', '對！老師會澆水降溫，確定不會再燒起來。用過的滅火器也要告訴老師，才能換新的。']
];
const BIG = [
  ['再去找一支滅火器', '', '火已經比人高了，滅火器滅不掉。現在要離開。'],
  ['馬上從出口離開，關上門，打 119', 'ok', '對！關上門可以擋住火和煙。到外面集合，讓老師點名。'],
  ['躲到桌子底下', '', '躲桌子底下是地震的做法。失火要趕快離開。']
];
const CUT = [
  ['用乾淨的紗布直接壓住，請同學找老師', 'ok', '對！一直壓著，不要一直打開看。壓 5 到 10 分鐘，血才會慢慢停。'],
  ['用力甩一甩手，繼續做完', '', '血不會停，手會滑，工具也會弄髒。先停下來。'],
  ['自己偷偷去洗手間，不要讓老師知道', '', '受傷了一定要說。沒有人會因為你受傷罵你。']
];
const EYES = [
  ['用手揉一揉', '', '不可以揉！木屑會刮傷眼睛。'],
  ['請同學用鑷子夾出來', '', '鑷子很尖，會刺到眼睛。這要讓醫生來做。'],
  ['不要揉，用乾淨的水慢慢沖，告訴老師', 'ok', '對！讓水把木屑帶出來。沖不掉，或是東西刺在眼睛裡，就馬上去看醫生。']
];
const SHOCK = [
  ['趕快伸手把阿Z 拉開', '', '電會從阿Z 的身上傳到你身上！兩個人都會觸電。'],
  ['先關掉總開關，大聲叫老師', 'ok', '對！電斷了，才可以靠近阿Z。老師會打 119。'],
  ['潑水把電弄熄', '', '水會導電，會有更多人觸電。']
];
const quiz = [
  ['用鑽床的時候，手上要戴什麼？', ['什麼都不戴', '棉紗手套', '耐熱手套'], '會轉的機器會把手套捲進去。'],
  ['什麼時候要戴耐熱手套？', ['拿剛加熱的東西', '用砂盤磨木頭', '用鑽床鑽洞'], '手套要配工作，會轉的機器不可以戴。'],
  ['搬有毛邊的鐵片，要戴什麼？', ['工作手套', '不戴手套', '口罩'], '毛邊很利，會割傷手。這時候沒有機器在轉。'],
  ['怎麼知道聲音太吵，要戴耳罩？', ['隔一隻手臂，要大聲喊才聽得到', '機器是紅色的', '老師站得很遠'], '這樣的聲音會慢慢傷害耳朵。'],
  ['防塵口罩要怎麼戴？', ['蓋住鼻子和嘴巴，壓緊鐵條', '拉到下巴', '只蓋住嘴巴'], '有縫，粉塵就會跑進去。'],
  ['焊接的時候戴了防塵口罩，還要開窗、開風扇嗎？', ['要', '不用', '天氣熱才要'], '防塵口罩擋不住焊煙裡的氣體，要把煙帶離臉。'],
  ['你沒有動手，只是站在砂盤機旁邊看，要戴護目鏡嗎？', ['要', '不用', '老師在看才要'], '木屑會飛，旁邊的人也會被打到。'],
  ['看到失火，第一件事是什麼？', ['大喊，告訴老師', '收書包', '自己偷偷滅火'], '要先讓大家都知道。'],
  ['用滅火器以前，要站在哪裡？', ['背後就是出口', '火的另一邊', '緊緊靠著火'], '滅不掉的時候，才能馬上離開。'],
  ['用滅火器的順序是什麼？', ['拉、瞄、壓、掃', '壓、拉、掃、瞄', '搖、壓、拉、掃'], '拉插梢、瞄準底部、壓握把、左右掃。'],
  ['滅火器要對準火的哪裡？', ['最下面，東西燒起來的地方', '最上面的火焰', '冒煙的地方'], '只噴火焰，下面還會一直燒。'],
  ['插著電的機器起火，可以潑水嗎？', ['不可以', '可以', '水多一點就可以'], '水會導電，會讓人觸電。先斷電，再用乾粉滅火器。'],
  ['火已經比人還高，怎麼辦？', ['馬上離開，關上門', '再拿一支滅火器', '躲到桌子底下'], '滅火器只能滅很小的火。'],
  ['手指割傷流血，第一步做什麼？', ['用乾淨紗布壓住', '甩一甩', '先把作品做完'], '一直壓著，血才會停，也要告訴老師。'],
  ['木屑跑進眼睛，可以用手揉嗎？', ['不可以，要用水沖', '可以', '輕輕揉就好'], '一揉，木屑就會刮傷眼睛。'],
  ['燙傷以後，第一步是什麼？', ['用流動的冷水沖', '塗牙膏', '馬上包起來'], '沖、脫、泡、蓋、送，沖是第一步。'],
  ['同學觸電，手放不開。先做什麼？', ['關掉總開關', '伸手拉開同學', '潑水'], '電還沒斷，碰到同學，你也會觸電。']
];

/* ---------- 共用的小工具 ---------- */
const m = makeGear(), S = m.S, A = m.all; let anims = [], knob = null, grab = null, spray = null, zap = null;
const at = (x, y, z, w, h, d = [.12, .8, 1]) => look(V(x, y, z), w, h, d), anim = (sec, f, done) => anims.push({ t: 0, sec, f, done }), ease = k => k * k * (3 - 2 * k);
const ask = (list, next, show) => ctrl(opts(list.map(([t, ok, why, k]) => btn(t, () => { show?.(k); if (!ok) return bad(why); ctrl(); good('c', why); next(); })), true));
const meter = (t, id, cls = '') => el('div', { className: 'meter ' + cls }, t, el('div', {}, el('i', { id }))), fill = (id, v, hot) => { const e = $(id); if (e) { e.style.width = clamp(v, 0, 1) * 100 + '%'; e.className = hot ? 'hot' : ''; } };
/* 照順序做：need 是第幾步 */
function sequence(list, done) {
  let n = 0, busy = false; const total = list.length;
  const draw = () => ctrl(opts(list.map(q => btn(q.t, () => { if (busy || q.need < n) return; if (q.need != n) return bad(q.why); n++; busy = true; draw(); q.act(() => { busy = false; if (n == total) { ctrl(); done(); } }); }, q.need < n ? '做好了' : '', q.need < n)))); draw();
}
const suit = (w, o) => { act[w].look = { card: false, tag: false, head: 'goggles', apron: true, skill: false, match: false, help: false, ...o }; build(w); };
const place = (w, x, z, ry) => Object.assign(act[w], { x, z, ry });

/* ---------- 手套：四件工作各要戴哪一種 ---------- */
function gloves() {
  let i = 0; put('back'); const list = JOBS;
  const HOME = { drill: V(1.75, TY + .02, .75), hot: V(1.45, TY + .02, .95), sheet: V(1.75, TY + .02, .75), sander: V(1.35, TY + .72, .1) }, WORKAT = { drill: V(1.35, TY + .02, .6), hot: V(.5, TY + .24, .55), sheet: V(.7, TY + .07, .25), sander: V(.85, TY + .82, .05) };
  const job = () => {
    const J = list[i], spin = J.id == 'drill' || J.id == 'sander'; m.show('table', J.id, 'right'); m.lay(A[J.id], 0, TY, J.id == 'drill' ? -.3 : 0); if (J.id == 'sander') { m.lay(A.sander, -.2, TY, .1); A.sander.scale.setScalar(1); } m.wearHand('bare'); S.spin = spin && !reduce ? .55 : 0; S.dust = J.id == 'sander' ? V(-.5, TY + .85, -.1) : null;
    const p = HOME[J.id].clone(), w = WORKAT[J.id]; m.right.position.copy(p); m.right.rotation.set(0, 0, 0); J.id == 'drill' ? at(.35, TY + 1.05, 0, 4.4, 3.4, [.1, .45, 1]) : at(.35, TY + .45, 0, 4.4, 3, [.1, .75, 1]); go(); say('a', 'normal', `第 ${i + 1} 件，共 4 件。${J.ask}`); let run = 0;
    ctrl(opts(HANDS.map(([k, t]) => btn(t, () => {
      const id = ++run, right = k == J.ok; m.wearHand(k); A.loose.visible = A.sore.visible = false; m.right.position.copy(p); m.right.rotation.set(0, 0, 0);
      if (right) { ctrl(); anim(.8, q => m.right.position.lerpVectors(p, w, ease(q))); good('c', J.why[k]); go(i < 3 ? '下一件工作' : '最後一題', () => { i++; i < 4 ? job() : swap(); }); return; }
      bad(J.why[k]); crack();
      if (spin) { m.wearHand('bare'); A.loose.visible = true; anim(1.6, q => { if (id != run) return; const a = q * 26, c = J.id == 'drill' ? V(0, TY + .95, -.18) : V(-.8, TY + 1.05, -.3), r = .32 + q * .1; if (J.id == 'drill') { A.loose.position.set(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r); A.loose.rotation.set(0, -a, 1.2, 'YXZ'); } else { A.loose.position.set(c.x + Math.cos(a) * r * 1.3, c.y + Math.sin(a) * r * 1.3, c.z); A.loose.rotation.set(1.3, 0, a, 'YXZ'); } m.right.position.set(p.x + Math.min(1, q * 5) * .25, p.y, p.z + Math.min(1, q * 5) * .25); }, () => { if (id == run) { A.loose.visible = false; m.right.position.copy(p); } }); }
      else anim(1.1, q => { if (id != run) return; const u = q < .4 ? ease(q / .4) : 1 - ease((q - .4) / .6); m.right.position.lerpVectors(p, w, u); m.right.position.y += q > .4 ? Math.sin((q - .4) / .6 * Math.PI) * .35 : 0; });
    }))));
  };
  const swap = () => { S.spin = 0; S.dust = null; m.show('table', 'sheet', 'right'); m.lay(A.sheet, -.9, TY, -.2); m.wearHand('work'); m.right.position.set(1.1, TY + .02, .5); at(.1, TY + .2, 0, 4.4, 2.8); go(); say('a', 'normal', '鐵片搬好了，我手上還戴著工作手套。接下來要用鑽床，怎麼做？'); ask(LEAVE, () => { m.wearHand('bare'); A.loose.visible = true; m.lay(A.loose, 2.3, TY, -.3, .5); finish(2, 'a', '手套記三件事：機器會轉就不戴、很燙戴耐熱的、很利戴工作手套。'); }); };
  job();
}

/* ---------- 口罩和耳罩：看工作決定要戴什麼 ---------- */
function gear() {
  let i = 0; const start = () => {
    const J = WORK[i], o = { goggles: false, mask: false, ears: false }; m.show('table', J.id); m.lay(A[J.id], J.id == 'sander' ? -1 : -1.35, TY, 1.05, J.id == 'sander' ? .25 : .1); A.sander.scale.setScalar(.8); S.spin = J.id == 'sander' && !reduce ? 1 : 0; S.dust = J.id == 'sander' ? V(-1.4, TY + .65, 1) : J.id == 'block' ? V(-1.1, TY + .2, 1.3) : null; S.smoke = J.id == 'solder' ? V(-1.25, TY + .3, .85) : null;
    place('a', .75, 2.5, -.2); act.c.x = 9; at(-.25, 1.25, 1.8, 4, 2.9, [.02, .22, 1]); const dress = () => suit('a', { head: o.goggles ? 'goggles' : '', mask: o.mask, ears: o.ears }); dress(); say('a', 'normal', J.ask + '我要戴哪幾樣？');
    const draw = () => { ctrl(meter(`聲音：${J.hear}`, 'mN'), opts(GEAR.map(([k, t]) => btn(t, () => { o[k] = !o[k]; dress(); act.a.hop = reduce ? -1 : 0; draw(); }, o[k] ? '戴著' : '沒有戴', o[k])))); fill('mN', J.noise, J.noise > .6); }; draw();
    go('這樣可以了', () => { const w = GEAR.find(([k]) => o[k] != J.need[k]); if (w && !o[w[0]] && J.remind?.[w[0]]) return say('c', 'focus', J.remind[w[0]]); if (w) return bad(J.why[w[0]]); ctrl(); good('c', J.good); go(i < 2 ? '下一件工作' : '那焊煙怎麼辦', () => { i++; i < 3 ? start() : smoke(); }); });
  };
  const smoke = () => { go(); say('a', 'normal', '焊接的時候一直冒煙，吸進去不好。要怎麼辦？'); ask(SMOKE, () => { S.wind = -1.6; go('口罩怎麼戴', fit); }); };
  const fit = () => { S.wind = 0; S.spin = 0; S.dust = S.smoke = null; m.show('table', 'mask', 'muffs'); m.lay(A.mask, -1.7, TY, 1.1, .3); m.lay(A.muffs, -.75, TY, .9, -.1); at(-.25, 1.25, 1.8, 4, 2.9, [.02, .22, 1]); suit('a', { head: 'goggles', mask: true }); go(); say('c', 'normal', '再來看怎麼戴。防塵口罩要怎樣才算戴好？'); ask(FIT, () => go('耳罩呢？', deaf)); };
  const deaf = () => { suit('a', { head: 'goggles', mask: true, ears: true }); go(); say('a', 'focus', '戴上耳罩，我就聽不清楚你說話了。要怎麼辦？'); ask(DEAF, () => finish(3, 'a', '看工作選護具：會飛就戴護目鏡、有粉塵或煙就戴口罩、要大聲喊就戴耳罩。有煙還要通風。')); };
  start();
}

/* ---------- 滅火 ---------- */
const SPOT = { safe: [-1.05, .7, 1.05], near: [.35, .75, 1.2], far: [3.75, -.2, -1.15] };
const handAt = (w, s) => { const c = chars[w]; c.root.updateMatrixWorld(true); return c['arm' + s].localToWorld(V((s == 'L' ? 1 : -1) * c.spec.d[0], c.spec.d[1], c.spec.d[2])); };
function fire() {
  const ALL = () => at(.1, 1.15, 0, 7.9, 3.9, [0, .3, 1]), NEAR = () => at(.35, .95, .3, 6.6, 3.2, [-.05, .38, 1]); let held = false;
  m.show('door', 'pile', 'fire', 'ext'); m.door.position.set(-3.3, 0, -.9); m.door.rotation.y = .45; m.lay(m.ext, -2.35, 0, -.2, .3); m.flames.forEach(f => { f.hp = .8; }); S.big = .9; suit('a', {}); suit('c', {}); place('a', -.9, 1, .5); place('c', -2.1, 1.3, .3);
  ALL(); mood('a', 'wow'); say('a', 'wow', '有人把還很燙的東西丟進紙箱，紙燒起來了！第一件事要做什麼？'); go();
  ask(FIRST, () => go('老師來了', stand));
  function stand() { go(); say('c', 'focus', '老師看過了：火還很小，可以試試看。老師在旁邊陪你。拿起滅火器，你要站在哪裡？'); ask(STAND, () => { held = true; go('拿好滅火器', pull); }, k => { place('a', ...SPOT[k]); if (k != 'safe') crack(); if (k == 'safe') m.lay(m.ext, -1.75, 0, 1.15, .5); }); }
  function pull() { go(); place('a', -.75, 1, .5); place('c', -2.9, .9, .4); m.lay(m.ext, -1.8, 0, 2, .5); at(-1.6, 1, 1.8, 2.9, 2.5, [.25, .4, 1]); say('c', 'normal', '滅火器放穩了。第一個動作是什麼？'); ask(PULL, () => { anim(.6, k => m.pullPin(ease(k))); go('下一步：瞄', aimAt); }); }
  function aimAt() { go(); place('a', ...SPOT.safe); place('c', -2.4, .9, .4); m.lay(m.ext, -1.75, 0, 1.35, .5); m.hoseOut(true); A.nozzle.visible = A.line.visible = true; spray = { x: FX[2], on: false }; mood('a', 'focus', 'point'); NEAR(); say('a', 'focus', '握住皮管的前端。要對準火的哪裡？點畫面上的位置。');
    pin('火焰的上面', () => V(2.7, 1.35, 0), () => bad('噴在火焰上面，粉會飛走。下面的紙箱還在燒。'), 0); pin('冒煙的地方', () => V(1.1, 1.95, 0), () => bad('煙不會燒。要滅的是下面正在燒的東西。'), 0); pin('火的底部', () => V(1.85, .15, .5), () => { clearPins(); good('c', '對！對準底部，就是東西正在燒的地方。'); go('壓下握把，開始掃', sweep); }, 0); }
  function sweep() {
    let left = 1; go(); NEAR(); m.squeeze(true); m.flames.forEach(f => { f.hp = 1; }); spray = { x: FX[0] - .2, on: true }; say('a', 'focus', '左右慢慢掃，把整排火都掃過。停在同一個地方，旁邊的火會再燒回來。');
    const step = dt => { left -= dt / 26; let sum = 0; m.flames.forEach((f, i) => { const d = Math.abs(spray.x - FX[i]); f.hp = clamp(f.hp + (d < .42 ? -dt * .75 * (1 - d / .55) : f.hp > .04 ? dt * .05 : 0), 0, 1); if (f.hp <= .04) f.hp = 0; sum += f.hp; }); fill('mF', sum / 5, true); fill('mL', left); if (!sum) { stop(); return done(); } if (left <= 0) { stop(); bad('滅火器用完了，火還沒滅。真的遇到這種情況，要馬上從出口離開。'); go('再試一次', sweep); } };
    const stop = () => { spray.on = false; spray.step = null; drop(); m.squeeze(false); ctrl(); }; spray.step = step;
    hold(d => { spray.x = clamp(spray.x + d, .6, 3.1); }, [['往左掃', 'ArrowLeft', -.09], ['往右掃', 'ArrowRight', .09]], '按住畫面左右拖，或按住按鈕。鍵盤用左右鍵。', [el('div', { className: 'two' }, meter('剩下的火', 'mF'), meter('滅火器剩多少', 'mL', 'p'))]);
  }
  function done() { good('a', '火滅了！拉、瞄、壓、掃，我記住了。接下來呢？'); mood('a', 'happy', 'point'); ask(AFTER, () => go('如果火很大呢？', big)); }
  function big() { go(); spray = null; A.nozzle.visible = A.line.visible = false; m.hoseOut(false); m.flames.forEach(f => { f.hp = 1; }); S.big = 2.3; ALL(); mood('a', 'fail'); mood('c', 'focus'); say('c', 'focus', '換一種情況：火一下子燒得比人還高，還冒很多煙。怎麼辦？', 'bad'); ask(BIG, () => { const p = { ...act.a }, q = { ...act.c }; anim(1.3, k => { const e = ease(k); place('a', lerp(p.x, -2.45, e), lerp(p.z, .9, e), lerp(p.ry, -1.2, e)); place('c', lerp(q.x, -3.35, e), lerp(q.z, .2, e), -1.9); }); finish(4, 'c', '滅火記三件事：先喊人、背後要有出口、火比人高就馬上離開並打 119。'); }); }
}
/* 拖曳或按住按鈕左右移動 */
function hold(move, keys, tip, top) {
  knob = { move, keys }; ctl.enabled = false; $('stage').classList.add('drag');
  ctrl(...top, el('p', { className: 'tip', textContent: tip }), el('div', { className: 'nudge' }, ...keys.map(([t, , d]) => { let h = 0; const b = btn(t, () => { }), stop = () => clearInterval(h); b.onpointerdown = e => { b.setPointerCapture(e.pointerId); stop(); knob?.move(d); h = setInterval(() => { if (!knob || !b.isConnected) return stop(); knob.move(d); }, 50); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop; b.onclick = e => { if (!e.detail) knob?.move(d); }; return b; })));
}
const drop = () => { knob = grab = null; ctl.enabled = true; $('stage').classList.remove('drag'); }, stageEl = $('stage');
stageEl.addEventListener('pointerdown', e => { if (knob && e.target.tagName == 'CANVAS') { grab = { x: e.clientX, id: e.pointerId }; e.target.setPointerCapture(e.pointerId); } });
stageEl.addEventListener('pointermove', e => { if (!grab || grab.id != e.pointerId || !knob) return; knob.move((e.clientX - grab.x) / stageEl.clientWidth * 6); grab.x = e.clientX; });
for (const n of ['pointerup', 'pointercancel']) stageEl.addEventListener(n, e => { if (grab?.id == e.pointerId) grab = null; });
addEventListener('keydown', e => { const k = knob?.keys.find(q => q[1] == e.key); if (k && !e.target.closest?.('dialog')) { e.preventDefault(); knob.move(k[2]); } });

/* ---------- 受傷：割傷、眼睛、燙傷、觸電 ---------- */
function hurt() {
  const L = m.left, TIP = V(-.06, .235, -.5); put('back');
  const palm = (x, y, z) => { L.visible = true; L.position.set(x, y, z); L.rotation.set(0, 0, 0); }, stick = (o, p) => { o.visible = true; o.position.copy(L.position).add(p); };
  const cut = () => { m.gauze.scale.setScalar(1); m.show('table', 'kit', 'left'); m.lay(A.kit, 1.5, TY, -.6, -.15); palm(-.4, TY + .02, .45); stick(m.cut, TIP); at(.35, TY + .3, 0, 4, 2.7); go(); mood('a', 'fail'); say('a', 'fail', '第 1 個狀況：美工刀割到我的手指，流血了！怎麼辦？', 'bad'); ask(CUT, () => { m.cut.visible = false; stick(m.gauze, TIP.clone().add(V(0, -.01, .02))); go('下一個狀況', eye); }); };
  const eye = () => { m.show('table', 'tap'); m.lay(m.tap, -1.5, TY, .3); m.water.visible = false; place('a', .75, 2.5, -.2); suit('a', { head: '' }); place('c', 9, 0, 0); at(-.35, 1.35, 1.5, 4.2, 3.1, [.02, .25, 1]); go(); mood('a', 'fail'); say('a', 'fail', '第 2 個狀況：有木屑跑進我的眼睛，好癢！怎麼辦？', 'bad'); ask(EYES, () => { m.water.visible = true; place('a', -.1, 2.3, -.7); go('下一個狀況', burn); }); };
  const burn = () => {
    m.show('table', 'left', 'sore'); put('back'); suit('a', {}); palm(-.3, TY + .02, .45); const SP = V(.03, .235, .1), sore = () => stick(m.sore, SP); sore(); const T1 = () => { A.tap.visible = true; m.lay(m.tap, -.3, TY, .1); palm(-.3, TY + .5, .35); at(-.2, TY + .65, 0, 4, 3); }; at(0, TY + .3, 0, 4, 2.7); go(); mood('a', 'fail'); say('a', 'fail', '第 3 個狀況：我的手被燙到了！照順序做，五個步驟是什麼？', 'bad');
    sequence([
      { t: '蓋：蓋上乾淨的紗布', need: 3, why: '還沒降溫就蓋起來，熱會悶在裡面。先沖冷水。', act: d => { A.tap.visible = false; palm(-.3, TY + .02, .45); sore(); stick(m.gauze, V(.03, .23, .08)); m.gauze.scale.set(1.7, .8, 1.7); at(0, TY + .3, 0, 4, 2.7); say('c', 'happy', '輕輕蓋住，不要弄破水泡，也不要塗牙膏或醬油。', 'good'); later(d, 900); } },
      { t: '沖：流動的冷水', need: 0, why: '', act: d => { T1(); m.water.visible = true; m.pool.visible = false; sore(); say('a', 'happy', '沖 15 到 30 分鐘，要沖很久。這時候請同學去找老師。', 'good'); later(d, 1100); } },
      { t: '送：去看醫生', need: 4, why: '要送醫，但是先沖冷水降溫，傷口才不會更深。', act: d => { say('c', 'happy', '請老師帶你去保健室或看醫生。', 'good'); later(d, 700); } },
      { t: '泡：泡在冷水裡', need: 2, why: '順序不對。先沖、再脫，然後才泡。', act: d => { m.water.visible = false; m.pool.visible = true; palm(-.3, TY + .2, .3); m.sore.visible = false; say('a', 'happy', '再泡 30 分鐘。覺得很冷、一直發抖就要停。', 'good'); later(d, 1100); } },
      { t: '脫：脫掉旁邊的衣物', need: 1, why: '先沖冷水！衣服濕了、涼了，才可以慢慢脫。', act: d => { say('c', 'happy', '在水裡輕輕脫掉手錶和袖子。黏在皮膚上的，不可以硬拉。', 'good'); later(d, 900); } }
    ], () => { good('c', '沖、脫、泡、蓋、送，五步都對！'); go('最後一個狀況', shock); });
  };
  const shock = () => { m.show('table', 'power'); m.setPower(true); m.lay(m.power, -1.9, TY, .7, .25); A.line.visible = true; suit('a', {}); suit('c', { head: '' }); place('a', -.75, 2.75, .5); place('c', 1.55, 2.6, -.25); at(-.1, 1.2, 1.7, 5.2, 3, [.02, .24, 1]); go(); say('a', 'wow', '第 4 個狀況：阿Z 摸到破皮的電線，全身發抖，手放不開！怎麼辦？', 'bad'); mood('a', 'wow'); mood('c', 'fail'); zap = { x: 1.55 };
    ask(SHOCK, () => { zap = null; act.c.x = 1.55; m.setPower(false); mood('c', 'normal'); finish(5, 'a', '受傷記三件事：先停下來、馬上告訴老師、照步驟處理。有人觸電，先斷電。'); }); };
  cut();
}

/* ---------- 每一格畫面 ---------- */
const tgt = V(0, 0, 0), q0 = V(0, 0, 0);
function tick(dt, clock) {
  for (const a of [...anims]) { if (!anims.includes(a)) continue; a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1) { anims = anims.filter(q => q != a); a.done?.(); } }
  if (knob) for (const g of navigator.getGamepads?.() || []) if (g && Math.abs(g.axes[0]) > .15) knob?.move(g.axes[0] * dt * 2.6);
  if (zap) m.hose(handAt('c', 'L'), V(2.7, TY + .06, 1.2));
  if (zap && !reduce) { act.c.x = zap.x + Math.sin(clock * 50) * .012; if (Math.random() < dt * 14) m.spit(V(1.55 + (Math.random() - .5) * 1.1, 1 + Math.random() * .9, 3), V(0, 0, 0), .16, .05, '#F2B21A', .2); }
  if (spray) {
    const n = A.nozzle, h = handAt('a', 'R'); tgt.set(spray.x, .15, .15); n.position.copy(h); n.lookAt(tgt); q0.set(0, 0, 0); m.hose(n.localToWorld(q0).clone(), m.ext.localToWorld(V(-.1, 1.46, 0)));
    if (spray.on) { m.st.rpm = 1; const from = n.localToWorld(V(0, 0, .5)), d = tgt.clone().sub(from); for (let i = 0; i < Math.min(8, dt * 170); i++) m.spit(from, d.clone().multiplyScalar(1.9 + Math.random() * .3).add(V((Math.random() - .5) * .9, (Math.random() - .5) * .5, (Math.random() - .5) * .6)), .5, .05, '#E3A795', 3.4); spray.step?.(dt); }
  }
}
function reset() { anims = []; drop(); spray = zap = null; m.rest(); }

run({
  name: NAME, model: '護具、滅火、受傷處理', key: 'zzz-safety-basics-1', scale: 1, machine: m, stages, parts, wear, self, quiz, afterWear: next => next(), play: [gloves, gear, fire, hurt], tick, reset, hum: r => 70 + r * 40,
  hello: '這是進教室的第一個任務！先學會保護自己，也要知道失火和受傷的時候該怎麼做。',
  metAll: '八樣都認識了！現在也找一找，它們在你們教室的哪裡。',
  onPart: () => m.rest(),
  front: [V(0, 1.15, -.5), 8.4, 4, [0, .5, 1]], launch: [V(0, 1.6, -1.2), 5.8, 4.4, [0, .3, 1]], whole: [V(0, 1, 0), 8.4, 3.6, [0, .7, 1]],
  test: { get spray() { return spray; }, get knob() { return knob; }, m, T }
});
