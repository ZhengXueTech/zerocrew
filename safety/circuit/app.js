// 電路工具任務：題目文字和操作關卡。共用的部分在 core.js，模型在 tools.js。
import { $, V, clamp, lerp, el, T, cam, R, look, ctl, act, build, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, later, finish, beep, crack, run } from './core.js';
import { makeTools, TY, BY, HOLES } from './tools.js';
import { lens, show } from './lens.js';
import { why } from './why.js';

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const NAME = '電路工具', stages = ['認識', '穿戴', '電壓', '斷線', '剝線', '吸錫', '焊接', '收工', '小考'];
const parts = [
  ['lcd', '三用電錶的螢幕', '三用電錶可以量電壓、電阻，也可以找斷掉的線。量到多少，就看這裡的數字。', [1.8, 1.4], [0, 1, .4]],
  ['dial', '旋鈕', '轉到哪裡，就是要量什麼。不用的時候要轉回 OFF。', [1.8, 1.5], [0, 1, .4]],
  ['ports', '插孔', '黑色的線永遠插 COM。紅色的線，量電壓和電阻都插 VΩ。', [1.6, 1.2], [0, 1, .5]],
  ['probe', '測試棒', '一紅一黑，用尖尖的金屬去碰要量的地方。手指要握在護環後面，不碰到金屬。', [2, 2], [0, 1, .5]],
  ['strip', '剝線鉗', '把電線的外皮剝掉，又不會傷到裡面的銅絲。洞有大有小，要選對。', [2.6, 1.8], [.1, 1, .5]],
  ['suck', '吸錫器', '焊錯了，或是要換零件，就用它把融化的焊錫吸走。它不用插電。', [3, 1.8], [0, 1, .5]],
  ['bat', '電池盒', '裡面有兩顆 1.5 V 的電池，接在一起是 3 V。', [1.8, 1.3], [0, 1, .6]],
  ['pcb', '小火箭的燈', '有開關、電阻和一顆紅色的燈，用電線和焊錫接起來。可是它不亮了！', [2.8, 1.8], [.1, 1, .7]]
];
const wear = { apron: ['工作圍裙', '等一下會用到烙鐵和焊錫，圍裙要先穿好。', true], goggles: ['護目鏡', '剪下來的線頭會飛，熱焊錫也會噴。護目鏡要戴上。', true], mask: ['口罩', '焊錫加熱會冒煙，口罩要戴好。', true], gloves: ['棉手套', '電線和零件很小，戴棉手套會抓不穩。', false], cape: ['披風', '寬鬆的衣服會勾到烙鐵的電線。披風、外套都要先脫掉。', false], card: ['識別證和吊牌', '吊牌會垂到烙鐵和電路上，先拿下來放好。', false] };
const self = ['護目鏡和口罩都戴好了', '手鍊、戒指和手錶拿下來了，金屬會導電', '長頭髮綁好、收好', '手是乾的，桌上沒有水', '沒有老師帶著，不碰牆上的插座'];
/* 每一題：[選項, 對的寫 'ok', 說明, 畫面代號] */
const MEAN = [
  ['電池壞了', '', '電池有 3 V，是好的。問題在別的地方。'],
  ['電池是好的，是電路上有地方斷了', 'ok', '對！電池有電，燈卻不亮，就要去找電走不過去的地方。'],
  ['電錶壞了', '', '電錶量出來的數字很合理，它沒有壞。']
];
const TOUCH = [
  ['紅棒碰 −，黑棒碰 +', '', '紅黑相反了！再看一次電池上的 + 和 −。'],
  ['紅棒碰 +，黑棒碰 −', 'ok', '對！紅色對 +，黑色對 −。看清楚了再碰。'],
  ['兩支都碰 +', '', '碰在同一個地方，沒有高低差，只會量到 0。']
];
const START = [
  ['從小的開始，慢慢往大轉', '', '電壓可能比小檔位大很多。有指針的電錶，指針會用力撞到底。'],
  ['從大的開始，慢慢往小轉', 'ok', '對！先用大的檔位，比較不會傷到電錶。'],
  ['隨便選一檔就好', '', '選錯檔位可能會傷到電錶。先想一想，哪一種比較安全？']
];
const SMALL = [
  ['要，數字會更仔細', '', '電池有 3.08 V，比 2 V 大，已經超過了！'],
  ['不用，3.08 比 2 大', 'ok', '對！超過檔位，數字螢幕只會出現 1。停在 20 V 就好。']
];
const ARANGE = [
  ['直流 2.5 V', '', '電池有 3 V，比 2.5 大。指針會衝到最右邊，用力撞到底！', 'd25'],
  ['直流 250 V', '', '檔位太大，指針只會動一點點，看不出是多少。', 'd250'],
  ['直流 10 V', 'ok', '對！比 3 V 大一點，指針會停在中間附近，看得最清楚。', 'd10']
];
const AREAD = [
  ['大約 15 V', '', '你看到寫 50 的那一排了。現在轉到 10，要看最右邊寫 10 的那一排。'],
  ['大約 3 V', 'ok', '對！指針在 3 的右邊一點點。轉到 10，就看寫 10 的那一排。'],
  ['大約 0.3 V', '', '指針在 3 的旁邊，不是 0.3。轉到 10 的時候，寫 10 的那一排直接讀就好。']
];
const WIRE = [
  ['單芯線', '', '單芯線比較硬，一直彎來彎去容易斷。它適合固定不動的地方。'],
  ['絞線', 'ok', '對！絞線比較軟，比較耐彎。我們就用黃色的絞線。'],
  ['都可以，沒有差別', '', '它們裡面的銅線不一樣。會晃動的地方，哪一種比較不容易斷？']
];
const FIRST = [
  ['直接拿測試棒去碰電線', '', '電路上還有電，電錶會看錯，也可能壞掉。', ''],
  ['先把電池拿下來', 'ok', '對！找斷線和量電阻以前，都要先讓電路沒有電。', 'ok'],
  ['用力拉每一條電線', '', '一拉，好的焊點也會被拉壞。', '']
];
const SYMBOL = [
  ['V 下面有直線和虛線', '', '這是直流電壓，用來量電池。', 'v20'],
  ['像喇叭的符號', 'ok', '對！電走得通，它就會嗶一聲。', 'beep'],
  ['V 旁邊有波浪', '', '這是交流電壓，量牆上插座用的。你們不可以用它去量插座！', 'ac']
];
const BROKEN = [['紅色的線', '', '紅線有嗶，它是好的。'], ['黃色的線', 'ok', '對！黃線沒有嗶。外皮看起來好好的，裡面的銅線卻斷了。'], ['黑色的線', '', '黑線有嗶，它是好的。']];
const OHMS = [
  ['200 Ω 檔：99.6', 'ok', '對！比 100 大一點的檔位，數字最仔細。它是 100 歐姆，沒有壞。', 'o200'],
  ['2k 檔：.100', '', '量得到，可是比較不仔細。還有更適合的檔位。', 'o2k'],
  ['20k 檔：0.10', '', '檔位太大，只看得到一點點數字。', 'o20k']
];
const OFFQ = [
  ['放著就好，明天還要用', '', '電錶裡面的電池會一直用電，很快就沒電了。', ''],
  ['旋鈕轉回 OFF，線收好', 'ok', '對！用完就關，下一個人才有電可以用。', 'off'],
  ['轉到 10A', '', '轉到 10A 沒有關機，下一個人沒注意就拿去量，會很危險。', 'a10']
];
const HOLE = [
  ['0.4 的洞', '', '洞太小了，會把銅絲一起切斷。', 0],
  ['0.6 的洞', 'ok', '對！銅線粗 0.6 公釐，就選 0.6 的洞。', 1],
  ['1.3 的洞', '', '洞太大了，刀口碰不到外皮，剝不下來。', 4]
];
const LONG = [
  ['大約 0.7 公分', 'ok', '對！剛好可以穿進洞裡焊接，不會露出太多。', .17],
  ['3 公分，比較好拿', '', '露出來太長，碰到旁邊的線就會短路。', .7],
  ['0.1 公分就好', '', '太短了，插不進洞裡，也焊不牢。', .03]
];
const PULL = [
  ['馬上用手拔出來', '', '剛剛才用烙鐵加熱，電線和銅片都還很燙！', ''],
  ['等它涼了，再輕輕拿起來', 'ok', '對！焊錫吸乾淨了，涼了輕輕一拿就起來，不用硬拉。', 'ok'],
  ['用力拉，快一點', '', '硬拉會把板子上的銅片一起扯下來。', '']
];
const GOOD = [
  ['A', '', 'A 的錫太多，縮成一顆球，沒有貼好銅片。'],
  ['B', 'ok', '對！像一座小火山，包住電線，也貼緊銅片。'],
  ['C', '', 'C 的表面凹凸不平，是不夠熱就拿開了，要重新加熱。']
];
const EMPTY = [
  ['倒在桌上', '', '小錫粒會沾到手和零件，掉在電路上還會短路。', ''],
  ['壓幾下活塞，讓錫掉進回收的鐵盒', 'ok', '對！焊錫要另外收，交給老師處理。吸嘴也不會塞住。', 'ok'],
  ['用嘴巴把它吹出來', '', '有些焊錫有鉛，會吃進肚子裡。嘴巴絕對不能碰！', '']
];
const SPONGE = [
  ['乾乾的海綿', '', '乾的海綿會被烙鐵燒焦、冒煙。要先弄濕。'],
  ['滴著水的海綿', '', '水太多，烙鐵頭會一下子變冷，也容易壞。要把水擠掉。'],
  ['濕濕的，不會滴水', 'ok', '對！濕的海綿把黑色擦掉，又不會讓烙鐵頭太冷。']
];
const COLD = [
  ['馬上收進櫃子', '', '還很燙！會燒壞東西，也會燙到人。'],
  ['放在架子上，等它變涼再收', 'ok', '對！拔掉插頭以後，還會燙一段時間。涼了再收。'],
  ['用水沖，比較快', '', '電烙鐵不可以碰水，會觸電，也會壞掉。']
];
const quiz = [
  ['擦烙鐵頭的海綿，要怎麼準備？', ['濕的，不滴水', '完全乾的', '泡滿水'], '乾的會燒焦，太濕會讓烙鐵頭太冷。'],
  ['電烙鐵收工以前，最後要做什麼？', ['沾一點新的焊錫', '用砂紙磨亮', '塗防鏽油'], '錫包住烙鐵頭，空氣就碰不到它。'],
  ['剛剛拔掉插頭的電烙鐵，可以收進櫃子嗎？', ['不可以，等它變涼', '可以，馬上收', '可以，先沖水'], '拔掉插頭以後，還會燙一段時間。'],
  ['三用電錶的黑色測試棒，要插在哪裡？', ['COM', '10A', 'VΩ'], '黑色永遠插在 COM。'],
  ['用三用電錶量電池的電壓，紅色測試棒要插在哪裡？', ['VΩ', '10A', 'COM'], '插在 10A 去碰電池會短路，很危險。'],
  ['用三用電錶量兩顆 1.5 V 的電池，選哪一檔最好？', ['直流 20 V', '直流 2 V', '直流 200 V'], '要選比 3 V 大一點的，數字才仔細。'],
  ['三用電錶的螢幕左邊只出現 1，是什麼意思？', ['超過這一檔，或是沒有接通', '剛好是 1 V', '電池壞了'], '換大一點的檔位，或是檢查有沒有碰好。'],
  ['量電池的時候出現「−3.08 V」，是怎麼回事？', ['紅棒和黑棒碰反了', '電池爆炸了', '電錶壞了'], '前面有負號，表示紅棒碰到負極。'],
  ['不知道電壓有多大，三用電錶要怎麼選檔位？', ['從大的檔位開始，再往小轉', '從小的檔位開始，再往大轉', '隨便選一檔'], '從大的開始，比較不會傷到電錶。'],
  ['量電壓量到一半，想換三用電錶的檔位，要先做什麼？', ['先把測試棒拿開', '直接轉旋鈕', '先關燈'], '測試棒還碰著就轉，可能會弄壞電錶。'],
  ['指針電錶轉到直流 10 V，要看哪一排刻度？', ['最右邊寫 10 的那一排', '最右邊寫 50 的那一排', '最右邊寫 250 的那一排'], '轉到哪一檔，就看那一排。'],
  ['用指針電錶量 Ω 以前，要先做什麼？', ['兩支測試棒碰在一起，調到 0', '先裝上電池讓燈亮', '把指針用手推到 0'], '這叫歸零，每換一檔都要重做。'],
  ['用三用電錶的嗶嗶檔找斷線以前，要先做什麼？', ['拿下電池，讓電路沒有電', '把燈打開', '把電線剪斷'], '電路有電的時候，電錶會看錯，也可能壞掉。'],
  ['測試棒碰電線的兩端，電錶沒有嗶，表示什麼？', ['電走不過去，可能斷了', '電線是好的', '電池很有電'], '電走得通才會嗶。'],
  ['可以用三用電錶去量牆上的插座嗎？', ['不可以，會觸電', '可以，轉到嗶嗶檔', '可以，戴口罩就好'], '牆上插座的電很危險，碰到會觸電。'],
  ['三用電錶用完要怎麼收？', ['轉回 OFF，線收好', '轉到 10A', '放著就好'], '不關的話，裡面的電池很快就沒電。'],
  ['剝線鉗的洞要怎麼選？', ['跟裡面的銅線一樣粗', '越小越好', '越大越好'], '太小會切斷銅絲，太大剝不下來。'],
  ['會一直晃動的地方，用哪一種電線比較好？', ['絞線，裡面有很多根細銅絲', '單芯線，裡面只有一根銅線', '沒有外皮的銅線'], '絞線比較軟，比較耐彎。'],
  ['剝線的時候切斷了幾根銅絲，怎麼辦？', ['剪掉那一段，重新剝', '用膠帶黏一黏', '沒關係，繼續用'], '剩下的銅絲比較細，會變燙，也容易斷。'],
  ['電線的外皮，為什麼不能剝太長？', ['銅線會碰到別的線，短路', '會比較重', '顏色不好看'], '露出來的銅線越短越安全。'],
  ['剝電線以前，要先確定什麼？', ['電線沒有接著電', '電線是黃色的', '電線夠長'], '有電的電線不可以剝。'],
  ['用吸錫器以前，第一步要做什麼？', ['把活塞壓到底，讓它卡住', '先按按鈕', '把吸嘴拔掉'], '先壓好彈簧，按按鈕才有力氣吸。'],
  ['什麼時候按吸錫器的按鈕？', ['焊錫融化、會流動的時候', '烙鐵剛碰到的時候', '焊錫變硬以後'], '硬的焊錫吸不動。'],
  ['拆焊點的時候，烙鐵一直碰著同一個地方，會怎樣？', ['太燙，銅片會翹起來', '焊錫會變多', '燈會變亮'], '一個地方不要超過四秒。'],
  ['吸錫器裡的廢焊錫，要放到哪裡？', ['回收焊錫的鐵盒', '桌上', '洗手槽'], '有些焊錫有鉛，要另外收好。'],
  ['焊接的時候，第一步要做什麼？', ['用烙鐵加熱銅片和電線', '把焊錫塗在烙鐵頭上', '先送焊錫'], '銅片和電線都夠熱，錫才黏得住。'],
  ['焊接時錫夠了，要先拿開哪一個？', ['先拿開焊錫，再拿開烙鐵', '先拿開烙鐵，再拿開焊錫', '兩個都不用拿開'], '先拿開烙鐵的話，焊錫會黏在上面。'],
  ['好的焊點看起來像什麼？', ['像一座小火山', '像一顆圓圓的球', '凹凸不平'], '錫要包住電線，也要貼緊銅片。'],
  ['用完焊錫，吃東西以前要做什麼？', ['用肥皂洗手', '用衣服擦一擦', '吹一吹手'], '有些焊錫有鉛，沾在手上會吃進肚子。']
];
/* 第二次由阿Z 示範：[這一步的標題, 說明和小技巧]，一步一頁，動作跟著這一頁演 */
const DEMO = {
  tip: [
    ['再擦一次', '收工以前，先在濕海綿上擦乾淨。'],
    ['沾上厚一點的焊錫', '這次比平常多沾一點，整個尖端都要包到。這層錫會保護它到下一次上課。'],
    ['關掉開關，拔插頭', '錫留在上面，不要再擦掉！抓住插頭拔，不要拉電線。'],
    ['放在架子上等它涼', '錫變回灰色、變硬了，可是裡面還是很燙。要多等一下，不可以用手摸摸看。']
  ],
  strip: [
    ['慢慢握緊', '選 0.6 的洞，握到切進外皮就停。有的剝線鉗寫的是 AWG，數字越大，電線越細。'],
    ['左右轉一點', '外皮要切斷一整圈，才拉得下來。單芯線也這樣剝，但是不可以刮傷銅線，不然彎幾下就會斷。'],
    ['往外拉', '左手抓住電線，剝線鉗往外拉，外皮就滑出來了。'],
    ['扭成一股', '先看銅絲有沒有少。斷了就剪掉那一段，重新剝。沒有斷，就把細銅絲扭成一股。']
  ],
  suck: [
    ['壓下活塞', '先把活塞壓到底，聽到「喀」一聲。等一下手忙，所以要先準備好。'],
    ['用烙鐵加熱', '烙鐵碰住焊點，焊錫還是灰色，表示還沒融化。等很久都化不開，可以加一點新的焊錫。'],
    ['等它融化', '變成橘色，就是融化了！這是畫面的記號。真的焊錫不會變橘色，是突然變亮、會流動。'],
    ['拿開烙鐵，馬上吸', '一融化就拿開烙鐵，吸嘴馬上蓋住焊點，按下按鈕。慢了，焊錫又會變硬。也有人等吸嘴靠好、按下按鈕，再把兩樣一起拿開，這樣也可以。'],
    ['檢查有沒有吸乾淨', '銅片和洞都看得到，就是乾淨了。還有焊錫的話，等它涼一下，再從壓活塞開始重做。']
  ],
  solder: [
    ['擦烙鐵頭', '先把烙鐵頭在濕海綿上擦一下。乾淨的烙鐵頭，傳熱比較快。'],
    ['加熱兩到三秒', '烙鐵頭同時碰到銅片和電線，兩個都要夠熱。'],
    ['送焊錫', '焊錫碰到銅片和電線，就融化流進去。絞線有先扭成一股，錫比較容易包住它。'],
    ['先拿開焊錫，再拿開烙鐵', '錫夠了就先拿開焊錫，再拿開烙鐵。順序反了，焊錫會黏住。'],
    ['等它變硬', '從橘色變回灰色，就是變硬了。變硬以前動到電線，表面會變粗，很容易斷掉。']
  ]
};

/* ---------- 共用的小工具 ---------- */
const m = makeTools(), A = m.all, D = [.12, 1, .85]; let knob = null, grab = null, anims = [], zoom = null, sim = null;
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


/* 阿Z 一步一步示範：按一下，出現這一步的說明，同時演這一步；演完才能按下一步。plays[i](演完時呼叫) */
function demo(z, steps, text, plays, next) {
  let i = -1, busy = false; zoom = z; say('c', 'happy', text, 'good');
  const b = btn('開始示範', () => { if (busy) return; if (i == steps.length - 1) { zoom = null; ctrl(); return next(); } i++; busy = true; z.tip(steps[i][1], `第 ${i + 1} 步／共 ${steps.length} 步：${steps[i][0]}`); draw(); plays[i](() => { busy = false; draw(); }); });
  const draw = () => { b.textContent = i < 0 ? '開始示範' : busy ? '看阿Z 做' : i == steps.length - 1 ? '看完了，繼續' : '下一步'; b.disabled = busy; }; b.className = 'go'; go(); ctrl(z.el, b); draw();
}

/* ---------- 量電壓 ---------- */
const METER = () => at(1.75, .2, -.3, 1.9, 2.3, [0, 1, .35]), BAT = () => at(-1.35, .35, .15, 3, 2.4, [.1, 1, .85]), BOTH = () => at(-.1, .35, .1, 5.2, 3, [0, 1, .8]);
const benchShow = (...n) => m.show('meter', 'red', 'black', 'bat', 'pcb', 'yel', ...n);
/* 兩支測試棒一起移到新的地方：先提起來，再放下去 */
function probe(a, b, done, set) {
  const on = m.probes.r.at, go1 = (k, p) => { const o = m.probes[k]; o.at = p; }, R0 = on && m.node(on), B0 = on && m.node(m.probes.b.at), A1 = m.node(a), B1 = m.node(b), yr = .85; go1('r', a); go1('b', b); let did = false;
  const y0 = m.yawR ?? yr; m.yawR = yr;
  anim(on ? 1 : .8, k => { const q = ease(k), up = on ? Math.sin(k * Math.PI) * .5 : (1 - q) * .7; if (!did && k > .5) { did = true; set?.(); } const pr = R0 ? R0.clone().lerp(A1, q) : A1, pb = B0 ? B0.clone().lerp(B1, q) : B1, yw = lerp(y0, yr, q); m.touch('r', pr, up, yw); m.touch('b', pb, up, -yw); }, () => { beep(300, .05, .05); done(); });
}
const unprobe = () => { m.probes.r.at = m.probes.b.at = null; m.yawR = undefined; m.park(-.3, 1.15); };
function volts() {
  put('back'); m.ready(); benchShow(); unprobe(); m.lay(m.bat, -1.95, TY, 0); m.wire(); BOTH();
  say('a', 'normal', '小火箭的燈不亮了！是電池沒電，還是電路壞了？先用三用電錶量量看電池。'); study('meter', '換我來設定', setup);
  function setup() {
    say('c', 'normal', '幫我把電錶準備好。我們要量兩顆電池，大約 3 V。'); let d = 'v2'; const grip = v => { for (const k of ['r', 'b']) m.probes[k].fist.position.z = v ? .56 : .12; };
    checklist([
      { name: '紅色的線', ok: false, wrong: '插在 10A', good: '插在 VΩ', why: '10A 是量大電流用的。插在這裡去碰電池會短路，電線會變燙。', set: v => m.plug(v ? 'v' : 'a', 'com'), cam: METER },
      { name: '旋鈕', ok: false, wrong: '直流 2 V', good: '直流 20 V', why: '電池大約 3 V，超過 2 V 了，量不出來。要選大一點的。', set: v => { m.dial(d = v ? 'v20' : 'v2'); m.lcd('0.00', 'V'); }, cam: METER },
      { name: '手指的位置', ok: false, wrong: '碰到前面的金屬', good: '在護環的後面', why: '手指碰到金屬，數字會不準，電壓高的時候還會觸電。要握在護環後面。', set: v => { grip(v); }, cam: () => { m.touch('r', V(-.1, TY + .5, .5), 0, .7, .5); m.touch('b', V(-.5, TY + .5, .5), 0, -.7, .5); at(-.3, .9, .9, 3.2, 2.6, [0, .8, 1]); } }
    ], () => { good('c', '都對了！黑棒在 COM，紅棒在 VΩ，轉到直流 20 V。'); ctrl(why('short')); go('去量電池', measure); });
  }
  function measure() {
    go(); unprobe(); BAT(); const z = zoom = lens('meter'); let won = false; z.write('手指不要動，看小畫面的數字。'); z.set({ dial: '直流 20 V', v: '0.00', u: 'V' });
    say('a', 'focus', '先看清楚電池上的 + 和 −。兩支測試棒要碰哪裡？'); z.step(0);
    ask(TOUCH, () => { ctrl(z.el); go(); probe('plus', 'minus', () => { m.lcd('3.08', 'V'); z.set({ v: '3.08', r: 'plus', b: 'minus' }); good('a', '3.08 V！新的電池會比 3 V 高一點點，是正常的。'); go('碰反了會怎樣？', () => { zoom = null; unprobe(); m.lcd('0.00', 'V'); say('c', 'normal', '三用電錶很怕用錯。哪些沒關係，哪些會弄壞它？'); study('harm', '我知道了', range); }); }); });
  }
  /* 從大的檔位往小的轉；換檔位的時候測試棒都先離開 */
  function range() {
    go(); BOTH(); say('c', 'normal', '如果不知道電池有幾伏特，要從哪一檔開始量？');
    ask(START, () => { const z = zoom = lens('meter'); ctrl(z.el); z.write('先用大的檔位，看看大概有多少。'); z.set({ dial: '直流 200 V', v: '0.0', u: 'V' }); m.dial('v200'); m.lcd('0.0', 'V'); BAT();
      probe('plus', 'minus', () => { m.lcd('3.1', 'V'); z.set({ v: '3.1', r: 'plus', b: 'minus' }); say('a', 'normal', '大約 3 V。可以換小一點的檔位，看得更仔細。'); go('拿開測試棒，轉到 20 V', () => { go(); BOTH(); z.set({ v: '', r: '', b: '' }); m.lcd('', '');
        probe('plus', 'minus', () => { m.lcd('3.08', 'V'); z.set({ v: '3.08', r: 'plus', b: 'minus' }); z.write('測試棒先離開電池，才可以轉旋鈕。'); say('c', 'normal', '現在看得到 3.08 了。還要再轉小，轉到直流 2 V 嗎？'); later(() => ask(SMALL, () => { zoom = null; go('看另一種電錶', needle); }), 50); }, () => { m.dial('v20'); z.set({ dial: '直流 20 V' }); }); }); }); });
  }
  /* 指針電錶：看刻度 → 選檔位 → 碰電池 → 讀數字 */
  function needle() {
    go(); ctrl(); unprobe(); m.analog(true); m.adial('off'); METER(); say('a', 'normal', '教室裡也有這一種，用指針的電錶。它沒有數字螢幕，要自己看刻度。'); study('needle', '換我來量', () => {
      say('c', 'normal', '一樣量那兩顆電池，大約 3 V。旋鈕要轉到哪一檔？'); ask(ARANGE, () => go('去量電池', touch), k => m.adial(k)); });
  }
  function touch() {
    go(); BAT(); say('a', 'focus', '指針電錶碰反了會撞壞，一定要先看清楚。兩支測試棒要碰哪裡？');
    ask(TOUCH, () => { const z = zoom = lens('needle'); z.set({ n: 0, row: 0 }); z.write('指針停下來以後，再看刻度。'); ctrl(z.el); probe('plus', 'minus', () => { at(.1, .3, -.1, 4.6, 2.7, [0, 1, .5]); anim(1.1, k => { const v = 3.08 * (1 - Math.exp(-k * 6) * Math.cos(k * 14)); m.needle(v); z.set({ n: v }); }, () => { m.needle(3.08); z.set({ n: 3.08 }); say('c', 'normal', '旋鈕轉到 10。指針指的是多少？'); ctrl(z.el, opts(AREAD.map(([t, ok, w]) => btn(t, () => { if (!ok) { z.set({ row: 1 }); return bad(w); } z.set({ row: 1 }); ctrl(z.el); good('c', w); go('我會看了', end); })))); }); }); });
  }
  function end() { go(); ctrl(); zoom = null; unprobe(); m.analog(false); m.dial('v20'); m.lcd('0.00', 'V'); BOTH(); say('a', 'normal', '電池有 3 V，可是燈還是不亮。這表示什麼？'); ask(MEAN, () => { finish(2, 'a', '量電壓記三件事：黑 COM、紅 VΩ，檔位選大一點的，手指在護環後面。'); ctrl(why('series')); }); }
}

/* ---------- 找斷線 ---------- */
const BOARD = () => at(.1, .5, .15, 3.4, 2.5, [.05, 1, .85]);
function breaks() {
  put('back'); m.ready(); benchShow(); unprobe(); m.dial('v20'); m.lcd('0.00', 'V'); BOTH();
  say('a', 'normal', '電路上有地方斷了，可是電線看起來都好好的。要怎麼找？第一步做什麼？'); go();
  ask(FIRST, () => anim(.9, k => m.cells(ease(k)), () => { beep(330); go('電錶怎麼找斷線？', () => { say('c', 'normal', '三用電錶有一個特別的檔位，電走得通就會叫。'); study('beep', '換我來選檔位', pick); }); }));
  function pick() { go(); METER(); say('c', 'normal', '要轉到哪一個符號？'); ask(SYMBOL, () => { m.lcd('1', ''); go('先試試電錶', hello); }, k => { m.dial(k); m.lcd(k == 'beep' ? '1' : '0.00', k == 'beep' ? '' : 'V'); }); }
  const ding = z => { m.lcd('0.00', '', true); z?.set({ v: '0.00', beep: true }); beep(1500, .7, .1); };
  function hello() { go(); ctrl(); at(-.1, .6, .6, 4.6, 2.8, [0, 1, .9]); say('a', 'focus', '先讓兩支測試棒互相碰一下。會嗶，表示電錶和線都是好的。'); const c = V(-.2, TY + .55, .75); anim(1, k => { const q = (1 - ease(k)) * .35; m.touch('r', c.clone().add(V(q, 0, 0)), 0, .9, .35); m.touch('b', c.clone().add(V(-q, 0, 0)), 0, -.9, .35); }, () => { ding(); good('a', '嗶——！電錶是好的，可以開始找了。'); go('測三條電線', wires); }); }
  function wires() {
    go(); unprobe(); m.lcd('1', ''); BOARD(); const z = zoom = lens('meter'), seen = new Set(); let busy = false; z.write('測試棒碰電線的兩端。電走得通，就會嗶。'); z.set({ dial: '嗶嗶檔', v: '1', u: '' }); say('c', 'normal', '三條電線都測一次，記住哪一條沒有嗶。');
    const W3 = [['紅色的線', 'R', 'plus', 1], ['黃色的線', 'Y2', 'Y1', 0], ['黑色的線', 'N', 'minus', 1]];
    const draw = on => ctrl(z.el, opts(W3.map(([t, a, b, ok], i) => { const q = btn(t, () => { if (busy) return; busy = true; m.lcd('1', ''); z.set({ v: '1', beep: false, r: '', b: '' }); i == 1 ? BOARD() : at(-1.1, .45, .1, 3.2, 2.4, [.1, 1, .85]); probe(a, b, () => { busy = false; seen.add(i); z.set({ r: a, b: b }); if (ok) { ding(z); say('a', 'happy', '嗶——！' + t + '是好的。'); } else { crack(); say('a', 'wow', '沒有聲音！再按緊一點，還是沒有。'); } draw(i); if (seen.size == 3) go('我找到了', which); }); }, seen.has(i) ? (ok ? '有嗶' : '沒有嗶') : '還沒測', on === i); return q; }))); draw();
  }
  function which() { go(); zoom = null; BOARD(); unprobe(); m.lcd('1', ''); say('c', 'normal', '是哪一條電線斷了？'); ask(BROKEN, () => { ctrl(why('loop')); go('順便檢查電阻', ohms); }); }
  function ohms() { go(); ctrl(); at(.5, .5, .1, 4.4, 2.8, [.05, 1, .8]); say('a', 'normal', '電阻有沒有壞，也可以量。旋鈕轉到 Ω，這顆應該是 100 歐姆。哪一檔看得最仔細？每一檔都可以按按看。'); const V3 = { o200: '99.6', o2k: '.100', o20k: '0.10' }; m.dial('o200'); m.lcd('1', 'Ω'); probe('R1', 'R2', () => { m.lcd('99.6', 'Ω'); ask(OHMS, () => { go('指針電錶怎麼找斷線？', () => { unprobe(); m.analog(true); m.adial('x1'); METER(); say('c', 'normal', '指針電錶大多沒有嗶嗶檔，用 Ω 檔也可以找斷線。'); study('nohm', '收好電錶', () => { m.analog(false); off(); }); }); ctrl(why('ohm')); }, k => { m.dial(k); m.lcd(V3[k], k == 'o200' ? 'Ω' : 'kΩ'); }); }); }
  function off() { go(); unprobe(); m.lcd('1', 'Ω'); METER(); say('c', 'normal', '量完了。三用電錶要怎麼收？'); ask(OFFQ, () => finish(3, 'a', '找到了，是黃線裡面斷了！找斷線記三件事：先拿電池、轉到嗶嗶檔、沒有嗶就是斷了。'), k => { if (k) { m.dial(k); m.lcd(k == 'off' ? '' : '0.00', k == 'off' ? '' : 'A'); } }); }
}

/* ---------- 剝電線 ---------- */
const RX = .2, RY = TY + .62, RZ = .15, JAW = () => at(.05, .62, .2, 1.5, 1.15, [.75, .6, .75]), HANDS = () => at(-.05, .55, .6, 3.6, 2.7, [-.1, 1, .6]);
const clipAt = (len = m.LEN, hole = 1, d = 0) => { m.strip.position.set(RX - len + d, RY, RZ - HOLES[hole][1]); m.strip.rotation.set(0, 0, 0); };
function stripping() {
  put('back'); m.ready(); m.show('pair'); m.lay(m.all.pair, 0, TY + .05, .55); m.raw.fist.visible = m.strip.fist.visible = false; at(0, .05, .5, 1.5, 1.25, [0, 1, .7]);
  say('a', 'normal', '黃線裡面斷了，要換一條新的。桌上有兩種電線，藍色是單芯線，黃色是絞線。看看線頭，哪裡不一樣？'); study('wire', '換我選電線', () => { go(); say('c', 'normal', '小火箭會拿來拿去，電線常常晃動。要用哪一種？'); ask(WIRE, () => go('準備剝電線', ready)); });
  function ready() { go(); m.show('raw', 'strip'); m.lay(m.raw, RX, RY, RZ); m.bare(0); m.raw.fist.visible = true; clipAt(); m.open(.09); m.strip.fist.visible = true; HANDS();
  say('a', 'normal', '新電線沒有接電，可以放心剝。先把兩頭的外皮剝掉。'); study('strip', '換我選洞', hole); }
  function hole() { go(); JAW(); say('c', 'normal', '這條電線的銅線粗 0.6 公釐。剝線鉗要用哪一個洞？'); ask(HOLE, () => go('要剝多長？', length), k => clipAt(m.LEN, k)); }
  function length() { go(); at(-.05, .62, .2, 2, 1.5, [.6, .7, .8]); say('c', 'normal', '要剝掉多長的外皮？'); ask(LONG, () => go('開始剝', () => cut(0)), k => clipAt(k, 1)); }
  function cut(f) {
    JAW(); clipAt(); m.bare(0); m.open(.07); const z = zoom = lens('strip'); let c = 0, over = 0; go(); say('a', 'focus', '慢慢握緊。用力在白框裡，只切外皮，不切銅絲。');
    const force = el('div', { className: 'meter zone' }, '握多用力', el('div', {}, el('i', { id: 'mF' }), el('b'))), end = g => { sim = null; drop(); g(); };
    drag(d => { f = clamp(f + d * .55, 0, 1); }, [['握緊一點', 'ArrowDown', .05], ['放鬆一點', 'ArrowUp', -.05]], '按住畫面往下拖是握緊，往上拖是放鬆。', [z.el, el('div', { className: 'two' }, force, meter('外皮切開', 'mC', 'p'))]);
    sim = dt => {
      fill('mF', f, f > .8); if (f >= .42 && f <= .78) c = Math.min(1, c + dt / 1.6); over = f > .84 ? over + dt : 0; m.open(.07 - f * .07); m.strip.rotation.z = f > .42 ? Math.sin(c * 9) * .1 : 0; fill('mC', c); z.set({ f, c, d: 0, cut: over > .35 });
      if (over > .35) return end(() => { crack(); m.bare(0, { cut: 3 }); bad('握太用力，銅絲被切斷了！要剪掉這一段，放輕再剝一次。'); ctrl(z.el); go('剪掉，重新剝', () => cut(0)); });
      if (c >= 1) return end(() => { beep(880); m.strip.rotation.z = 0; pull(z); });
    };
  }
  function pull(z) {
    let d = 0; say('a', 'focus', '外皮切開一圈了！左手抓住電線，剝線鉗往右邊拉。'); z.set({ f: .6, c: 1, d: 0 });
    const set = () => { m.bare(d * .34); clipAt(m.LEN, 1, d * .34); z.set({ d }); fill('mP', d); };
    drag(x => { d = clamp(d + Math.max(0, x) * 2.4, 0, 1); set(); if (d >= 1) { sim = null; drop(); zoom = null; out(); } }, [['往右拉', 'ArrowRight', .035]], '按住畫面往右拖。鍵盤用向右鍵。', [z.el, meter('拉出來多少', 'mP', 'p')], 'x'); set();
  }
  function out() {
    ctrl(); beep(880); m.strip.fist.visible = false; m.all.strip.visible = false; m.bare(0, { on: false }); at(-.05, .62, .15, 1.5, 1.1, [.4, .8, .9]); good('a', '剝下來了！可是絞線的細銅絲散開了，要怎麼辦？'); go('把銅絲扭一扭', () => { go(); anim(1.2, k => m.bare(0, { on: false, twist: ease(k) }), () => { good('c', '扭成一股，就好穿進洞裡，也不會有一根跑出來碰到別的地方。'); ctrl(why('nick')); go('換另外一頭', second); }); });
  }
  function second() {
    m.all.strip.visible = m.strip.fist.visible = true; m.bare(0); clipAt(); m.open(.07); JAW(); const z = lens('strip'); z.set({ f: 0, c: 0, d: 0, cut: false });
    demo(z, DEMO.strip, '第一頭剝得很好！另外一頭換我來，一步一步做給你看。', [
      done => anim(1.2, k => { m.open(.07 - .6 * k * .07); z.set({ f: k * .6 }); }, done),
      done => anim(2, k => { m.strip.rotation.z = Math.sin(k * 9) * .1; z.set({ c: k }); }, done),
      done => anim(1.6, k => { const d = ease(k); m.strip.rotation.z = 0; m.bare(d * .34); clipAt(m.LEN, 1, d * .34); z.set({ d }); }, done),
      done => { m.all.strip.visible = m.strip.fist.visible = false; m.bare(0, { on: false }); z.set({ off: true }); anim(1.4, k => { m.bare(0, { on: false, twist: k }); z.set({ tw: k }); }, done); }
    ], () => finish(4, 'a', '新電線準備好了！剝電線記三件事：洞要選對、握到剛好、剝短短的就好。'));
  }
}

/* ---------- 吸焊錫 ---------- */
const hotV = T => clamp((T - .42) / .1, 0, 1), JOINT = k => { const p = m.node(k); p.y = BY + .05; return p; }, IRON = [.95, .62], SUCK = [-.95, .7], WORK = k => at(k == 'Y1' ? -.1 : .6, .55, .1, 2.7, 2.1, [.05, .85, 1]);
const ironAt = (k, off) => { m.point(m.iron, JOINT(k).add(V(.05, 0, .02)), ...IRON, 0, off); m.iron.fist.visible = true; }, suckAt = (k, off) => { m.point(m.suck, JOINT(k).add(V(-.05, .03, .02)), ...SUCK, 0, off); m.suck.fist.visible = true; };
function sucking() {
  put('back'); m.ready(); m.show('pcb', 'yel', 'bat', 'iron', 'stand', 'sponge', 'fan', 'smoke', 'suck', 'tin'); m.ironRest(2.35, -.7); m.lay(m.all.fan, -2.1, TY, -1.15, .7); m.lay(m.tin, 1.5, TY, 1.15); m.lay(m.suck, -2.6, TY + .125, 1.25, Math.PI / 2); m.S.hot = 1; const ALL = () => at(0, .4, -.1, 6, 3.4, [0, .8, 1]); ALL();
  say('a', 'normal', '要把舊的黃線拆下來，就要先把焊錫吸走。烙鐵已經熱了。開始以前，有三個地方不對。');
  checklist([
    { name: '電池', ok: false, wrong: '裝在電池盒裡', good: '拿下來了', why: '電路還有電！焊接和拆焊以前，都要先拿下電池。', set: v => m.cells(v ? 1 : 0), cam: ALL },
    { name: '口罩', ok: false, wrong: '沒有戴', good: '戴好了', why: '焊錫加熱會冒煙，要先戴好口罩。', set: v => { for (const w of ['a', 'c']) { act[w].look = { ...act[w].look, mask: v }; build(w); } }, cam: ALL },
    { name: '通風', ok: false, wrong: '電風扇沒開', good: '把煙吹離臉', why: '口罩擋不住煙裡的氣體，要打開窗戶和電風扇，把煙帶走。', set: v => { m.S.fanOn = v; }, cam: ALL }
  ], () => { say('c', 'happy', '準備好了！先看看吸錫器怎麼用。', 'good'); study('suck', '換我來吸', () => work('Y1')); });
  function work(key) {
    m.burn(key, 0); m.molten(key, 0, 1); WORK(key); ironAt(key, .7); suckAt(key, .6); m.prime(0); const z = zoom = lens('suck'); let T = 0, on = false, io = .7, so = .6, primed = false, pr = 0, busy = false, cold = 0; z.set({ T: 0, amt: 1, iron: 0, near: 0, burn: false, suck: false }); go();
    say('a', 'focus', '照順序自己來：壓下活塞、用烙鐵加熱、等焊錫變橘色，再拿開烙鐵，馬上吸！'); const ends = g => { sim = null; zoom = null; m.S.smoking = 0; g(); };
    const heat = el('div', { className: 'meter' }, '焊點的溫度', el('div', {}, el('i', { id: 'mT' })));
    const draw = () => ctrl(z.el, heat, opts([
      btn('壓下活塞', () => { if (primed || busy) return; primed = true; beep(260, .06); draw(); }, primed ? '卡住了，準備好' : '還沒壓', primed),
      btn(on ? '拿開烙鐵' : '烙鐵碰住焊點', () => { if (busy) return; on = !on; draw(); }, on ? '正在加熱' : '還沒碰到', on),
      btn('拿開烙鐵，馬上吸！', () => { if (busy) return; if (!primed) return say('c', 'normal', '按鈕按不動。活塞還沒有壓下去，要先壓到底。'); busy = true; primed = false; on = false; const hot = T >= .5; anim(.45, k => { so = k < .5 ? .25 : lerp(.25, 0, k * 2 - 1); }, () => { m.press(1); crack(); pr = 0; m.prime(0); m.press(0); z.set({ suck: hot }); if (!hot) { busy = false; if (++cold == 1) st1(); return bad('焊錫還是硬的，吸不動。先用烙鐵加熱，等它融化、變成橘色再吸。'); } anim(.5, k => { m.molten(key, 1, 1 - k); z.set({ amt: 1 - k }); }, () => { on = false; z.set({ suck: false }); later(() => ends(() => { ctrl(z.el); good('a', '咻！吸得好乾淨。', 'happy'); anim(.6, k => { ironAt(key, .0 + k * 1.1); suckAt(key, k * 1.1); }); go('換另外一個焊點', () => second()); }), 500); }); }); draw(); }, '')
    ])), st1 = () => draw(); draw();
    sim = dt => {
      if (!busy) T = clamp(T + dt * (on ? .25 : -.35), 0, 1.3); io = lerp(io, on ? 0 : .7, 1 - Math.exp(-dt * 9)); if (!busy) so = lerp(so, primed ? .25 : .6, 1 - Math.exp(-dt * 8)); pr = lerp(pr, primed || busy ? 1 : 0, 1 - Math.exp(-dt * 14)); ironAt(key, io); suckAt(key, so); m.prime(pr); const v = clamp((T - .42) / .1, 0, 1); if (!busy) m.molten(key, v, 1); m.S.smoking = T > .4 ? 1 : 0; m.all.smoke.position.copy(JOINT(key)); fill('mT', T / 1.1, T > .95); z.set({ T, iron: 1 - io / .7, near: 1 - so / .6 });
      if (T > 1.08 && !busy) return ends(() => { m.burn(key, 1); z.set({ burn: true }); crack(); ctrl(z.el); bad('加熱太久，銅片翹起來了！一個地方不要超過四秒。焊錫一融化就吸。'); go('換一塊板子再試', () => work(key)); });
    };
  }
  function second() {
    const key = 'Y2', z = lens('suck'); WORK(key); ironAt(key, .7); suckAt(key, .6); z.set({ T: 0, amt: 1, iron: 0, near: 0, burn: false });
    m.prime(0); m.all.smoke.position.copy(JOINT(key)); const melt = T => { m.molten(key, hotV(T), 1); z.set({ T }); };
    demo(z, DEMO.suck, '還有另外一頭。這次換我來，一步一步做給你看。', [
      done => { at(-.3, .8, .2, 4.4, 3, [.05, .85, 1]); anim(1.4, k => { const q = ease(Math.min(1, k * 1.5)); m.prime(q); z.set({ pump: q }); if (k >= 1) beep(260, .06); }, done); },
      done => { WORK(key); z.set({ pump: null }); anim(.6, k => { ironAt(key, .7 * (1 - ease(k))); suckAt(key, lerp(.6, .35, k)); z.set({ iron: ease(k), near: .4 * k }); }, () => anim(1.4, k => melt(k * .4), done)); },
      done => anim(1.3, k => { melt(.4 + k * .2); m.S.smoking = k > .5 ? 1 : 0; }, done),
      done => anim(.35, k => { ironAt(key, .8 * ease(k)); z.set({ iron: 1 - ease(k) }); }, () => anim(.3, k => { suckAt(key, .35 * (1 - k)); z.set({ near: lerp(.4, 1, k) }); }, () => { crack(); m.press(1); m.prime(0); z.set({ suck: true }); anim(.7, k => { m.molten(key, 1, 1 - k); z.set({ amt: 1 - k }); }, () => { m.S.smoking = 0; m.press(0); z.set({ suck: false, T: 0 }); done(); }); })),
      done => anim(.9, k => { suckAt(key, 1.1 * ease(k)); z.set({ near: 1 - ease(k) }); }, done)
    ], lift);
  }
  function rests() { m.ironRest(2.35, -.7); m.lay(m.suck, -2.6, TY + .125, 1.25, Math.PI / 2); m.suck.fist.visible = false; m.prime(0); }
  function lift() { go(); rests(); ALL(); say('a', 'normal', '烙鐵放回架子了。兩邊的焊錫都吸掉了，舊的黃線要怎麼拿下來？'); ask(PULL, () => anim(1.3, k => { const q = ease(k); m.yelAt(q * .3, TY + q * 1.3, q * .9); }, () => { m.yel.visible = false; go('清吸錫器', empty); ctrl(why('vacuum')); })); }
  function empty() { go(); ctrl(); at(1, .5, .9, 4, 2.8, [.1, .8, 1]); say('c', 'normal', '吸錫器裡面有剛剛吸進去的錫。要怎麼清出來？'); const p = V(1.5, TY + .32, 1.12); m.point(m.suck, p, -.5, .95); m.suck.fist.visible = true; ask(EMPTY, () => { m.crumbs.visible = true; anim(2, k => { m.prime(Math.abs(Math.sin(k * Math.PI * 3))); m.crumbs.children.forEach((c, i) => { c.visible = i < k * 9; }); }, () => { m.prime(0); rests(); finish(5, 'a', '舊的焊錫清乾淨了！吸焊錫記三件事：先壓活塞、等它融化、拿開烙鐵馬上吸。'); }); }); }
}

/* ---------- 焊接 ---------- */
const feedAt = (k, off) => { m.point(m.feed, JOINT(k).add(V(-.04, .04, .02)), -1.05, .72, 0, off); m.feed.fist.visible = true; };
function soldering() {
  const UP = [.3, TY + 1.3, .9], rest = () => { m.ironRest(2.35, -.7); m.all.feed.visible = m.feed.fist.visible = false; }, ALL = () => at(0, .4, -.1, 6, 3.4, [0, .8, 1]);
  put('back'); m.ready(); m.show('pcb', 'yel', 'bat', 'iron', 'stand', 'sponge', 'fan', 'smoke', 'feed'); m.lay(m.all.fan, -2.1, TY, -1.15, .7); rest(); m.cells(1); m.S.hot = 1; m.S.fanOn = true; for (const k of ['Y1', 'Y2']) m.molten(k, 0, 0); m.yelAt(...UP); ALL();
  say('a', 'normal', '把新的黃線焊上去，燈就會亮了。電池拿下來了，口罩戴好了，電風扇也開著。'); go('把黃線穿進洞裡', () => { go(); WORK('Y1'); anim(1.2, k => { const q = 1 - ease(k); m.yelAt(UP[0] * q, TY + q * 1.3, UP[2] * q); }, () => { m.yelAt(0, TY, 0); say('c', 'normal', '你在「手工具」任務學過焊接的順序。這次要自己控制時間和錫的多少。'); study('solder', '換我來焊', () => work('Y1')); }); });
  function work(key) {
    m.burn(key, 0); m.molten(key, 0, 0); m.all.feed.visible = true; WORK(key); ironAt(key, .7); feedAt(key, .6); const z = zoom = lens('solder'); let T = 0, a = 0, on = false, fe = false, io = .7, fo = .6, busy = false; z.set({ T, amt: 0, iron: 0, near: 0, burn: false }); z.write('看上面的字，就知道現在可以做什麼。'); go();
    say('a', 'focus', '自己來焊！加熱、送錫、拿開焊錫、拿開烙鐵。錫的量要停在白框裡。');
    const zone = el('div', { className: 'meter zone tin' }, '錫的量', el('div', {}, el('i', { id: 'mA' }), el('b'))), heat = el('div', { className: 'meter' }, '銅片的溫度', el('div', {}, el('i', { id: 'mT' })));
    const again = (w, t) => { sim = null; zoom = null; m.S.smoking = 0; ctrl(z.el); bad(w); go(t, () => work(key)); };
    const draw = () => ctrl(z.el, el('div', { className: 'two' }, heat, zone), opts([
      btn(on ? '拿開烙鐵' : '烙鐵碰住銅片和電線', () => { if (busy) return; if (!on) { on = true; return draw(); } on = false; if (fe && a > .05) return again('焊錫還碰著，就先拿開烙鐵，焊錫黏住了！要先拿開焊錫。', '重新焊一次'); draw(); if (a < .03) return; if (a < .7) return say('c', 'normal', '錫太少了，沒有包住電線。再加熱一次，多送一點錫。'); busy = true; go(); later(() => { sim = null; zoom = null; m.S.smoking = 0; m.molten(key, 0, 1); z.set({ T: 0 }); ctrl(z.el, why('wet')); good('a', '好漂亮的小火山！先不要動，等它變硬。', 'happy'); go('焊另外一頭', second); }, 900); }, on ? '正在加熱' : '還沒碰到', on),
      btn(fe ? '拿開焊錫' : '送焊錫進去', () => { if (busy) return; fe = !fe; if (fe && T < .5) say('c', 'normal', '銅片還不夠熱，錫化不開。先用烙鐵加熱兩到三秒。'); draw(); }, fe ? '正在送錫' : '還沒送', fe)
    ])); draw();
    sim = dt => {
      T = clamp(T + dt * (on ? (a > .05 ? .07 : T < .5 ? .2 : .1) : -.3), 0, 1.2); io = lerp(io, on ? 0 : .7, 1 - Math.exp(-dt * 9)); fo = lerp(fo, fe ? 0 : .6, 1 - Math.exp(-dt * 9)); ironAt(key, io); feedAt(key, fo); if (fe && on && T >= .5 && fo < .1) a += dt * .42;
      m.molten(key, T >= .5 && a > 0 ? 1 : 0, a); m.S.smoking = T > .5 && a > 0 ? 1 : 0; m.all.smoke.position.copy(JOINT(key)); fill('mT', T / 1.05, T > .92); fill('mA', a / 1.5, a > 1.1); z.set({ T, amt: a, iron: 1 - io / .7, near: 1 - fo / .6 });
      if (a > 1.3) return again('錫太多，變成一顆球了！用吸錫器吸掉，再焊一次。錫夠了就要趕快拿開。', '吸掉，重新焊');
      if (T >= 1.05) { m.burn(key, 1); z.set({ burn: true }); crack(); again('加熱太久，銅片翹起來了！錫流好了，就要拿開烙鐵。', '換一塊板子再試'); }
    };
  }
  function second() {
    const key = 'Y2', z = lens('solder'); WORK(key); ironAt(key, .7); feedAt(key, .6); z.set({ T: 0, amt: 0, iron: 0, near: 0, burn: false });
    m.molten(key, 0, 0); m.all.smoke.position.copy(JOINT(key)); const wipe = V(0, 0, 0);
    demo(z, DEMO.solder, '焊得很好！另外一頭換我來，一步一步做給你看。', [
      done => { z.set({ sponge: 0 }); const sp = m.all.sponge.position; anim(2.2, k => { const q = Math.min(1, k * 4), r = clamp(k * 4 - 3, 0, 1); wipe.set(sp.x - .12 + Math.sin(k * 20) * .1, TY + .12, sp.z + .05); const j = JOINT(key).add(V(.05, 0, .02)); m.point(m.iron, r > 0 ? wipe.lerp(j, ease(r)) : wipe, ...IRON, 0, r > 0 ? .7 * ease(r) : .5 * (1 - ease(q))); z.set({ sponge: k }); }, () => { z.set({ sponge: null }); done(); }); },
      done => anim(.5, k => { ironAt(key, .7 * (1 - ease(k))); z.set({ iron: ease(k) }); }, () => anim(2.5, k => z.set({ T: k * .6 }), done)),
      done => anim(.4, k => { feedAt(key, .6 * (1 - k)); z.set({ near: k }); }, () => { m.S.smoking = 1; anim(2, k => { m.molten(key, 1, k); z.set({ amt: k }); }, done); }),
      done => anim(.7, k => { feedAt(key, .6 * ease(k)); z.set({ near: 1 - ease(k) }); }, () => anim(.5, () => { }, () => anim(.7, k => { ironAt(key, .7 * ease(k)); z.set({ iron: 1 - ease(k) }); }, done))),
      done => { m.S.smoking = 0; anim(1.8, k => { const T = .6 * (1 - k); m.molten(key, clamp((T - .1) / .4, 0, 1), 1); z.set({ T, cool: clamp((T - .1) / .4, 0, 1) }); }, done); }
    ], inspect);
  }
  function inspect() { go(); rest(); BOARD(); const z = show('pick'); z.el.querySelector('p').remove(); say('a', 'normal', '兩邊都焊好了，烙鐵放回架子。考考你，哪一個焊點是好的？'); const q = opts(GOOD.map(([t, ok, w]) => btn(t, () => { if (!ok) return bad(w); ctrl(); good('c', w); go('檢查電路', renew); }))); ctrl(z.el, q); }
  function renew() {
    go(); at(0, .5, 0, 5.4, 3.2, [0, .9, 1]); say('c', 'normal', '最後三步，請照順序按。做完燈就會亮了！');
    sequence([
      { t: '打開開關', need: 2, why: '電池還沒有裝回去，打開也不會亮。', act: d => { m.sw(true); beep(700); anim(.5, k => m.lit(k), () => { mood('a', 'happy', 'cheer', true); d(); }); } },
      { t: '用電錶聽聽看有沒有嗶', need: 0, why: '', act: d => { m.show('pcb', 'bat', 'yel', 'meter', 'red', 'black'); m.cells(1); m.lay(m.meter, 1.9, TY, -.35, -.12); m.dial('beep'); m.lcd('1', ''); BOARD(); probe('Y2', 'Y1', () => { m.lcd('0.00', '', true); beep(1500, .7, .1); say('a', 'happy', '嗶——！新的黃線接通了。', 'good'); later(() => { unprobe(); m.dial('off'); m.lcd(''); d(); }, 1500); }); } },
      { t: '裝回電池', need: 1, why: '先用電錶確定新電線有接通，再裝電池。', act: d => { at(-.6, .4, 0, 4.4, 2.6, [0, .9, 1]); anim(.9, k => m.cells(1 - ease(k)), () => { beep(330); d(); }); } }
    ], () => { good('a', '亮了！電從電池出發，繞一圈又回到電池。'); go('把燈裝回小火箭', final); });
  }
  function final() { go(); ctrl(); m.show('rocket', 'tin'); m.lay(m.tin, 1.5, TY, .6); m.crumbs.visible = true; at(0, .9, -.1, 4.4, 3, [.1, .35, 1]); m.lay(m.rocket, 0, TY + .08, 0); anim(1.4, k => { m.glow(ease(k)); m.rocket.position.y = TY + .08 + Math.sin(k * Math.PI) * .5; }, () => finish(6, 'a', '小火箭的燈修好了！焊接記三件事：先加熱、再送錫、先拿開錫。烙鐵還沒收，下一關來照顧它。')); }
}

/* ---------- 收工：照顧烙鐵頭 ---------- */
const TP = V(.3, TY + .62, -.2), SP = V(-.95, TY + .11, .45);
function tipping() {
  put('back'); m.ready(); m.show('plug', 'iron', 'stand', 'sponge', 'tin', 'smoke', 'feed', 'outlet'); m.lay(A.outlet, .95, TY, 1.2); m.S.cord = [[2.6, -.2], [2.8, .4], [2.6, 1.0], [1.88, 1.2]]; A.feed.visible = false; m.S.hot = 1; m.tip(1); const SPOT = () => { m.lay(m.sponge, SP.x, TY + .05, SP.z); m.sponge.scale.set(1.5, 1, 1.5); m.lay(m.tin, TP.x, TY, TP.z + .05); }, REST = () => { m.ironRest(1.75, -.75); SPOT(); }, ALL = () => at(.5, .35, .1, 5, 3.2, [0, .85, 1]), WORK = () => at(-.1, .45, .2, 3.3, 2.5, [.05, .85, 1]); REST(); ALL();
  say('a', 'normal', '燈修好了！可是焊了這麼久，烙鐵頭變得黑黑的，焊錫都沾不上去。是不是壞掉了？'); study('tip', '換我來救它', () => { say('c', 'normal', '它沒有壞，只是要擦。擦烙鐵頭的海綿，要準備哪一種？'); ask(SPONGE, () => work()); });
  const wipeAt = w => m.point(m.iron, TMP.set(SP.x + w, SP.y + .01, SP.z), ...IRON), TMP = V(0, 0, 0);
  function work() {
    const z = zoom = lens('tip'); let w = -.1, dk = 1, over = false; WORK(); m.iron.fist.visible = true; go(); wipeAt(w); say('a', 'focus', '烙鐵很燙，只握住橘色的握把。把尖端在濕海綿上左右擦。'); z.write('黑色的氧化物被擦掉，會冒一點水蒸氣。'); const upd = () => { z.set({ dirt: dk, tin: 0, wipe: 1 }); fill('m1', 1 - dk); }; A.smoke.position.copy(SP); m.S.smoking = 1;
    drag(d => { if (over) return; const o = w; w = clamp(w + clamp(d, -.2, .2), -.3, .3); dk = Math.max(0, dk - Math.abs(w - o) * .32); wipeAt(w); m.tip(dk); upd();
      if (dk < .03) { over = true; dk = 0; m.tip(0); drop(); zoom = null; m.S.smoking = 0; z.set({ dirt: 0, wipe: 0 }); ctrl(z.el); good('c', '亮起來了！可是亮亮的烙鐵頭碰到空氣，很快又會變黑。要馬上沾焊錫。'); go('馬上沾焊錫', tin); } }, [['← 往左', 'ArrowLeft', -.1], ['往右 →', 'ArrowRight', .1]], '在畫面上左右滑，或按住下面的按鈕。', [z.el, el('div', { className: 'meter' }, '擦亮了多少', el('div', {}, el('i', { id: 'm1' })))], 'x'); upd();
  }
  const ironTo = (off = 0) => { m.point(m.iron, TP, ...IRON, 0, off); m.iron.fist.visible = true; }, feedTo = off => { A.feed.visible = true; m.feed.fist.visible = true; m.point(m.feed, TMP.copy(TP).add(V(-.03, .06, .02)), -1.05, .72, 0, off); };
  function tin() {
    const z = zoom = lens('tip'); let a = 0, on = false, fo = .6, over = false; WORK(); ironTo(); feedTo(fo); m.tip(0, 0); go(); z.set({ dirt: 0, tin: 0, wipe: 0 }); z.write('畫面用橘色表示融化的錫。真的焊錫是亮亮的銀色。'); A.smoke.position.copy(TP); say('a', 'focus', '用焊錫碰烙鐵頭，讓錫包住尖端。停在白框裡，就把焊錫拿開。');
    const zone = el('div', { className: 'meter zone tin' }, '錫的量', el('div', {}, el('i', { id: 'mA' }), el('b'))), draw = () => ctrl(z.el, zone, opts([btn(on ? '拿開焊錫' : '用焊錫碰烙鐵頭', () => { if (over) return; on = !on; if (!on && a >= .7) { over = true; return end(); } draw(); if (!on && a > .03) say('c', 'normal', '還沒有包滿，再沾一點。'); }, on ? '正在融化' : '還沒碰到', on)], true)); draw();
    sim = dt => { fo = lerp(fo, on ? 0 : .6, 1 - Math.exp(-dt * 9)); feedTo(fo); if (on && fo < .12) a += dt * .36; m.tip(0, Math.min(1.5, a)); m.S.smoking = on && a > .05 ? 1 : 0; z.set({ tin: a, feed: fo < .2 }); fill('mA', a / 1.5, a > 1.1); if (a > 1.3) { sim = null; zoom = null; m.S.smoking = 0; ctrl(z.el); A.feed.visible = false; bad('錫太多，會滴下來燙到人！在海綿上擦掉，再沾一次。'); go('擦掉，再沾一次', tin); } };
    const end = () => { sim = null; m.S.smoking = 0; anim(.5, k => feedTo(.1 + k * .6), () => { A.feed.visible = false; }); z.set({ feed: 0 }); ctrl(z.el, why('oxide')); good('a', '錫包住烙鐵頭了，又可以好好焊接了！'); go('收工前要做什麼？', last); };
  }
  function last() {
    go(); WORK(); const z = lens('tip'); z.set({ dirt: .25, tin: 0, hot: 1, wipe: 0 }); m.tip(.25, 0); A.feed.visible = false; ironTo(.4);
    demo(z, DEMO.tip, '用了一整節課，烙鐵頭又有點黑了。收工前這幾步，換我做給你看。', [
      done => { A.smoke.position.copy(SP); m.S.smoking = 1; z.set({ wipe: 1 }); anim(2.2, k => { const q = Math.min(1, k * 5); m.point(m.iron, TMP.set(SP.x + Math.sin(k * 22) * .2, SP.y + .01, SP.z), ...IRON, 0, .5 * (1 - ease(q))); const d = .25 * (1 - k); m.tip(d); z.set({ dirt: d }); }, () => { m.S.smoking = 0; z.set({ wipe: 0, dirt: 0 }); done(); }); },
      done => anim(.5, k => { ironTo(.5 * (1 - ease(k))); feedTo(.6 * (1 - ease(k))); }, () => { A.smoke.position.copy(TP); m.S.smoking = 1; anim(2, k => { m.tip(0, k * 1.1); z.set({ tin: k * 1.1, feed: 1 }); }, () => { m.S.smoking = 0; anim(.4, k => feedTo(k * .7), () => { A.feed.visible = false; z.set({ feed: 0 }); done(); }); }); }),
      done => { ALL(); anim(.7, k => ironTo(ease(k) * .9), () => { REST(); m.tip(0, 1.1); const c = m.S.cord.at(-1); anim(.9, k => { m.S.cord = [[2.6, -.2], [2.8, .4], [2.75, .95], [c[0] + ease(k) * .45, c[1]]]; }, () => { beep(300, .1); done(); }); }); },
      done => { at(1.7, .35, -.45, 2.4, 1.8, [-.35, .8, 1]); anim(3, k => { const h = clamp(1 - k * 1.5, 0, 1); m.tip(0, 1.1, h); m.S.hot = 1 - k; z.set({ hot: h }); }, done); }
    ], cold);
  }
  function cold() { go(); ALL(); say('a', 'normal', '插頭拔掉了，錫也變硬了。現在可以收進櫃子嗎？'); ask(COLD, () => finish(7, 'c', '烙鐵頭救回來了！記三件事：濕海綿擦亮、馬上沾錫、拔插頭等它涼。最後用肥皂洗手。')); }
}

/* ---------- 每一格畫面 ---------- */
function tick(dt, clock) {
  for (const a of [...anims]) { if (!anims.includes(a)) continue; a.t += dt; const k = Math.min(1, a.t / a.sec); a.f(k); if (k >= 1) { anims = anims.filter(q => q != a); a.done?.(); } }
  if (knob) for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 1) { const y = g.axes[knob.axis == 'x' ? 0 : 1]; if (Math.abs(y) > .12) knob?.move(y * dt * 1.2); }
  if (sim) sim(dt); if (zoom) zoom.step(dt);
}
function reset() { anims = []; drop(); zoom = sim = null; m.probes.r.at = m.probes.b.at = null; m.yawR = undefined; for (const k of ['r', 'b']) m.probes[k].fist.position.z = .56; m.strip.rotation.z = 0; m.rest0(); }

run({
  name: NAME, model: '三用電錶、剝線鉗、吸錫器、電烙鐵', key: 'zzz-circuit-3', scale: 1, machine: m, stages, parts, wear, self, quiz, afterWear: tie, play: [volts, breaks, stripping, sucking, soldering, tipping], tick, reset, hum: r => 90,
  hello: '糟糕，我的小火箭燈不亮了！陪我用三用電錶找出壞掉的地方，再換一條新電線，把它修好。',
  metAll: '都認識了！等一下就用這些工具，幫小火箭修燈。下一關先把自己穿戴好。',
  onPart: () => { },
  front: [V(-.1, 1.25, -.5), 7.6, 4, [0, .55, 1]], launch: [V(0, 1.6, -1.2), 5.8, 4.4, [0, .3, 1]], whole: [V(-.1, 1.2, 0), 7.2, 3.6, [0, .8, 1]],
  test: { get knob() { return knob; }, get anims() { return anims; }, get sim() { return sim; }, m }
});
