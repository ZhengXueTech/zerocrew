// 虛擬園區（公開版）：面板（查成績、安全任務、發射台）和分身換裝。
// 面板先畫好才載入 3D，所以沒有 3D 的電腦也能直接查資料。
import * as D from './data.js';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const KEY = 'zc-park-public-1';
let av = { who: 'a', head: '', rh: '', back: 'fins', buddy: 'rocket', face: 'happy', suit: 'warm', light: 'orange' };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) for (const k in av) if (typeof s[k] == 'string') av[k] = s[k]; } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(av)); } catch (e) { } };
let open = '', full = false, q = { year: '', text: '', series: '' }, P3 = null, sayT = 0;
const say = (t, ms = 5000) => { $('say').textContent = t; clearTimeout(sayT); if (t) sayT = setTimeout(() => $('say').textContent = '', ms); };

/* ---------- 分頁內容 ---------- */
const TABS = { results: '比賽成績', missions: '安全任務' };
const pills = (act, list, cur) => `<div class="pills">${list.map(([v, t]) => `<button data-act="${act}" data-v="${esc(v)}" aria-pressed="${v === cur}">${esc(t)}</button>`).join('')}</div>`;
const foot = () => { const c = D.CONTACT, m = [].concat(c.mail || []).filter(Boolean); return `<footer><p>開發：何政學（新北市立中正國中）</p>${c.tel ? `<p>${esc(c.tel)}</p>` : ''}${m.map(x => `<p><a href="mailto:${esc(x)}">${esc(x)}</a></p>`).join('')}</footer>`; };
const VIEW = {
  results() {
    const H = D.HONOR, uniq = k => [...new Set(H.events.map(e => e[k]).filter(Boolean))], t = q.text.trim().toLowerCase();
    const list = H.events.filter(e => (!q.year || e.year == q.year) && (!q.series || e.series == q.series)).map(e => ({ ...e, awards: !t || (e.name + e.level + e.series).toLowerCase().includes(t) ? e.awards : e.awards.filter(x => (x.group + x.team + x.award).toLowerCase().includes(t)) })).filter(e => e.awards.length);
    return `<div><h2>我們的比賽成績</h2><p class="s">來自社團榮譽榜，不用登入。${H.live ? '即時讀取，' : ''}資料更新到 ${esc(H.updated)}。</p><div class="big"><div><b>${H.total}</b>累積獎項</div><div><b>${H.national}</b>全國和國際賽獎項</div></div></div>
    <div><input type="search" id="kw" placeholder="找比賽、組別、隊名或獎項" aria-label="找比賽、組別、隊名或獎項" value="${esc(q.text)}">${pills('year', [['', '全部年份'], ...uniq('year').map(y => [y, y])], q.year)}${pills('series', [['', '全部比賽'], ...uniq('series').map(y => [y, y])], q.series)}</div>
    <div class="cols" id="list">${list.map(e => `<section class="match"><h3>${esc(e.name)}<span>${[e.level, e.date].filter(Boolean).map(esc).join('，')}</span></h3><ul>${e.awards.map(x => `<li><b>${esc(x.award)}</b><span>${[x.group, x.team].filter(Boolean).map(esc).join('<br>') || '本校參賽隊伍'}</span><span class="mine">${x.advance ? '晉級' : ''}</span>${x.tentative ? '<em>推定名次，待官方公告</em>' : ''}</li>`).join('')}</ul></section>`).join('') || '<p class="s" style="margin-top:24px">找不到符合的成績，換個關鍵字試試。</p>'}</div>
    <p class="s" style="margin-top:28px">要查別校或完整名次，請到<a href="https://sites.google.com/ccjhs.ntpc.edu.tw/ccjhsmaker/Contest/competition-achievements" target="_blank" rel="noopener">社團的成績查詢頁</a>。</p>`;
  },
  missions: () => `<div><h2>六個設備安全任務</h2><p class="s">選一個要用的，開始闖關。玩過任務，還是要等老師說可以，才能動手操作。</p></div><div class="less">${D.LESSONS.map(l => `<a href="${esc(l.url)}"><b>${l.name}</b><small>${l.text}</small><span>去挑戰</span></a>`).join('')}</div>`,
  launch: () => `<h2>倒數到 0，就出發</h2><p class="s">把平面的夢想，長成立體的作品。</p><div class="pills"><button data-act="launch" class="fire">點火升空</button></div>`,
  avatar: avatarView
};
const TITLE = { avatar: '我的分身', launch: '發射台' };

/* ---------- 分身 ---------- */
const GEAR = [['head', '頭上', { '': '不戴', helmet: '安全帽', goggles: '護目鏡', cap: '棒球帽', phones: '耳機' }], ['rh', '手上', { '': '空手', pencil: '大鉛筆', wrench: '扳手', hammer: '鐵鎚', zprint: '立體 Z', flag: '隊旗' }], ['back', '背後', { '': '不背', fins: '尾翼', pack: '0Z 背包', jet: '噴射筒', cape: '披風' }], ['buddy', '飛行跟班', { '': '沒有', rocket: '小火箭', sat: '小衛星', zcube: '飛行 Z' }]];
function avatarView() {
  const opt = (k, n, l) => `<h3>${n}</h3><div class="pills" style="margin:0">${l.map(([v, t, dot]) => `<button data-act="av" data-k="${k}" data-v="${v}" aria-pressed="${av[k] === v}">${dot ? `<i style="background:${dot}"></i>` : ''}${t}</button>`).join('')}</div>`;
  return opt('who', '選一隻', [['a', '小零'], ['c', '阿Z']]).replace('<h3>', '<h3 style="margin-top:0">')
    + GEAR.map(([k, n, l]) => `<h3>${n}</h3><div class="grid">${Object.entries(l).map(([v, t]) => `<button class="tile ${v ? '' : 'none'}" data-act="av" data-k="${k}" data-v="${v}" aria-pressed="${av[k] === v}">${v ? `<canvas width="160" height="160" data-item="${k}:${v}" aria-hidden="true"></canvas>` : ''}${t}</button>`).join('')}</div>`).join('')
    + opt('face', '表情', Object.entries({ normal: '待機', happy: '完成', focus: '專注', wow: '靈感', wink: '歡迎' })) + opt('suit', '太空衣', [['warm', '暖白', '#F4F1EA'], ['white', '純白', '#fff'], ['gray', '中灰', '#8E949D'], ['ink', '炭灰', '#343A43']]) + opt('light', '燈光', [['orange', '金橘', '#FFA23A'], ['white', '白', '#fff']]);
}

/* ---------- 面板 ---------- */
let last = '';
function draw() {
  $('panel').hidden = !open; document.body.classList.toggle('open', !!open); document.body.classList.toggle('full', !!open && full); $('dress').ariaPressed = open == 'avatar';
  P3?.layout(); if (!open) { last = ''; return; }
  const B = $('pb'), y = last == open ? B.scrollTop : 0; last = open;
  const fa = document.activeElement?.dataset, fk = fa?.act && `[data-act="${fa.act}"][data-v="${fa.v ?? ''}"]${fa.k ? `[data-k="${fa.k}"]` : ''}`;
  $('tabs').innerHTML = TITLE[open] ? `<h2>${TITLE[open]}</h2>` : Object.entries(TABS).map(([k, t]) => `<button role="tab" data-tab="${k}" aria-selected="${k == open}">${t}</button>`).join('');
  B.innerHTML = VIEW[open]() + (TITLE[open] ? '' : foot()); B.scrollTop = y; if (fa?.act && fa.v !== undefined) B.querySelector(fk)?.focus({ preventScroll: true }); pics();
}
const pics = () => { if (P3) $('pb').querySelectorAll('canvas[data-item]').forEach(c => P3.thumb(c)); };
const show = (tab, f = full) => { open = tab; full = f && !TITLE[tab]; draw(); };
const close = () => { open = ''; full = false; if (location.hash) history.replaceState(null, '', location.pathname + location.search); draw(); };
$('tabs').onclick = e => { const t = e.target.dataset.tab; if (t) show(t); };
$('x').onclick = close; $('find').onclick = () => show('results', true);
$('dress').onclick = () => open == 'avatar' ? close() : show('avatar', false);
const relist = () => { const t = document.createElement('div'); t.innerHTML = VIEW.results(); $('list').replaceWith(t.querySelector('#list')); };
$('pb').oninput = e => { if (e.target.id != 'kw') return; q.text = e.target.value; if (!e.isComposing) relist(); };
$('pb').addEventListener('compositionend', e => { if (e.target.id == 'kw') { q.text = e.target.value; relist(); } });
$('pb').onclick = e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const { act, v, k } = b.dataset;
  if (act == 'year' || act == 'series') { q[act] = v; draw(); }
  if (act == 'av') { av[k] = v; save(); P3?.rebuild(true); draw(); }
  if (act == 'launch' && P3) { close(); P3.launch(); }
};
addEventListener('keydown', e => { if (e.code == 'Escape' && open) close(); });
const byHash = () => { const h = location.hash.slice(1); if (TABS[h]) show(h, true); }; addEventListener('hashchange', byHash);

draw(); byHash();
D.loadHonor().then(ok => { if (!ok) return; P3?.show(); if (open == 'results') { const f = document.activeElement?.id == 'kw'; draw(); if (f) $('kw').focus(); } });
import('./world.js').then(m => m.start({ $, av: () => av, say, show, open: () => open, full: () => full })).then(w => { P3 = window.PARK = w; $('wait').remove(); w.show(); w.layout(); pics(); })
  .catch(e => { console.error(e); $('wait').textContent = '這台裝置沒辦法顯示 3D 園區，但一樣可以按「直接查資料」。'; for (const i of ['pad', 'fly', 'go', 'dress']) $(i).hidden = true; });
