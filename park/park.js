// 園區場景：地面、夜空、三個展館。只負責「長什麼樣子」和碰撞；走路與資料在 main.js。
import * as T from 'three';
import * as Z from './zzz-model.js';
import * as D from './data.js';
const V = Z.V, M = Z.mats, RAD = 31;
export const TC = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', ST = '"Big Shoulders Stencil Display","Arial Narrow",sans-serif';
export const glowM = new T.MeshBasicMaterial({ color: '#FFB24D', toneMapped: false }), offM = Z.mat ? new T.MeshStandardMaterial({ color: '#4A5058', roughness: .7 }) : null;
export const wallM = new T.MeshStandardMaterial({ color: '#E9ECF0', roughness: .7 }), darkM = new T.MeshStandardMaterial({ color: '#343A43', roughness: .8 });
export const canvasTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const mesh = (g, geo, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
export const box = (g, w, h, d, m, x, y, z) => mesh(g, new T.BoxGeometry(w, h, d), m, x, y, z);
export const pic = (g, w, h, tex, x, y, z) => { const k = mesh(g, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }), x, y, z); k.castShadow = k.receiveShadow = false; return k; };
export const fit = (q, t, max, size, font = TC, wt = 900) => { do q.font = `${wt} ${size}px ${font}`; while (q.measureText(t).width > max && (size -= 4) > 10); };
// 展館招牌：白字、金橘底線
const sign = (g, text, w, x, y, z) => { const h = w * .22; box(g, w + .2, h + .2, .2, darkM, x, y, z - .12); pic(g, w, h, canvasTex(1024, 225, q => { q.fillStyle = '#24282E'; q.fillRect(0, 0, 1024, 225); q.fillStyle = '#E8922E'; q.fillRect(0, 209, 1024, 16); q.fillStyle = '#fff'; q.textAlign = 'center'; fit(q, text, 940, 150); q.fillText(text, 512, 158); }), x, y, z); };
export const label = (text, sub) => { const s = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(512, 128, q => { q.font = '700 58px ' + TC; const w = Math.min(500, q.measureText(text).width + 64); q.fillStyle = '#181C21dd'; q.beginPath(); q.roundRect(256 - w / 2, 18, w, 92, 22); q.fill(); q.fillStyle = sub || '#fff'; q.textAlign = 'center'; q.fillText(text, 256, 85); }), depthWrite: false, toneMapped: false })); s.scale.set(3, .75, 1); return s; };

/* ---------- 三個展館：位置、入口、資料分頁 ---------- */
export const HALLS = [
  { id: 'missions', name: '任務區', tab: 'missions', at: [-15.5, -14], tip: '六個設備安全教學' },
  { id: 'honor', name: '榮譽館', tab: 'results', at: [0, -21], tip: '看我們的比賽成績' },
  { id: 'launch', name: '發射台', tab: 'launch', at: [15.5, -14], tip: '倒數到 0，就出發' }
];
export function makePark(S) {
  const g = new T.Group(); S.add(g); const sky = new T.Group(); S.add(sky); const P = { group: g, sky, RAD, solids: [], halls: {}, hits: [], spin: [] };
  /* 夜空 */
  S.background = canvasTex(8, 512, (q, w, h) => { const r = q.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#12161B'); r.addColorStop(.6, '#2A313A'); r.addColorStop(1, '#4B5058'); q.fillStyle = r; q.fillRect(0, 0, w, h); }); S.fog = new T.Fog('#2A313A', 55, 130);
  { const n = 500, p = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, y = .08 + Math.random() * .92, r = Math.sqrt(1 - y * y * .9); p.push(Math.cos(a) * r * 115, y * 105, Math.sin(a) * r * 115); } const s = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), new T.PointsMaterial({ color: '#fff', size: 1.9, sizeAttenuation: false, transparent: true, opacity: .75, fog: false })); sky.add(s); }
  { const t = canvasTex(512, 256, (q, w, h) => { q.fillStyle = '#E4E2DC'; q.fillRect(0, 0, w, h); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const r = 3 + rnd() ** 3 * 30; q.fillStyle = `rgba(122,128,138,${.12 + rnd() * .22})`; q.beginPath(); q.arc(rnd() * w, rnd() * h, r, 0, 7); q.fill(); } }); const m = new T.Mesh(new T.SphereGeometry(10, 48, 32), new T.MeshBasicMaterial({ map: t, fog: false, toneMapped: false })); m.position.set(38, 38, -84); sky.add(m); }
  /* 地面：XY 平面的格線，中央是虛線 Z 草稿 */
  const ft = canvasTex(2048, 2048, q => { const k = 2048 / (RAD * 2); q.fillStyle = '#59616C'; q.fillRect(0, 0, 2048, 2048); q.strokeStyle = '#6D7682'; for (let i = 0; i <= RAD * 2; i++) { q.lineWidth = i % 5 == 1 ? 4 : 1.2; q.beginPath(); q.moveTo(i * k, 0); q.lineTo(i * k, 2048); q.moveTo(0, i * k); q.lineTo(2048, i * k); q.stroke(); }
    q.translate(1024, 1024); q.strokeStyle = '#8C95A1'; q.lineWidth = 2.6 * k; q.lineCap = 'round'; for (const { at: [x, z] } of HALLS) { const d = Math.hypot(x, z); q.beginPath(); q.moveTo(0, 0); q.lineTo(x * (d - 6) / d * k, z * (d - 6) / d * k); q.stroke(); }
    q.fillStyle = '#8C95A1'; q.beginPath(); q.arc(0, 0, 6.6 * k, 0, 7); q.fill(); q.fillStyle = '#E9ECF0'; q.beginPath(); q.arc(0, 0, 6 * k, 0, 7); q.fill(); q.setLineDash([22, 15]); q.lineCap = 'butt'; q.lineWidth = 7; q.strokeStyle = '#A85A12'; q.beginPath(); Z.Zp.forEach(([a, b], i) => q[i ? 'lineTo' : 'moveTo']((a - 100) * 2.5, (b - 130) * 2.5)); q.closePath(); q.stroke(); });
  const f = mesh(g, new T.CircleGeometry(RAD, 96), new T.MeshStandardMaterial({ map: ft, roughness: .95 })); f.rotation.x = -Math.PI / 2; f.castShadow = false; P.floor = f;
  const e = mesh(g, new T.CylinderGeometry(RAD, RAD - 1.5, 2, 96, 1, true), darkM, 0, -1.01, 0); e.castShadow = false; const lip = mesh(g, new T.TorusGeometry(RAD, .09, 8, 160), glowM); lip.rotation.x = Math.PI / 2; lip.castShadow = false;
  /* 路燈 */
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .26, x = Math.sin(a) * 28.6, z = Math.cos(a) * 28.6; mesh(g, new T.CylinderGeometry(.09, .12, 3.4, 10), darkM, x, 1.7, z); mesh(g, new T.SphereGeometry(.3, 16, 12), glowM, x, 3.6, z).castShadow = false; P.solids.push([x, z, .3]); }

  for (const h of HALLS) {
    const k = new T.Group(), [x, z] = h.at, ry = Math.atan2(-x, -z); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); k.updateMatrixWorld();
    const toW = (a, b) => k.localToWorld(V(a, 0, b)); h.group = k; h.ry = ry; h.solid = (a, b, r) => { const w = toW(a, b); P.solids.push([w.x, w.z, r]); };
    const front = toW(0, 6.4); h.front = [front.x, front.z]; P.halls[h.id] = h;
    const r = mesh(g, new T.RingGeometry(1.05, 1.22, 48), glowM, front.x, .03, front.z); r.rotation.x = -Math.PI / 2; r.castShadow = r.receiveShadow = false;
    build[h.id](k, h, P);
    const hb = new T.Mesh(new T.BoxGeometry(11, 7, 6), new T.MeshBasicMaterial()); hb.visible = false; hb.position.y = 3.5; hb.userData.hall = h.id; k.add(hb); hb.updateMatrixWorld(true); P.hits.push(hb);
  }
  P.wall = (a, r) => { for (const [x, z, q] of P.solids) { const dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz) || .01, m = q + r; if (d < m) { a.x = x + dx / d * m; a.z = z + dz / d * m; } } const d = Math.hypot(a.x, a.z); if (d > RAD - 1.2) { a.x *= (RAD - 1.2) / d; a.z *= (RAD - 1.2) / d; } };
  P.show = () => { for (const h of HALLS) h.show?.(); };
  return P;
}
export const flatZ = new T.ShapeGeometry(new T.Shape(Z.Zp.map(([x, y]) => new T.Vector2((x - 100) * .0068, (130 - y) * .0062))));
export const wipe = g => { for (const c of [...g.children]) { g.remove(c); c.traverse(o => { if (o.isMesh && o.material.map && o.userData.own) { o.material.map.dispose(); o.material.dispose(); } }); } };

const build = {
  /* 榮譽館：白柱、山牆、大獎盃，兩側成績板 */
  honor(k, h) {
    box(k, 11, .3, 6.4, wallM, 0, .15, -.6); box(k, 10.4, 5, .4, darkM, 0, 2.8, -3.4);
    for (const x of [-5, -1.45, 1.45, 5]) { mesh(k, new T.CylinderGeometry(.34, .4, 4.6, 24), wallM, x, 2.6, 1.9); box(k, 1, .25, 1, wallM, x, .42, 1.9); box(k, 1, .25, 1, wallM, x, 4.95, 1.9); h.solid(x, 1.9, .5); }
    box(k, 11.4, .9, 6.4, wallM, 0, 5.5, -.6); const s = new T.Shape([[-5.9, 0], [5.9, 0], [0, 2.3]].map(p => new T.Vector2(...p))); mesh(k, new T.ExtrudeGeometry(s, { depth: 6.2, bevelEnabled: false }), wallM, 0, 5.95, -3.8);
    const zz = Z.layeredZ(1.05); zz.position.set(0, 6.85, 2.4); k.add(zz); sign(k, '榮譽館', 4, 0, 5.5, 2.75); box(k, 11.5, .08, .08, glowM, 0, 5.98, 2.62);
    mesh(k, new T.CylinderGeometry(.95, 1.1, 1, 40), darkM, 0, .8, 0); const t = Z.itemOnly('rh', 'trophy'); t.scale.setScalar(2.5); t.position.set(0, 1.55, 0); k.add(t); h.solid(0, 0, 1.6);
    for (const x of [-4, 4]) for (let z = -2.6; z < 2; z += 1.4) h.solid(x, z, 1.2); for (let x = -3; x <= 3; x += 1.5) h.solid(x, -2.8, 1);
    // 兩側看板：最近兩場有名次的比賽，各列最好的兩個獎
    const bd = new T.Group(); k.add(bd);
    h.show = () => { wipe(bd); D.HONOR.events.filter(e => e.awards.length).slice(0, 2).forEach((e, i) => { pic(bd, 2.55, 2.73, canvasTex(580, 620, q => { q.fillStyle = '#F4F1EA'; q.fillRect(0, 0, 580, 620); q.fillStyle = '#24282E'; q.textAlign = 'center'; fit(q, e.series, 520, 76); q.fillText(e.series, 290, 105); q.font = '400 38px ' + TC; q.fillText([e.year, e.level].filter(Boolean).join(' '), 290, 165);
      const best = [...e.awards].sort((a, b) => a.lv - b.lv).slice(0, 2); best.forEach((x, j) => { const y = best.length > 1 ? 295 + j * 205 : 380; q.fillStyle = '#A85A12'; fit(q, x.award, 500, 104); q.fillText(x.award, 290, y); const n = x.group || x.team; q.fillStyle = '#24282E'; fit(q, n, 530, 46, TC, 700); q.fillText(n, 290, y + 66); }); }), i ? 3.4 : -3.4, 2.75, -3.17).userData.own = true; }); };
  },
  /* 任務區：開放式工坊，工作桌加六格任務板 */
  missions(k, h) {
    const wood = new T.MeshStandardMaterial({ color: '#C99A62', roughness: .75 });
    for (const x of [-5, 5]) for (const z of [-2.6, 2]) { box(k, .3, 5, .3, wallM, x, 2.5, z); h.solid(x, z, .4); } const roof = box(k, 11.4, .25, 6.2, wallM, 0, 5.35, -.3); roof.rotation.x = .09; box(k, 11.4, .07, .07, glowM, 0, 5.02, 2.72); sign(k, '任務區', 4, 0, 5.9, 2.4);
    box(k, 9.6, 3.9, .2, darkM, 0, 2.95, -2.6); box(k, 5.6, .2, 1.7, wood, 0, 1.25, .2); for (const x of [-2.5, 2.5]) for (const z of [-.4, .8]) box(k, .2, 1.2, .2, darkM, x, .6, z); for (let x = -2.4; x <= 2.4; x += 1.2) h.solid(x, .2, 1.05); for (let x = -4; x <= 4; x += 1.6) h.solid(x, -2.6, .8);
    [['hammer', -1.7, .5], ['wrench', -.3, .1], ['pencil', 1, -.5]].forEach(([n, x, r]) => { const t = Z.itemOnly('rh', n); t.rotation.set(-Math.PI / 2, 0, r); t.position.set(x, 1.5, .5); k.add(t); }); const z = Z.layeredZ(.7); z.position.set(2, 1.75, 0); k.add(z);
    const brd = new T.Group(); k.add(brd);
    h.show = () => { wipe(brd); D.LESSONS.forEach((l, i) => { const t = pic(brd, 2.8, 1.45, canvasTex(560, 290, q => { q.fillStyle = '#F4F1EA'; q.beginPath(); q.roundRect(0, 0, 560, 290, 26); q.fill(); q.fillStyle = '#24282E'; q.textAlign = 'center'; fit(q, l.name, 500, 86); q.fillText(l.name, 280, 145); q.font = '700 46px ' + TC; q.fillText('去挑戰', 280, 225); }), (i % 3 - 1) * 3.05, 3.95 - Math.floor(i / 3) * 1.65, -2.47); t.userData.own = true; }); };
  },
  /* 發射台：六層燈環高塔，火箭升空時一層層亮起來 */
  launch(k, h, P) {
    mesh(k, new T.CylinderGeometry(4, 4.3, .4, 64), darkM, 0, .2, 0); const pr = mesh(k, new T.TorusGeometry(3.7, .07, 8, 90), glowM, 0, .42, 0); pr.rotation.x = Math.PI / 2; h.solid(0, 0, 4.3);
    const H = 15, tx = -2.7; for (const [a, b] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) box(k, .16, H, .16, wallM, tx + a, H / 2, b - 1.4); for (let i = 0; i < 10; i++) { for (const z of [-.6, .6]) { const b = box(k, .1, 1.85, .1, wallM, tx, i * 1.5 + .75, z - 1.4); b.rotation.z = i % 2 ? .67 : -.67; } }
    const Y = i => 1.2 + i * 2.15; h.rungs = [1, 2, 3, 4, 5, 6].map(i => box(k, 1.7, .16, 1.7, offM, tx, Y(i), -1.4));
    sign(k, '發射台', 3.4, 0, 1.05, 4.05); box(k, .2, .7, .2, darkM, -1.2, .4, 3.9); box(k, .2, .7, .2, darkM, 1.2, .4, 3.9);
    const r = h.rocket = new T.Group(); const q0 = new T.Group(); const bg = Z.se(1.15, 2.5, 1.15, 2.6, 3.6); r.add(Z.inG('hull', () => { Z.add(bg, M.W); Z.badge(bg.userData.se, 0, 3.8, 1.5); Z.cyl(.55, .8, .6, M.D, 0, 1.1, 0); })); for (let i = 0; i < 4; i++) { const f = Z.inG('fin', () => Z.fin(.95, 1.9, 0, 2.3, 0)); f.rotation.y = i * Math.PI / 2 + Math.PI / 4; r.add(f); }
    const fl = h.flame = Z.makeFlame(); fl.scale.setScalar(1.5); fl.position.y = .9; r.add(fl); r.position.set(.9, -.4, .2); r.scale.setScalar(.92); k.add(r); h.y = h.to = -.4;
    h.to = -.4; h.light = () => h.rungs.forEach((b, i) => b.material = h.y + 3.2 > Y(i + 1) ? glowM : offM);
  }
};
