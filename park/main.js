// 虛擬園區（隊員版）：登入、面板（查成績、勳章、任務、小艙）和分身換裝。
// 面板先畫好才載入 3D，所以沒有 3D 的電腦也能直接查資料。權限由 GAS 判斷，這裡只負責顯示。
import * as D from './data.js?v=20261228';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const KEY = 'zc-park-public-1'; // 訪客的裝扮只存在這台裝置；隊員的存在雲端
let guest = { ...D.AV };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) for (const k in guest) if (typeof s[k] == typeof guest[k]) guest[k] = s[k]; } catch (e) { }
const av = () => D.ME ? D.ME.av : guest;
let open = '', full = false, person = '', q = { year: '', text: '', series: '' }, P3 = null, sayT = 0, busy = false, oops = '', form = '', sv = '', after = '', typed = '';
const say = (t, ms = 5000) => { $('say').textContent = t; clearTimeout(sayT); if (t) sayT = setTimeout(() => $('say').textContent = '', ms); };

/* ---------- 分頁內容 ---------- */
const TABS = { results: '比賽成績', medals: '勳章', missions: '安全任務' };
const pills = (act, list, cur) => `<div class="pills">${list.map(([v, t]) => `<button data-act="${act}" data-v="${esc(v)}" aria-pressed="${v === cur}">${esc(t)}</button>`).join('')}</div>`;
const foot = () => { const c = D.CONTACT, m = [].concat(c.mail || []).filter(Boolean); return `<footer><p>開發：何政學（新北市立中正國中）</p>${c.tel ? `<p>${esc(c.tel)}</p>` : ''}${m.map(x => `<p><a href="mailto:${esc(x)}">${esc(x)}</a></p>`).join('')}</footer>`; };
const lock = (t, p) => `<div class="lock"><b>${t}</b><p>${p}</p><button class="btn go" data-act="tologin">隊員登入</button></div>`;
const COL = { skill: '#E8922E', match: '#FFFFFF', help: '#7A808A' };
const hex = (c, on) => `<svg viewBox="0 0 100 112" aria-hidden="true"><polygon points="50,4 95,30 95,82 50,108 5,82 5,30" fill="${on ? COL[c] : 'none'}" stroke="${on ? COL[c] : '#7A808A'}" stroke-width="4" ${on ? '' : 'stroke-dasharray="9 8"'}/>${on ? `<polygon transform="translate(0 -9) scale(.5)" points="68,78 132,78 132,96 90,164 132,164 132,182 68,182 68,164 110,96 68,96" fill="${c == 'match' ? '#E8922E' : '#fff'}"/>` : ''}</svg>`;
const VIEW = {
  results() {
    const H = D.HONOR, uniq = k => [...new Set(H.events.map(e => e[k]).filter(Boolean))], t = q.text.trim().toLowerCase();
    const list = H.events.filter(e => (!q.year || e.year == q.year) && (!q.series || e.series == q.series)).map(e => ({ ...e, awards: !t || (e.name + e.level + e.series).toLowerCase().includes(t) ? e.awards : e.awards.filter(x => (x.group + x.team + x.award).toLowerCase().includes(t)) })).filter(e => e.awards.length);
    return `<div><h2>我們的比賽成績</h2><p class="s">來自社團榮譽榜，不用登入。${H.live ? '即時讀取，' : ''}資料更新到 ${esc(H.updated)}。</p><div class="big"><div><b>${H.total}</b>累積獎項</div><div><b>${H.national}</b>全國和國際賽獎項</div></div></div>
    <div><input type="search" id="kw" placeholder="找比賽、組別、隊名或獎項" aria-label="找比賽、組別、隊名或獎項" value="${esc(q.text)}">${pills('year', [['', '全部年份'], ...uniq('year').map(y => [y, y])], q.year)}${pills('series', [['', '全部比賽'], ...uniq('series').map(y => [y, y])], q.series)}</div>
    <div class="cols" id="list">${list.map(e => `<section class="match"><h3>${esc(e.name)}<span>${[e.level, e.date].filter(Boolean).map(esc).join('，')}</span></h3><ul>${e.awards.map(x => `<li><b>${esc(x.award)}</b><span>${[x.group, x.team].filter(Boolean).map(esc).join('<br>') || '本校參賽隊伍'}</span><span class="mine">${x.advance ? '晉級' : ''}</span>${x.tentative ? '<em>推定名次，待官方公告</em>' : ''}</li>`).join('')}</ul></section>`).join('') || '<p class="s" style="margin-top:24px">找不到符合的成績，換個關鍵字試試。</p>'}</div>
    <p class="s" style="margin-top:28px">要查別校或完整名次，請到<a href="https://sites.google.com/ccjhs.ntpc.edu.tw/ccjhsmaker/Contest/competition-achievements" target="_blank" rel="noopener">社團的成績查詢頁</a>。</p>`;
  },
  medals() {
    const p = D.find(person) || D.ME, mine = p && p == D.ME, all = [D.ME, ...D.MATES].filter(Boolean);
    return `<div><h2>${p ? `${mine ? '你' : esc(p.nick)}拿到 ${p.medals.length} 枚技能勳章` : '十五枚勳章等你拿'}</h2><p class="s">勳章由老師認證後頒發${D.inside() ? '，同隊可以互相看' : ''}。</p>${all.length > 1 ? `<select id="whose" aria-label="看誰的勳章">${p ? '' : '<option value="">選一位隊員</option>'}${all.map(m => `<option value="${esc(m.id)}" ${m == p ? 'selected' : ''}>${m == D.ME ? '我' : esc(m.nick)}</option>`).join('')}</select>` : ''}</div>
    <div class="${full ? 'cols' : ''}">${D.MEDALS.map(([c, t, d, l, live]) => `<section><h3><i class="dot" style="background:${COL[c]}"></i>${t}：${d}</h3>${p && !live ? '<p class="s" style="margin:-4px 0 12px">這一組的紀錄還沒接上，之後才會亮。</p>' : ''}<ul class="hex">${l.map(x => { const on = p?.medals.includes(x); return `<li class="${on ? '' : 'no'}">${hex(c, on)}${x}${p && live && !on ? '<br>還沒拿到' : ''}</li>`; }).join('')}</ul></section>`).join('')}</div>${D.inside() ? '' : lock('隊員可以看自己和隊友的勳章', '用你的專屬連結登入。')}`;
  },
  missions: () => `<div><h2>七個設備安全任務</h2><p class="s">選一個要用的，開始闖關。玩過任務，還是要等老師說可以，才能動手操作。</p></div><div class="less">${D.LESSONS.map(l => `<a href="${esc(l.url)}"><b>${l.name}</b><small>${l.text}</small><span>去挑戰</span></a>`).join('')}</div>`,
  launch: () => `<h2>倒數到 0，就出發</h2><p class="s">把平面的夢想，長成立體的作品。</p><div class="pills"><button data-act="launch" class="fire">點火升空</button></div>`,
  avatar: avatarView, cabin: cabinView, rooms: roomsView, login: loginView
};
const TITLE = { avatar: '我的分身', launch: '發射台', cabin: '小艙', rooms: '小艙區', login: '隊員登入' };

/* ---------- 登入 ---------- */
function loginView() {
  if (D.inside()) return `<div class="who"><b>${D.STAFF ? '老師' : esc(D.ME.nick || '登入成功')}</b><button class="btn" data-act="logout">登出</button></div><p class="s">${D.STAFF ? '老師可以參觀每間小艙，不能改布置、不能蓋章。' : `你的編號是 ${esc(D.ME.no)}。用學校或共用的電腦，離開前記得登出。`}</p>${D.STAFF ? '' : nickView()}`;
  return `<div class="in"><h2>用你的專屬連結登入</h2><p class="s">打開社團寄給你的信，複製那條專屬連結，貼到這裡。連結就像密碼，不要給別人。</p>
    <label for="lk">專屬連結</label><input type="text" id="lk" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://…crew.html?k=…" value="${esc(typed)}" ${busy ? 'disabled' : ''}>
    <label class="ck"><input type="checkbox" id="rm" ${busy ? 'disabled' : ''}><span>這是我自己的手機或電腦，下次不用再貼</span></label>
    ${oops ? `<p class="err" role="alert">${esc(oops)}</p>` : ''}<button class="btn go" data-act="login" ${busy ? 'disabled' : ''}>${busy ? '登入中，請等幾秒…' : '登入'}</button>
    ${form ? `<p class="s" style="margin-top:20px">找不到信？<a href="${esc(form)}" target="_blank" rel="noopener">重新索取專屬連結</a>，每個月最多 3 次。</p>` : ''}</div>`;
}
const nickView = () => { const used = new Set(D.MATES.map(m => m.nick)); return `<h3>${D.ME.nick ? '換暱稱' : '先選一個暱稱'}</h3><p class="s" style="margin:-4px 0 12px">隊友會用這個名字認你。變暗的已經有人用了。</p><div class="pills" style="margin:0">${D.NICKS.map(n => `<button data-act="nick" data-v="${esc(n)}" aria-pressed="${n === D.ME.nick}" ${used.has(n) || busy ? 'disabled' : ''}>${esc(n)}</button>`).join('')}</div>`; };
async function login(k, remember) {
  if (busy) return; busy = true; oops = ''; draw();
  const d = await D.enter(k, remember); busy = false;
  if (d.ok || d.error == 'key') typed = ''; if (!d.ok) { oops = d.message || '登入失敗，請再試一次。'; return show('login', false); }
  person = ''; await P3?.team(); const n = D.ME?.nick;
  if (D.STAFF) { show(after || 'rooms', false); say('老師好，可以參觀隊員的小艙。'); } else if (!n) show('login', false); else { show(after || '', false); say(`歡迎回來，${n}。`); } after = '';
}
async function logout() { say(D.unsaved() ? '正在存檔…' : ''); const lost = !await D.logout(); person = sv = oops = typed = ''; await P3?.team(); close(); say(lost ? '已經登出，但最後改的布置沒有存到。' : '已經登出。這台裝置不會留下你的連結。', 8000); }
const tologin = to => { after = to || ''; oops = ''; show('login', false); $('lk')?.focus(); };

/* ---------- 分身 ---------- */
const GEAR = [['head', '頭上', { '': '不戴', helmet: '安全帽', goggles: '護目鏡', cap: '棒球帽', phones: '耳機' }], ['rh', '手上', { '': '空手', pencil: '大鉛筆', wrench: '扳手', hammer: '鐵鎚', zprint: '立體 Z', flag: '隊旗' }], ['back', '背後', { '': '不背', fins: '尾翼', pack: '0Z 背包', jet: '噴射筒', cape: '披風' }], ['buddy', '飛行跟班', { '': '沒有', rocket: '小火箭', sat: '小衛星', zcube: '飛行 Z' }]];
function avatarView() {
  const a = av(), opt = (k, n, l) => `<h3>${n}</h3><div class="pills" style="margin:0">${l.map(([v, t, dot]) => `<button data-act="av" data-k="${k}" data-v="${v}" aria-pressed="${a[k] === v}">${dot ? `<i style="background:${dot}"></i>` : ''}${t}</button>`).join('')}</div>`;
  return saved() + opt('who', '選一隻', [['a', '小零'], ['c', '阿Z']]).replace('<h3>', '<h3 style="margin-top:0">')
    + (D.ME ? (D.hasCat(D.ME, 'skill') ? `<h3>勳章</h3><div class="pills" style="margin:0"><button data-act="badge" aria-pressed="${a.skill}"><i style="background:${COL.skill}"></i>戴上技能勳章</button></div>` : '') + `<p class="s" style="margin-top:14px">燈環、臂章和吊牌照你的年級自動換，屆別色是${D.COHN[D.coh(D.ME)]}。</p>` : '')
    + GEAR.map(([k, n, l]) => `<h3>${n}</h3><div class="grid">${Object.entries(l).map(([v, t]) => `<button class="tile ${v ? '' : 'none'}" data-act="av" data-k="${k}" data-v="${v}" aria-pressed="${a[k] === v}">${v ? `<canvas width="160" height="160" data-item="${k}:${v}" aria-hidden="true"></canvas>` : ''}${t}</button>`).join('')}</div>`).join('')
    + opt('face', '表情', Object.entries({ normal: '待機', happy: '完成', focus: '專注', wow: '靈感', wink: '歡迎' })) + opt('suit', '太空衣', [['warm', '暖白', '#F4F1EA'], ['white', '純白', '#fff'], ['gray', '中灰', '#8E949D'], ['ink', '炭灰', '#343A43']]) + opt('light', '燈光', [['orange', '金橘', '#FFA23A'], ['white', '白', '#fff']]);
}

/* ---------- 小艙 ---------- */
const sPic = s => `<canvas width="132" height="132" data-stamp="${s}" aria-hidden="true"></canvas>`, nameS = s => D.STAMPS.find(x => x[0] == s)[1];
const wallS = p => p.stamps.length ? `<ul class="stamps">${p.stamps.map(([n, s]) => `<li>${sPic(s)}${esc(n)}<span class="vh">：${nameS(s)}</span></li>`).join('')}</ul>` : `<p class="s">${p == D.ME ? '還沒有人來過。先去隊友家串門子吧。' : '還沒有人蓋章。'}</p>`;
const saved = () => D.ME ? `<p id="sv" role="status">${sv}</p>` : '';
function roomsView() {
  if (!D.inside()) return '<div><h2>小艙區</h2><p class="s">每個隊員有一間自己布置的小艙，同隊才能串門子。</p></div>' + lock('登入後可以進小艙', '用你的專屬連結登入。');
  const row = (p, own) => `<button data-act="visit" data-v="${esc(p.id)}"><b>${own ? '我的小艙' : esc(p.nick) + '的小艙'}</b><small>${own ? '布置房間，看誰來過' : p.stamps.length ? `最近來過：${esc([...new Set(p.stamps.map(s => s[0]))].slice(-3).join('、'))}` : '還沒有人蓋章'}</small><span class="${own ? 'ok' : ''}">${own ? '回家' : '串門子'}</span></button>`;
  return `<div><h2>想去誰的小艙？</h2><p class="s">隊友不在線上也可以參觀。</p></div><div class="less">${D.ME ? row(D.ME, true) : ''}${D.MATES.map(m => row(m)).join('')}</div>${D.MATES.length ? '' : '<p class="s" style="margin-top:16px">還沒有其他隊友選好暱稱。等他們登入，小艙就會出現在這裡。</p>'}<div class="pills"><button data-act="refresh" ${busy ? 'disabled' : ''}>${busy ? '讀取中…' : '讀取最新布置'}</button></div>${P3 ? '' : '<p class="s">這台裝置沒辦法顯示 3D，所以進不了小艙。</p>'}`;
}
function cabinView() {
  const w = P3?.where(), p = w && D.find(w); if (!p) return roomsView();
  if (p != D.ME) return `<h2>${D.ME ? '蓋個章給' + esc(p.nick) : esc(p.nick) + '的小艙'}</h2>${D.ME ? `<p class="s">再按一次可以收回。</p>${D.ME.nick ? `<div class="stampb">${D.STAMPS.map(([s, t]) => `<button data-act="stamp" data-v="${s}" aria-pressed="${p.mine.includes(s)}">${sPic(s)}${t}</button>`).join('')}</div>` : '<div class="pills"><button data-act="tologin">先選暱稱，才能蓋章</button></div>'}` : ''}
    <h3>來過的隊友</h3>${wallS(p)}<div class="pills"><button data-act="medalsof" data-v="${esc(w)}">看${esc(p.nick)}的勳章</button></div>`;
  const r = p.room, pl = (k, [n, l]) => `<h3>${n}</h3><div class="pills" style="margin:0">${l.map(([v, t, c]) => `<button data-act="room" data-k="${k}" data-v="${v}" aria-pressed="${r[k] === v}">${c ? `<i style="background:${c}"></i>` : ''}${t}</button>`).join('')}</div>`;
  return `<h2>布置你的小艙</h2><p class="s">${p.nick ? '同隊的人都能進來參觀。' : '選好暱稱，隊友才看得到你的小艙。'}</p>${saved()}<h3 style="margin-top:12px">誰來過</h3>${wallS(p)}${Object.entries(D.ROOM_OPT).map(([k, o]) => pl(k, o)).join('')}
    <h3>架上要擺什麼</h3><div class="grid">${Object.entries(D.SHELF).map(([v, t]) => `<button class="tile" data-act="shelf" data-v="${v}" aria-pressed="${r.shelf.includes(v)}"><canvas width="160" height="160" data-work="${v}" aria-hidden="true"></canvas>${t}</button>`).join('')}</div>
    ${p.medals.length ? `<h3>牆上的勳章</h3><div class="pills" style="margin:0"><button data-act="medal" aria-pressed="${r.medals}">掛出來</button></div>` : ''}
    ${Object.entries(D.SLOT).map(([k, n]) => `<h3>${n}的家具</h3><div class="grid">${Object.entries(D.FURN).map(([v, t]) => `<button class="tile ${v ? '' : 'none'}" data-act="room" data-k="${k}" data-v="${v}" aria-pressed="${r[k] === v}">${v ? `<canvas width="160" height="160" data-item="furn:${v}" aria-hidden="true"></canvas>` : ''}${t}</button>`).join('')}</div>`).join('')}`;
}

/* ---------- 面板 ---------- */
let last = '';
function draw() {
  $('panel').hidden = !open; document.body.classList.toggle('open', !!open); document.body.classList.toggle('full', !!open && full); $('dress').ariaPressed = open == 'avatar';
  $('login').textContent = D.inside() ? D.STAFF ? '老師' : D.ME.nick || '選暱稱' : busy ? '登入中…' : '隊員登入';
  P3?.layout(); if (!open) { last = ''; $('pb').textContent = ''; return; }
  const B = $('pb'), y = last == open ? B.scrollTop : 0; last = open;
  const fa = document.activeElement?.dataset, fk = fa?.act && `[data-act="${fa.act}"][data-v="${fa.v ?? ''}"]${fa.k ? `[data-k="${fa.k}"]` : ''}`;
  $('tabs').innerHTML = TITLE[open] ? `<h2>${open == 'login' && D.inside() ? '我的帳號' : TITLE[open]}</h2>` : Object.entries(TABS).map(([k, t]) => `<button role="tab" data-tab="${k}" aria-selected="${k == open}">${t}</button>`).join('');
  B.innerHTML = VIEW[open]() + (TITLE[open] ? '' : foot()); B.scrollTop = y; if (fa?.act && fa.v !== undefined) B.querySelector(fk)?.focus({ preventScroll: true }); pics();
}
const pics = () => { if (P3) $('pb').querySelectorAll('canvas[data-work],canvas[data-item],canvas[data-stamp]').forEach(c => P3.thumb(c)); };
const show = (tab, f = full) => { open = tab; full = f && !TITLE[tab]; draw(); };
const close = () => { open = ''; full = false; if (location.hash) history.replaceState(null, '', location.pathname + location.search); draw(); };
D.onSave((s, r) => { sv = s == 'wait' ? '存檔中…' : s == 'ok' ? '已存好' : `還沒存到雲端：${esc(r.message || '')}<button data-act="resave">再存一次</button>`; const e = $('sv'); if (e) e.innerHTML = sv; else if (s == 'bad') say('剛剛的改變還沒存到雲端，請檢查網路。', 9000); });
$('tabs').onclick = e => { const t = e.target.dataset.tab; if (t) show(t); };
$('x').onclick = close; $('find').onclick = () => show('results', true);
$('dress').onclick = () => open == 'avatar' ? close() : show('avatar', false);
$('login').onclick = () => open == 'login' ? close() : D.inside() ? show('login', false) : tologin();
const relist = () => { const t = document.createElement('div'); t.innerHTML = VIEW.results(); $('list').replaceWith(t.querySelector('#list')); };
$('pb').oninput = e => { if (e.target.id != 'kw') return; q.text = e.target.value; if (!e.isComposing) relist(); };
$('pb').addEventListener('compositionend', e => { if (e.target.id == 'kw') { q.text = e.target.value; relist(); } });
$('pb').onchange = e => { if (e.target.id == 'whose') { person = e.target.value; draw(); P3?.show(); $('whose').focus(); } };
const doLogin = () => { typed = $('lk').value; const k = D.keyOf(typed); if (!k) { oops = '這不像專屬連結。請整條複製，裡面會有 k= 和一串英文數字。'; return draw(); } login(k, $('rm').checked); };
$('pb').addEventListener('keydown', e => { if (e.key == 'Enter' && e.target.id == 'lk') doLogin(); });
const edit = (part, v) => { Object.assign(D.ME[part], v); D.save(part, v); };
$('pb').onclick = async e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const { act, v, k } = b.dataset;
  if (act == 'tologin') tologin(D.inside() ? 'cabin' : open);
  if (act == 'login') doLogin();
  if (act == 'logout') logout();
  if (act == 'resave') D.flush();
  if (act == 'year' || act == 'series') { q[act] = v; draw(); }
  if (act == 'av') { if (D.ME) edit('av', { [k]: v }); else { guest[k] = v; try { localStorage.setItem(KEY, JSON.stringify(guest)); } catch (x) { } } P3?.rebuild(true); draw(); }
  if (act == 'badge') { edit('av', { skill: !D.ME.av.skill }); P3?.rebuild(true); draw(); }
  if (act == 'nick' && v != D.ME.nick) {
    const first = !D.ME.nick; busy = true; draw(); const r = await D.setNick(v); busy = false; if (!D.ME) return;
    if (r.ok) { D.ME.nick = v; P3?.rebuild(); P3?.plates(); P3?.redo(); if (first && P3) { P3.enter(D.ME.id); show('cabin', false); } else draw(); say(`你好，${v}！`); } else { draw(); say(r.message); }
  }
  if (act == 'visit') { if (!P3) return; P3.enter(v); show('cabin', false); }
  if (act == 'refresh') { busy = true; draw(); const r = await D.refresh(); busy = false; if (r.ok) await P3?.team(); else { say(r.message); if (!D.inside()) { oops = r.message; await P3?.team(); return show('login', false); } } show('rooms', false); }
  if (act == 'medalsof') { person = v; P3?.show(); show('medals', false); }
  if (act == 'room' || act == 'shelf' || act == 'medal') { const r = D.ME.room; edit('room', act == 'room' ? { [k]: v } : act == 'medal' ? { medals: !r.medals } : { shelf: Object.keys(D.SHELF).filter(x => r.shelf.includes(x) != (x == v)) }); P3?.redo(); draw(); }
  if (act == 'stamp') {
    const p = D.find(P3.where()), on = !p.mine.includes(v), me = D.ME.nick, old = [p.mine, p.stamps];
    p.mine = on ? [...p.mine, v] : p.mine.filter(x => x != v); p.stamps = on ? [...p.stamps, [me, v]].slice(-10) : p.stamps.filter(([n, s]) => n != me || s != v);
    const redo = c => { if (P3.where() == p.id) { P3.redo(c); if (open == 'cabin') draw(); } }; redo(on); say(on ? `「${nameS(v)}」蓋好了！` : '收回了。');
    const r = await D.stamp(p.id, v, on); if (!r.ok) { [p.mine, p.stamps] = old; redo(); say(r.message, 8000); }
  }
  if (act == 'launch' && P3) { close(); P3.launch(); }
};
addEventListener('keydown', e => { if (e.code == 'Escape') open ? close() : P3?.leave(); });

/* ---------- 開始 ---------- */
// 專屬連結也可以直接接在網址後面（#k=…）：讀完馬上從網址列拿掉
const url = D.keyOf(location.hash) || D.keyOf(location.search); if (url) history.replaceState(null, '', location.pathname);
const byHash = () => { const k = D.keyOf(location.hash); if (k) { history.replaceState(null, '', location.pathname); return D.inside() ? 0 : login(k, D.remembered(k)); } const h = location.hash.slice(1); if (TABS[h]) show(h, true); }; addEventListener('hashchange', byHash);
draw(); byHash();
const first = url || D.savedKey(); if (first) login(first, url ? D.remembered(url) : undefined);
D.loadForm().then(u => { form = u; if (open == 'login' && !$('lk')?.value) draw(); });
D.loadHonor().then(ok => { if (!ok) return; P3?.show(); if (open == 'results') { const f = document.activeElement?.id == 'kw'; draw(); if (f) $('kw').focus(); } });
import('./world.js?v=20261228').then(m => m.start({ $, D, av, say, show, room: id => { const p = D.find(id); return { p, room: p.room, nick: p.nick || '我', stamps: p.stamps }; }, person: () => D.find(person) || D.ME, open: () => open, full: () => full, pickMate: id => { person = id; P3.show(); show('medals', false); } })).then(async w => { P3 = window.PARK = w; $('wait').remove(); await w.team(); w.layout(); if (open) draw(); })
  .catch(e => { console.error(e); if ($('wait')) $('wait').textContent = '這台裝置沒辦法顯示 3D 園區，但一樣可以按「直接查資料」。'; for (const i of ['pad', 'fly', 'go', 'dress']) $(i).hidden = true; });
