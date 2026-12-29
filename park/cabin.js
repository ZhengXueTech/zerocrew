// 小艙：園區南邊的四個艙體（門牌登入後才掛上），和走進去之後的房間。房間照主人的 room 設定擺出來。
import * as T from 'three';
import * as Z from './zzz-model.js?v=20261228';
import * as D from './data.js?v=20261228';
import { mesh, box, pic, canvasTex, fit, flatZ, glowM, darkM, wallM, work, wipe, TC } from './park.js?v=20261228';
const M = Z.mats, V = Z.V;
const std = (c, r = .8, o) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o }), wood = std('#C99A62', .75), cloth = std('#E8922E', .95), soft = std('#F1EDE4', .95), leaf = std('#5E9B52', .9), screen = std('#0c0e12', .3);
const cyl = (g, a, b, h, m, x, y, z, s = 28) => mesh(g, new T.CylinderGeometry(a, b, h, s), m, x, y, z), ball = (g, r, m, x, y, z) => mesh(g, new T.SphereGeometry(r, 24, 16), m, x, y, z);

/* ---------- 家具：原點在地面中央，正面朝 +z ---------- */
const FURN = {
  bed(g) { box(g, 3.2, .45, 1.7, darkM, 0, .3, 0); box(g, 3.1, .3, 1.6, soft, 0, .66, 0); box(g, 2, .12, 1.66, cloth, .5, .85, 0); box(g, .7, .22, 1.1, M.W, -1.1, .9, 0); box(g, .16, 1.5, 1.8, wallM, -1.62, .75, 0); box(g, 3, .05, .05, glowM, 0, .2, .87); },
  desk(g) { box(g, 3, .14, 1.4, wood, 0, 1.35, 0); for (const x of [-1.3, 1.3]) box(g, .14, 1.3, 1.2, darkM, x, .65, 0); box(g, 1.3, .8, .08, darkM, -.4, 2, -.3); box(g, 1.18, .68, .02, screen, -.4, 2, -.25); const z = mesh(g, flatZ, glowM, -.4, 2, -.235); z.castShadow = false; z.scale.setScalar(.7); box(g, .1, .3, .1, darkM, -.4, 1.5, -.3); const l = work('lamp'); l.position.set(1, 1.42, -.1); l.scale.setScalar(.75); g.add(l); box(g, .8, .05, .3, M.G, -.4, 1.45, .3); },
  sofa(g) { box(g, 3, .55, 1.4, darkM, 0, .4, 0); for (const x of [-.7, .7]) box(g, 1.34, .28, 1.2, cloth, x, .8, .06); box(g, 3, 1, .35, darkM, 0, 1.1, -.6); for (const x of [-1.5, 1.5]) box(g, .35, .85, 1.4, darkM, x, .7, 0); const p = box(g, .6, .55, .2, soft, -.9, 1.2, -.25); p.rotation.set(-.25, 0, .2); },
  bag(g) { const b = ball(g, 1, cloth, 0, .62, 0); b.scale.set(1.15, .72, 1.05); const c = ball(g, .7, cloth, 0, 1.05, -.45); c.scale.set(1.2, .8, .6); },
  plant(g) { cyl(g, .5, .36, .75, M.W, 0, .38, 0); cyl(g, .46, .46, .05, darkM, 0, .75, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .18 + i * .04, k = ball(g, .42, leaf, Math.cos(a) * r * 1.4, 1.2 + (i % 5) * .28, Math.sin(a) * r * 1.4); k.scale.set(.32, 1.25, .16); k.rotation.set(Math.sin(a) * .6, -a, -Math.cos(a) * .6); } },
  printer(g) { box(g, 1.9, .9, 1.5, darkM, 0, .45, 0); for (const [x, z] of [[-.75, -.6], [.75, -.6], [-.75, .6], [.75, .6]]) box(g, .1, 1.7, .1, M.G, x, 1.75, z); box(g, 1.7, .14, 1.4, darkM, 0, 2.62, 0); box(g, 1.3, .06, 1.1, M.G, 0, 1.05, 0); box(g, 1.5, .1, .1, M.O, 0, 2.1, 0); box(g, .26, .34, .26, darkM, .25, 2, .05); const z = Z.layeredZ(.75); z.position.set(0, 1.48, -.15); g.add(z); },
  scope(g) { for (let i = 0; i < 3; i++) { const a = i * 2.094, l = cyl(g, .05, .05, 1.7, wood, Math.cos(a) * .35, .8, Math.sin(a) * .35, 10); l.rotation.set(Math.sin(a) * -.42, 0, Math.cos(a) * .42); } const t = new T.Group(); cyl(t, .24, .2, 1.5, M.W, 0, 0, 0); cyl(t, .28, .28, .2, M.O, 0, .75, 0); cyl(t, .1, .12, .35, darkM, 0, -.88, 0); t.position.set(0, 1.85, 0); t.rotation.set(-.75, 0, .35); g.add(t); },
  rocket(g) { cyl(g, .9, 1, .2, darkM, 0, .1, 0); const r = new T.Group(), q = Z.se(1.15, 2.5, 1.15, 2.6, 3.6); r.add(Z.inG('hull', () => { Z.add(q, M.W); Z.badge(q.userData.se, 0, 3.8, 1.5); Z.cyl(.55, .8, .6, M.D, 0, 1.1, 0); })); for (let i = 0; i < 4; i++) { const f = Z.inG('fin', () => Z.fin(.95, 1.9, 0, 2.3, 0)); f.rotation.y = i * Math.PI / 2 + Math.PI / 4; r.add(f); } r.scale.setScalar(.45); r.position.y = -.05; g.add(r); }
};
export const furniture = k => { const g = new T.Group(); FURN[k](g); return g; };

/* ---------- 印章：3D 留言板和面板共用同一個畫法 ---------- */
export function stampArt(q, id, s) { // 畫在 s×s
  const t = D.STAMPS.find(x => x[0] == id), on = t[2]; q.save(); q.translate(s / 2, s / 2); q.scale(s / 200, s / 200); q.rotate(-.12); q.fillStyle = on; q.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = i % 2 ? 94 : 87; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } q.fill(); const ink = t[3]; q.strokeStyle = ink; q.lineWidth = 4; q.beginPath(); q.arc(0, 0, 76, 0, 7); q.stroke(); q.fillStyle = ink; q.textAlign = 'center'; const a = t[1].slice(0, 2), b = t[1].slice(2); q.font = '900 50px ' + TC; if (b) { q.fillText(a, 0, -6); q.fillText(b, 0, 46); } else { q.font = '900 60px ' + TC; q.fillText(a, 0, 21); } q.restore();
}

/* ---------- 艙體外觀 ---------- */
const SPOT = [[5.95, 22.2], [-5.95, 22.2], [15.4, 17.1], [-15.4, 17.1]];
export function makePods(park) {
  const list = SPOT.map(([x, z], i) => {
    const ry = Math.atan2(-x, -z), k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = ry; park.group.add(k); k.updateMatrixWorld();
    cyl(k, 3.1, 3.3, .35, darkM, 0, .18, 0, 48); const s = mesh(k, new T.SphereGeometry(2.9, 48, 32, 0, 7, 0, Math.PI * .62), wallM, 0, 1.75, 0); s.scale.set(1, .95, 1); const bm = std('#7A808A', .6), bd = mesh(k, new T.TorusGeometry(2.92, .09, 8, 64), bm, 0, 1.75, 0); bd.rotation.x = Math.PI / 2;
    const dr = new T.Group(); dr.position.set(0, 1.75, 2.72); k.add(dr); const f = cyl(dr, 1.5, 1.5, .9, darkM, 0, 0, 0, 40); f.rotation.x = Math.PI / 2; const d = cyl(dr, 1.25, 1.25, .1, new T.MeshBasicMaterial({ color: '#FFCF8F', toneMapped: false }), 0, 0, .44, 40); d.rotation.x = Math.PI / 2; const r = mesh(dr, new T.TorusGeometry(1.32, .09, 10, 48), M.O, 0, 0, .47); r.castShadow = false; const zz = mesh(dr, flatZ, M.D, 0, 0, .51); zz.scale.setScalar(1.7);
    for (const sx of [-1, 1]) { const w = cyl(k, .45, .45, .2, glowM, sx * 2.35, 2.5, 1.35, 28); w.rotation.set(Math.PI / 2, 0, 0); w.rotation.z = -sx * 1.05; } cyl(k, .05, .05, 1.1, M.G, -1, 4.9, -.4); ball(k, .14, glowM, -1, 5.5, -.4);
    const front = k.localToWorld(V(0, 0, 4.9)), h = { id: 'pod-' + i, owner: '', pod: true, ry, front: [front.x, front.z], tip: '敲門參觀' }; park.solids.push([x, z, 3.2]); park.halls[h.id] = h;
    const mark = mesh(park.group, new T.RingGeometry(.85, 1, 40), glowM, front.x, .03, front.z); mark.rotation.x = -Math.PI / 2; mark.castShadow = mark.receiveShadow = false;
    const hb = new T.Mesh(new T.SphereGeometry(3.2, 12, 8), new T.MeshBasicMaterial()); hb.visible = false; hb.position.y = 2; hb.userData.pod = h.id; k.add(hb); hb.updateMatrixWorld(true); park.hits.push(hb);
    const pl = new T.Group(); k.add(pl); h.plate = (p, name, me) => { h.owner = p?.id || ''; h.name = name; bm.color.set(p && Z.COHORT[D.coh(p)] || '#7A808A'); wipe(pl); box(pl, 3.4, .8, .12, darkM, 0, 3.95, 2.6); const t = pic(pl, 3.3, .72, canvasTex(660, 144, q => { q.fillStyle = '#24282E'; q.fillRect(0, 0, 660, 144); q.fillStyle = me ? '#FFB45C' : '#fff'; q.textAlign = 'center'; fit(q, name, 620, 86); q.fillText(name, 330, 104); }), 0, 3.95, 2.68); t.userData.own = true; };
    return h;
  });
  // 門牌：自己的排第一間，其他三間給最近有更新的隊友。訪客只看到「隊員小艙」
  return { list, assign() { const o = [D.ME, ...D.MATES].filter(Boolean); list.forEach((h, i) => { const p = o[i]; h.plate(p, !D.inside() ? '隊員小艙' : !p ? '空的小艙' : p == D.ME && !p.nick ? '我的小艙' : p.nick + '的小艙', p && p == D.ME); }); } };
}

/* ---------- 房間：寬 13、深 10，前面沒有牆，像娃娃屋 ---------- */
const WALL = { warm: '#E6E0D4', gray: '#868D97', ink: '#3E4650', wood: '#D3AF84', blue: '#8FB6CC' };
const FLOOR = { wood: (q, s) => { q.fillStyle = '#B98A55'; q.fillRect(0, 0, s, s); for (let i = 0; i < 12; i++) { q.fillStyle = ['#B08A60', '#A47F56', '#AB855B'][i % 3]; q.fillRect(0, i * s / 12, s, s / 12 - 3); q.fillStyle = '#8F6739'; q.fillRect((i * 397) % s, i * s / 12, 3, s / 12); } }, grid: (q, s) => { q.fillStyle = '#59616C'; q.fillRect(0, 0, s, s); q.strokeStyle = '#7B8490'; q.lineWidth = 3; for (let i = 0; i <= 13; i++) { q.beginPath(); q.moveTo(i * s / 13, 0); q.lineTo(i * s / 13, s); q.moveTo(0, i * s / 10); q.lineTo(s, i * s / 10); q.stroke(); } }, rug: (q, s) => { q.fillStyle = '#4A515B'; q.fillRect(0, 0, s, s); q.fillStyle = '#E9E4DA'; q.beginPath(); q.ellipse(s / 2, s * .6, s * .32, s * .33, 0, 0, 7); q.fill(); q.strokeStyle = '#E8922E'; q.lineWidth = 12; q.beginPath(); q.ellipse(s / 2, s * .6, s * .29, s * .3, 0, 0, 7); q.stroke(); } };
export const SLOTS = { a: [-4.5, -3.5], b: [4.5, -3.5], c: [5, 1.2] };
export function makeRoom(S) {
  const g = new T.Group(), dyn = new T.Group(), R = { group: g, solids: [] }; g.visible = false; g.add(dyn); S.add(g);
  const wm = std(WALL.warm, .9), fm = std('#fff', .9), W = 13, DP = 10, H = 5.6; const pl = (w, h, m) => { const k = new T.Mesh(new T.PlaneGeometry(w, h), m); k.receiveShadow = true; g.add(k); return k; };
  const fl = R.floor = pl(W, DP, fm); fl.rotation.x = -Math.PI / 2; const bk = pl(W, H, wm); bk.position.set(0, H / 2, -DP / 2); for (const s of [-1, 1]) { const w = pl(DP, H, wm); w.rotation.y = -s * Math.PI / 2; w.position.set(s * W / 2, H / 2, 0); }
  const bs = box(g, W + .5, .5, DP + .5, darkM, 0, -.27, 0); bs.castShadow = false; for (const [w, d, x, z] of [[W + .5, .25, 0, -DP / 2 - .13], [.25, DP + .25, -W / 2 - .13, 0], [.25, DP + .25, W / 2 + .13, 0]]) { box(g, w, .2, d, darkM, x, H + .08, z).castShadow = false; } const e = box(g, W + .5, .06, .06, glowM, 0, -.05, DP / 2 + .28); e.castShadow = false;
  // 背牆左上：圓窗，看得到月亮
  { const w = mesh(g, new T.CircleGeometry(1.15, 48), new T.MeshBasicMaterial({ toneMapped: false, map: canvasTex(400, 400, q => { q.fillStyle = '#1A2027'; q.fillRect(0, 0, 400, 400); q.fillStyle = '#fff'; for (let i = 0; i < 60; i++) q.fillRect(i * 97 % 400, i * 61 % 400, 2 + i % 3, 2 + i % 3); q.fillStyle = '#E4E2DC'; q.beginPath(); q.arc(250, 165, 82, 0, 7); q.fill(); q.fillStyle = '#C3C2BE'; for (const [x, y, r] of [[225, 140, 18], [280, 185, 24], [240, 205, 12], [285, 125, 11]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } }) }), -4.6, 3.85, -4.96); w.castShadow = false; const r = mesh(g, new T.TorusGeometry(1.2, .13, 12, 56), M.D, -4.6, 3.85, -4.94); r.castShadow = false; }
  // 背牆中間：作品架
  for (const y of [1.45, 3.05]) { box(g, 5, .13, 1.1, wood, 0, y, -4.42); box(g, 4.9, .04, .04, glowM, 0, y - .09, -3.88); } for (const x of [-2.5, 2.5]) box(g, .13, 4.1, 1.1, darkM, x, 2.05, -4.42); box(g, 5.13, .13, 1.1, darkM, 0, 4.6, -4.42);
  const lamp = R.lamp = new T.PointLight('#FFEBD2', 0, 16, 1.4); lamp.position.set(0, 4.8, 1); S.add(lamp);
  const own = m => { m.userData.own = true; return m; };
  R.build = ({ p, room, nick, stamps }) => {
    wipe(dyn); R.solids.length = 0; wm.color.set(WALL[room.wall] || WALL.warm); fm.map?.dispose(); fm.map = canvasTex(1024, 1024, q => (FLOOR[room.floor] || FLOOR.wood)(q, 1024)); fm.needsUpdate = true;
    for (let x = -2; x <= 2; x++) R.solids.push([x, -4.5, .75]);
    // 擺飾：上三下三
    room.shelf.slice(0, 6).forEach((w, i) => { const o = work(w); o.scale.setScalar(.92); o.position.set((i % 3 - 1) * 1.6, i < 3 ? 3.12 : 1.52, -4.4); dyn.add(o); });
    for (const s in SLOTS) if (room[s]) { const f = furniture(room[s]), [x, z] = SLOTS[s]; f.position.set(x, 0, z); if (s == 'c') f.rotation.y = -1.2; dyn.add(f); R.solids.push([x, z, room[s] == 'plant' || room[s] == 'scope' ? .8 : 1.35]); }
    // 背牆右上：勳章框
    const all = D.MEDALS.flatMap(([c, , , l]) => l.filter(n => p.medals.includes(n)).map(n => c)); box(dyn, 3.3, 2.1, .1, darkM, 4.55, 4.15, -4.94); if (room.medals !== false) all.slice(0, 10).forEach((c, i) => { const n = all.length > 5 ? 5 : all.length, row = Math.floor(i / 5), q = new T.Group(); q.position.set(4.55 + (i % 5 - (Math.min(5, all.length - row * 5) - 1) / 2) * .62, all.length > 5 ? 4.58 - row * .86 : 4.15, -4.82); const h = mesh(q, new T.CylinderGeometry(.29, .29, .1, 6), { skill: M.O, match: M.PW, help: M.G }[c]); h.rotation.x = Math.PI / 2; const z = mesh(q, flatZ, c == 'match' ? M.O : M.PW, 0, 0, .06); z.scale.setScalar(.45); z.castShadow = false; dyn.add(q); });
    // 左牆：名牌旗
    const fg = own(pic(dyn, 3.6, 2.3, canvasTex(720, 460, q => { q.fillStyle = '#24282E'; q.fillRect(0, 0, 720, 460); q.fillStyle = Z.COHORT[D.coh(p)] || '#7A808A'; q.fillRect(0, 0, 720, 40); q.textAlign = 'center'; q.fillStyle = '#E8922E'; q.font = '900 92px "Big Shoulders Stencil Display",sans-serif'; q.fillText('ZERO CREW', 360, 150); q.fillStyle = '#fff'; fit(q, nick, 640, 150); q.fillText(nick, 360, 310); q.font = '900 88px "Big Shoulders Stencil Display",sans-serif'; q.fillStyle = '#B4BAC3'; q.fillText(p.no, 360, 420); }), -6.46, 3.4, -.4)); fg.rotation.y = Math.PI / 2;
    // 右牆：留言板
    const sb = own(pic(dyn, 5, 2.9, canvasTex(1000, 580, q => { q.fillStyle = '#C99A62'; q.fillRect(0, 0, 1000, 580); q.fillStyle = '#F4F1EA'; q.fillRect(22, 22, 956, 536); q.fillStyle = '#24282E'; q.font = '900 50px ' + TC; q.textAlign = 'left'; q.fillText('來過的隊友', 56, 88); stamps.slice(-10).forEach(([n, id], i) => { q.save(); q.translate(50 + i % 5 * 182, 108 + Math.floor(i / 5) * 222); stampArt(q, id, 168); q.fillStyle = '#24282E'; q.font = '700 34px ' + TC; q.textAlign = 'center'; q.fillText(n, 84, 204); q.restore(); }); }), 6.46, 3.45, -.6)); sb.rotation.y = -Math.PI / 2;
  };
  R.wall = (a, r) => { for (const [x, z, q] of R.solids) { const dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz) || .01, m = q + r; if (d < m) { a.x = x + dx / d * m; a.z = z + dz / d * m; } } a.x = Math.max(-5.5, Math.min(5.5, a.x)); a.z = Math.max(-3.9, Math.min(4.1, a.z)); };
  return R;
}
