// 手電鑽任務的模型：工作桌、手電鑽（夾頭、扭力環、檔位、正逆轉、扳機、電池）、鑽頭和起子頭、木板、墊板、夾具、螺絲，以及完成的小火箭展示台。
// 單位：1 公分 = 0.1。桌面高度是 TY；學生站在 +z 這一邊。手電鑽的原點在鑽頭的尖端，鑽頭朝 -y，握把朝 +z。
import * as T from 'three';
import { makeHand } from './hand.js';
import { mat, V } from './zzz-model.js';

export const TY = .9, BH = .18, BK = .14, LEG = .34, HX = .9, HZ = .12;
const DEG = Math.PI / 180, DARK = mat('#2B3037', { roughness: .55 }), ORG = mat('#E8922E'), STEEL = mat('#B9C0C9', { roughness: .28, metalness: .75 }), IRON = mat('#56606D', { roughness: .5, metalness: .35 }), WHITE = mat('#F4F4F2', { roughness: .6 }), WOOD = mat('#C98F52', { roughness: .7, clearcoat: 0 }), RAW = mat('#E9C48F', { roughness: .8, clearcoat: 0 }), SKIN = mat('#DDA77F', { roughness: .7, clearcoat: 0 }), NAIL = mat('#F3CDB4', { roughness: .4, clearcoat: .4 }), CUT = mat('#4A3016', { roughness: 1, clearcoat: 0 }), BRASS = mat('#C9A24A', { roughness: .35, metalness: .6 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r1, r2, h, m, x, y, z) => mesh(new T.CylinderGeometry(r1, r2, h, 40), m, x, y, z);
const lathe = (pts, m, n = 44) => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n), m);
const canvas = (w, h, f, wrap) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (wrap) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(wrap, wrap); } return mat('#ffffff', { map: t, roughness: .7, clearcoat: 0 }); };
const slab = (w, h, d, side, top) => mesh(new T.BoxGeometry(w, h, d), [side, side, top, side, side, side]);
const grp = (...k) => { const g = new T.Group(); if (k.length) g.add(...k); return g; };
/* 有圓角的方塊 */
const rbox = (w, h, d, r, m, x, y, z) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new T.ExtrudeGeometry(s, { depth: d - .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelOffset: -.03, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -(d - .06) / 2); return mesh(g, m, x, y, z); };

/* ---------- 手：握法用程式算過（組裝工具教學/手勢工具/solve.mjs）。握把沿 z 軸，食指扣扳機 ---------- */
const POSE = {
  file: { f: [[-3, 41, 79, 46], [1, 68, 80, 49], [1, 81, 72, 48], [4, 80, 67, 22]], t: [34, 16, 11, 29, 22], e: [-55.3, 4.4, -100.7], w: [0.311, 0.532, 0.414] },   // 握住毛刷
  press: { f: [[5, 20.9, 38, 20], [1, 16.9, 42, 22], [-3, 18.3, 42, 22], [-8, 28.7, 38, 20]], t: [36, 21.6, -10, 8, 16], e: [4, 0, 0], w: [0, .47, 0] },   // 手指壓著布
  grip: { f: [[0, -10, 83, 53], [-2, 54, 86, 44], [0, 61, 75, 45], [0, 54, 55, 34]], t: [42, 18, -19, 25, 60], e: [-66.9, 7, -88.3], w: [.344, .71, .368] }, // 右手握住握把，食指扣扳機
  cup: { f: [[-1, 24, 65, 40], [2, 22, 64, 38], [0, 19, 61, 39], [-1, 0, 51, 31]], t: [45, 45, 0, 25, 26], e: [7, 11.1, .4], w: [.085, .051, .807] },           // 左手從下面托住電池
  flat: { f: [[3, -2.6, 14, 7], [1, -2.7, 15, 8], [-2, -2.7, 15, 8], [-5, -2.1, 14, 7]], t: [22, -1.9, 0, 8, 10], e: [-2, 0, 0], w: [0, .2, 0] }
};
const fists = [], Q = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ')), basis = (x, y, z) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
/* q0：這隻手平常擺的方向；arm：前臂往哪裡去（世界座標，工具轉動時前臂不跟著轉） */
function grab(name, q0, arm, left = false) {
  const p = POSE[name], s = left ? -1 : 1, q = Q(p.e[0] * DEG, p.e[1] * DEG, p.e[2] * DEG), hq = new T.Quaternion(q.x, q.y * s, q.z * s, q.w), d = arm.clone().normalize().applyQuaternion(q0.clone().multiply(hq).invert()); d.x *= s;
  const h = makeHand({ ...p, arm: d.toArray() }, { left, skin: SKIN, nail: NAIL, cloth: WHITE, bend: true }), g = grp(h);
  h.quaternion.copy(hq); h.position.set(p.w[0] * s, p.w[1], p.w[2]); g.h = h; g.dir = arm.clone().normalize(); g.visible = false; fists.push(g); return g;
}
const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, wq = new T.Quaternion(), wd = V(0, 0, 0);
const bendAll = () => { for (const g of fists) if (seen(g)) { g.h.getWorldQuaternion(wq).invert(); g.h.bend(wd.copy(g.dir).applyQuaternion(wq)); } };
const hold = (tool, name, x, y, z, q, arm, left) => { const h = grab(name, q, arm, left); h.position.set(x, y, z); h.quaternion.copy(q); tool.add(h); return h; };

/* ---------- 鑽頭：兩條螺旋溝，右旋（從上面看順時針轉就會往下鑽）。尖端在原點 ---------- */
function twist(R, y0, y1, turns, m) {
  const A = 48, N = 200, p = [], id = []; for (let j = 0; j <= N; j++) { const y = y0 + (y1 - y0) * j / N, a0 = turns * Math.PI * 2 * j / N; for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, s = Math.abs(Math.sin(a)), k = Math.min(1, Math.max(0, (s - .35) / .3)), r = R * (.5 + .5 * k * k * (3 - 2 * k)), t = a + a0; p.push(Math.cos(t) * r, y, -Math.sin(t) * r); if (j < N && i < A) { const b = j * (A + 1) + i; id.push(b, b + 1, b + A + 1, b + 1, b + A + 2, b + A + 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); const o = mesh(g, m); o.material = m.clone(); o.material.side = T.DoubleSide; return o;
}
const cone = (r, h, m, x, y, z, n = 20) => mesh(new T.ConeGeometry(r, h, n).rotateX(Math.PI), m, x, y, z);
const RB = .045, LEN = { wood: .62, pilot: .62, metal: .62, driver: .42 };
const BITS = {
  wood: () => grp(twist(RB, .045, .5, 2.2, STEEL), cyl(RB * .8, RB * .8, .55, STEEL, 0, .75, 0), cone(.014, .05, STEEL, 0, .025, 0), cone(.014, .03, STEEL, RB * .75, .034, 0, 4), cone(.014, .03, STEEL, -RB * .75, .034, 0, 4)),
  metal: () => grp(twist(RB, .03, .5, 1.6, BRASS), cyl(RB * .8, RB * .8, .55, BRASS, 0, .75, 0), cone(RB, .035, BRASS, 0, .0175, 0)),
  driver: () => { const g = grp(cyl(.062, .062, .3, STEEL, 0, .55, 0), cyl(.05, .038, .3, STEEL, 0, .27, 0), cyl(.038, .012, .1, STEEL, 0, .05, 0)); g.children[0].geometry = new T.CylinderGeometry(.062, .062, .6, 6); for (let i = 0; i < 2; i++) { const b = box(.07, .1, .016, STEEL, 0, .07, 0); b.rotation.y = i * Math.PI / 2; g.add(b); } return g; }
};
BITS.pilot = () => { const g = BITS.wood(); g.scale.set(.68, 1, .68); return g; };
const RING = ['1', '5', '9', '13', '17', '鑽'];

export function makeTools() {
  const root = new T.Group(), part = {}, st = { rpm: 0 }, all = {}, add = (n, o) => { all[n] = o; root.add(o); return o; };
  const plank = canvas(1200, 700, (g, w, h) => { g.fillStyle = '#C9CED6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B7BDC7'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); });
  { const t = slab(6, .16, 3.4, DARK, plank); t.position.y = TY - .08; root.add(t); } for (const x of [-2.75, 2.75]) for (const z of [-1.45, 1.45]) root.add(box(.2, TY - .16, .2, DARK, x, (TY - .16) / 2, z));
  const wood = (c, l) => canvas(900, 560, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = l; g.globalAlpha = .5; for (let i = 0; i < 13; i++) { g.lineWidth = 2 + i % 3 * 2; g.beginPath(); for (let x = 0; x <= w; x += 30) g.lineTo(x, 20 + i * 42 + Math.sin(x / 170 + i) * 9); g.stroke(); } }), woodX = wood('#EBC995', '#D2A468'), woodD = wood('#B98F5E', '#8E6A3E');

  /* ---------- 手電鑽 ---------- */
  const drill = add('drill', grp()), body = grp(), rotor = grp(), bitG = grp(), chuck = part.chuck = grp(), jaws = grp(), ring = part.ring = grp(), batt = part.batt = grp(), trig = part.trig = grp(), rev = part.rev = grp(), gear = part.gear = grp(), bits = {}; drill.add(body); body.add(rotor, ring, batt, trig, rev, gear);
  rotor.add(chuck, jaws, bitG); for (const k in BITS) { bits[k] = BITS[k](); bits[k].traverse(o => { if (o.isMesh) o.castShadow = true; }); bitG.add(bits[k]); } part.bit = bitG;
  /* 膠帶：下緣在原點，貼在鑽頭上跟著轉；flag 是留下來的小旗子 */
  const BLUE = mat('#3F8FD0', { roughness: .8, clearcoat: 0 }), tape = grp(cyl(.043, .043, .1, BLUE, 0, .05, 0)), flag = grp(box(.17, .09, .008, BLUE, .12, .05, .03)); tape.add(flag); tape.visible = false; bitG.add(tape);
  chuck.add(lathe([[.075, .02], [.1, 0], [.15, .1], [.2, .17], [.21, .2], [.21, .46], [.18, .5], [0, .5]], DARK)); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = box(.02, .24, .03, IRON, Math.cos(a) * .208, .33, Math.sin(a) * .208); b.rotation.y = -a; chuck.add(b); } chuck.add(mesh(new T.CircleGeometry(.1, 30).rotateX(Math.PI / 2), mat('#14171B', { roughness: 1 }), 0, .015, 0));
  for (let i = 0; i < 3; i++) { const j = grp(box(.05, .1, .035, STEEL, .03, -.015, 0)); j.rotation.y = i * Math.PI * 2 / 3; jaws.add(j); }
  /* 扭力環：數字和鑽頭符號印在外圈 */
  { const face = canvas(1536, 128, (g, w, h) => { g.fillStyle = '#3A414B'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '900 84px "Space Grotesk",Arial,sans-serif'; RING.forEach((t, i) => { const x = (i + .5) * w / 6; if (t != '鑽') g.fillText(t, x, h / 2 + 6); else { g.fillStyle = '#F2A448'; g.beginPath(); g.moveTo(x - 62, h / 2); g.lineTo(x - 38, h / 2 - 24); g.lineTo(x + 50, h / 2 - 24); g.lineTo(x + 50, h / 2 + 24); g.lineTo(x - 38, h / 2 + 24); g.fill(); g.strokeStyle = '#3A414B'; g.lineWidth = 9; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - 30 + k * 30, h / 2 + 26); g.lineTo(x - 8 + k * 30, h / 2 - 26); g.stroke(); } g.fillStyle = '#fff'; } g.fillRect(i * w / 6 - 2, 0, 4, 26); }); });
    const o = mesh(new T.CylinderGeometry(.285, .285, .26, 60, 1, true), face, 0, .65, 0); ring.add(o, cyl(.29, .27, .03, DARK, 0, .515, 0), cyl(.27, .29, .03, DARK, 0, .785, 0)); }
  const shell = lathe([[0, .79], [.3, .79], [.32, .84], [.32, 1.75], [.29, 1.92], [.2, 2.0], [0, 2.01]], ORG); body.add(shell, cyl(.325, .325, .05, DARK, 0, 1.72, 0)); body.add(box(.1, .1, .03, WHITE, 0, .87, -.315)); { const p = new T.Shape([[-.06, .05], [.06, .05], [0, -.06]].map(q => new T.Vector2(...q))), t = mesh(new T.ShapeGeometry(p), DARK, 0, .87, -.332); t.rotation.y = Math.PI; body.add(t); }
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) body.add(box(.02, .03, .22, DARK, s * .318, 1.45 + i * .07, 0));
  const hm = rbox(.25, .33, 1.2, .12, DARK, 0, 1.25, .8), foot = rbox(.56, .9, .16, .1, DARK, 0, 1.28, 1.33); body.add(rbox(.34, .44, .36, .12, IRON, 0, 1.3, .32), hm, foot);
  trig.add(rbox(.14, .2, .26, .05, ORG, 0, 1.08, .42)); rev.add(box(.46, .1, .1, WHITE, 0, 1.33, .36)); gear.add(box(.24, .5, .07, DARK, 0, 1.22, -.32), box(.15, .12, .07, WHITE, 0, 0, -.37)); { const f = canvas(128, 256, (g, w, h) => { g.fillStyle = '#2B3037'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 74px "Space Grotesk",Arial,sans-serif'; g.fillText('2', w / 2, 62); g.fillText('1', w / 2, 246); }), p = mesh(new T.PlaneGeometry(.22, .48), f, 0, 1.22, -.357); p.rotation.set(0, Math.PI, Math.PI); gear.add(p); } const knob = gear.children[1];
  batt.add(rbox(.72, 1.1, .46, .12, IRON, 0, 1.3, 1.63), rbox(.73, .2, .2, .05, ORG, 0, .88, 1.63)); { const f = canvas(256, 256, (g, w, h) => { g.fillStyle = '#56606D'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 120px "Space Grotesk",Arial,sans-serif'; g.fillText('18V', w / 2, 168); }); for (const s of [1, -1]) { const p = mesh(new T.PlaneGeometry(.42, .42), f, s * .362, 1.42, 1.63); p.rotation.set(0, s * Math.PI / 2, 0); batt.add(p); } }
  const fist = hold(body, 'grip', 0, 1.25, .7, Q(), V(.38, .62, .7)), cup = hold(body, 'cup', 0, .75, 1.66, basis(V(0, 0, -1), V(0, -1, 0), V(-1, 0, 0)), V(-.85, -.22, .5), true);
  drill.fist = fist; drill.cup = cup;

  /* 散放的鑽頭（換鑽頭時用） */
  const tray = part.bits = add('bits', grp(rbox(1.5, .9, .1, .06, DARK, 0, .05, 0))); tray.children[0].rotation.x = -Math.PI / 2; const loose = {}; ['wood', 'metal', 'driver'].forEach((k, i) => { const b = loose[k] = BITS[k](); b.scale.setScalar(1.15); b.rotation.x = Math.PI / 2; b.position.set(-.45 + i * .45, .15, -.38); tray.add(b); });

  /* 夾具 */
  const clampG = () => grp(box(.09, 1.34, .16, STEEL, 0, -.33, .6), box(.12, .16, .72, DARK, 0, .12, .28), cyl(.12, .14, .08, DARK, 0, .0, 0), box(.12, .16, .72, DARK, 0, -.86, .28), cyl(.04, .04, .66, STEEL, 0, -.8, 0), cyl(.12, .12, .05, DARK, 0, -.47, 0), cyl(.085, .1, .42, ORG, 0, -1.16, 0));
  const clamps = part.clamps = add('clamps', grp(clampG(), clampG()));

  /* 木板：四個記號；墊板；兩支腳 */
  const holes = [[-HX, HZ], [HX, HZ], [-HX, .95], [HX, .95]], board = add('board', grp()), plate = slab(2.4, BH, 1.6, RAW, woodX); plate.position.set(0, BH / 2, .65); board.add(plate);
  const disc = (r, m, x, y, z) => { const o = mesh(new T.CircleGeometry(r, 30).rotateX(-Math.PI / 2), m, x, y, z); o.castShadow = false; return o; }, marks = grp(), bores = grp(); for (const [x, z] of holes) { const c = grp(box(.16, .002, .012, DARK, 0, 0, 0), box(.012, .002, .16, DARK, 0, 0, 0)); c.position.set(x, BH + .002, z); marks.add(c); const b = grp(disc(RB * 1.05, CUT, 0, 0, 0)); b.position.set(x, BH + .004, z); b.visible = false; bores.add(b); } board.add(marks, bores);
  const back = part.back = add('back', grp(slab(2.5, BK, 1.66, WOOD, woodD))); back.children[0].position.set(0, BK / 2, .65);
  const legs = add('legs', grp()); for (const s of [-1, 1]) { const l = slab(.4, LEG, 1.5, RAW, woodX); l.position.set(s * HX, LEG / 2, .65); legs.add(l); } const pilots = grp(), lmarks = grp(); legs.add(pilots, lmarks); for (const [x, z] of holes) { pilots.add(disc(.032, CUT, x, LEG + .003, z)); const c = grp(box(.14, .002, .012, DARK, 0, 0, 0), box(.012, .002, .14, DARK, 0, 0, 0)); c.position.set(x, LEG + .002, z); lmarks.add(c); }
  /* 量深度用的尺：放在小木塊上，0 對準鑽頭尖端 */
  const gauge = add('gauge', grp(box(.66, .3, .2, WOOD, .3, .15, 0), slab(.62, .02, .2, WHITE, canvas(930, 300, (g, w, h) => { g.fillStyle = '#F4F4F2'; g.fillRect(0, 0, w, h); g.fillStyle = '#24282E'; g.textAlign = 'center'; g.font = '900 96px "Space Grotesk",Arial,sans-serif'; for (let i = 0; i <= 60; i++) { const x = 15 + i * 15; g.fillRect(x - 2, 0, 4, i % 10 ? i % 5 ? 50 : 85 : 120); if (i % 10 == 0 && i && i < 60) g.fillText(i / 10, x, 215); } })))); gauge.children[1].position.set(.3, .31, 0);
  /* 木屑堆、裂縫、翹起來的木刺 */
  const pile = add('pile', grp()); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = RB + .03 + Math.sqrt(i) * .022, c = mesh(new T.TorusGeometry(.022, .007, 5, 9, 4), RAW, Math.cos(a) * r, .012 + (i % 4) * .008, Math.sin(a) * r); c.rotation.set(a, a * 2, a * 3); pile.add(c); }
  const split = add('split', grp()); { const s = new T.Shape([[-.75, 0], [-.3, .018], [0, .035], [.28, .016], [.3, 0], [0, -.03], [-.3, -.014]].map(q => new T.Vector2(...q))); split.add(mesh(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), CUT)); split.children[0].material = CUT.clone(); split.children[0].material.side = T.DoubleSide; }
  /* 螺絲：原點在頭的上面 */
  const SL = .42, mkScrew = () => { const g = grp(lathe([[.0, 0], [.075, 0], [.07, -.014], [.03, -.06], [.027, -SL + .07], [0, -SL]], STEEL, 24), box(.08, .004, .016, DARK, 0, .001, 0), box(.016, .004, .08, DARK, 0, .001, 0)), p = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * 7 * Math.PI * 2, y = -.1 - i / 120 * (SL - .15); p.push(V(Math.cos(a) * .032, y, Math.sin(a) * .032)); } g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 240, .007, 5), STEEL)); return g; };
  const screws = add('screws', grp()); for (let i = 0; i < 4; i++) screws.add(mkScrew()); const cup4 = part.cup4 = add('tin', grp(lathe([[0, 0], [.34, 0], [.36, .03], [.36, .2], [.33, .2], [.33, .04], [0, .04]], IRON))); for (let i = 0; i < 6; i++) { const s = mkScrew(); s.rotation.set(Math.PI / 2 - .25, i * 1.1, 0, 'YXZ'); s.position.set(Math.sin(i * 1.1) * .18, .12, Math.cos(i * 1.1) * .18); s.scale.setScalar(.85); cup4.add(s); }
  /* 毛刷和乾布：刷毛、布在原點，握把朝 +z 並往上翹 */
  const brush = add('brush', grp(box(.3, .22, .8, mat('#E9DFC6', { roughness: 1, clearcoat: 0 }), 0, .11, 0), rbox(.36, .14, .9, .05, WOOD, 0, .29, 0))); { const h = grp(mesh(new T.CylinderGeometry(.125, .1, 1.5, 32).rotateX(Math.PI / 2), WOOD, 0, 0, .75), mesh(new T.SphereGeometry(.125, 20, 14), WOOD, 0, 0, 1.5)); h.position.set(0, .3, .4); h.rotation.x = -.55; brush.add(h); brush.fist = hold(h, 'file', 0, 0, .93, Q(), V(.42, .15, .9)); }
  const CLOTH = mat('#F2EFE6', { roughness: 1, clearcoat: 0 }), cloth = add('cloth', grp(rbox(1.1, .95, .05, .08, CLOTH, 0, .025, .02), rbox(1.0, .84, .04, .07, CLOTH, .03, .065, .03))); for (const c of cloth.children.slice()) c.rotation.x = -Math.PI / 2; cloth.fist = hold(cloth, 'press', 0, .1, 1.2, Q(), V(.35, .5, .9));
  /* 卡在機身和散熱孔上的木屑 */
  const nz = i => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); }, grit = grp(); for (let i = 0; i < 70; i++) { const a = nz(i) * 3.2 - 1.6 + Math.PI, y = .9 + nz(i + 50); grit.add(mesh(new T.SphereGeometry(.018 + nz(i + 7) * .022, 7, 5), mat('#C9A26A', { roughness: 1, clearcoat: 0 }), Math.cos(a) * .325, y, Math.sin(a) * .325)); } body.add(grit); grit.visible = false;
  const charger = add('charger', grp(rbox(1.0, .9, .22, .08, DARK, 0, .11, 0), box(.5, .04, .06, mat('#8CC83C', { emissive: '#8CC83C', emissiveIntensity: .6 }), 0, .2, .47))); charger.children[0].rotation.x = -Math.PI / 2;
  const rocket = add('rocket', grp(lathe([[.0, 0], [.2, 0], [.24, .12], [.26, .7], [.2, 1.05], [.1, 1.3], [0, 1.42]], WHITE), lathe([[.215, 1.0], [.1, 1.305], [0, 1.43]], ORG), cyl(.16, .2, .1, DARK, 0, -.03, 0))); rocket.children[1].scale.set(1.03, 1, 1.03); { const w = mesh(new T.SphereGeometry(.1, 24, 16), DARK, 0, .78, .2); w.scale.z = .6; rocket.add(w, mesh(new T.TorusGeometry(.1, .022, 10, 30), ORG, 0, .78, .235)); const s = new T.Shape([[.18, .05], [.5, -.16], [.5, .12], [.22, .5]].map(q => new T.Vector2(...q))); for (let i = 0; i < 3; i++) { const f = mesh(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }).translate(0, 0, -.025), ORG), p = grp(f); p.rotation.y = i * Math.PI * 2 / 3 + Math.PI / 6; rocket.add(p); } }
  const left = hold(root, 'flat', 0, 0, 0, Q(), V(-.5, .32, .85), true);

  /* 木屑 */
  const N = 110, dust = new T.InstancedMesh(new T.BoxGeometry(.035, .012, .02), RAW, N), D = Array.from({ length: N }, () => ({ l: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, f: 0 })), M = new T.Matrix4(); dust.frustumCulled = false; root.add(dust); let di = 0, kind = 'wood';

  const at = (o, x, y, z) => () => o.localToWorld(V(x, y, z)), FLAT = basis(V(0, -1, 0), V(1, 0, 0), V(0, 0, 1)), STAND = basis(V(1, 0, 0), V(0, 0, 1), V(0, -1, 0));
  const m = {
    root, left, part, st, all, drill, rotor, batt, fist, cup, board, back, legs, clamps, pile, split, screws, brush, cloth, tray, loose, charger, rocket, holes,
    show(...n) { for (const k in all) all[k].visible = n.includes(k); fist.visible = cup.visible = left.visible = brush.fist.visible = cloth.fist.visible = false; },
    grit(k) { grit.visible = k > 0; grit.children.forEach((c, i) => { c.visible = i < k * 70; }); },
    lay(o, x, y, z, ry = 0, rx = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; },
    /* 鑽頭朝下拿著：尖端在 (x, y, z) */
    down(x, y, z, yaw = 0, lean = 0) { drill.position.set(x, y, z); drill.rotation.set(0, yaw, lean, 'YXZ'); },
    /* 側躺：鑽頭朝左、握把朝自己 */
    side(x, z) { drill.position.set(x, TY + .365, z); drill.quaternion.copy(FLAT); },
    /* 用電池站著：鑽頭朝前 */
    stand(x, z) { drill.position.set(x, TY + 1.86, z); drill.quaternion.copy(STAND); },
    hands(on) { fist.visible = cup.visible = on; },
    /* 裝哪一支；inn：插進去多少（1＝插到底）；tilt：歪多少 */
    tool(k, inn = 1, tilt = 0) { kind = k || kind; const L = LEN[kind]; for (const n in bits) bits[n].visible = n == k; body.position.y = L; bitG.position.set(0, -L - (1 - inn) * .34, 0); bitG.rotation.z = tilt; bitG.position.x = -tilt * .9; },
    /* 膠帶的下緣離尖端多遠；null 是沒有貼。k 是貼到幾成 */
    tape(y, k = 1) { tape.visible = y !== null; if (y === null) return; tape.position.y = y; tape.rotation.y = (1 - k) * 12; tape.scale.y = 1; flag.scale.x = 1 + (1 - k) * 1.6; },
    pilots(n) { pilots.children.forEach((c, i) => { c.visible = i < n; lmarks.children[i].visible = i >= n; }); },
    jaws(open) { jaws.children.forEach(j => { j.children[0].position.x = .065 + open * .04; }); },
    jawFit() { m.jaws(kind == 'driver' ? .5 : 0); },
    /* 扭力環轉到第幾格（RING 的順序）。記號在機身上面那一側 */
    ring(i) { ring.rotation.y = Math.PI - (i + .5) / 6 * Math.PI * 2; }, rev(s) { rev.position.x = s * .07; }, gear(n) { knob.position.y = n == 1 ? 1.27 : 1.17; }, trig(k) { trig.position.y = k * .05; },
    battery(k, x = 0, y = 0, z = 0) { batt.visible = k < 2; batt.position.set(x, y - k * 1.3, z); },
    bores(n) { bores.children.forEach((b, i) => { b.visible = i < n; marks.children[i].visible = i >= n; }); },
    pileAt(k) { pile.visible = k > .02; pile.children.forEach((c, i) => { c.visible = i < k * 60; }); },
    clampAt(y, on = true) { clamps.visible = on; clamps.children.forEach((c, i) => c.position.set(i ? HX : -HX, y, 1.2)); },
    /* 把木板疊在腳上 */
    stack() { m.lay(legs, 0, TY, 0); m.lay(board, 0, TY + LEG, 0); m.clampAt(TY + LEG + BH); },
    screwAt(i, up) { const s = screws.children[i], [x, z] = holes[i]; s.visible = up !== null; if (up !== null) s.position.set(x, TY + LEG + BH + up, z); return s; }, SL: SL,
    spit(x, y, z, n = 1) { for (; n > 0; n--) { const a = Math.random() * 6.28, v = .25 + Math.random() * .5; di = (di + 1) % N; Object.assign(D[di], { l: 1.4, x, y, z, vx: Math.cos(a) * v, vy: .25 + Math.random() * .5, vz: Math.sin(a) * v, f: y - .01 }); } },
    /* 全部排在桌上 */
    rest0() {
      m.grit(0); m.show('drill', 'bits', 'clamps', 'back', 'board', 'tin'); for (const o of [drill, tray, clamps, back, board, cup4]) o.scale.setScalar(1); m.tool('wood'); m.jawFit(); m.ring(5); m.rev(1); m.gear(2); m.trig(0); m.battery(0); m.bores(0); m.tape(null); rotor.rotation.y = 0; batt.visible = true;
      drill.scale.setScalar(.9); drill.quaternion.copy(STAND); drill.position.set(-.15, TY + 1.86 * .9, -1.5); m.lay(tray, 1.9, TY, .95, -.15); back.scale.setScalar(.6); m.lay(back, 2.0, TY, -1.05, .1); board.scale.setScalar(.6); m.lay(board, -2, TY, -1.15, -.1); m.lay(clamps, 0, 0, 0); clamps.children.forEach((c, i) => { c.scale.setScalar(.8); c.position.set(-2.7, TY + .13, -.15 + i * .8); c.rotation.set(0, 0, Math.PI / 2); }); m.lay(cup4, .55, TY, 1.15);
    },
    ready() { m.grit(0); for (const o of [drill, tray, clamps, back, board, cup4]) o.scale.setScalar(1); for (const c of clamps.children) { c.rotation.set(0, 0, 0); c.scale.setScalar(1); } m.lay(back, 0, TY, 0); m.lay(board, 0, TY + BK, 0); m.lay(legs, 0, TY, 0); m.battery(0); m.trig(0); m.tape(null); m.pilots(4); rotor.rotation.y = 0; split.visible = false; },
    step(dt) { rotor.rotation.y -= dt * st.spin; D.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy -= dt * 4; p.y += p.vy * dt; if (p.y < p.f) { p.y = p.f; p.vx *= .8; p.vz *= .8; p.vy = 0; } p.x += p.vx * dt; p.z += p.vz * dt; } M.makeRotationY(i); M.setPosition(p.x, p.l > 0 ? p.y : -99, p.z); dust.setMatrixAt(i, M); }); dust.instanceMatrix.needsUpdate = true; bendAll(); }
  };
  st.spin = 0;
  m.pos = { chuck: at(body, 0, .25, 0), ring: at(body, 0, .65, -.1), gear: at(body, 0, 1.22, -.33), rev: at(body, 0, 1.33, .36), trig: at(body, 0, 1.0, .42), batt: at(body, 0, 1.3, 1.63), bits: at(tray, 0, .1, 0), clamps: () => V(-2.1, TY + .1, .5), back: at(back, 0, .1, .65) };
  m.rest0(); return m;
}
