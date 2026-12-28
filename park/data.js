// 虛擬園區（公開版）的資料：比賽成績和安全教學。沒有任何學生個人資料。
import SNAP from './honor-snapshot.js';
// 位址讀社團首頁的 config.js（SITE.api），換 GAS 時只改那一處。
const SET = typeof SITE == 'undefined' ? {} : SITE;
export const CONTACT = SET.contact || {};
const clean = d => ({ updated: String(d.updated || ''), total: +d.total || 0, national: +d.national || 0, live: false,
  events: d.events.map(e => ({ id: String(e.id), year: String(e.year), name: String(e.name), series: String(e.series || ''), level: String(e.level || ''), date: String(e.date || ''), awards: (e.awards || []).map(a => ({ group: String(a.group || ''), team: String(a.team || ''), award: String(a.award || ''), lv: +a.lv || 9, advance: !!a.advance, tentative: !!a.tentative })) })) });
export let HONOR = clean(SNAP); // 先用存好的一份，讀到最新的再換掉
export async function loadHonor() {
  if (!SET.api) return false;
  try { const c = new AbortController(); setTimeout(() => c.abort(), 20000); const r = await fetch(SET.api + (SET.api.includes('?') ? '&' : '?') + 'view=honor&format=json', { signal: c.signal }); if (!r.ok) return false; const d = clean(await r.json()); if (!d.events.length) return false; d.live = true; HONOR = d; return true; } catch (e) { return false; }
}
export const LESSONS = [
  ['marking', '尺規畫線', '量尺寸、畫工作線，再照線加工'], ['handtools', '手工具', '圍裙、美工刀、手鋸、熱熔膠槍、電烙鐵'], ['printer', '3D 列印機', '開始列印，再把作品取下來'],
  ['scrollsaw', '線鋸機', '推木板，切出曲線'], ['drill', '鑽床', '夾好材料，再鑽孔'], ['sander', '砂帶圓盤機', '把木頭邊緣磨平']
].map(([id, name, text]) => ({ id, name, text, url: `../safety/${id}/index.html` }));
