// 虛擬園區（隊員版）的資料。這裡沒有任何學生資料：隊員登入後，才由社團的 GAS 依身分送來。
import SNAP from './honor-snapshot.js?v=20261228';
// 位址讀社團首頁的 config.js（SITE.api），換 GAS 時只改那一處。
const SET = typeof SITE == 'undefined' ? {} : SITE;
export const CONTACT = SET.contact || {};
const get = v => SET.api + (SET.api.includes('?') ? '&' : '?') + 'view=' + v + '&format=json';
const wait = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };

/* ---------- 比賽成績（公開） ---------- */
const clean = d => ({ updated: String(d.updated || ''), total: +d.total || 0, national: +d.national || 0, live: false,
  events: d.events.map(e => ({ id: String(e.id), year: String(e.year), name: String(e.name), series: String(e.series || ''), level: String(e.level || ''), date: String(e.date || ''), awards: (e.awards || []).map(a => ({ group: String(a.group || ''), team: String(a.team || ''), award: String(a.award || ''), lv: +a.lv || 9, advance: !!a.advance, tentative: !!a.tentative })) })) });
export let HONOR = clean(SNAP); // 先用存好的一份，讀到最新的再換掉
export async function loadHonor() {
  if (!SET.api) return false;
  try { const r = await fetch(get('honor'), { signal: wait(20000) }); if (!r.ok) return false; const d = clean(await r.json()); if (!d.events.length) return false; d.live = true; HONOR = d; return true; } catch (e) { return false; }
}
export async function loadForm() { try { const u = (await (await fetch(get('crewcfg'), { signal: wait(20000) })).json()).formUrl; return /^https:\/\//.test(u) ? u : ''; } catch (e) { return ''; } } // 索取連結的表單
export const LESSONS = [
  ['marking', '尺規畫線', '量尺寸、畫工作線，再照線加工'], ['handtools', '手工具', '圍裙、美工刀、手鋸、熱熔膠槍、電烙鐵'], ['assembly', '組裝工具', '起子、鎚子、鉗子、六角板手'], ['printer', '3D 列印機', '開始列印，再把作品取下來'],
  ['scrollsaw', '線鋸機', '推木板，切出曲線'], ['drill', '鑽床', '夾好材料，再鑽孔'], ['sander', '砂帶圓盤機', '把木頭邊緣磨平']
].map(([id, name, text]) => ({ id, name, text, url: `../safety/${id}/index.html` }));

/* ---------- 選項：要和 GAS「虛擬園區」一節的清單一致，GAS 只收清單裡的值 ---------- */
// 勳章：技能這一類讀「帳號」分頁的能力、證照；另外兩類還沒接上資料
export const MEDALS = [
  ['skill', '技能', '拿到就能使用對應的機具', ['雷切', '3D 列印', '手工具', '焊接', '無人機飛行', '程式控制', 'CAD'], true],
  ['match', '比賽', '出賽和得獎', ['首次出賽', '市賽得獎', '全國賽出賽', '全國賽得獎'], false],
  ['help', '貢獻', '幫助別人、照顧空間', ['講解員', '學長姐導師', '空間守護', '活動工作人員'], false]
];
export const AV = { who: 'a', head: '', rh: '', back: 'fins', buddy: 'rocket', face: 'happy', suit: 'warm', light: 'orange', skill: true };
export const ROOM = { wall: 'warm', floor: 'wood', a: 'bed', b: 'desk', c: 'rocket', shelf: ['z', 'lamp'], medals: true };
export const ROOM_OPT = {
  wall: ['牆面', [['warm', '暖白', '#E6E0D4'], ['gray', '中灰', '#868D97'], ['ink', '炭灰', '#3E4650'], ['wood', '淺木', '#D3AF84'], ['blue', '霧藍', '#8FB6CC']]],
  floor: ['地板', [['wood', '木地板'], ['grid', 'XY 格線'], ['rug', '圓地毯']]]
};
export const FURN = { '': '不放', bed: '睡眠艙', desk: '工作桌', sofa: '沙發', bag: '懶骨頭', plant: '盆栽', printer: '3D 列印機', scope: '望遠鏡', rocket: '0Z 火箭' };
export const SHELF = { z: '層疊 Z', stand: '手機架', gear: '齒輪組', lamp: '小夜燈', box: '收納盒', bridge: '小橋' };
export const SLOT = { a: '左後方', b: '右後方', c: '右前方' };
// 印章只列誰來過，不計總數，免得變成人氣比賽
export const STAMPS = [['wow', '好厲害', '#E8922E', '#24282E'], ['learn', '想學這個', '#24282E', '#FFFFFF'], ['idea', '好有創意', '#4FB3E8', '#24282E'], ['thanks', '謝謝幫忙', '#8CC83C', '#24282E'], ['go', '加油', '#7A808A', '#FFFFFF']];
export const coh = p => p.year ? ['orange', 'green', 'blue'][(p.year - 2026) % 3] : ''; // 2027 畢業＝草綠、2028＝天藍、2029＝橘，每三屆輪一次
export const COHN = { orange: '橘', green: '草綠', blue: '天藍', '': '灰' };
export const hasCat = (p, c) => MEDALS.find(m => m[0] == c)[3].some(x => p.medals.includes(x));

/* ---------- 登入與存檔 ---------- */
export let ME = null, MATES = [], STAFF = false, NICKS = []; // ME：自己（老師登入時沒有）；MATES：看得到的隊友
export const inside = () => !!ME || STAFF, find = id => ME?.id == id ? ME : MATES.find(m => m.id == id);
const SK = 'zc-crew-key'; let key = '';
const store = (s, f) => { try { return f(window[s]); } catch (e) { return null; } };
export const savedKey = () => store('sessionStorage', s => s.getItem(SK)) || store('localStorage', s => s.getItem(SK)) || '';
export const remembered = k => store('localStorage', s => s.getItem(SK)) === k;
export const keyOf = t => { t = String(t).trim(); const m = t.match(/[?&#]k=([^&#\s]+)/); return m ? m[1] : /^\w{12,40}$/.test(t) ? t : ''; };
async function call(act, body, keep) {
  try { const r = await fetch(SET.api, { method: 'POST', body: JSON.stringify({ ...body, act, k: key }), signal: keep ? undefined : wait(40000), keepalive: !!keep }); return await r.json(); }
  catch (e) { return { error: 'net', message: '連不上社團的資料，請檢查網路，再試一次。' }; }
}
const person = p => ({ id: String(p.id), no: String(p.id), nick: String(p.nick || ''), year: +p.year || 0, grade: +p.grade || 0, medals: p.medals || [], stamps: p.stamps || [], mine: p.mine || [], av: { ...AV, ...p.av }, room: { ...ROOM, ...p.room } });
// 登入，或重新讀取隊友的最新布置。remember：自己的裝置才記住
export async function enter(k, remember) {
  key = k; const d = await call('in');
  if (!d.ok) { if (d.error != 'net' && d.error != 'busy') forget(); return d; }
  STAFF = !!d.staff; ME = d.me ? person(d.me) : null; MATES = (d.list || []).map(person); NICKS = d.nicks || [];
  if (remember !== undefined) { store('sessionStorage', s => s.setItem(SK, k)); store('localStorage', s => remember ? s.setItem(SK, k) : s.removeItem(SK)); }
  return d;
}
export const refresh = async () => { if (dirty) await flush(); await line; return enter(key); };
function forget() { key = ''; ME = null; MATES = []; STAFF = false; NICKS = []; for (const s of ['sessionStorage', 'localStorage']) store(s, x => x.removeItem(SK)); }
// 分身和房間：停手一秒後一起存。一次只送一個，免得舊的蓋掉新的
let dirty = null, timer = 0, line = Promise.resolve(), tell = () => { };
export const onSave = f => tell = f;
const queue = f => line = line.then(f, f);
export function save(part, v) { dirty = { ...dirty, [part]: { ...dirty?.[part], ...v } }; tell('wait'); clearTimeout(timer); timer = setTimeout(flush, 1000); }
export function flush() {
  clearTimeout(timer); return queue(async () => { if (!dirty || !key) return; const b = dirty; dirty = null; const r = await call('save', b);
    if (r.ok) return tell(dirty ? 'wait' : 'ok'); dirty = { av: { ...b.av, ...dirty?.av }, room: { ...b.room, ...dirty?.room } }; tell('bad', r); });
}
export const unsaved = () => !!dirty;
addEventListener('pagehide', () => { if (dirty && key) { call('save', dirty, true); dirty = null; } });
export const setNick = nick => queue(() => call('save', { nick }));
export const stamp = (to, s, on) => queue(() => call('stamp', { to, s, on }));
export async function logout() { if (dirty) await flush(); await line; const ok = !dirty; dirty = null; clearTimeout(timer); forget(); return ok; }
