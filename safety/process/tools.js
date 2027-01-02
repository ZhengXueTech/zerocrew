// 認識加工的模型：工作桌、剪刀、美工刀、雙面鋸、鑽頭、砂紙木塊，比一比的長條，選方法的材料，以及手機架。
// 單位：1 公分 = 0.1。桌面高度是 TY；學生站在 +z 這一邊。手和幾何的小工具從「鋸切與銼磨」複製。
import * as T from 'three';
import { makeHand } from './hand.js';
import { mat, V } from './zzz-model.js';

export const TY = .9, SEG = .11, LINE = .5, CUTX = -3.35, UP = .5;
const DEG = Math.PI / 180, DARK = mat('#2B3037', { roughness: .55 }), ORG = mat('#E8922E'), STEEL = mat('#B9C0C9', { roughness: .28, metalness: .75 }), ALU = mat('#DDE2E8', { roughness: .32, metalness: .55 }), IRON = mat('#56606D', { roughness: .5, metalness: .35 }), WHITE = mat('#F4F4F2', { roughness: .6 }), WOOD = mat('#C98F52', { roughness: .7, clearcoat: 0 }), RAW = mat('#E9C48F', { roughness: .8, clearcoat: 0 }), SKIN = mat('#DDA77F', { roughness: .7, clearcoat: 0 }), NAIL = mat('#F3CDB4', { roughness: .4, clearcoat: .4 }), CUT = mat('#4A3016', { roughness: 1, clearcoat: 0 }), SANDP = mat('#9A5B3C', { roughness: 1, clearcoat: 0 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r1, r2, h, m, x, y, z) => mesh(new T.CylinderGeometry(r1, r2, h, 28), m, x, y, z);
const rod = (r1, r2, l, m, x, y, z) => mesh(new T.CylinderGeometry(r1, r2, l, 28).rotateX(Math.PI / 2), m, x, y, z); // 沿 z 軸，r1 在 +z 端
const canvas = (w, h, f, wrap) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (wrap) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(wrap, wrap); } return mat('#ffffff', { map: t, roughness: .7, clearcoat: 0 }); };
const slab = (w, h, d, side, top) => mesh(new T.BoxGeometry(w, h, d), [side, side, top, side, side, side]);
const grp = (...k) => { const g = new T.Group(); if (k.length) g.add(...k); return g; };
/* 有圓角的彎管 */
const bar = (pts, r, m, c = .16) => { const p = new T.CurvePath(); let a = pts[0]; for (let i = 1; i < pts.length; i++) { const b = pts[i], n = pts[i + 1]; if (!n) { p.add(new T.LineCurve3(a, b)); break; } const u = b.clone().sub(a).normalize(), v = n.clone().sub(b).normalize(), s = b.clone().addScaledVector(u, -c), e = b.clone().addScaledVector(v, c); p.add(new T.LineCurve3(a, s)); p.add(new T.QuadraticBezierCurve3(s, b, e)); a = e; } return mesh(new T.TubeGeometry(p, 90, r, 10), m); };
/* 側面形狀：在 (z, y) 平面畫，厚度往 x */
const plate = (pts, th, m) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(([z, y]) => new T.Vector2(z, y))), { depth: th, bevelEnabled: false }); g.translate(0, 0, -th / 2); g.rotateY(-Math.PI / 2); return mesh(g, m); };
/* 平放的形狀：在 (x, 前方) 平面畫，往上長 h */
const flatShape = (s, h, m) => { const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 }); g.rotateX(-Math.PI / 2); return mesh(g, m); };
/* 一排鋸齒。dir：齒尖朝 -z 是 -1，朝 +z 是 1 */
const teeth = (z0, z1, p, h, dir) => { const a = []; const n = Math.round((z1 - z0) / p); for (let i = 0; i < n; i++) { const z = z0 + i * p; a.push(...(dir < 0 ? [[z + .01, h], [z, 0]] : [[z, h], [z + p - .01, 0]])); if (dir > 0) a.push([z + p, h]); } return a; };

/* ---------- 手：每把工具的粗細不一樣，握法各自算過（組裝工具教學/手勢工具/solve.mjs）。桿子沿 z 軸，拇指朝 -z ---------- */
const POSE = {
  knife: { f: [[5, 15, 37, 20], [-6, 48, 39, 48], [-4, 82, 63, 38], [-6, 88, 76, 34]], t: [18, 28, -27, 19, -1], e: [10.9, -19.7, -17], w: [-.11, .244, 1.488] }, // 食指壓在刀背
  grip: { f: [[-1, 52, 77, 47], [-4, 72, 83, 42], [-3, 77, 81, 39], [0, 75, 77, 25]], t: [46, 29, -28, 22, 65], e: [-61.5, 18.9, -120.9], w: [.375, .53, .39] }, // 整隻手握住木柄
  press: { f: [[5, 20.9, 38, 20], [1, 16.9, 42, 22], [-3, 18.3, 42, 22], [-8, 28.7, 38, 20]], t: [36, 21.6, -10, 8, 16], e: [4, 0, 0], w: [0, .47, 0] }, // 指尖往下壓
  block: { f: [[2, 0, 80, 10], [0, 0, 82, 10], [-2, 0, 80, 10], [-6, 0, 10, 72]], t: [55, -5, 3, 54, 47], e: [0, 0, 0], w: [0, 0, 0] },               // 手心貼著木塊，手指彎到前面，拇指在側面
};
const fists = [], Q = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
/* q0：這隻手平常擺的方向；arm：前臂往哪裡去（世界座標，工具轉動時前臂不跟著轉） */
function grab(name, q0, arm, left = false) {
  const p = POSE[name], s = left ? -1 : 1, q = Q(p.e[0] * DEG, p.e[1] * DEG, p.e[2] * DEG), hq = new T.Quaternion(q.x, q.y * s, q.z * s, q.w), d = arm.clone().normalize().applyQuaternion(q0.clone().multiply(hq).invert()); d.x *= s;
  const h = makeHand({ ...p, arm: d.toArray() }, { left, skin: SKIN, nail: NAIL, cloth: WHITE, bend: true }), g = grp(h);
  h.quaternion.copy(hq); h.position.set(p.w[0] * s, p.w[1], p.w[2]); g.h = h; g.dir = arm.clone().normalize(); g.visible = false; fists.push(g); return g;
}
const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, wq = new T.Quaternion(), wd = V(0, 0, 0);
const bendAll = () => { for (const g of fists) if (seen(g)) { g.h.getWorldQuaternion(wq).invert(); g.h.bend(wd.copy(g.dir).applyQuaternion(wq)); } };
const hold = (tool, name, x, y, z, q, arm, left) => { const h = grab(name, q, arm, left); h.position.set(x, y, z); h.quaternion.copy(q); tool.add(h); return h; };

export function makeTools() {
  const root = new T.Group(), part = {}, st = { rpm: 0 }, all = {}, add = (n, o) => { all[n] = o; root.add(o); return o; };
  const PAPER = mat('#FBFBF7', { roughness: .9, clearcoat: 0 }), CARD = mat('#C79A66', { roughness: .95, clearcoat: 0 }), FOAM = mat('#F3F6FA', { roughness: .8, clearcoat: 0 }), PVC = mat('#AEB9C6', { roughness: .4, side: T.DoubleSide }), RED = mat('#C8402E'), HOLE = mat('#3A2A18', { roughness: 1, clearcoat: 0 }), GREEN = mat('#2F8F63', { roughness: .6 }), BLUE = mat('#3E6FA8', { roughness: .6 });
  const plank = canvas(1200, 700, (g, w, h) => { g.fillStyle = '#C9CED6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B7BDC7'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); });
  { const t = slab(6, .16, 3.4, DARK, plank); t.position.y = TY - .08; root.add(t); for (const x of [-2.75, 2.75]) for (const z of [-1.45, 1.45]) root.add(box(.2, TY - .16, .2, DARK, x, (TY - .16) / 2, z)); }
  const woodX = canvas(1000, 300, (g, w, h) => { g.fillStyle = '#EBC995'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D2A468'; g.globalAlpha = .5; for (let i = 0; i < 11; i++) { g.lineWidth = 2 + i % 3 * 2; g.beginPath(); for (let x = 0; x <= w; x += 30) g.lineTo(x, i * 30 + Math.sin(x / 170 + i) * 9); g.stroke(); } });
  const wood = (w, h, d, x = 0, y = 0, z = 0) => { const o = slab(w, h, d, RAW, woodX); o.position.set(x, y, z); return o; };

  /* 左手：指尖壓住尺。原點在指尖附近的桌面 */
  const PY = -58 * DEG, left = grp(grab('press', Q(0, PY), V(-.62, .42, .7), true)); left.children[0].quaternion.copy(Q(0, PY)); left.children[0].position.set(-1, 0, .72); left.children[0].visible = true; left.visible = false; root.add(left);

  /* 剪刀：原點在軸心，刀尖朝 -z，平放在 x-z 平面。open(角度) 打開兩片刀 */
  const scis = part.scis = add('scis', grp()), sA = grp(), sB = grp();
  for (const [g, s] of [[sA, 1], [sB, -1]]) { const b = new T.Shape([[-.07 * s, -.12], [.06 * s, -.05], [.075 * s, .25], [0, .86], [-.012 * s, .86], [-.012 * s, .1]].map(p => new T.Vector2(...p))), o = flatShape(b, .022, STEEL); o.position.y = s > 0 ? .003 : -.025; const arm = mesh(new T.CapsuleGeometry(.055, .34, 6, 14).rotateX(Math.PI / 2), ORG, -.1 * s, 0, .25); arm.rotation.y = -.32 * s; const ring = mesh(new T.TorusGeometry(.17, .05, 12, 32).rotateX(Math.PI / 2), ORG, -.2 * s, 0, .6); ring.scale.z = 1.25; g.add(o, arm, ring); }
  scis.add(sA, sB, mesh(new T.CylinderGeometry(.05, .05, .08, 20), DARK)); const snip = a => { sA.rotation.y = -a; sB.rotation.y = a; };

  /* 切割墊、尺、厚紙板 */
  const matTop = canvas(1200, 900, (g, w, h) => { g.fillStyle = '#343A43'; g.fillRect(0, 0, w, h); for (let i = 0; i <= 24; i++) { g.strokeStyle = i % 4 ? '#454C57' : '#59616D'; g.lineWidth = 3; g.beginPath(); g.moveTo(i * 50, 0); g.lineTo(i * 50, h); g.moveTo(0, i * 50); g.lineTo(w, i * 50); g.stroke(); } g.strokeStyle = '#E8922E'; g.lineWidth = 9; g.strokeRect(20, 20, w - 40, h - 40); });
  add('mat', slab(4, .05, 3, DARK, matTop));
  const scale = (bg, ink) => canvas(320, 1040, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ink; for (let i = 0; i <= 100; i++) g.fillRect(i % 5 ? w - 38 : i % 10 ? w - 54 : w - 74, 20 + i * 10 - 1, 80, 2.4); g.font = '700 34px "Space Grotesk",sans-serif'; g.textAlign = 'right'; for (let i = 1; i < 10; i++) g.fillText(i, w - 84, 32 + i * 100); });
  const rulers = [slab(.8, .035, 2.7, mat('#F0A64B', { transparent: true, opacity: .8 }), scale('#F4B561', '#5B3208')), slab(.8, .025, 2.7, STEEL, scale('#D3D8DE', '#1B1F24'))]; rulers.forEach(r => r.geometry.translate(-.4, .015, 0)); add('plastic', rulers[0]); add('steel', rulers[1]);
  const cardL = box(1.9, .06, 2.4, CARD), cardR = box(1.1, .06, 2.4, CARD), card = add('card', grp(cardL, cardR)), groove = box(.02, .004, 1, HOLE), pencil = box(.012, .003, 2.4, DARK); card.add(groove, pencil);
  /* 美工刀：刀片一格一格。原點在刀尖 */
  const knife = part.knife = add('knife', grp()), kIn = grp(), kBlade = grp(), kBody = grp(); knife.add(kIn); kIn.add(kBlade, kBody);
  { const L = SEG * 9; kBlade.add(plate([[0, 0], [L, 0], [L, .17], [.08, .17]], .014, STEEL)); for (let i = 1; i < 9; i++) kBlade.add(plate([[i * SEG, .004], [i * SEG + .008, .004], [i * SEG + .088, .166], [i * SEG + .08, .166]], .018, DARK));
    kBlade.dull = plate([[-.002, -.002], [.1, -.002], [.06, .05], [.03, .1]], .024, mat('#7A4A2C', { roughness: 1 })); kBlade.add(kBlade.dull);
    const b = mesh(new T.CapsuleGeometry(.13, 1.35, 8, 20).rotateX(Math.PI / 2), ORG, 0, .085, .82); b.scale.x = .55; kBody.add(b, box(.05, .2, .3, STEEL, 0, .085, .16), box(.07, .05, .22, DARK, 0, .22, .86)); }
  knife.fist = hold(kBody, 'knife', 0, .085, .46, Q(), V(.3, .3, 1));

  /* 雙面鋸：原點在鋸身中間的下緣，下面是細齒 */
  const saw = part.saw = add('saw', grp()), sIn = grp(); saw.add(sIn);
  { const pts = []; for (let i = 0; i < 60; i++) { const z = -1.2 + i * .04; pts.push([z, .035], [z + .035, 0]); } pts.push([1.2, .035]); for (let i = 0; i < 24; i++) { const z = 1.2 - i * .1; pts.push([z, .74], [z - .09, .66]); } pts.push([-1.2, .66]);
    sIn.add(plate(pts, .016, STEEL), box(.05, .3, .5, STEEL, 0, .36, 1.35)); const h = rod(.12, .1, 2.2, WOOD, 0, .36, 2.6); h.scale.y = 1.35; sIn.add(h, rod(.115, .115, .5, ORG, 0, .36, 1.85), rod(.135, .135, .06, DARK, 0, .36, 3.7)); saw.fist = hold(sIn, 'grip', 0, .36, 2.6, Q(), V(.42, .54, .67)); }
  /* 鋸和磨：木板右邊要留，左邊不要。夾具夾在桌子前緣 */
  const board = add('board', grp()), keep = wood(2, .2, .9), off = wood(.95, .2, .9), kerf = box(.03, 1, .91, HOLE), line = box(.014, .004, .9, DARK), fuzz = grp(); board.add(keep, off, kerf, line, fuzz); for (let i = 0; i < 34; i++) { const s = box(.03 + i % 3 * .018, .012, .014, RAW, 0, (i % 4) * .05 - .08, -.42 + i * .025); s.position.x = -.015; s.rotation.z = (i % 5 - 2) * .2; fuzz.add(s); }
  const clampG = () => grp(box(.09, 1.1, .16, STEEL, 0, -.25, .6), box(.12, .16, .72, DARK, 0, .12, .28), cyl(.12, .14, .08, DARK, 0, .03, 0), box(.12, .16, .72, DARK, 0, -.62, .28), cyl(.04, .04, .5, STEEL, 0, -.6, 0), cyl(.12, .12, .05, DARK, 0, -.38, 0), cyl(.085, .1, .42, ORG, 0, -.96, 0));
  const clamps = add('clamps', grp(clampG(), clampG())); clamps.children.forEach((c, i) => c.position.set(-1.6 - i * .75, TY + .2, 1.15));

  /* 鑽頭：原點在尖端，夾頭在上面 */
  const drill = part.drill = add('drill', grp()), bit = grp(); { bit.add(cyl(.045, .045, .75, STEEL, 0, .47, 0), mesh(new T.ConeGeometry(.045, .1, 20).rotateX(Math.PI), STEEL, 0, .05, 0)); for (const o of [0, Math.PI]) { const p = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 6 + o; p.push(V(Math.cos(a) * .042, .08 + i / 40 * .7, Math.sin(a) * .042)); } bit.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 90, .016, 6), DARK)); } bit.add(cyl(.2, .09, .28, DARK, 0, .96, 0), cyl(.2, .2, .3, STEEL, 0, 1.25, 0)); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; bit.add(box(.03, .26, .03, DARK, Math.cos(a) * .2, 1.25, Math.sin(a) * .2)); } drill.add(bit); }
  /* 砂紙包木塊：原點在砂紙面的中間 */
  const sand = part.sand = add('sand', grp(box(.72, .3, 1.05, WOOD, 0, .19, 0), box(.75, .03, 1.1, SANDP, 0, .015, 0), box(.03, .2, 1.1, SANDP, .375, .1, 0), box(.03, .2, 1.1, SANDP, -.375, .1, 0))); sand.fist = hold(sand, 'block', .02, .475, .6, Q(), V(-.25, .5, .9));

  /* 五個切好的樣品 */
  const sample = part.stock = add('stock', grp()), S5 = [0, 1, 3, 2, 4].map((i) => { const g = grp(); g.position.set(-2.35 + i * 1.18, TY, -1.05); sample.add(g); return g; });
  for (const s of [-1, 1]) { S5[0].add(box(.42, .012, .6, PAPER, s * .25, .008 + (s > 0 ? .01 : 0), 0)); S5[1].add(box(.42, .06, .6, CARD, s * .25, .03, 0)); S5[2].add(wood(.4, .2, .6, s * .26, .1, 0)); } S5[3].add(wood(.9, .2, .6, 0, .1, 0), cyl(.09, .09, .004, HOLE, 0, .201, 0)); S5[4].add(wood(.9, .2, .6, 0, .1, 0)); { const c = mesh(new T.CylinderGeometry(.1, .1, .6, 24).rotateX(Math.PI / 2), RAW, .45, .1, 0); S5[4].add(c); }
  const pile = (n, c, r, seed = 1) => { const g = grp(); for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, q = r * Math.sqrt((i + .5) / n), b = box(.035, .02, .025, c, Math.cos(a) * q, .01 + (i % 3) * .012, Math.sin(a) * q); b.rotation.y = a; g.add(b); } return g; };
  for (const [i, n] of [[2, 26], [3, 20], [4, 16]]) { const p = pile(n, RAW, i == 4 ? .16 : .2); p.position.set(0, 0, .5); S5[i].add(p); }

  /* 比一比：30 公分長的長條。下面兩塊墊木中間留縫，刀子才切得過去 */
  const strip = add('strip', grp()), blocks = add('blocks', grp(box(1.3, UP, 1, IRON, -.8, UP / 2, 0), box(1.3, UP, 1, IRON, .8, UP / 2, 0))), halves = [grp(), grp()], heap = add('heap', grp()), cutL = box(.014, .003, .7, DARK), hole = cyl(.06, .06, .004, HOLE), rag = grp(); strip.add(...halves, cutL, hole, rag); blocks.position.y = TY;
  const KIND = { scis: [.012, PAPER], knife: [.06, CARD], saw: [.14, 'w'], drill: [.14, 'w'], sand: [.14, 'w'] }; for (const k in KIND) for (const i of [0, 1]) { const [h, c] = KIND[k], o = c == 'w' ? wood(1.5, h, .7) : box(1.5, h, .7, c); o.position.set((i - .5) * 1.5, h / 2, 0); o.userData.k = k; halves[i].add(o); }
  for (let i = 0; i < 26; i++) { const s = box(.05 + i % 3 * .025, .01, .014, RAW, .02, (i % 4) * .035 - .05, -.33 + i * .026); s.rotation.z = (i % 5 - 2) * .25; rag.add(s); } heap.add(pile(40, RAW, .3));
  const ruler = add('ruler', slab(3.3, .025, .5, STEEL, canvas(1980, 300, (g, w, h) => { g.fillStyle = '#D3D8DE'; g.fillRect(0, 0, w, h); g.fillStyle = '#1B1F24'; g.font = '700 84px "Space Grotesk",sans-serif'; g.textAlign = 'center'; for (let i = 0; i <= 30; i++) { const x = 90 + i * 60; g.fillRect(x - 3, 0, 6, i % 5 ? 60 : 110); if (i % 5 == 0) g.fillText(i, x, 200); } })));

  /* 選方法：八種材料。turn(k)：0 還沒加工、1 做好了 */
  const jobs = add('jobs', grp()), J = {}, job = (n, f) => { const g = J[n] = grp(); g.turn = f(g); jobs.add(g); }, split = (g, a, b, w, d) => { g.add(a, b); return k => { a.position.x = -w - k * d; b.position.x = w + k * d; }; };
  job('paper', g => { const s = new T.Shape([[-1, -.8], [1, -.8], [1, .8], [-1, .8]].map(p => new T.Vector2(...p))); s.holes.push(new T.Path().absarc(0, 0, .5, 0, Math.PI * 2)); const r = flatShape(s, .012, PAPER), c = mesh(new T.CylinderGeometry(.492, .492, .012, 48), PAPER, 0, .006, 0), o = mesh(new T.TorusGeometry(.5, .009, 6, 60).rotateX(Math.PI / 2), DARK, 0, .014, 0); g.add(r, c, o); return k => { c.position.set(k * 1.5, .006 + k * .02, k * .3); o.visible = !k; }; });
  job('card', g => { const l = box(.014, .004, 1.6, DARK, 0, .062, 0), f = split(g, box(1.1, .06, 1.6, CARD, 0, .03, 0), box(1.1, .06, 1.6, CARD, 0, .03, 0), .55, .12); g.add(l); return k => { f(k); l.visible = !k; }; });
  job('foam', g => { const s = new T.Shape([[-1.1, -.8], [1.1, -.8], [1.1, .8], [-1.1, .8]].map(p => new T.Vector2(...p))); s.holes.push(new T.Path([[-.5, -.35], [-.5, .35], [.5, .35], [.5, -.35]].map(p => new T.Vector2(...p)))); const c = box(.985, .1, .685, FOAM, 0, .05, 0), e = grp(box(1, .004, .014, BLUE, 0, .102, -.35), box(1, .004, .014, BLUE, 0, .102, .35), box(.014, .004, .7, BLUE, -.5, .102, 0), box(.014, .004, .7, BLUE, .5, .102, 0)); g.add(flatShape(s, .1, FOAM), c, e); return k => { c.position.set(k * 1.7, .05, k * .2); e.visible = !k; }; });
  job('plank', g => { const l = box(.014, .004, .8, DARK, 0, .302, 0), f = split(g, wood(1.3, .3, .8, 0, .15, 0), wood(1.3, .3, .8, 0, .15, 0), .65, .12); g.add(l); return k => { f(k); l.visible = !k; }; });
  job('hole', g => { const x = grp(box(.3, .004, .014, DARK, 0, .204, 0), box(.014, .004, .3, DARK, 0, .204, 0)), h = cyl(.09, .09, .006, HOLE, 0, .202, 0), p = pile(18, RAW, .18); p.position.set(.45, .2, .1); g.add(wood(2.2, .2, .9, 0, .1, 0), x, h, p); return k => { x.visible = !k; h.visible = p.visible = !!k; }; });
  job('burr', g => { const f = grp(); for (let i = 0; i < 30; i++) { const s = box(.022, .016, .13 + i % 3 * .06, WOOD, -1 + i * .07, .13 + (i % 3) * .035, .48); s.rotation.x = -(i % 4) * .2; f.add(s); } const p = pile(14, RAW, .15); p.position.set(.5, 0, .8); g.add(wood(2.2, .2, .9, 0, .1, 0), f, p); return k => { f.visible = !k; p.visible = !!k; }; });
  job('pipe', g => { const t = () => { const o = mesh(new T.LatheGeometry([[.15, -.65], [.19, -.65], [.19, .65], [.15, .65], [.15, -.65]].map(p => new T.Vector2(...p)), 32).rotateZ(Math.PI / 2), PVC, 0, .19, 0); return o; }, l = mesh(new T.TorusGeometry(.192, .007, 6, 40).rotateY(Math.PI / 2), DARK, 0, .19, 0), f = split(g, t(), t(), .65, .12); g.add(l); return k => { f(k); l.visible = !k; }; });
  job('wire', g => { const t = s => mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, .05, 0), V(s * .3, .05, .02), V(s * .8, .05, .25), V(s * 1.2, .05, -.1)]), 40, .045, 10), RED), a = t(-1), b = t(1), l = mesh(new T.TorusGeometry(.05, .012, 6, 24).rotateY(Math.PI / 2), DARK, 0, .05, 0); g.add(a, b, l); return k => { a.position.x = -k * .12; b.position.x = k * .12; l.visible = !k; }; });
  const job1 = (n, k) => { for (const j in J) J[j].visible = j == n; J[n].turn(k); };

  /* 手機架：一塊木板，畫線、鑽孔、鋸開、磨邊，最後組起來 */
  const make = add('make', grp()), mk = { back: grp(wood(1.5, .16, .95, 0, 0, 0)), base: grp(wood(1.05, .16, .95, 0, 0, 0)), lines: grp(box(.014, .004, .95, DARK, .25, .17, 0)), hole: cyl(.13, .13, .006, HOLE, 0, .083, 0), lip: box(.08, .14, .95, ORG, .42, .15, 0), phone: grp(box(.07, 1.35, .68, DARK), box(.01, 1.24, .6, BLUE, .036, 0, 0)), rough: grp() }; mk.lines.add(...[0, 1].map(i => { const b = box(.26, .004, .014, DARK, -.55, .17, 0); b.rotation.y = i * Math.PI / 2; return b; })); for (let i = 0; i < 22; i++) { const s = box(.07, .012, .014, RAW, .26, .03 + (i % 3) * .05, -.44 + i * .04); s.rotation.z = (i % 5 - 2) * .2; mk.rough.add(s); }
  mk.back.add(mk.hole); mk.hole.position.set(-.05, .083, 0); mk.base.add(mk.lip); make.add(mk.back, mk.base, mk.lines, mk.rough, mk.phone);
  const stage = n => { mk.lines.visible = n > 0 && n < 3; mk.hole.visible = n > 1; mk.rough.visible = n == 3; mk.lip.visible = mk.phone.visible = n == 5; if (n < 5) { mk.back.position.set(-.5, .08, 0); mk.back.rotation.set(0, 0, 0); mk.base.position.set(.775 + (n > 2 ? .2 : 0), .08, 0); } else { mk.base.position.set(.1, .08, 0); mk.back.position.set(-.38, .8, 0); mk.back.rotation.set(0, 0, 1.92); mk.phone.position.set(.06, .9, 0); mk.phone.rotation.set(0, 0, .35); } };
  /* 收拾：三個桶子和三樣垃圾 */
  const tub = (c, x, w = .5) => { const o = mesh(new T.CylinderGeometry(w, w * .82, .8, 40, 1, true), c, x, .4, -.7); o.material = c.clone(); o.material.side = T.DoubleSide; return grp(o, cyl(w * .82, w * .82, .03, c, x, .02, -.7)); };
  const bins = add('bins', grp(tub(WOOD, -1.9), tub(GREEN, 0), box(.75, .6, .6, RED, 1.9, .3, -.7), box(.34, .02, .05, DARK, 1.9, .605, -.7))); bins.position.y = TY;
  const trash = add('trash', grp(pile(60, RAW, .34), grp(...[0, 1, 2, 3].map(i => { const b = box(.5, .05, .22, CARD, (i - 1.5) * .22, .03 + i * .02, (i % 2) * .16); b.rotation.y = i * .8; return b; })), grp(...[0, 1].map(i => { const b = flatShape(new T.Shape([[0, 0], [.16, 0], [.24, .2], [.08, .2]].map(p => new T.Vector2(...p))), .016, STEEL); b.position.set(i * .26 - .2, .01, .1); b.rotation.y = i; return b; })))); trash.position.set(0, TY, .8);

  /* 木屑 */
  const N = 90, dust = new T.InstancedMesh(new T.BoxGeometry(.03, .025, .03), RAW, N), D = Array.from({ length: N }, () => ({ l: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0 })), M = new T.Matrix4(); dust.frustumCulled = false; root.add(dust); let di = 0;
  const at = (o, x, y, z) => () => o.localToWorld(V(x, y, z));
  const TOOLS = { scis, knife, saw, drill, sand };
  const m = {
    root, left, part, st, all, scis, snip, knife, saw, drill, bit, sand, board, strip, heap, blocks, ruler, J, job1, make, stage, bins, trash, kIn, sIn, TOOLS,
    show(...n) { for (const k in all) all[k].visible = n.includes(k); for (const t of [knife, saw, sand]) t.fist.visible = false; left.visible = false; },
    lay(o, x, y, z, ry = 0, rx = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; },
    blade(n, dull = false) { kBody.position.z = n * SEG; kBlade.dull.visible = dull && n > 0; kBlade.children.forEach((c, i) => { if (i && c != kBlade.dull) c.visible = i <= n; }); kBlade.children[0].visible = n > 0; },
    cutLen: 0, cutCard(k, open = 0) { groove.scale.set(.6 + k, 1, Math.max(.001, m.cutLen)); groove.position.set(LINE, .034, -1.1 + m.cutLen / 2); pencil.position.set(LINE, .032, 0); pencil.visible = groove.visible = !open; cardL.position.x = LINE - .95; cardR.position.x = LINE + .55 + open; cardR.rotation.y = -open * .25; },
    cardAt(x, z) { m.lay(card, x, TY + .08, z); },
    /* 鋸和磨：off 是鋸縫離線幾公釐（往不要的那一邊）；d 鋸了多少；extra 還多幾公釐。1 公釐 = .01，畫面裡放大 3 倍才看得到 */
    sawn(mm, d, extra = mm, cut = false) { const u = extra * .03, x = CUTX - mm * .03; keep.scale.x = (2 + u) / 2; keep.position.set(CUTX + (2 - u) / 2, TY + .1, 1.15); off.position.set(x - .03 - .475, TY + .1, 1.15); off.rotation.set(0, 0, 0); off.visible = !cut; kerf.visible = d > 0 && !cut; const h = Math.max(.001, d * .2); kerf.scale.y = h; kerf.position.set(x - .015, TY + .202 - h / 2, 1.15); if (!cut) { keep.scale.x = (2 + mm * .03) / 2; } line.position.set(CUTX, TY + .203, 1.15); line.visible = extra >= 0; fuzz.position.set(CUTX - u, TY + .1, 1.15); fuzz.visible = cut && extra > .05; }, offcut: off,
    /* 比一比的長條：kind 哪一種、gap 分開多少、d 做到多少 */
    bar(kind, gap, d) { const y = TY + (kind == 'knife' ? .05 : UP), h = KIND[kind][0]; strip.position.set(0, y, 0); halves.forEach((g, i) => { g.position.x = (i - .5) * 2 * gap; g.children.forEach(c => { c.visible = c.userData.k == kind; }); }); blocks.visible = kind != 'knife'; all.mat.visible = kind == 'knife'; all.mat.position.set(0, TY + .025, 0); cutL.visible = !gap && !['drill', 'sand'].includes(kind); cutL.position.y = h + .002; hole.visible = kind == 'drill' && d > .1; hole.position.set(.75, h + .002, 0); rag.visible = kind == 'sand'; rag.position.set(1.5, h / 2, 0); rag.scale.set(Math.max(.01, 1 - d), 1, 1); heap.visible = ['saw', 'drill', 'sand'].includes(kind) && d > .05; heap.scale.setScalar(Math.max(.05, Math.sqrt(d) * (kind == 'saw' ? 1 : .65))); heap.position.set({ saw: 0, drill: .98, sand: 1.65 }[kind] || 0, kind == 'drill' ? y + h : TY, kind == 'drill' ? .12 : .1); return y + h; },
    spit(x, y, z) { const r = () => Math.random() - .5; Object.assign(D[di = (di + 1) % N], { l: 1, x, y, z: z + r() * .2, vx: r() * .8, vy: .2 + Math.random() * .4, vz: r() }); },
    /* 全部排在桌上 */
    rest0() {
      m.show('scis', 'knife', 'saw', 'drill', 'sand', 'stock'); S5.forEach(g => { g.visible = true; }); for (const k in TOOLS) TOOLS[k].scale.setScalar(k == 'saw' ? .42 : .85); snip(.35); m.blade(2); kIn.rotation.z = -Math.PI / 2; kIn.position.y = 0; sIn.rotation.z = Math.PI / 2;
      m.lay(scis, -2.35, TY + .06, .55); m.lay(knife, -1.17, TY + .1, -.1); m.lay(saw, 1.33, TY + .03, .15); m.lay(drill, .01, TY + .2, -1.05); m.lay(sand, 2.37, TY, .45);
    },
    ready() { for (const k in TOOLS) TOOLS[k].scale.setScalar(1); kIn.rotation.z = sIn.rotation.z = 0; snip(.3); },
    step(dt) { bit.rotation.y -= st.spin ? dt * 22 : 0; D.forEach((p, i) => { if (p.l > 0) { p.l -= dt * .8; p.x += p.vx * dt; p.z += p.vz * dt; p.vy -= dt * 5; p.y = Math.max(.02, p.y + p.vy * dt); } M.makeTranslation(p.x, p.l > 0 ? p.y : -99, p.z); dust.setMatrixAt(i, M); }); dust.instanceMatrix.needsUpdate = true; bendAll(); }
  };
  m.only = k => S5.forEach((g, i) => { g.visible = !k || k == 'stock' || ['scis', 'knife', 'saw', 'drill', 'sand'][i] == k; });
  m.pos = { scis: at(scis, 0, 0, .1), knife: at(knife, 0, 0, .8), saw: at(saw, 0, 0, .8), drill: at(drill, 0, 1, 0), sand: at(sand, 0, .3, 0), stock: () => V(0, TY + .2, -1.05) };
  m.rest0(); return m;
}
