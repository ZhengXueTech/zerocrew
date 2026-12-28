// 組裝工具模型：工作桌、起子、羊角鎚、橡膠槌、木槌、尖嘴鉗、斜口鉗、六角板手，以及要組的「小火箭發射台」。
// 單位：1 公分 = 0.1。桌面高度是 TY；學生站在 +z 這一邊。
// 工具的原點都在「碰到工件的那一點」：起子的尖端、鎚面的中心、鉗口的尖端、六角板手插進去的那一端。
import * as T from 'three';
import { makeHand } from './hand.js';
import { mat, V, itemOnly } from './zzz-model.js';

export const TY = .9, B = TY + .16;                       // B：發射台木板的上面
export const SCREWS = [[-1.1, .55], [-.2, .55]];          // 支架的兩顆螺絲 [x, z]
export const FOOT = B + .03;                              // 支架底板的上面
export const NUT = V(-.73, B + .4, .55), NAIL = V(-.12, B + .06, 1.38), POST = V(1.05, B, .5), CUT = V(.14, B + .3, 1.2);
export const ROCKET = V(.42, B, .55), HEX = [[.78, .94], [.06, .94]], HEXTOP = B + .03 + .1;
const DEG = Math.PI / 180;

/* ---------- 材質和基本形狀 ---------- */
const DARK = mat('#2B3037', { roughness: .55 }), ORG = mat('#E8922E'), STEEL = mat('#B9C0C9', { roughness: .28, metalness: .75 }), WHITE = mat('#F4F4F2', { roughness: .6 }), RED = mat('#C8402E'), WOOD = mat('#D9AE76', { roughness: .8, clearcoat: 0 }), RUB = mat('#33373D', { roughness: .95, clearcoat: 0 }), SLOT = mat('#15181C', { roughness: 1, clearcoat: 0 }), BRASS = mat('#D9A648', { roughness: .3, metalness: .7 }), GRAY = mat('#8D96A3', { roughness: .5 }), GLASS = mat('#CFE4EE', { roughness: .1, transparent: true, opacity: .5 }), SKIN = mat('#DDA77F', { roughness: .7, clearcoat: 0 }), NAILM = mat('#F3CDB4', { roughness: .4, clearcoat: .4 }), COPPER = mat('#C9793E', { roughness: .35, metalness: .7 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r1, r2, h, m, x, y, z, n = 32) => mesh(new T.CylinderGeometry(r1, r2, h, n), m, x, y, z);
const rod = (r1, r2, l, m, x, y, z, n = 32) => mesh(new T.CylinderGeometry(r1, r2, l, n).rotateX(Math.PI / 2), m, x, y, z); // 沿 z 軸，r1 在 +z 端
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return mat('#ffffff', { map: t, roughness: .7, clearcoat: 0 }); };
const slab = (w, h, d, side, top) => mesh(new T.BoxGeometry(w, h, d), [side, side, top, side, side, side]);
const grp = (...k) => { const g = new T.Group(); g.add(...k); return g; };
const tube = (pts, r, m, seg = 40, n = 10) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg, r, n), m);
/* 側面形狀：在 (z, y) 平面畫，厚度往 x */
const plate = (pts, th, m, bevel = 0) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(([z, y]) => new T.Vector2(z, y))), { depth: th, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }); g.translate(0, 0, -th / 2); g.rotateY(-Math.PI / 2); return mesh(g, m); };

/* ---------- 手：每種握法的關節角度（用 手勢工具/solve.mjs 算過）。桿子沿 z 軸，拇指朝 -z ---------- */
const POSE = {
  drv: { f: [[-5, 38, 77, 42], [-1, 60, 84, 44], [-2, 71, 79, 42], [-1, 72, 65, 35]], t: [27, 30, -27, 0, 50], e: [-56.2, 17.7, -117], w: [.399, .534, .452] },     // 握起子
  grip: { f: [[-1, 52, 77, 47], [-4, 72, 83, 42], [-3, 77, 81, 39], [0, 75, 77, 25]], t: [46, 29, -28, 22, 65], e: [-61.5, 18.9, -120.9], w: [.375, .53, .39] },   // 握鎚柄
  plier: { f: [[-6, 54, 81, 55], [-1, 68, 95, 37], [-1, 74, 93, 40], [1, 66, 94, 33]], t: [60, 7, -13, 55, 65], e: [-65.4, -9.7, -91.8], w: [.205, .606, .324] },   // 握鉗子
  key: { f: [[1, 57, 97, 70], [-1, 68, 105, 70], [-2, 69, 105, 70], [-1, 59, 105, 67]], t: [35, 16, -13, 13, 64], e: [-71.6, -19.1, -84.7], w: [.152, .773, .348] }, // 勾住六角板手的長邊
  pinch: { f: [[-2, 39, 74, 43], [0, 50, 64, 33], [0, 56, 68, 36], [0, 58, 66, 34]], t: [24, 33, -9, 11, 5], e: [-1, -10.7, -19.8], w: [.301, .441, .975] },       // 兩指捏住直立的細桿（桿子沿 y 軸，手從 +z 來）
  wire: { f: [[-2, 57, 57, 29], [-1, 54, 69, 35], [0, 55, 62, 34], [0, 56, 62, 34]], t: [17, 43, -5, 11, 28], e: [-6.2, -6.9, -78.4], w: [.54, .068, .943] },     // 捏住電線
  flat: { f: [[3, -2.6, 14, 7], [1, -2.7, 15, 8], [-2, -2.7, 15, 8], [-5, -2.1, 14, 7]], t: [22, -1.9, 0, 8, 10], e: [-2, 0, 0], w: [0, .2, 0] }                      // 放平
};
/* 做一隻手。q0：這隻手平常擺的方向；arm：前臂往哪裡去（世界座標，工具轉動時前臂不跟著轉） */
const fists = [];
function grab(name, q0, arm, left = false) {
  const p = POSE[name], s = left ? -1 : 1, q = new T.Quaternion().setFromEuler(new T.Euler(p.e[0] * DEG, p.e[1] * DEG, p.e[2] * DEG, 'YXZ')), hq = new T.Quaternion(q.x, q.y * s, q.z * s, q.w);
  const d = arm.clone().normalize().applyQuaternion(q0.clone().multiply(hq).invert()); d.x *= s;                     // makeHand 自己會鏡射
  const h = makeHand({ ...p, arm: d.toArray() }, { left, skin: SKIN, nail: NAILM, cloth: WHITE, bend: true }), g = grp(h);
  h.quaternion.copy(hq); h.position.set(p.w[0] * s, p.w[1], p.w[2]); g.h = h; g.dir = arm.clone().normalize(); g.visible = false; fists.push(g); return g;
}
const Q = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const wq = new T.Quaternion(), wd = V(0, 0, 0);
const bendAll = () => { for (const g of fists) if (seen(g)) { g.h.getWorldQuaternion(wq).invert(); g.h.bend(wd.copy(g.dir).applyQuaternion(wq)); } };

/* ---------- 工具 ---------- */
const DRVZ = -125 * DEG, UP = Q(-Math.PI / 2);                                // 工具的 +z 轉成世界的上方
function driver(kind, color, k = 1) {                      // kind：ph 十字、sl 一字。k：粗細
  const g = new T.Group(), r = .034 * k, s = new T.Group(); g.add(s); g.spin = s;
  if (kind == 'ph') { const w = .058 * k; s.add(rod(r, w * .4, .1, STEEL, 0, 0, .1), plate([[0, .01 * k], [.032, w], [.07, w], [.12, r * .8], [.12, -r * .8], [.07, -w], [.032, -w], [0, -.01 * k]], .02 * k, STEEL)); const f = plate([[0, .01 * k], [.032, w], [.07, w], [.12, r * .8], [.12, -r * .8], [.07, -w], [.032, -w], [0, -.01 * k]], .02 * k, STEEL); f.rotation.z = Math.PI / 2; s.add(f); }
  else s.add(plate([[0, .068 * k], [.07, .072 * k], [.17, r], [.17, -r], [.07, -.072 * k], [0, -.068 * k]], .022 * k, STEEL));
  s.add(rod(r, r, 1, STEEL, 0, 0, .64), rod(.13, .09, .12, DARK, 0, 0, 1.17));
  const pts = [[0, 0], [.1, 0], [.135, .06], [.148, .2], [.138, .42], [.15, .62], [.14, .82], [.09, .93], [0, .95]].map(p => new T.Vector2(p[0] * (.72 + .28 * k), p[1])), h = mesh(new T.LatheGeometry(pts, 40).rotateX(Math.PI / 2), color, 0, 0, 1.2); s.add(h);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = mesh(new T.CapsuleGeometry(.012, .5, 4, 8).rotateX(Math.PI / 2), DARK, Math.cos(a) * .142 * (.72 + .28 * k), Math.sin(a) * .142 * (.72 + .28 * k), 1.62); s.add(b); }
  const f = grab('drv', UP.clone().multiply(Q(0, 0, DRVZ)), V(.55, .62, .6)); f.rotation.z = DRVZ; f.visible = true;                        // 整隻手繞著握把轉到學生這一邊，手腕才不會折
  g.fist = grp(f); g.fist.visible = false; g.fist.position.z = 1.66; g.add(g.fist); return g;
}
/* 鎚子：握柄沿 +z。swing 往上抬；手可以沿著握柄移動 */
function hammer(head, y, handle) {
  const g = new T.Group(), pv = new T.Group(), body = new T.Group(); g.add(pv); pv.add(body); body.add(head, handle); g.fist = grab('grip', Q(), V(.3, .25, 1)); body.add(g.fist);
  g.at = 2.35; g.lift = 0; g.head = head;
  g.set = (at = g.at, lift = g.lift) => { g.at = at; g.lift = lift; const p = at + .55; g.fist.position.set(0, y, at); pv.position.set(0, y, p); body.position.set(0, -y, -p); pv.rotation.x = lift; }; g.set(); return g;
}
function clawHammer() {
  const h = new T.Group(), y = .42; h.add(cyl(.15, .15, .1, STEEL, 0, .05, 0), cyl(.1, .13, .16, STEEL, 0, .17, 0), box(.2, .3, .26, STEEL, 0, .4, .02));
  for (const s of [-1, 1]) { const c = plate([[-.11, .5], [-.09, .68], [-.02, .84], [.12, .98], [.14, .95], [.06, .8], [.08, .66], [.14, .5]], .05, STEEL, .01); c.position.x = s * .058; c.rotation.z = -s * .06; h.add(c); }
  const hd = grp(rod(.09, .085, 1.35, WOOD, 0, y, .78)); hd.children[0].scale.y = 1.25; const grip = rod(.125, .115, 1.35, ORG, 0, y, 2.1); grip.scale.y = 1.28; const e = rod(.135, .135, .07, DARK, 0, y, 2.8); e.scale.y = 1.28; hd.add(grip, e); return hammer(h, y, hd);
}
function mallet() {
  const h = new T.Group(), y = .42; h.add(cyl(.29, .27, .1, RUB, 0, .05, 0), cyl(.29, .29, .64, RUB, 0, .42, 0), cyl(.27, .29, .1, RUB, 0, .79, 0)); for (const q of [.16, .68]) h.add(cyl(.296, .296, .025, DARK, 0, q, 0));
  const hd = rod(.12, .1, 2.6, WOOD, 0, y, 1.55); hd.scale.y = 1.28; return hammer(h, y, hd);
}
/* 木槌：圓柱形木頭槌頭，兩端都可以敲 */
function woodMallet() {
  const h = new T.Group(), y = .42, end = mat('#C2925A', { roughness: .85, clearcoat: 0 }); h.add(cyl(.27, .25, .04, end, 0, .02, 0), cyl(.29, .27, .3, WOOD, 0, .19, 0), cyl(.29, .29, .16, WOOD, 0, .42, 0), cyl(.27, .29, .3, WOOD, 0, .65, 0), cyl(.25, .27, .04, end, 0, .82, 0));
  const hd = rod(.12, .1, 2.6, end, 0, y, 1.55), tip = rod(.1, .1, .06, end, 0, y, -.3); hd.scale.y = 1.28; return hammer(h, y, grp(hd, tip));
}
/* 鉗子：兩半在軸心交叉。尖端朝 -z，開合在上下方向。open(角度) */
function plier(kind, color) {
  const g = new T.Group(), needle = kind == 'needle', P = needle ? .78 : .4, half = s => { const h = new T.Group(), b = new T.Group(); h.position.z = P; b.position.z = -P; h.add(b);
    if (needle) { b.add(plate([[0, .004], [.02, .045], [.5, .13], [P - .05, .17], [P + .1, .15], [P + .1, .004]], .1, STEEL, .012)); for (let i = 0; i < 9; i++) b.add(box(.112, .008, .012, SLOT, 0, .008, .05 + i * .035)); }
    else b.add(plate([[0, .004], [.03, .075], [.16, .17], [P - .02, .2], [P + .1, .17], [P + .1, .004]], .17, STEEL, .012), plate([[-.004, 0], [.02, .03], [.26, .03], [.26, 0]], .19, GRAY));
    b.children.forEach(c => { c.scale.y = s; if (s < 0) { c.material = c.material.clone(); c.material.side = T.DoubleSide; } });
    const t = V(0, -s * .1, P), arm = tube([t, V(0, -s * .15, P + .18), V(0, -s * .175, P + .4), V(0, -s * .155, P + .75), V(0, -s * .125, P + 1.15)], .058, color, 40, 16); arm.scale.x = 1.15; const cap = mesh(new T.SphereGeometry(.06, 20, 14), color, 0, -s * .125, P + 1.15); b.add(arm, cap); return h; };
  const a = half(1), b = half(-1); a.children[0].position.x = .012; b.children[0].position.x = -.012; g.add(a, b); const ax = cyl(.09, .09, .22, DARK, 0, 0, P); ax.rotation.z = Math.PI / 2; g.add(ax);
  g.open = d => { a.rotation.x = d; b.rotation.x = -d; }; g.fist = grab('plier', Q(-.12), V(.32, .55, .8)); g.fist.position.z = P + .62; g.add(g.fist); return g;
}
/* 六角板手：out 朝上、另一端朝 +x。長的 1.05、短的 .36 */
function hexKey(r, flip) {
  const [u, h] = flip ? [1.05, .36] : [.36, 1.05], c = new T.CurvePath(), q = .09; c.add(new T.LineCurve3(V(0, 0, 0), V(0, u - q, 0))); c.add(new T.QuadraticBezierCurve3(V(0, u - q, 0), V(0, u, 0), V(q, u, 0))); c.add(new T.LineCurve3(V(q, u, 0), V(h, u, 0)));
  const o = mesh(new T.TubeGeometry(c, 60, r, 6), STEEL.clone()); o.material.flatShading = true; const g = grp(o); for (const [x, y, rz] of [[0, 0, 0], [h, u, Math.PI / 2]]) { const e = cyl(r, r, .004, STEEL, x, y, 0, 6); e.rotation.z = rz; g.add(e); } return g;
}

export function makeTools() {
  const root = new T.Group(), part = {}, st = { rpm: 0 }, all = {}, add = (n, o) => { all[n] = o; root.add(o); return o; };
  /* 工作桌 */
  { const top = canvas(1200, 700, (g, w, h) => { g.fillStyle = '#C9CED6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B7BDC7'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); }), t = slab(6, .16, 3.4, DARK, top); t.position.y = TY - .08; root.add(t); for (const x of [-2.75, 2.75]) for (const z of [-1.45, 1.45]) root.add(box(.2, TY - .16, .2, DARK, x, (TY - .16) / 2, z)); }

  /* 工具 */
  const ph = part.ph = add('ph', driver('ph', ORG)), ph1 = add('ph1', driver('ph', GRAY, .62)), sl = part.sl = add('sl', driver('sl', WHITE)), sl1 = add('sl1', driver('sl', GRAY, .5));
  const ham = part.ham = add('ham', clawHammer()), mal = part.mal = add('mal', mallet()), wmal = part.wmal = add('wmal', woodMallet());
  const nip = part.nip = add('nip', plier('needle', ORG)), cut = part.cut = add('cut', plier('cut', RED));
  const keyS = add('keyS', hexKey(.052)), keyL = add('keyL', hexKey(.052, true)), key4 = add('key4', hexKey(.04)), key6 = add('key6', hexKey(.066));
  { const f = keyS.fist = grab('key', Q(0, 0).setFromEuler(new T.Euler(1.0, 0, 0)).multiply(Q(0, Math.PI / 2)), V(.45, .4, .9)); f.quaternion.setFromEuler(new T.Euler(1.0, 0, 0)).multiply(Q(0, Math.PI / 2)); f.position.set(.72, .36, 0); keyS.add(f); }
  { const f = keyL.fist = grab('pinch', Q(0, .9), V(.95, .35, .5)); f.position.set(0, .72, 0); keyL.add(f); }
  const keys = part.keys = add('keys', new T.Group()); [.03, .04, .052, .066].forEach((r, i) => { const k = hexKey(r); k.rotation.set(Math.PI / 2, 0, -Math.PI / 2, 'YXZ'); k.position.set(i * .2, .08, 0); keys.add(k); }); keys.add(box(.85, .1, .24, ORG, .3, .07, .5));
  const spanner = add('spanner', new T.Group()); spanner.add(plate([[-.13, .075], [-.13, .15], [.02, .21], [.17, .16], [.24, .07], [1.5, .055], [1.5, -.055], [.24, -.07], [.17, -.16], [.02, -.21], [-.13, -.15], [-.13, -.075], [.06, -.075], [.06, .075]], .05, STEEL, .008));
  { const g = part.goggles = add('goggles', new T.Group()); for (const x of [-.27, .27]) { const f = mesh(new T.TorusGeometry(.22, .05, 12, 36), DARK, x, .24, 0); f.scale.set(1.12, .86, 1.6); const l = mesh(new T.SphereGeometry(.22, 24, 16), GLASS, x, .24, .02); l.scale.set(1.12, .86, .3); g.add(f, l); } g.add(box(.12, .07, .08, DARK, 0, .28, 0), tube([V(-.5, .24, 0), V(-.62, .2, -.35), V(-.25, .15, -.75), V(.25, .15, -.75), V(.62, .2, -.35), V(.5, .24, 0)], .045, ORG)); }

  /* ---------- 發射台 ---------- */
  const wood = canvas(1300, 750, (g, w, h) => { g.fillStyle = '#EBC995'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D2A468'; g.globalAlpha = .5; for (let i = 0; i < 24; i++) { g.lineWidth = 2 + i % 3 * 2; g.beginPath(); for (let x = 0; x <= w; x += 30) g.lineTo(x, i * 32 + Math.sin(x / 190 + i) * 9); g.stroke(); } });
  const kit = add('kit', new T.Group()), base = slab(2.6, .16, 1.5, WOOD, wood); base.position.set(0, TY + .08, .85); kit.add(base);
  const clamp = x => { const g = grp(box(.09, 1.1, .16, STEEL, 0, -.25, .6), box(.12, .16, .72, DARK, 0, .12, .28), cyl(.12, .14, .08, DARK, 0, .03, 0), box(.12, .16, .72, DARK, 0, -.62, .28), cyl(.04, .04, .5, STEEL, 0, -.6, 0), cyl(.12, .12, .05, DARK, 0, -.38, 0), cyl(.085, .1, .42, ORG, 0, -.96, 0)); g.position.set(x, B, 1.2); return g; };
  const clamps = add('clamps', grp(clamp(-1.14), clamp(1.14)));
  /* 橘色支架：底板加兩片立板，中間的縫很窄 */
  const bracket = new T.Group(); bracket.add(box(1.24, .03, .5, ORG, -.65, B + .015, .55)); for (const s of [-1, 1]) bracket.add(box(.03, .62, .42, ORG, -.65 + s * .24, B + .33, .55)); kit.add(bracket);
  /* 螺絲：原點在螺絲頭的底面 */
  const screw = kind => { const g = new T.Group(), hd = cyl(.075, .1, .05, STEEL, 0, .025, 0); g.add(hd, cyl(.034, .02, .22, STEEL, 0, -.11, 0)); const bar = (w, d) => box(w, .006, d, SLOT, 0, .0495, 0); if (kind == 'ph') g.add(bar(.112, .024), bar(.024, .112)); else g.add(bar(.142, .024)); return g; };
  const screws = [screw('ph'), screw('sl')]; kit.add(...screws);
  /* 螺栓和螺帽 */
  const bolt = grp(rod(.045, .045, .2, STEEL, 0, 0, 0), rod(.09, .09, .06, STEEL, 0, 0, .13, 6)); bolt.rotation.y = -Math.PI / 2; bolt.position.set(-.85, NUT.y, NUT.z); kit.add(bolt);
  const nut = mesh(new T.ExtrudeGeometry((() => { const s = new T.Shape(), h = new T.Path(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * .1, Math.sin(a) * .1); } h.absarc(0, 0, .046, 0, 7, true); s.holes.push(h); return s; })(), { depth: .08, bevelEnabled: false }).translate(0, 0, -.04).rotateY(Math.PI / 2), BRASS); kit.add(nut);
  /* 名牌木條和釘子 */
  const sign = slab(1.05, .06, .26, WOOD, canvas(1050, 260, (g, w, h) => { g.fillStyle = '#F4E2C4'; g.fillRect(0, 0, w, h); g.fillStyle = '#24282E'; g.font = '900 104px "Big Shoulders Stencil Display",sans-serif'; g.textAlign = 'center'; g.fillText('ZERO CREW', w / 2 - 45, 168); })); sign.position.set(-.5, B + .03, 1.38); kit.add(sign);
  const nail = () => { const g = grp(cyl(.055, .055, .02, STEEL, 0, .35, 0), cyl(.018, .018, .34, STEEL, 0, .18, 0), cyl(.018, .002, .05, STEEL, 0, -.012, 0)); return g; }, nail0 = nail(), nail1 = nail(); kit.add(nail0, nail1); nail1.position.set(-.97, NAIL.y - .34, NAIL.z);
  /* 要敲進洞裡的木樁 */
  const post = grp(cyl(.1, .1, .69, WOOD, 0, .345, 0), cyl(.104, .104, .14, ORG, 0, .63, 0)), hole = cyl(.108, .108, .004, SLOT, POST.x, B + .002, POST.z); const dent = cyl(.05, .05, .006, SLOT, .02, .7, .01); post.add(dent); kit.add(post, hole);
  /* 電池盒和太長的電線 */
  const bat = grp(box(.5, .14, .4, DARK, 0, .07, 0)), cells = new T.Group(); for (const s of [-1, 1]) { const c = grp(cyl(.075, .075, .38, s > 0 ? ORG : GRAY, 0, 0, 0), cyl(.03, .03, .03, STEEL, 0, .2, 0)); c.rotation.z = Math.PI / 2; c.position.set(0, .15, s * .09); cells.add(c); } bat.add(cells); bat.position.set(.74, B, 1.38); kit.add(bat);
  const wA = tube([V(.49, B + .07, 1.32), V(.36, B + .12, 1.27), V(.25, B + .27, 1.2), CUT.clone().add(V(.002, 0, 0))], .026, RED), wB = new T.Group(), wBm = tube([V(-.002, 0, 0), V(-.25, .01, 0), V(-.6, 0, 0), V(-.92, -.01, .01)], .026, RED), core = [mesh(new T.CylinderGeometry(.013, .013, .006, 14).rotateZ(Math.PI / 2), COPPER, CUT.x - .004, CUT.y, CUT.z), mesh(new T.CylinderGeometry(.013, .013, .006, 14).rotateZ(Math.PI / 2), COPPER, .002, 0, 0)]; wB.add(wBm, core[1]); wB.position.copy(CUT); const markR = mesh(new T.CylinderGeometry(.03, .03, .03, 20).rotateZ(Math.PI / 2), WHITE, CUT.x, CUT.y, CUT.z); kit.add(wA, core[0], wB, markR);
  /* 小火箭和它的底座 */
  const rocket = new T.Group(), body = itemOnly('buddy', 'rocket'), flame = body.children[body.children.length - 1]; body.scale.setScalar(.95); body.position.y = .58; flame.visible = false; const ring = grp(cyl(.13, .2, .1, DARK, 0, .09, 0)); rocket.add(body, ring, box(1.0, .03, 1.06, DARK, 0, .015, .02)); kit.add(rocket);
  const hexBolt = () => { const h = mesh(new T.ExtrudeGeometry((() => { const s = new T.Shape(), q = new T.Path(); s.absarc(0, 0, .105, 0, Math.PI * 2); for (let i = 0; i <= 6; i++) { const a = -i * Math.PI / 3; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * .058, Math.sin(a) * .058); } s.holes.push(q); return s; })(), { depth: .1, bevelEnabled: false, curveSegments: 32 }).rotateX(-Math.PI / 2), BRASS); return grp(h, cyl(.1, .1, .01, SLOT, 0, .012, 0), cyl(.045, .045, .3, BRASS, 0, -.15, 0)); };
  const hexes = [hexBolt(), hexBolt()]; kit.add(...hexes);

  /* 左手：捏釘子、捏電線、放平 */
  const pinchL = add('pinchL', grab('pinch', Q(0, -1.2), V(-1, .3, .3), true)); pinchL.rotation.y = -1.2;
  const wq0 = Q(1.75).multiply(Q(0, -Math.PI / 2)), wireL = add('wireL', grab('wire', wq0, V(-.75, .35, .75), true)); wireL.quaternion.copy(wq0);
  const flatL = add('flatL', grab('flat', Q(0, -.6), V(-.7, .3, .8), true)); flatL.rotation.y = -.6;

  const tools = [ph, ph1, sl, sl1, ham, mal, wmal, nip, cut, keyS, keyL], hands = [pinchL, wireL, flatL];
  const m = {
    root, part, st, all, ph, ph1, sl, sl1, ham, mal, wmal, nip, cut, keyS, keyL, key4, key6, spanner, kit, clamps, cells, nut, dent, rocket, wB, pinchL, wireL, flatL, nail0,
    show(...names) { for (const n in all) all[n].visible = names.includes(n); for (const t of tools) t.fist.visible = false; },
    /* 起子立在一點上。lean：往自己這邊倒幾度 */
    stand(o, x, y, z, lean = 0) { o.position.set(x, y, z); o.quaternion.copy(Q(-Math.PI / 2 + lean * DEG)); return o; },
    screw(i, up, turn = 0) { const s = screws[i]; s.visible = up !== null; if (up === null) return; s.position.set(SCREWS[i][0], FOOT - .012 + up, SCREWS[i][1]); s.rotation.y = -turn; },
    nail(d, bent = 0) { nail0.visible = d !== null; if (d === null) return; nail0.position.set(NAIL.x, NAIL.y - d * .345, NAIL.z); nail0.rotation.z = bent; },         // d：0 剛碰到、1 敲平
    nailTop: d => NAIL.y - d * .345 + .36,
    post(d) { post.visible = d !== null; hole.visible = d === null || d < .01; post.position.set(POST.x, B - .02 - (d || 0) * .13, POST.z); }, postTop: d => B - .02 - d * .13 + .7,
    nutAt(x, y, z) { nut.visible = true; nut.position.set(x, y, z); },
    wire(kind) { const on = kind != 'none'; for (const o of [wA, bat]) o.visible = on; wB.visible = markR.visible = kind == 'long'; core[0].visible = core[1].visible = kind == 'cut'; if (kind == 'long') wB.position.copy(CUT), wB.rotation.set(0, 0, 0); },
    hex(i, up, turn = 0) { const h = hexes[i]; h.visible = up !== null; if (up === null) return; h.position.set(HEX[i][0], B + .03 + up, HEX[i][1]); h.rotation.y = -turn; },
    rocketAt(y, fire = false) { rocket.visible = y !== null; if (y === null) return; rocket.position.set(ROCKET.x, ROCKET.y + y, ROCKET.z); flame.visible = fire; },
    fly(y) { body.position.y = .58 + y; flame.visible = y > 0; body.rotation.z = Math.sin(y * 5) * .06; if (y > 0) flame.scale.set(.38, .38 * (.9 + Math.random() * .35), .38); },
    /* 發射台做到第幾步：2 起子關開始、3 鎚子關、4 鉗子關、5 六角板手關、6 全部完成 */
    build(n) {
      kit.visible = true; bracket.visible = true; m.screw(0, n > 2 ? 0 : .16); m.screw(1, n > 2 ? 0 : .16); sign.visible = n >= 3; nail1.visible = n >= 3; m.nail(n >= 3 ? (n > 3 ? 1 : 0) : null); dent.visible = false; m.post(n >= 3 ? (n > 3 ? 1 : 0) : null);
      bolt.visible = n >= 4; nut.visible = n > 4; if (n > 4) m.nutAt(-.78, NUT.y, NUT.z); m.wire(n < 4 ? 'none' : n == 4 ? 'long' : 'cut'); cells.visible = true; m.rocketAt(n >= 6 ? 0 : null); m.fly(0); m.hex(0, n >= 6 ? 0 : null); m.hex(1, n >= 6 ? 0 : null);
    },
    /* 認識工具：全部排在桌上 */
    rest() {
      m.show('ph', 'sl', 'ham', 'mal', 'wmal', 'nip', 'cut', 'keys', 'goggles'); const lie = (o, x, z, ry, y = .15) => { o.position.set(x, TY + y, z); o.quaternion.copy(Q(0, ry)); };
      lie(ph, -2.65, -.6, 0); lie(sl, -2.2, -.6, 0); for (const [o, x, y] of [[ham, -1.4, .13], [mal, -.45, .29], [wmal, .5, .29]]) { o.set(2.35, 0); o.position.set(x, TY + y, -1.25); o.rotation.set(0, 0, Math.PI / 2); }
      for (const [o, x] of [[nip, .95], [cut, 1.55]]) { o.open(.05); o.position.set(x, TY + .13, -.7); o.rotation.set(0, 0, Math.PI / 2); } keys.position.set(2.1, TY, -.3); keys.rotation.set(0, 0, 0); goggles.position.set(2.4, TY, .95); goggles.rotation.set(0, -.2, 0);
    },
    step() { bendAll(); }
  };
  const goggles = part.goggles, at = (o, x, y, z) => () => o.localToWorld(V(x, y, z));
  m.pos = { ph: at(ph, 0, 0, 1), sl: at(sl, 0, 0, 1), ham: at(ham, 0, .4, 1.4), mal: at(mal, 0, .4, 1.4), wmal: at(wmal, 0, .4, 1.4), nip: at(nip, 0, 0, .95), cut: at(cut, 0, 0, .75), keys: at(keys, .4, 0, .45), goggles: at(goggles, 0, .2, -.2) };
  root.updateMatrixWorld(true); m.build(2); m.rest(); return m;
}
