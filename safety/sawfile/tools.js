// 鋸切與銼磨的模型：工作桌、手線鋸和 V 形鋸台、折鋸、虎鉗、弓形鋸、銼刀、砂紙木塊、毛刷，以及小火箭的零件。
// 單位：1 公分 = 0.1。桌面高度是 TY；學生站在 +z 這一邊。手線鋸關會把整張桌子抬高（root.position.y），鋸子的握把才不會碰到地板。
import * as T from 'three';
import { makeHand } from './hand.js';
import { mat, V } from './zzz-model.js';

export const TY = .9, BLADE = V(0, TY + .17, 2.25), CUTX = -3.25, SAWX = -3.35, TUBE = V(0, TY + 1.02, 0), TCUT = .74, VTOP = TY + 1.16;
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
  grip: { f: [[-1, 52, 77, 47], [-4, 72, 83, 42], [-3, 77, 81, 39], [0, 75, 77, 25]], t: [46, 29, -28, 22, 65], e: [-61.5, 18.9, -120.9], w: [.375, .53, .39] }, // 整隻手握住手鋸的木柄
  fret: { f: [[0, 50, 82, 44], [1, 75, 79, 54], [2, 84, 73, 51], [5, 82, 66, 30]], t: [34, 25, -1, 15, 20], e: [-59.9, 14.4, -112.3], w: [0.352, 0.534, 0.34] },
  fold: { f: [[-5, 39, 75, 54], [4, 60, 83, 51], [1, 70, 81, 46], [3, 67, 81, 22]], t: [31, 29, 0, 14, 19], e: [-57.4, 2.3, -99.6], w: [0.293, 0.562, 0.439] },
  hack: { f: [[1, 52, 85, 48], [1, 77, 83, 50], [1, 87, 76, 50], [2, 88, 68, 35]], t: [36, 21, 5, 19, 22], e: [-59.2, 11.6, -111.1], w: [0.324, 0.524, 0.346] },
  file: { f: [[-3, 41, 79, 46], [1, 68, 80, 49], [1, 81, 72, 48], [4, 80, 67, 22]], t: [34, 16, 11, 29, 22], e: [-55.3, 4.4, -100.7], w: [0.311, 0.532, 0.414] },
  bar: { f: [[3, 56, 99, 59], [1, 81, 102, 58], [0, 88, 97, 57], [1, 88, 92, 36]], t: [34, 8, 4, 39, 11], e: [-58.4, 16.4, -119.7], w: [0.317, 0.549, 0.35] },
  press: { f: [[5, 20.9, 38, 20], [1, 16.9, 42, 22], [-3, 18.3, 42, 22], [-8, 28.7, 38, 20]], t: [36, 21.6, -10, 8, 16], e: [4, 0, 0], w: [0, .47, 0] }, // 指尖往下壓
  block: { f: [[2, 0, 80, 10], [0, 0, 82, 10], [-2, 0, 80, 10], [-6, 0, 10, 72]], t: [55, -5, 3, 54, 47], e: [0, 0, 0], w: [0, 0, 0] },               // 手心貼著木塊，手指彎到前面，拇指在側面
  cradle: { f: [[-3, 11, 58, 45], [-3, 19, 45, 47], [0, 20, 19, 13], [2, 20, 5, 3]], t: [41, 30, -3, 8, 8], e: [13.6, -17.7, 13.6], w: [-.043, -.05, 1.044] }, // 四指托在木條下面，拇指壓在上面
  flat: { f: [[3, -2.6, 14, 7], [1, -2.7, 15, 8], [-2, -2.7, 15, 8], [-5, -2.1, 14, 7]], t: [22, -1.9, 0, 8, 10], e: [-2, 0, 0], w: [0, .2, 0] }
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

/* ---------- 尾翼：合板上的四分之一圓。(u, v) 是木板上的座標，v 往前 ---------- */
const CX = .8, CV = -.8, RR = 1.05, U0 = -1.1, V1 = .8;
export const pathAt = k => { const a = k * Math.PI / 2; return { u: CX - RR * Math.cos(a), v: CV + RR * Math.sin(a), a }; };
const finShape = () => { const s = new T.Shape(); s.moveTo(CX, CV); s.lineTo(CX - RR, CV); s.absarc(CX, CV, RR, Math.PI, Math.PI / 2, true); s.lineTo(CX, CV); return s; };
const strip = w => { const n = 60, p = [], id = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; for (const r of [RR - w / 2, RR + w / 2]) p.push(CX - r * Math.cos(a), 0, -(CV + r * Math.sin(a))); if (i < n) { const b = i * 2; id.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; };

export function makeTools() {
  const root = new T.Group(), part = {}, st = { rpm: 0 }, all = {}, add = (n, o) => { all[n] = o; root.add(o); return o; };
  /* 工作桌：桌腳很長，桌子抬高時才不會懸空 */
  const plank = canvas(1200, 700, (g, w, h) => { g.fillStyle = '#C9CED6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B7BDC7'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); });
  { const t = slab(6, .16, 3.4, DARK, plank); t.position.y = TY - .08; root.add(t); } const legs = grp(); for (const x of [-2.75, 2.75]) for (const z of [-1.45, 1.45]) legs.add(box(.2, 1, .2, DARK, x, -.5, z)); legs.position.y = TY - .16; root.add(legs);
  const grain = (g, w, h) => { g.fillStyle = '#EBC995'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D2A468'; g.globalAlpha = .5; for (let i = 0; i < 12; i++) { g.lineWidth = 2 + i % 3 * 2; g.beginPath(); for (let y = 0; y <= h; y += 16) g.lineTo(i * w / 12 + 14 + Math.sin(y / h * Math.PI * 2 + i) * 9, y); g.stroke(); } };
  const woodV = canvas(512, 512, grain, .6), woodX = canvas(900, 260, (g, w, h) => { g.fillStyle = '#EBC995'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D2A468'; g.globalAlpha = .5; for (let i = 0; i < 7; i++) { g.lineWidth = 2 + i % 3 * 2; g.beginPath(); for (let x = 0; x <= w; x += 30) g.lineTo(x, 16 + i * 38 + Math.sin(x / 170 + i) * 8); g.stroke(); } });

  /* 左手：平放，原點在手掌中心、離桌面 .09 */
  const left = grp(grab('flat', Q(), V(-.5, .32, .85), true)); left.children[0].position.set(0, -.09, .62); left.children[0].visible = true; left.visible = false; root.add(left);

  /* 手鋸（雙面鋸）：原點在鋸身中間的下緣。下面是細齒，翻過來是粗齒。sheath 是護套 */
  const saw = part.saw = add('saw', grp()), sIn = grp(), sheath = box(.07, .82, 2.5, ORG, 0, .37, -.02); saw.add(sIn);
  { const pts = []; for (let i = 0; i < 60; i++) { const z = -1.2 + i * .04; pts.push([z, .035], [z + .035, 0]); } pts.push([1.2, .035]); for (let i = 0; i < 24; i++) { const z = 1.2 - i * .1; pts.push([z, .74], [z - .09, .66]); } pts.push([-1.2, .66]);
    sIn.add(plate(pts, .016, STEEL), box(.05, .3, .5, STEEL, 0, .36, 1.35), sheath); const h = rod(.12, .1, 2.2, WOOD, 0, .36, 2.6); h.scale.y = 1.35; sIn.add(h, rod(.115, .115, .5, ORG, 0, .36, 1.85), rod(.135, .135, .06, DARK, 0, .36, 3.7)); saw.fist = hold(saw, 'grip', 0, .36, 2.6, Q(), V(.42, .54, .67)); }
  /* 底座的木板：左邊那一段要鋸掉 */
  const board = add('board', grp()), bL = slab(2.35, .2, .9, RAW, woodX), bR = slab(.95, .2, .9, RAW, woodX), bK = box(.03, 1, .91, CUT), bM = box(.014, .004, .9, DARK); board.add(bL, bR, bK, bM);

  /* 手線鋸：原點在鋸條中間，鋸條沿 y 軸，齒朝 -z，握把在正下方 */
  const fret = part.fret = add('fret', grp()), TH = 2.45, blade = grp(), slack = grp();
  { const pts = teeth(-.72, .72, .09, .03, -1).map(([z, y]) => [z, y - .045]); pts.push([.72, .03], [-.72, .03]); const b = plate(pts, .02, STEEL); b.rotation.x = Math.PI / 2; blade.add(b); blade.b = b;
    slack.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, .74, 0), V(.13, .3, -.05), V(-.1, -.2, .03), V(0, -.74, 0)]), 40, .016, 8), STEEL));
    fret.add(blade, slack, bar([V(0, .84, 0), V(0, .84, TH), V(0, -.84, TH), V(0, -.84, 0)], .055, IRON, .3)); for (const s of [1, -1]) fret.add(box(.13, .2, .13, DARK, 0, s * .8, 0), cyl(.06, .06, .12, ORG, .11, s * .8, 0)); fret.children.slice(-4).forEach((o, i) => { if (i % 2) o.rotation.z = Math.PI / 2; });
    const h = mesh(new T.LatheGeometry([[0, -2.08], [.12, -2.06], [.15, -1.9], [.125, -1.5], [.14, -1.1], [.1, -.98], [0, -.97]].map(p => new T.Vector2(...p)), 36), WOOD); fret.add(h, cyl(.07, .07, .14, STEEL, 0, -.92, 0)); fret.fist = hold(fret, 'fret', 0, -1.5, 0, Q(Math.PI / 2), V(.42, -.3, .9)); }
  /* V 形鋸台：寬的一邊夾在桌上，窄的一邊伸出桌子 */
  const pin = part.pin = add('pin', grp()); { const s = new T.Shape([[-2, -.9], [2, -.9], [2, -1.66], [.62, -1.9], [.62, -2.7], [.27, -2.7], [0, -1.95], [-.27, -2.7], [-.62, -2.7], [-.62, -1.9], [-2, -1.66]].map(p => new T.Vector2(...p))); pin.add(flatShape(s, .14, woodV)); }
  const clampG = () => grp(box(.09, 1.1, .16, STEEL, 0, -.25, .6), box(.12, .16, .72, DARK, 0, .12, .28), cyl(.12, .14, .08, DARK, 0, .03, 0), box(.12, .16, .72, DARK, 0, -.62, .28), cyl(.04, .04, .5, STEEL, 0, -.6, 0), cyl(.12, .12, .05, DARK, 0, -.38, 0), cyl(.085, .1, .42, ORG, 0, -.96, 0));
  const pinClamps = add('pinClamps', grp(clampG(), clampG())), stickClamps = add('stickClamps', grp(clampG(), clampG()));
  /* 合板：尾翼和剩下的部分 */
  const ply = add('ply', grp()), fin = flatShape(finShape(), .07, [woodV, RAW]), rest = (() => { const s = new T.Shape(); s.moveTo(U0, CV); s.lineTo(CX - RR, CV); s.absarc(CX, CV, RR, Math.PI, Math.PI / 2, true); s.lineTo(CX, V1); s.lineTo(U0, V1); return flatShape(s, .07, [woodV, RAW]); })(), line = mesh(strip(.022), DARK, 0, .074, 0), kerf = mesh(strip(.05), CUT, 0, .077, 0); for (const o of [line, kerf]) { o.material = o.material.clone(); o.material.side = T.DoubleSide; o.castShadow = false; } ply.add(fin, rest, line, kerf); ply.fin = fin;

  /* 折鋸：原點在鋸身中間的下緣。鋸身繞著前端的軸折進握柄 */
  const fold = part.fold = add('fold', grp()), fIn = grp(), fBlade = grp(), groove = V(0, .02, 2.3); fold.add(fIn); const PZ = 1.15;
  { const t = teeth(-2.2, -.1, .1, .07, 1), pts = [...t, [-.06, .07], [.06, .12], [.06, .36], [-.1, .44], [-2.1, .38], [-2.2, .3]]; const b = plate(pts, .03, STEEL); b.position.y = -.2; fBlade.add(b, mesh(new T.CylinderGeometry(.1, .1, .3, 24).rotateZ(Math.PI / 2), STEEL)); fBlade.position.set(0, .25, PZ); fIn.add(fBlade);
    fBlade.scale.y = .85; const h = mesh(new T.CapsuleGeometry(.15, 2.05, 10, 32).rotateX(Math.PI / 2), ORG, 0, .25, PZ + 1.12); h.scale.set(.9, 1.2, 1); fIn.add(h, box(.06, .05, 2.05, DARK, 0, .085, PZ + 1.15), box(.13, .07, .26, DARK, 0, .43, PZ + .32)); fold.fist = hold(fIn, 'fold', 0, .25, PZ + 1.3, Q(), V(.42, .3, .85)); }
  const stick = add('stick', grp()), sL = slab(3.4, .34, .36, RAW, woodX), sR = slab(1.6, .34, .36, RAW, woodX), sK = box(.05, 1, .36, RAW), sM = box(.014, .004, .36, DARK); sL.position.set(CUTX + 1.725, TY + .17, 1.25); sM.position.set(CUTX, TY + .343, 1.25); stick.add(sL, sR, sK, sM); const cradle = hold(sR, 'cradle', -.42, -.17, 0, Q(0, 0, Math.PI), V(-.3, -.3, .9), true); stickClamps.children.forEach((c, i) => c.position.set(-1.6 - i * .8, TY + .34, 1.25));

  /* 虎鉗：後面的鉗口固定，前面的會動 */
  const vise = part.vise = add('vise', grp()), jaw = grp(), screw = grp(); { const G = mat('#4F6B86', { roughness: .5 });
    vise.add(box(1.5, .14, 1.3, G, 0, .07, -.25), box(.9, .5, .7, G, 0, .38, -.35), box(1.1, .55, .4, G, 0, .85, -.36), box(1.12, .26, .06, STEEL, 0, 1.0, -.16)); jaw.add(box(1.1, .55, .36, G, 0, .85, .34), box(1.12, .26, .06, STEEL, 0, 1.0, .16), box(.5, .36, 1.1, G, 0, .44, .2), screw); screw.position.set(0, .48, .75); screw.add(rod(.1, .1, .35, STEEL, 0, 0, .1), mesh(new T.CapsuleGeometry(.035, .9, 6, 12), STEEL, 0, 0, .24), mesh(new T.SphereGeometry(.07, 16, 12), ORG, 0, .47, .24), mesh(new T.SphereGeometry(.07, 16, 12), ORG, 0, -.47, .24)); screw.rotation.z = .9; vise.add(jaw); }
  /* 鋁管：躺著鋸，直立著銼 */
  const hollow = l => { const o = mesh(new T.LatheGeometry([[.09, 0], [.13, 0], [.13, l], [.09, l], [.09, 0]].map(p => new T.Vector2(...p)), 36), ALU); o.material = ALU.clone(); o.material.side = T.DoubleSide; return o; };
  const pipe = add('pipe', grp()), pL = hollow(1.55), pR = hollow(.75), pK = hollow(.05), cutY = new T.Plane(V(0, -1, 0), 9), pM = mesh(new T.CylinderGeometry(.133, .133, .016, 32), DARK); pL.rotation.z = Math.PI / 2; pR.rotation.z = pM.rotation.z = pK.rotation.z = -Math.PI / 2; pK.material.clippingPlanes = [cutY]; pipe.add(pL, pR, pK, pM);
  const post = add('post', grp(hollow(1.5))), burr = grp(); for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2, c = mesh(new T.ConeGeometry(.022, .1 + i % 3 * .04, 6), STEEL, Math.cos(a) * .12, .03, Math.sin(a) * .12); c.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); burr.add(c); } burr.position.y = 1.5; post.add(burr);

  /* 弓形鋸：原點在鋸條中間的下緣 */
  const hack = part.hack = add('hack', grp()), hB = grp(), hS = grp(); { const t = teeth(-1.3, 1.3, .08, .045, -1); t.push([1.3, .13], [-1.3, .13]); hB.add(plate(t, .022, STEEL)); hB.position.y = .0; hS.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, .08, -1.3), V(.1, .05, -.5), V(-.1, .1, .5), V(0, .08, 1.3)]), 50, .025, 8), STEEL));
    hack.add(hB, hS, bar([V(0, .02, -1.42), V(0, .95, -1.42), V(0, .95, 1.42), V(0, .02, 1.42)], .065, IRON, .2), box(.1, .14, .2, DARK, 0, .08, -1.36), box(.1, .14, .2, DARK, 0, .08, 1.36), rod(.05, .05, .2, STEEL, 0, .08, -1.55), box(.06, .26, .08, ORG, 0, .08, -1.62));
    const h = mesh(new T.CapsuleGeometry(.14, .95, 8, 20), ORG, 0, .32, 1.86), a = .32; h.scale.x = .8; h.rotation.x = -a; hack.add(h, box(.1, .14, .5, ORG, 0, .84, 1.58), box(.1, .14, .42, ORG, 0, .05, 1.64)); hack.fist = hold(hack, 'hack', 0, .25, 1.883, Q(Math.PI / 2 - a), V(.4, .12, .9)); hack.left = hold(hack, 'bar', 0, .95, -.8, Q(), V(-.5, .5, .75), true); }
  /* 銼刀：原點在銼刀身中間的底面 */
  const file = part.file = add('file', grp()), fH = grp(); { const face = canvas(256, 1024, (g, w, h) => { g.fillStyle = '#8D959F'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5A626C'; g.lineWidth = 5; for (let i = -12; i < 60; i++) { g.beginPath(); g.moveTo(0, i * 18); g.lineTo(w, i * 18 + 150); g.moveTo(w, i * 18); g.lineTo(0, i * 18 + 150); g.stroke(); } }); const b = slab(.3, .07, 2.1, IRON, face); b.position.y = .035; file.add(b, rod(.05, .1, .2, IRON, 0, .035, 1.13)); const t = mesh(new T.ConeGeometry(.055, .55, 12).rotateX(Math.PI / 2), STEEL, 0, .035, 1.45); file.add(t);
    const h = mesh(new T.LatheGeometry([[0, 0], [.09, 0], [.1, .1], [.15, .35], [.14, .8], [.11, 1.1], [0, 1.16]].map(p => new T.Vector2(...p)), 36).rotateX(Math.PI / 2), WOOD, 0, .035, 1.2); fH.add(h, rod(.1, .1, .1, STEEL, 0, .035, 1.24)); file.add(fH); file.fist = hold(file, 'file', 0, .035, 1.75, Q(), V(.42, .15, .9)); file.left = hold(file, 'press', -1.21, .07, -.59, Q(0, -1.4), V(-.8, .5, .6), true); }
  /* 砂紙包木塊、單張砂紙、毛刷、濕布 */
  const sand = part.sand = add('sand', grp(box(.72, .3, 1.05, WOOD, 0, .19, 0), box(.75, .03, 1.1, SANDP, 0, .015, 0), box(.03, .2, 1.1, SANDP, .375, .1, 0), box(.03, .2, 1.1, SANDP, -.375, .1, 0))); sand.fist = hold(sand, 'block', .02, .475, .6, Q(), V(.35, .45, .9));
  const brush = part.brush = add('brush', grp(box(.34, .12, 1.25, WOOD, 0, .24, .95), box(.36, .16, .95, WOOD, 0, .24, 0), box(.3, .2, .88, mat('#E9DFC6', { roughness: 1 }), 0, .08, 0)));
  const chips = add('chips', grp()); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .12 + (i % 13) * .07, c = box(.05, .018, .02, i % 2 ? STEEL : ALU, Math.cos(a) * r * 1.5, .012, Math.sin(a) * r); c.rotation.set(0, a * 3, .3); chips.add(c); }
  /* 完成的小火箭 */
  const rocket = add('rocket', grp(box(1.7, .12, 1.4, RAW, 0, -.07, 0), box(.36, 1.5, .36, RAW, 0, 1.15, 0), mesh(new T.ConeGeometry(.27, .5, 4).rotateY(Math.PI / 4), ORG, 0, 2.15, 0))); { const n = hollow(.42); n.position.y = 0; rocket.add(n); for (let i = 0; i < 4; i++) { const f = flatShape(finShape(), .07, [woodV, RAW]), p = grp(f); f.rotation.set(0, 0, 0); f.scale.setScalar(.62); f.geometry = f.geometry.clone().rotateX(Math.PI / 2).translate(-CX, -CV, -.035); f.position.set(-.16, .42, 0); p.rotation.y = i * Math.PI / 2; rocket.add(p); } }

  /* 木屑和金屬屑 */
  const N = 90, dust = new T.InstancedMesh(new T.BoxGeometry(.03, .025, .03), mat('#ffffff', { roughness: .8, clearcoat: 0 }), N), D = Array.from({ length: N }, () => ({ l: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0 })), M = new T.Matrix4(), CC = [new T.Color('#E9C48F'), new T.Color('#C9D0D8')]; for (let i = 0; i < N; i++) dust.setColorAt(i, CC[0]); dust.frustumCulled = false; root.add(dust); let di = 0;

  const at = (o, x, y, z) => () => o.localToWorld(V(x, y, z));
  const m = {
    root, left, cradle, part, st, all, saw, sIn, sheath, board, boardOff: bR, fret, pin, ply, fold, stick, vise, pipe, post, hack, file, sand, brush, chips, rocket, screw, jaw, pinClamps, stickClamps,
    lift(h) { root.position.y = h; legs.scale.y = 1 + h; }, show(...n) { for (const k in all) all[k].visible = n.includes(k); for (const t of [saw, fret, fold, hack, file, sand]) t.fist.visible = false; hack.left.visible = file.left.visible = left.visible = false; },
    lay(o, x, y, z, ry = 0, rx = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; },
    /* 手鋸：翻面、木板鋸了多少 */
    flip(f) { sIn.rotation.z = f ? Math.PI : 0; sIn.position.set(0, f ? .74 : 0, 0); },
    sawn(d) { const h = Math.max(.001, d * .2); bL.position.set(SAWX + 1.175, TY + .1, 1.15); bK.visible = d > 0; bK.scale.y = h; bK.position.set(SAWX, TY + .204 - h / 2, 1.15); bR.position.set(SAWX - .475, TY + .1, 1.15); bR.rotation.set(0, 0, 0); bM.position.set(SAWX, TY + .203, 1.15); bM.visible = d < .02; },
    /* 手線鋸：齒的方向、鋸條鬆緊 */
    fretBlade(down, tight) { blade.b.rotation.x = Math.PI / 2 * (down ? -1 : 1); blade.b.rotation.z = down ? Math.PI : 0; blade.visible = tight; slack.visible = !tight; },
    snap(on) { blade.visible = !on; }, hackBlade(fwd, tight) { hB.rotation.y = fwd ? 0 : Math.PI; hB.visible = tight; hS.visible = !tight; },
    plyAt(k) { const p = pathAt(k); ply.rotation.set(0, p.a, 0); const q = V(p.u, 0, -p.v).applyAxisAngle(V(0, 1, 0), p.a); ply.position.set(BLADE.x - q.x, TY + .145, BLADE.z - q.z); kerf.geometry.setDrawRange(0, Math.floor(k * 60) * 6); kerf.visible = k > 0; rest.visible = line.visible = true; fin.position.set(0, 0, 0); }, rest, line, kerf,
    openFold(a) { fBlade.rotation.x = -(1 - a) * Math.PI; }, foldIn: fIn, groove: at(fIn, groove.x, groove.y, groove.z),
    stickCut(d) { const h = Math.max(.001, (1 - d) * .34); sK.visible = d < 1; sK.scale.y = h; sK.position.set(CUTX, TY + h / 2, 1.25); sR.position.set(CUTX - .825, TY + .17, 1.25); sR.rotation.set(0, 0, 0); sR.visible = true; sM.visible = d < .02; }, stickOff: sR,
    /* 鋁管：x 是要鋸的那條線的位置 */
    pipeCut(x, d) { pL.position.set(x - .025, 0, 0); pR.position.set(x + .025, 0, 0); pR.rotation.set(0, 0, -Math.PI / 2); pK.position.set(x - .025, 0, 0); pK.visible = d < 1; cutY.constant = d > 0 ? TUBE.y + .135 - d * .27 : 99; pM.position.set(x, 0, 0); pM.visible = d < .02; pipe.position.copy(TUBE); pipe.rotation.set(0, 0, 0); }, pipeOff: pR,
    postAt(up) { post.position.set(0, TY + up, 0); }, burr(k) { burr.scale.setScalar(Math.max(.001, k)); burr.visible = k > .02; }, handle(on) { fH.visible = on; },
    spit(x, y, z, metal) { const r = () => Math.random() - .5; di = (di + 1) % N; dust.setColorAt(di, CC[metal ? 1 : 0]); dust.instanceColor.needsUpdate = true; Object.assign(D[di], { l: 1, x, y, z: z + r() * .2, vx: r() * .8, vy: .2 + Math.random() * .4, vz: r() }); },
    /* 全部排在桌上（縮小一點才放得下） */
    rest0() {
      m.lift(0); sheath.visible = false; m.show('saw', 'fret', 'pin', 'fold', 'vise', 'hack', 'file', 'sand', 'brush'); const s = (o, k) => o.scale.setScalar(k); s(saw, .46); s(fret, .62); s(pin, .55); s(vise, .72); s(hack, .66); s(fold, .62); s(file, .66); s(sand, .62); s(brush, .7); m.fretBlade(true, true); m.hackBlade(true, true); m.handle(true); m.openFold(1);
m.flip(0); sIn.rotation.z = Math.PI / 2; m.lay(saw, -.05, TY + .04, -.34, Math.PI / 2); m.lay(fret, -1.5, TY + .06, -1.45, 0, 0, -Math.PI / 2); m.lay(pin, .4, TY, -2); m.lay(vise, 2.2, TY, -.75); m.lay(hack, -1.7, TY + .06, .5, Math.PI / 2, 0, Math.PI / 2); m.lay(fold, -2.1, TY + .06, 1.28, Math.PI / 2, 0, Math.PI / 2); m.lay(file, .57, TY + .09, .46, Math.PI / 2); m.lay(sand, 2.5, TY, .85, .1); m.lay(brush, .75, TY, 1.2, Math.PI / 2);
    },
    ready() { m.flip(0); sheath.visible = false; for (const o of [saw, fret, pin, vise, hack, fold, file, sand, brush]) o.scale.setScalar(1); fold.rotation.set(0, 0, 0); fIn.rotation.set(0, 0, 0); fIn.position.set(0, 0, 0); m.lay(vise, 0, TY, 0); jaw.position.z = 0; },
    step(dt) { D.forEach((p, i) => { if (p.l > 0) { p.l -= dt * .8; p.x += p.vx * dt; p.z += p.vz * dt; p.vy -= dt * 5; p.y = Math.max(.02, p.y + p.vy * dt); } M.makeTranslation(p.x, p.l > 0 ? p.y : -99, p.z); dust.setMatrixAt(i, M); }); dust.instanceMatrix.needsUpdate = true; bendAll(); }
  };
  m.pos = { saw: at(saw, 0, .2, 1), fret: at(fret, 0, -.4, 1.1), pin: at(pin, 0, .1, -1.6), fold: at(fold, 0, .2, .7), hack: at(hack, 0, .4, .2), vise: at(vise, 0, .6, .1), file: at(file, 0, 0, .5), sand: at(sand, 0, .2, 0), brush: at(brush, 0, .2, .4) }; m.pos.pin = at(pin, 0, .1, 1.6);
  m.pinShape = () => pin; m.rest0(); return m;
}
