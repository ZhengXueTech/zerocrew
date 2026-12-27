// Bambu Lab（拓竹）X1-Carbon Combo 模型（含 AMS）。單位：1 = 100 mm。
// 官方快速指南有的尺寸：機身 389×389×457、列印範圍 256×256×256。零件位置照官方指南的圖和 Wiki 照片；AMS 和內部零件大小是估的。前面（操作者）是 +z，操作者右手邊是 +x。
import * as T from 'three';
import { mat, Zp } from './zzz-model.js';

const NZ = 3.12, DROP = .4;   // 噴頭先照 NZ 建好，再整組往下移
export const TIP = NZ - DROP, TOP = 4.57, H = .42;   // 噴嘴高度、機身高度、作品高度
const V = (x, y, z) => new T.Vector3(x, y, z);
const SIL = mat('#CDD1D7', { roughness: .38, metalness: .45 }), SIL2 = mat('#B9BEC6', { roughness: .45, metalness: .4 }), DK = mat('#34383E', { roughness: .7 }), BLK = mat('#1F2226', { roughness: .6, clearcoat: .15 }), LGT = mat('#D7DADE', { roughness: .5 }), ROD = mat('#2A2D32', { roughness: .35 }), STEEL = mat('#A9AFB7', { roughness: .25, metalness: .85 }), BRS = mat('#C9A04A', { roughness: .3, metalness: .8 }), ORG = mat('#E8922E', { roughness: .5 }), WHT = mat('#EEF0F3'), RED = mat('#C4231F', { roughness: .3 }), GRN = mat('#3E9B4F'), PEI = mat('#3A3E45', { roughness: .85, clearcoat: 0 });
const glass = (o, c = '#C9D6E2') => new T.MeshPhysicalMaterial({ color: c, transparent: true, opacity: o, roughness: .05, clearcoat: 1, side: T.DoubleSide, depthWrite: false });
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const draw = (...a) => { f(g, w, h, ...a); t.needsUpdate = true; }; return { t, draw }; };

export function makePrinter() {
  const root = new T.Group(), part = {}; let G = root;
  const grp = (name, p = root) => { const g = new T.Group(); g.name = name; p.add(g); G = g; part[name] = g; return g; };
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  const box = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (r, h, m, x, y, z, ax = 'y', r2 = r, seg = 32) => { const o = add(new T.CylinderGeometry(r, r2, h, seg), m, x, y, z); if (ax == 'x') o.rotation.z = Math.PI / 2; if (ax == 'z') o.rotation.x = Math.PI / 2; return o; };
  const tube = (p, r, m, seg = 60) => add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => V(...q))), seg, r, 10), m);
  const rrect = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const ext = (s, h, m, b = .02) => add(new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 16 }).translate(0, 0, b), m);
  const ringOf = (w, h, r, t) => { const s = rrect(w, h, r); s.holes.push(new T.Path(rrect(w - 2 * t, h - 2 * t, Math.max(.02, r - t)).getPoints(12))); return s; };
  const flatRing = (y, hgt, t, m) => { const o = ext(ringOf(3.89, 3.89, .28, t), hgt, m, .015); o.rotation.x = -Math.PI / 2; o.position.y = y; return o; };

  // 機身：上下環、四根柱、左右側板、後板、前上橫板
  grp('body'); { const o = ext(rrect(3.85, 3.85, .26), .16, DK, .02); o.rotation.x = -Math.PI / 2; o.position.y = .06; } for (const x of [-1.4, 1.4]) for (const z of [-1.4, 1.4]) cyl(.2, .08, BLK, x, .04, z);
  flatRing(.12, .14, .2, SIL); flatRing(4.4, .17, .24, SIL); for (const x of [-1.74, 1.74]) for (const z of [-1.74, 1.74]) cyl(.2, 4.3, SIL, x, 2.3, z);
  for (const x of [-1, 1]) { box(.05, 4.2, 3.4, SIL2, x * 1.9, 2.3, 0); box(.03, 4.1, 3.4, DK, x * 1.86, 2.3, 0); } box(3.45, 4.2, .05, SIL2, 0, 2.3, -1.9); box(3.45, 4.1, .03, DK, 0, 2.3, -1.86); box(3.5, .82, .08, SIL, 0, 4.06, 1.88); box(3.5, .78, .03, DK, 0, 4.06, 1.82);
  { const { t, draw } = canvas(640, 120, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#565C64'; g.font = '700 70px "Space Grotesk",Arial'; g.textBaseline = 'middle'; g.fillText('X1-Carbon', 150, h / 2); }); draw(); const o = add(new T.PlaneGeometry(1.5, .28), new T.MeshBasicMaterial({ map: t, transparent: true }), .8, 4.12, 1.925); o.castShadow = o.receiveShadow = false; }
  // 內部：絲桿、燈、鏡頭、廢料滑槽
  grp('inside'); for (const [x, z] of [[-1.62, 1.1], [1.62, 1.1], [0, -1.7]]) { cyl(.05, 3.1, STEEL, x, 1.8, z); cyl(.035, 3.1, STEEL, x + (x ? 0 : .2), 1.8, z - (x ? .22 : 0)); } { const o = box(.05, .08, 1.5, new T.MeshBasicMaterial({ color: '#FFF6E2' }), -1.8, 3.35, .6); o.castShadow = false; } box(.2, .16, .26, BLK, -1.72, 3.35, 1.5); cyl(.05, .04, glass(.7, '#223'), -1.6, 3.35, 1.55, 'x'); box(.16, 1.0, 1.0, BLK, -1.76, 2.2, .1); cyl(.36, .02, SIL2, -1.67, 2.25, .1, 'x'); box(.5, 1.1, .3, BLK, -.75, 2.75, -1.68); { const l = new T.PointLight('#FFF1DC', 5, 5, 1.6); l.position.set(-1.2, 3.2, 1.2); G.add(l); }
  // 前門（左邊是鉸鏈）
  const door = grp('door'); door.position.set(-1.72, 0, 1.93); { const o = add(new T.BoxGeometry(3.44, 3.34, .05), glass(.13), 1.72, 1.95, 0); o.castShadow = false; for (const [w, h, x, y] of [[3.44, .1, 1.72, .33], [3.44, .1, 1.72, 3.57], [.1, 3.3, .05, 1.95], [.1, 3.3, 3.39, 1.95]]) box(w, h, .055, BLK, x, y, 0).castShadow = false; box(.12, .46, .14, SIL, 3.42, 2.2, .07); }
  // 螢幕（左上）和兩個按鍵（右上）
  grp('screen'); { const g = new T.Group(); g.position.set(-1.02, 4.2, 2.06); g.rotation.x = -.18; G.add(g); G = g; const o = ext(rrect(1.36, .86, .08), .1, BLK, .02); o.position.z = -.05; } const scr = canvas(640, 380, (g, w, h, n, b, run) => { g.fillStyle = '#15181C'; g.fillRect(0, 0, w, h); g.fillStyle = run ? '#E8922E' : '#3A4048'; g.beginPath(); g.roundRect(24, 24, 592, 84, 16); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '700 48px "Noto Sans TC",sans-serif'; g.fillText(run || '待機', 320, 68); [['噴頭', n], ['熱床', b]].forEach(([t, v], i) => { const x = 170 + i * 300; g.fillStyle = '#B4BAC3'; g.font = '700 42px "Noto Sans TC",sans-serif'; g.fillText(t, x, 170); g.fillStyle = v > 45 ? '#FF8A5C' : '#8FD0A0'; g.font = '700 100px "Space Grotesk",Arial'; g.fillText(v + '°', x + 12, 275); }); }); { const p = add(new T.PlaneGeometry(1.24, .74), new T.MeshBasicMaterial({ map: scr.t, toneMapped: false }), 0, 0, .057); p.castShadow = false; }
  grp('pause'); for (const x of [1.1, 1.42]) cyl(.075, .05, x > 1.2 ? ORG : WHT, x, 4.585, 1.72); part.pause.children[1].name = 'p';
  // 熱床和列印板
  const bed = grp('bed'); { const o = ext(rrect(2.7, 2.7, .1), .14, SIL2, .02); o.rotation.x = -Math.PI / 2; o.position.y = -.2; } box(3.0, .12, .3, BLK, 0, -.24, 1.1); box(.4, .12, 1, BLK, 0, -.24, -1.3);
  const plate = grp('plate'), pg = new T.BoxGeometry(2.6, .035, 2.6, 40, 1, 1), P0 = pg.attributes.position.clone(); add(pg, PEI, 0, -.018, 0); box(.5, .03, .12, PEI, 0, -.018, 1.35);
  const item = grp('item', plate); { const s = new T.Shape(); Zp.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo']((x - 100) / 78, -(y - 130) / 78)); const o = add(new T.ExtrudeGeometry(s, { depth: H, bevelEnabled: false }), ORG); o.rotation.x = -Math.PI / 2; }
  // 上一個人的作品
  const old = grp('old', plate); { const o = cyl(.3, .5, GRN, .7, .25, .55, 'y', .34, 6); o.rotation.y = .3; }
  // 橫樑和噴頭
  const gan = grp('gantry'); for (const y of [3.62, 3.86]) cyl(.045, 3.3, ROD, 0, y, 0, 'x'); for (const x of [-1.66, 1.66]) box(.2, .44, .34, BLK, x, 3.72, 0); part.gantry.traverse(o => { o.castShadow = false; });
  const head = grp('head'); { const o = ext(rrect(.72, .82, .1), .62, LGT, .03); o.position.set(0, 3.78, -.24); } cyl(.2, .05, BLK, 0, 3.86, .39, 'z'); cyl(.06, .06, SIL, 0, 3.86, .4, 'z'); box(.5, .16, .5, BLK, 0, 3.32, .06); cyl(.1, .1, BLK, 0, 3.25, .06); cyl(.075, .09, BRS, 0, NZ + .05, .06, 'y', .02);
  const heat = add(new T.SphereGeometry(.09, 16, 12), new T.MeshBasicMaterial({ color: '#FF6A33', transparent: true, opacity: 0, toneMapped: false }), 0, NZ + .07, .06); heat.castShadow = false;
  // 炒麵：印壞的料
  const mess = grp('mess', head); { let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 9; k++) { const p = []; let a = rnd() * 6; for (let i = 0; i < 16; i++) { a += .8 + rnd() * .5; const r = .12 + rnd() * .34; p.push([Math.cos(a) * r, -.02 - rnd() * .42, Math.sin(a) * r]); } tube(p, .017, ORG, 110); } } mess.position.set(0, NZ, .06);
  // AMS：四個料盤、透明上蓋
  const ams = grp('ams'); { const o = ext(ringOf(3.68, 2.83, .2, .1), .95, SIL2, .015); o.rotation.x = -Math.PI / 2; o.position.y = TOP + .02; const f = ext(rrect(3.6, 2.75, .18), .1, DK, .01); f.rotation.x = -Math.PI / 2; f.position.y = TOP + .02; }
  { const s = new T.Shape(); s.moveTo(-1.38, 0); s.bezierCurveTo(-1.38, 1.0, -.7, 1.22, .1, 1.22); s.bezierCurveTo(.9, 1.22, 1.38, .8, 1.38, 0); const g = new T.ExtrudeGeometry(s, { depth: 3.62, bevelEnabled: false, curveSegments: 24 }); g.translate(0, 0, -1.81); const o = add(g, glass(.16, '#E4EAF0'), 0, TOP + .97, 0); o.rotation.y = -Math.PI / 2; o.castShadow = false; }
  const spools = []; ['#E8922E', '#F1F2F4', '#7A808A', '#24282E'].forEach((c, i) => { const g = new T.Group(); g.position.set(-1.29 + i * .86, TOP + 1.05, -.05); ams.add(g); spools.push(g); G = g; const cm = mat(c, { roughness: .55 }); for (const s of [-1, 1]) { const o = add(new T.RingGeometry(.28, .98, 48), new T.MeshPhysicalMaterial({ color: '#4A5058', roughness: .6, side: T.DoubleSide }), s * .33, 0, 0); o.rotation.y = Math.PI / 2; } const o = cyl(.84, .6, cm, 0, 0, 0, 'x', .84, 48); o.name = 'f'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; cyl(.07, .68, DK, 0, Math.cos(a) * .55, Math.sin(a) * .55, 'x'); } });
  const tan = grp('tangle', ams); { const p = []; for (let i = 0; i < 40; i++) { const a = i * .62; p.push([-1.29 + Math.sin(i * 1.7) * .3, TOP + 1.05 + Math.cos(a) * (.95 + (i % 5) * .06), -.05 + Math.sin(a) * (.95 + (i % 3) * .08)]); } tube(p, .022, ORG, 300); }
  // 背面：料管、緩衝器、出料口、電源開關和插座
  grp('back'); tube([[0, 5.2, -1.4], [0, 5.3, -1.95], [.9, 4.9, -2.25], [1.2, 3.8, -2.15], [.6, 3.1, -2.1]], .035, WHT); tube([[-.1, 3.1, -2.1], [-1.2, 3.3, -2.15], [-1.45, 4.0, -2.1], [-1.2, 4.3, -1.95]], .035, WHT); box(.8, .3, .2, BLK, .25, 3.05, -2.0); for (const [x, y, w, h] of [[1.1, 1.75, .85, .75]]) { box(w, h, .02, BLK, x, y, -1.93); }
  grp('chute'); box(.6, 1.1, .02, BLK, -.62, 2.0, -1.93); box(.7, .06, .14, SIL2, -.62, 1.42, -1.97); const curls = grp('curls'); { let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 26; k++) { const cx = -.62 + (rnd() - .5) * .9, cz = -2.35 + (rnd() - .5) * .6, cy = .06 + rnd() * .2 + (k > 17 ? 1.4 : 0), p = []; for (let i = 0; i < 9; i++) p.push([(k > 17 ? -.62 + (cx + .62) * .4 : cx) + Math.cos(i * 1.2) * .08, cy + i * .012, (k > 17 ? -1.98 : cz) + Math.sin(i * 1.2) * .08]); tube(p, .022, [ORG, WHT, GRN][k % 3], 24); } }
  const sw = grp('power'); box(.32, .56, .04, BLK, 1.5, .85, -1.94); const rock = box(.2, .13, .06, RED, 1.5, 1.02, -1.97); { const { t, draw } = canvas(128, 80, (g, w, h) => { g.fillStyle = '#C4231F'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(24, 40); g.lineTo(48, 40); g.stroke(); g.beginPath(); g.arc(92, 40, 13, 0, 7); g.stroke(); }); draw(); const f = new T.Mesh(new T.PlaneGeometry(.19, .12), new T.MeshBasicMaterial({ map: t })); f.position.z = -.032; f.rotation.y = Math.PI; rock.add(f); }
  const plug = grp('plug'); box(.24, .2, .3, BLK, 0, 0, 0); cyl(.05, .16, BLK, 0, 0, -.2, 'z'); grp('outlet'); { const o = ext(rrect(1.3, .7, .12), .3, WHT, .03); o.rotation.x = -Math.PI / 2; o.position.set(3.3, 0, -2.6); box(.3, .26, .3, BLK, 2.95, .4, -2.6); }
  const cordG = grp('cord'); let cord; const setCord = p => { if (cord) { cord.geometry.dispose(); cordG.remove(cord); } G = cordG; cord = tube([[p.x, p.y, p.z - .26], [p.x + .02, p.y - .25, p.z - .55], [p.x + .2, .07, p.z - .7], [2.3, .06, -3.0], [2.75, .3, -2.8], [2.95, .5, -2.6]], .045, BLK, 80); };

  const st = { run: false, rpm: 0, on: 1, plug: 1, plugT: 1, noz: 25, nozT: 25, bed: 25, bedT: 25, cool: 1, door: 0, doorT: 0, prog: 1, y: 1.6, yT: 1.6, a: 0, label: '', askew: 0, askewT: 0, old: false, tan: false, curls: false, mess: 0, item: false, hx: 1.1, hz: -1.1, free: false };
  const pos = { head: () => V(head.position.x, 3.15, head.position.z + .1), bed: () => V(0, bed.position.y + .1, .5), door: () => V(1.2, 2.2, 1.95), screen: () => V(-1.02, 4.3, 2.1), pause: () => V(1.42, 4.6, 1.72), ams: () => V(0, TOP + 1.2, .3), chute: () => V(-.62, 2.0, -1.95), power: () => V(1.5, .95, -2.0) };
  const ease = (a, b, k) => Math.abs(b - a) < 1e-3 ? b : a + (b - a) * k; let shown = '';
  const bend = b => { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = P0.getX(i); p.setXYZ(i, x * (1 - b * .06 * x * x), P0.getY(i) - b * x * x * .42, P0.getZ(i)); } p.needsUpdate = true; pg.computeVertexNormals(); };
  let put = -1;   // 插頭目前畫在哪裡
  function step(dt) {
    const k = 1 - Math.exp(-dt * 8), live = st.on && st.plugT;
    if (st.plug != st.plugT || st.plug != put) { st.plug = put = ease(st.plug, st.plugT, k); plug.position.set(1.5 + (1 - st.plug) * .3, .74 - (1 - st.plug) * .55, -2.08 - (1 - st.plug) * .55); setCord(plug.position); }
    st.door = ease(st.door, st.doorT, 1 - Math.exp(-dt * 5)); door.rotation.y = -st.door * 1.9; st.rpm += ((st.run && live ? 1 : 0) - st.rpm) * (1 - Math.exp(-dt * 4)); if (st.rpm < .02) st.rpm = 0;
    const go = (v, t, up) => { const T0 = live ? t : 25; return v < T0 ? Math.min(T0, v + up * dt) : Math.max(T0, v - st.cool * dt * (4 + (v - 25) * .16)); }; st.noz = go(st.noz, st.nozT, 90); st.bed = go(st.bed, st.bedT, 25);
    if (st.run && live) { st.a += dt; st.hx = Math.sin(st.a * 5.1) * .52; st.hz = Math.sin(st.a * 3.3 + 1) * .56; } else if (!st.hold) { st.hx += (1.1 - st.hx) * k * .4; st.hz += (-1.1 - st.hz) * k * .4; }
    head.position.set(st.hx, -DROP, st.hz - .06); gan.position.set(0, -DROP, st.hz - .1); heat.material.opacity = Math.max(0, st.noz - 50) / 170 * .55;
    st.y += (st.yT - st.y) * (1 - Math.exp(-dt * 4)); bed.position.y = st.y; if (!st.free) { plate.position.set(0, st.y, 0); st.askew = ease(st.askew, st.askewT, k); plate.rotation.set(0, st.askew * .16, st.askew * .05); plate.position.y += st.askew * .07; }
    item.visible = st.item && st.prog > 0; item.scale.y = Math.max(.01, st.prog); old.visible = st.old; tan.visible = st.tan; curls.visible = st.curls; mess.visible = st.mess > 0; mess.scale.setScalar(Math.max(.01, st.mess)); spools[0].rotation.x -= dt * st.rpm * .5;
    rock.rotation.y = st.on ? -.18 : .18; const key = [Math.round(st.noz), Math.round(st.bed), live ? st.label : '關機'].join(); if (key != shown) { shown = key; scr.draw(Math.round(st.noz), Math.round(st.bed), live ? st.label : '關機'); }
  }
  return { root, part, st, pos, step, bend, plate, item };
}
