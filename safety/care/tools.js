// 工具保養任務的模型：工作桌、毛刷、布、防鏽油、銼刀刷、粉筆、停用牌、工具箱，以及要保養的鋼尺、鉗子、鎚子、銼刀、電烙鐵、手電鑽。
// 單位：1 公分 = 0.1。桌面高度是 TY；學生站在 +z 這一邊。拿在手上的工具，尖端都在原點、握把朝 +z。
import * as T from 'three';
import { makeHand } from './hand.js';
import { mat, V } from './zzz-model.js';

export const TY = .9, BY = TY;
const DEG = Math.PI / 180, DARK = mat('#2B3037', { roughness: .55 }), ORG = mat('#E8922E'), STEEL = mat('#B9C0C9', { roughness: .28, metalness: .75 }), IRON = mat('#56606D', { roughness: .5, metalness: .35 }), WHITE = mat('#F4F4F2', { roughness: .6 }), WOOD = mat('#C98F52', { roughness: .7, clearcoat: 0 }), SKIN = mat('#DDA77F', { roughness: .7, clearcoat: 0 }), NAIL = mat('#F3CDB4', { roughness: .4, clearcoat: .4 }), RED = mat('#C8402E', { roughness: .5 }), BLACK = mat('#22262C', { roughness: .5 }), YEL = mat('#EBC445', { roughness: .5 }), BLUE = mat('#3F8FD0', { roughness: .45 }), COPPER = mat('#D08A4E', { roughness: .35, metalness: .7 }), TIN = mat('#C5CBD3', { roughness: .3, metalness: .7 }), PAD = mat('#E8B25F', { roughness: .4, metalness: .6 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r1, r2, h, m, x, y, z) => mesh(new T.CylinderGeometry(r1, r2, h, 40), m, x, y, z);
const lathe = (pts, m, n = 44) => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n), m);
const canvas = (w, h, f, wrap) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (wrap) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(wrap, wrap); } return mat('#ffffff', { map: t, roughness: .7, clearcoat: 0 }); };
const slab = (w, h, d, side, top) => mesh(new T.BoxGeometry(w, h, d), [side, side, top, side, side, side]);
const grp = (...k) => { const g = new T.Group(); if (k.length) g.add(...k); return g; };
/* 有圓角的方塊 */
const rbox = (w, h, d, r, m, x, y, z) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new T.ExtrudeGeometry(s, { depth: d - .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelOffset: -.03, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -(d - .06) / 2); return mesh(g, m, x, y, z); };

/* ---------- 手：握法用程式算過（手電鑽教學/手勢工具）---------- */
const POSE = {
  pen: { f: [[2, -3, 79, 65], [-12, 29, 91, 56], [0, 58, 68, 38], [0, 59, 70, 38]], t: [18, 36, 45, -5, -15], e: [37.7, -5.9, -37.5], w: [.335, -.487, 1.047] },
  wire: { f: [[-2, 57, 57, 29], [-1, 54, 69, 35], [0, 55, 62, 34], [0, 56, 62, 34]], t: [17, 43, -5, 11, 28], e: [-6.2, -6.9, -78.4], w: [.54, .068, .943] },
  plier: { f: [[-6, 54, 81, 55], [-1, 68, 95, 37], [-1, 74, 93, 40], [1, 66, 94, 33]], t: [60, 7, -13, 55, 65], e: [-65.4, -9.7, -91.8], w: [.205, .606, .324] },
  file: { f: [[-3, 41, 79, 46], [1, 68, 80, 49], [1, 81, 72, 48], [4, 80, 67, 22]], t: [34, 16, 11, 29, 22], e: [-55.3, 4.4, -100.7], w: [0.311, 0.532, 0.414] },
  press: { f: [[5, 20.9, 38, 20], [1, 16.9, 42, 22], [-3, 18.3, 42, 22], [-8, 28.7, 38, 20]], t: [36, 21.6, -10, 8, 16], e: [4, 0, 0], w: [0, .47, 0] },
  ham: { f: [[-1, 52, 77, 47], [-4, 72, 83, 42], [-3, 77, 81, 39], [0, 75, 77, 25]], t: [46, 29, -28, 22, 65], e: [-61.5, 18.9, -120.9], w: [.375, .53, .39] },
  grip: { f: [[0, -10, 83, 53], [-2, 54, 86, 44], [0, 61, 75, 45], [0, 54, 55, 34]], t: [42, 18, -19, 25, 60], e: [-66.9, 7, -88.3], w: [.344, .71, .368] },
  cup: { f: [[-1, 24, 65, 40], [2, 22, 64, 38], [0, 19, 61, 39], [-1, 0, 51, 31]], t: [45, 45, 0, 25, 26], e: [7, 11.1, .4], w: [.085, .051, .807] }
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

const rod = (r1, r2, l, m, x = 0, y = 0, z = 0) => { const o = mesh(new T.CylinderGeometry(r2, r1, l, 32).rotateX(-Math.PI / 2), m, x, y, z); return o; };   // 沿 z 的圓棒，r1 是靠 +z 那頭
const tube = (pts, r, m, n = 40, k = 10) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, k), m);
/* 從側面看的形狀（z、y），厚度在 x 方向 */
const plate = (pts, t, m, bev = 0) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p))), { depth: t - bev * 2, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelOffset: -bev, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -(t - bev * 2) / 2); g.rotateY(-Math.PI / 2); return mesh(g, m); };
/* 會改形狀的電線：set(點) 就重畫 */
const cable = (r, m, n = 30) => { const o = mesh(new T.BufferGeometry(), m); o.frustumCulled = false; o.set = (...pts) => { o.geometry.dispose(); o.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, 8); }; return o; };
/* 螢幕這一類會重畫的面 */
const screen = (w, h, W, H, f) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const o = mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: t, roughness: .6 })); o.castShadow = false; o.draw = v => { f(c.getContext('2d'), W, H, v); t.needsUpdate = true; }; return o; };

/* 鉗子：兩半在軸心交叉。尖端朝 -z，開合在上下方向。open(角度) */
function plier(kind, color) {
  const g = new T.Group(), needle = kind == 'needle', P = needle ? .78 : .4, half = s => { const h = new T.Group(), b = new T.Group(); h.position.z = P; b.position.z = -P; h.add(b);
    if (needle) { b.add(plate([[0, .004], [.02, .045], [.5, .13], [P - .05, .17], [P + .1, .15], [P + .1, .004]], .1, STEEL, .012)); for (let i = 0; i < 9; i++) b.add(box(.112, .008, .012, DARK, 0, .008, .05 + i * .035)); }
    else b.add(plate([[0, .004], [.03, .075], [.16, .17], [P - .02, .2], [P + .1, .17], [P + .1, .004]], .17, STEEL, .012), plate([[-.004, 0], [.02, .03], [.26, .03], [.26, 0]], .19, IRON));
    b.children.forEach(c => { c.scale.y = s; if (s < 0) { c.material = c.material.clone(); c.material.side = T.DoubleSide; } });
    const t = V(0, -s * .1, P), arm = tube([t, V(0, -s * .15, P + .18), V(0, -s * .175, P + .4), V(0, -s * .155, P + .75), V(0, -s * .125, P + 1.15)], .058, color, 40, 16); arm.scale.x = 1.15; const cap = mesh(new T.SphereGeometry(.06, 20, 14), color, 0, -s * .125, P + 1.15); b.add(arm, cap); return h; };
  const a = half(1), b = half(-1); a.children[0].position.x = .012; b.children[0].position.x = -.012; g.add(a, b); const ax = cyl(.09, .09, .22, DARK, 0, 0, P); ax.rotation.z = Math.PI / 2; g.add(ax);
  g.open = d => { a.rotation.x = d; b.rotation.x = -d; }; g.fist = hold(g, 'plier', 0, 0, P + .62, Q(-.12), V(.32, .55, .8)); g.fist.quaternion.identity(); return g;
}

/* 畫面上會變的表面：把長邊切成 N 格，每一格記住有多少灰塵（d）、水（w）、油（o）、屑（c）、粉筆（k） */
const SEG = 24, blank = (v = {}) => Array.from({ length: SEG }, () => ({ d: 0, w: 0, o: 0, c: 0, k: 0, ...v }));
const noise = i => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
const RING = ['1', '5', '9', '13', '17', '鑽'], GRAY = IRON;

export function makeTools() {
  const root = new T.Group(), part = {}, st = { rpm: 0 }, all = {}, add = (n, o) => { all[n] = o; root.add(o); return o; };
  const plank = canvas(1200, 700, (g, w, h) => { g.fillStyle = '#C9CED6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B7BDC7'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); });
  { const t = slab(6, .16, 3.4, DARK, plank); t.position.y = TY - .08; root.add(t); } for (const x of [-2.75, 2.75]) for (const z of [-1.45, 1.45]) root.add(box(.2, TY - .16, .2, DARK, x, (TY - .16) / 2, z));
  const NUM = '"Space Grotesk",Arial,sans-serif', CJK = '"Noto Sans TC","Microsoft JhengHei",sans-serif', BRIS = mat('#E9DFC6', { roughness: 1, clearcoat: 0 }), WIRE = mat('#C9A24A', { roughness: .5, metalness: .5 }), CLOTH = mat('#F2EFE6', { roughness: 1, clearcoat: 0 }), OILC = mat('#E3B23C', { roughness: .15, transparent: true, opacity: .8 });

  /* ---------- 保養用品。刷毛、布、瓶口在原點；握把朝 +z 並往上翹 ---------- */
  const PITCH = .55, handled = (o, y, z, len, r, m) => { const h = grp(rod(r, r * .8, len, m, 0, 0, len / 2)); h.position.set(0, y, z); h.rotation.x = -PITCH; const c = mesh(new T.SphereGeometry(r, 20, 14), m, 0, 0, len); h.add(c); o.add(h); o.fist = hold(h, 'file', 0, 0, len * .62, Q(), V(.42, .15, .9)); return o; };
  const brush = part.brush = handled(add('brush', grp(box(.3, .22, .8, BRIS, 0, .11, 0), rbox(.36, .14, .9, .05, WOOD, 0, .29, 0))), .3, .4, 1.5, .125, WOOD);
  const card = part.card = add('card', grp(rbox(.5, .1, .66, .04, WOOD, 0, .17, 0))); { const n = new T.InstancedMesh(new T.BoxGeometry(.012, .12, .012), WIRE, 300), M = new T.Matrix4(); for (let i = 0; i < 300; i++) { M.setPosition(-.22 + (i % 15) * .0314, .06, -.29 + Math.floor(i / 15) * .0305); n.setMatrixAt(i, M); } n.castShadow = true; card.add(n); } handled(card, .17, .28, 1.5, .125, WOOD);
  /* 乾布：三根手指壓著 */
  const cloth = part.cloth = add('cloth', grp(rbox(1.1, .95, .05, .08, CLOTH, 0, .025, .02), rbox(1.0, .84, .04, .07, CLOTH, .03, .065, .03))); for (const c of cloth.children.slice()) c.rotation.x = -Math.PI / 2; cloth.fist = hold(cloth, 'press', 0, .1, 1.2, Q(), V(.35, .5, .9));
  /* 防鏽油：瓶口在原點，瓶身往 +z */
  const oil = part.oil = add('oil', grp(rod(.05, .018, .34, DARK, 0, 0, .17), rod(.13, .05, .12, DARK, 0, 0, .4), rod(.14, .14, 1.05, OILC, 0, 0, .98), rod(.143, .143, .5, canvas(700, 300, (g, w, h) => { g.fillStyle = '#E8922E'; g.fillRect(0, 0, w, h); g.fillStyle = '#1B1F24'; g.font = `900 96px ${CJK}`; g.textAlign = 'center'; g.fillText('防鏽油', w * .25, 185); g.fillText('防鏽油', w * .75, 185); }), 0, 0, 1.0), rod(.12, .14, .05, DARK, 0, 0, 1.53))); oil.children[3].rotation.z = -1.32; oil.fist = hold(oil, 'file', 0, 0, 1.0, Q(), V(.42, .15, .9));
  const drop = add('drop', mesh(new T.SphereGeometry(.045, 20, 14), mat('#E3A91F', { roughness: .1 })));
  const chalk = part.chalk = add('chalk', grp(rod(.1, .1, 1.25, mat('#F7F7F4', { roughness: 1, clearcoat: 0 }), 0, 0, .625))); chalk.fist = hold(chalk, 'pen', 0, 0, .72, Q(), V(.6, .2, .8));
  const chalk2 = add('chalk2', grp(rod(.1, .1, .7, mat('#F7F7F4', { roughness: 1, clearcoat: 0 }), 0, 0, .35)));
  /* 停用牌：平放，字朝上 */
  const tagM = canvas(480, 640, (g, w, h) => { g.fillStyle = '#C8402E'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, 80, 34, 0, 7); g.fill(); g.fillRect(30, 150, w - 60, h - 180); g.fillStyle = '#C8402E'; g.textAlign = 'center'; g.font = `900 190px ${CJK}`; g.fillText('停用', w / 2, 370); g.fillStyle = '#24282E'; g.font = `700 72px ${CJK}`; g.fillText('交給老師', w / 2, 530); }), mkTag = () => { const t = grp(slab(.54, .03, .72, RED, tagM), mesh(new T.TorusGeometry(.12, .014, 8, 24).rotateX(Math.PI / 2), WHITE, 0, .01, -.42)); return t; };
  const tag = part.tag = add('tag', mkTag()), tags = {}; for (const k of ['ham', 'file', 'iron']) tags[k] = add('tag_' + k, mkTag());
  const outlet = add('outlet', grp(rbox(1.0, .5, .2, .06, WHITE, 0, .1, 0), box(.02, .05, .06, DARK, .505, .13, -.08), box(.02, .05, .06, DARK, .505, .13, .08))); outlet.children[0].rotation.x = -Math.PI / 2;
  /* 工具箱 */
  const chest = part.chest = add('chest', grp(box(2.1, .06, .9, ORG, 0, .03, 0), box(2.1, .55, .06, ORG, 0, .3, .42), box(2.1, .55, .06, ORG, 0, .3, -.42), box(.06, .9, .9, ORG, 1.02, .45, 0), box(.06, .9, .9, ORG, -1.02, .45, 0), (() => { const r = rod(.07, .07, 2.02, DARK, 0, .82, 0); r.rotation.y = Math.PI / 2; return r; })())); { const p = mesh(new T.PlaneGeometry(1.3, .36), canvas(780, 216, (g, w, h) => { g.fillStyle = '#E8922E'; g.fillRect(0, 0, w, h); g.fillStyle = '#1B1F24'; g.font = `900 130px ${CJK}`; g.textAlign = 'center'; g.fillText('小零的工具', w / 2, 156); }), 0, .3, .452); chest.add(p); }
  const bin = add('bin', grp(box(1.9, .05, 1.1, RED, 0, .025, 0), box(1.9, .4, .05, RED, 0, .2, .55), box(1.9, .4, .05, RED, 0, .2, -.55), box(.05, .4, 1.1, RED, .95, .2, 0), box(.05, .4, 1.1, RED, -.95, .2, 0))); { bin.add(mesh(new T.PlaneGeometry(1.3, .3), canvas(780, 180, (g, w, h) => { g.fillStyle = '#C8402E'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 120px ${CJK}`; g.textAlign = 'center'; g.fillText('停用，交給老師', w / 2, 132, w - 20); }), 0, .2, .58)); }

  /* ---------- 鋼尺：沿 x 放，表面在 y=.03 ---------- */
  const RL = 4, RW = .62, rule = part.rule = add('rule', grp()), rs = { a: blank() };
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c), g = c.getContext('2d'); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.MeshPhysicalMaterial({ map: t, roughness: .34, metalness: .25 }); return { m, draw() { f(g, w, h); t.needsUpdate = true; } }; };
  const rp = paint(2000, 310, (g, w, h) => {
    g.fillStyle = '#C3CAD2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(0, i * 8); g.lineTo(w, i * 8 + 3); g.stroke(); } g.fillStyle = '#24282E'; g.textAlign = 'center'; g.font = `700 52px ${NUM}`; for (let i = 0; i <= 200; i++) { const x = 20 + i * 9.8; g.fillRect(x - 1.5, h - (i % 10 ? i % 5 ? 30 : 46 : 66), 3, 70); if (i % 10 == 0 && i && i < 200) g.fillText(i / 10, x, h - 84); }
    rs.a.forEach((s, i) => { const x0 = i * w / SEG, W = w / SEG; if (s.o > 0) { g.fillStyle = `rgba(235,175,40,${s.o * .22})`; g.fillRect(x0, 0, W + 1, h); g.fillStyle = `rgba(255,255,255,${s.o * .5})`; g.fillRect(x0, 40, W + 1, 12); g.fillRect(x0, 66, W + 1, 4); } for (let j = 0; j < 26; j++) { const q = i * 40 + j, x = x0 + noise(q) * W, y = noise(q + 500) * h, r = noise(q + 900); if (noise(q + 77) < s.d) { g.fillStyle = r > .5 ? '#9A7A4E' : '#7E6A50'; g.beginPath(); g.ellipse(x, y, 7 + r * 13, 4 + r * 6, r * 6, 0, 7); g.fill(); } if (j < 9 && noise(q + 33) < s.w) { g.fillStyle = 'rgba(90,150,200,.55)'; g.beginPath(); g.arc(x, y, 9 + r * 15, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - 5, y - 6, 4 + r * 3, 0, 7); g.fill(); } } });
  }); { const b = mesh(new T.BoxGeometry(RL, .03, RW), [STEEL, STEEL, rp.m, STEEL, STEEL, STEEL], 0, .015, 0); rule.add(b); }

  /* ---------- 鉗子、鎚子 ---------- */
  const nip = part.nip = add('nip', plier('cut', RED)), dirt = grp(); for (let i = 0; i < 16; i++) { const a = i * 2.4, s = mesh(new T.SphereGeometry(.022 + noise(i) * .018, 8, 6), mat('#8A6A42', { roughness: 1, clearcoat: 0 }), (noise(i + 9) > .5 ? 1 : -1) * (.085 + noise(i) * .012), Math.sin(a) * .12, .4 + Math.cos(a) * .13); dirt.add(s); } nip.add(dirt);
  const ham = part.ham = add('ham', grp()), head = grp(cyl(.15, .15, .1, STEEL, 0, .05, 0), cyl(.1, .13, .16, STEEL, 0, .17, 0), box(.2, .3, .26, STEEL, 0, .4, .02)); for (const s of [-1, 1]) { const c = plate([[-.11, .5], [-.09, .68], [-.02, .84], [.12, .98], [.14, .95], [.06, .8], [.08, .66], [.14, .5]], .05, STEEL); c.position.x = s * .058; c.rotation.z = -s * .06; head.add(c); } { const a = rod(.09, .085, 1.35, WOOD, 0, .42, .78), b = rod(.125, .115, 1.35, ORG, 0, .42, 2.1), e = rod(.135, .135, .07, DARK, 0, .42, 2.8); a.scale.y = 1.25; b.scale.y = e.scale.y = 1.28; ham.add(head, a, b, e); } ham.fist = hold(ham, 'ham', 0, .42, 2.15, Q(), V(.3, .25, 1));

  /* ---------- 銼刀：中心在原點，木柄朝 +z。上面那一面會塞住 ---------- */
  const FL = 2.4, FW = .44, SL = .5, file = part.file = add('file', grp()), fb = grp(), fH = grp(), fs = { a: blank() }, MET = ['#DDE3E9', '#EEF2F6', '#C2CAD3'];
  const fp = paint(330, 1800, (g, w, h) => { g.fillStyle = '#7C858F'; g.fillRect(0, 0, w, h); const P = 30; for (let y = -w; y < h + w; y += P) { g.strokeStyle = '#3E454E'; g.lineWidth = 13; g.beginPath(); g.moveTo(0, y + w * SL); g.lineTo(w, y); g.stroke(); g.strokeStyle = '#A9B1BA'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, y + w * SL - 9); g.lineTo(w, y - 9); g.stroke(); }
    for (let n = 0, y = -w; y < h + w; y += P, n++) for (let j = 0; j < 7; j++) { const q = n * 7 + j, u = (j + .5) / 7 + (noise(q) - .5) * .08, yy = y + w * SL * (1 - u), s = fs.a[clampI(Math.floor(yy / h * SEG))]; if (noise(q + 40) < s.k) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 15; g.beginPath(); g.moveTo((u - .07) * w, yy + .07 * w * SL); g.lineTo((u + .07) * w, yy - .07 * w * SL); g.stroke(); } if (noise(q + 11) < s.c) { g.strokeStyle = MET[q % 3]; g.lineWidth = 15 + noise(q + 2) * 8; g.lineCap = 'round'; g.beginPath(); g.moveTo((u - .06) * w, yy + .06 * w * SL); g.lineTo((u + .06) * w, yy - .06 * w * SL); g.stroke(); g.lineCap = 'butt'; } } });
  const clampI = i => Math.min(SEG - 1, Math.max(0, i)); { const b = mesh(new T.BoxGeometry(FW, .08, FL), [IRON, IRON, fp.m, fp.m, IRON, IRON], 0, .04, 0); fb.add(b, rod(.06, .13, .2, IRON, 0, .04, FL / 2 + .08), mesh(new T.ConeGeometry(.06, .6, 12).rotateX(Math.PI / 2), STEEL, 0, .04, FL / 2 + .45)); file.add(fb); const h = mesh(new T.LatheGeometry([[0, 0], [.09, 0], [.1, .1], [.15, .35], [.14, .8], [.11, 1.1], [0, 1.16]].map(p => new T.Vector2(...p)), 36).rotateX(Math.PI / 2), WOOD, 0, .04, FL / 2 + .2); fH.add(h, rod(.1, .1, .1, STEEL, 0, .04, FL / 2 + .24)); file.add(fH); }
  file.fist = hold(file, 'file', 0, .04, FL / 2 + .8, Q(), V(-.42, .2, .9), true);
  /* 收銼刀的木架：一格一格分開 */
  const rack = add('rack', grp(box(2.6, .12, 1.9, WOOD, 0, .06, 0))); for (let i = 0; i < 4; i++) rack.add(box(.08, .3, 1.9, WOOD, -1.26 + i * .84, .2, 0)); { for (const x of [-.84, .84]) { const f = grp(box(.3, .07, 1.5, IRON, 0, 0, -.1), rod(.12, .1, .7, WOOD, 0, 0, 1.0)); f.position.set(x, .17, 0); rack.add(f); } }

  /* ---------- 電烙鐵 ---------- */
  const iron = part.iron = add('iron', grp()), ironTip = rod(.05, .008, .22, mat('#8F969F', { roughness: .4, metalness: .6 }), 0, 0, .11); iron.add(ironTip, rod(.06, .06, .62, STEEL, 0, 0, .52), rod(.17, .13, .08, DARK, 0, 0, .86), rod(.13, .115, 1.2, ORG, 0, 0, 1.48), rod(.08, .12, .16, DARK, 0, 0, 2.15)); iron.fist = hold(iron, 'pen', 0, 0, 1.12, Q(), V(.6, .2, .8));
  const stand = add('stand', grp()), IN = { p: V(0, .3, .14), r: -.62 }; { const c = grp(); for (let i = 0; i < 9; i++) c.add(mesh(new T.TorusGeometry(.1 + i * .012, .018, 8, 26), STEEL, 0, 0, i * .085)); c.position.set(0, .3, .12); c.rotation.x = -.62; stand.add(box(1, .1, 1.7, DARK, 0, .05, .35), c, box(.05, .5, .05, STEEL, -.16, .3, .5), box(.05, .5, .05, STEEL, .16, .3, .5)); }
  const sponge = add('sponge', box(.55, .1, .4, mat('#E8C24A', { roughness: 1, clearcoat: 0 }))), cord = cable(.035, DARK, 50); root.add(cord);
  /* 焊錫絲：尖端在原點，左手捏著 */
  const aim = (x, y, z, rx, ry = 0) => V(x, y, z).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0, 'YXZ')).invert()), feed = add('feed', grp(rod(.018, .018, 1.5, TIN, 0, 0, .75))); feed.fist = hold(feed, 'wire', 0, 0, .95, Q(), aim(-.75, .3, .6, -.72, -1.05), true);
  /* 收廢錫的鐵盒 */
  const tin = add('tin', grp(lathe([[0, 0], [.32, 0], [.34, .03], [.34, .22], [.31, .22], [.31, .04], [0, .04]], IRON))), crumbs = grp(); for (let i = 0; i < 9; i++) crumbs.add(mesh(new T.SphereGeometry(.03 + i % 3 * .01, 12, 8), TIN, Math.cos(i * 2.4) * .05 * (i % 5), .06, Math.sin(i * 2.4) * .05 * (i % 5))); tin.add(crumbs);

  const winM = mat('#3A2A1C', { roughness: .25, emissive: '#FF7A2E', emissiveIntensity: 0 }), rocket = add('rocket', grp(lathe([[.0, 0], [.2, 0], [.24, .12], [.26, .7], [.2, 1.05], [.1, 1.3], [0, 1.42]], WHITE), lathe([[.215, 1.0], [.1, 1.305], [0, 1.43]], ORG), cyl(.16, .2, .1, DARK, 0, -.03, 0))); rocket.children[1].scale.set(1.03, 1, 1.03); { const w = mesh(new T.SphereGeometry(.1, 24, 16), winM, 0, .78, .235); w.scale.z = .5; rocket.add(w, mesh(new T.TorusGeometry(.1, .022, 10, 30), ORG, 0, .78, .235)); const s = new T.Shape([[.18, .05], [.5, -.16], [.5, .12], [.22, .5]].map(q => new T.Vector2(...q))); for (let i = 0; i < 3; i++) { const f = mesh(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }).translate(0, 0, -.025), ORG), p = grp(f); p.rotation.y = i * Math.PI * 2 / 3 + Math.PI / 6; rocket.add(p); } }
  const smoke = add('smoke', grp()); for (let i = 0; i < 10; i++) { const s = mesh(new T.SphereGeometry(.09, 12, 10), new T.MeshBasicMaterial({ color: '#8A93A0', transparent: true, opacity: 0, depthWrite: false })); s.castShadow = false; s.t = i / 10; smoke.add(s); }
  ironTip.material = ironTip.material.clone(); const blob = mesh(new T.SphereGeometry(.05, 24, 16), TIN.clone(), 0, 0, .05); blob.scale.set(1, 1, 1.5); iron.add(blob); const TC = { clean: new T.Color('#B9C0C9'), dirty: new T.Color('#17130F') }, wound = grp(mesh(new T.BufferGeometry(), COPPER)), plug = add('plug', grp(rbox(.34, .24, .4, .06, DARK, 0, .13, 0), box(.03, .09, .26, STEEL, -.08, .13, -.3), box(.03, .09, .26, STEEL, .08, .13, -.3))); root.add(wound);

  /* ---------- 手電鑽 ---------- */
  const drill = add('drill', grp()), body = grp(), rotor = grp(), bitG = grp(), chuck = part.chuck = grp(), jaws = grp(), ring = part.ring = grp(), batt = part.batt = grp(), trig = part.trig = grp(), rev = part.rev = grp(), gear = part.gear = grp(), bits = {}; drill.add(body); body.add(rotor, ring, batt, trig, rev, gear);
  rotor.add(chuck, jaws, bitG);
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

  knob.position.y = 1.17;
  /* 手電鑽上的灰塵：貼在散熱孔和機身上 */
  const grit = grp(); for (let i = 0; i < 70; i++) { const a = noise(i) * 3.2 - 1.6 + Math.PI, y = .9 + noise(i + 50) * 1.0; grit.add(mesh(new T.SphereGeometry(.018 + noise(i + 7) * .022, 7, 5), mat('#C9A26A', { roughness: 1, clearcoat: 0 }), Math.cos(a) * .325, y, Math.sin(a) * .325)); } body.add(grit); drill.brushAt = V(.33, 1.55, 0);
  const charger = add('charger', grp(rbox(1.0, .9, .22, .08, DARK, 0, .11, 0), box(.5, .04, .06, mat('#8CC83C', { emissive: '#8CC83C', emissiveIntensity: .6 }), 0, .2, .47))); charger.children[0].rotation.x = -Math.PI / 2;
  const shelf = add('shelf', grp(box(3.5, .08, 1.0, WOOD, 0, .04, 0)));

  /* 拿下來的電池：跟 batt 一樣，原點在電池中間 */
  const batt2 = add('batt2', grp(batt.clone())); batt2.children[0].position.set(0, -1.3, -1.63);

  /* 刷下來的灰塵和金屬屑 */
  const N = 110, DUSTC = [new T.Color('#A98757'), new T.Color('#D5DBE2')], dust = new T.InstancedMesh(new T.BoxGeometry(.035, .016, .025), mat('#ffffff', { roughness: .8, clearcoat: 0 }), N), D = Array.from({ length: N }, () => ({ l: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, f: 0 })), M = new T.Matrix4(); for (let i = 0; i < N; i++) dust.setColorAt(i, DUSTC[0]); dust.frustumCulled = false; root.add(dust); let di = 0;

  const at = (o, x, y, z) => () => o.localToWorld(V(x, y, z)), S = { hot: 0, smoking: 0, cord: null, wound: false }, tmp = V(0, 0, 0), tq = new T.Quaternion(), STAND = basis(V(1, 0, 0), V(0, 0, 1), V(0, -1, 0)), FLAT = basis(V(0, -1, 0), V(1, 0, 0), V(0, 0, 1));
  /* 工具的尖端放在 p，握把往 yaw（左右）和 pitch（抬高）的方向 */
  const point = (o, p, yaw, pitch, roll = 0, off = 0) => { o.rotation.set(-pitch, yaw, roll, 'YXZ'); o.position.copy(p); if (off) o.position.add(tmp.set(0, 0, off).applyQuaternion(tq.setFromEuler(o.rotation))); return o; };
  const HELD = [brush, card, cloth, oil, chalk, ham, file, iron, feed, nip];
  const m = {
    root, part, st, S, all, brush, card, cloth, oil, drop, chalk, tags, chest, bin, rule, nip, ham, file, rack, iron, feed, stand, sponge, tin, crumbs, plug, batt2, drill, batt, charger, shelf, rocket, point, SEG, RL, RW, FL, FW, SL,
    show(...n) { for (const k in all) all[k].visible = n.includes(k); for (const o of HELD) o.fist.visible = false; drill.fist.visible = drill.cup.visible = false; },
    lay(o, x, y, z, ry = 0, rx = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; },
    /* 鋼尺直直插在工具箱裡，正面朝學生 */
    stick(x, y, z, a = .1) { rule.position.set(x, y, z); rule.quaternion.setFromAxisAngle(V(0, 0, 1), Math.PI / 2 - a).multiply(tq.setFromAxisAngle(V(1, 0, 0), Math.PI / 2)); },
    /* 把工具放在桌上（沒有人拿）：刷子握把會碰到桌面，所以往前傾 */
    rest: { brush(x, z, ry = 0) { m.lay(brush, x, TY + .02, z, ry); brush.fist.visible = false; }, card(x, z, ry = 0) { m.lay(card, x, TY + .01, z, ry); card.fist.visible = false; }, cloth(x, z, ry = 0) { m.lay(cloth, x, TY, z, ry); cloth.fist.visible = false; }, oil(x, z) { m.lay(oil, x, TY + 1.56, z, .6, Math.PI / 2); oil.fist.visible = false; }, chalk(x, z, ry = .3) { m.lay(chalk, x, TY + .1, z, ry); chalk.fist.visible = false; } },
    /* 鋼尺：某一格的灰塵、水、油。沿 x，u 是 0～1 */
    fillRule(v) { rs.a = blank(v); rp.draw(); }, rule_: rs, wipe(u, f, r = .07) { let n = 0; rs.a.forEach((s, i) => { if (Math.abs((i + .5) / SEG - u) < r) { f(s); n++; } }); if (n) rp.draw(); }, avg(k) { return rs.a.reduce((q, s) => q + s[k], 0) / SEG; },
    fillFile(v) { fs.a = blank(v); fp.draw(); }, comb(u, f, r = .06) { fs.a.forEach((s, i) => { if (Math.abs((i + .5) / SEG - u) < r) f(s); }); fp.draw(); }, favg(k) { return fs.a.reduce((q, s) => q + s[k], 0) / SEG; },
    handle(on) { fH.visible = on; }, flip(k) { fb.rotation.z = k * Math.PI; fb.position.y = Math.sin(k * Math.PI) * .25 + k * .08; },
    open(d) { nip.open(d); }, dirt(k) { dirt.children.forEach((c, i) => { c.visible = i < k * 16; }); }, loose(k) { head.rotation.x = k * .22; head.position.y = -Math.abs(k) * .03; head.position.z = k * .05; },
    /* 烙鐵頭：dirt 黑不黑、tin 沾了多少錫、melt 融化沒 */
    tip(dk, tk = 0, hot = 1) { ironTip.material.color.copy(TC.clean).lerp(TC.dirty, dk); ironTip.material.metalness = .6 * (1 - dk); ironTip.material.roughness = .35 + dk * .6; blob.visible = tk > .02; blob.scale.set(.75 + tk * .5, .75 + tk * .5, 1 + tk * .9); blob.material.color.copy(TIN.color).lerp(new T.Color('#FFA040'), hot); blob.material.emissive.set('#FF6A10'); blob.material.emissiveIntensity = hot * .5; blob.material.metalness = TIN.metalness * (1 - hot * .8); },
    ironRest(x, z) { m.lay(stand, x, TY, z); m.lay(iron, x, TY + IN.p.y, z + IN.p.z, 0, IN.r); iron.fist.visible = false; },
    battery(k, x = 0, y = 0, z = 0) { batt.visible = true; batt.position.set(x, y - k * 1.3, z); }, grit(k) { grit.children.forEach((c, i) => { c.visible = i < k * 70; }); }, standDrill(x, z, s = 1) { drill.scale.setScalar(s); drill.position.set(x, TY + 1.86 * s, z); drill.quaternion.copy(STAND); }, sideDrill(x, z, s = 1) { drill.scale.setScalar(s); drill.position.set(x, TY + .365 * s, z); drill.quaternion.copy(FLAT); },
    /* 電池從機身拿下來，變成單獨的一顆 */
    takeBatt() { root.updateMatrixWorld(); batt2.position.copy(batt.localToWorld(V(0, 1.3, 1.63))); batt2.quaternion.copy(drill.quaternion); batt2.scale.setScalar(1); batt.visible = false; batt2.visible = true; },
    glow(k) { winM.emissiveIntensity = k * 2.4; },
    spit(x, y, z, c = 0, n = 1, vx = 0, vz = 0) { for (; n > 0; n--) { const a = Math.random() * 6.28, v = .1 + Math.random() * .35; di = (di + 1) % N; dust.setColorAt(di, DUSTC[c]); dust.instanceColor.needsUpdate = true; Object.assign(D[di], { l: 1.3, x, y, z, vx: vx + Math.cos(a) * v, vy: .25 + Math.random() * .5, vz: vz + Math.sin(a) * v, f: TY + .01 }); } },
    clear() { for (const o of Object.values(all)) { if (o != drop) o.scale.setScalar(1); } head.rotation.x = 0; m.loose(0); m.handle(true); m.flip(0); m.fillRule({}); m.fillFile({}); m.open(0); m.dirt(0); m.tip(0); m.battery(0); m.grit(0); m.glow(0); S.hot = S.smoking = 0; S.cord = null; S.noCord = false; S.wound = false; crumbs.visible = false; for (const p of D) p.l = 0; },
    /* 全部排在桌上 */
    rest0() { m.clear(); m.show('brush', 'card', 'cloth', 'oil', 'chalk', 'chalk2', 'sponge', 'tag', 'chest'); m.lay(chest, 0, TY, -1.1); m.rest.brush(-2.3, -.35, .1); m.rest.card(-1.25, .15, .1); m.rest.cloth(.1, .15, .15); m.rest.oil(1.2, .1); m.rest.chalk(2.0, .95, .5); m.lay(all.chalk2, 2.45, TY + .1, .9, .2); m.lay(tag, .75, TY + .016, 1.05, .15); m.lay(sponge, 2.2, TY + .05, 0, .1); },
    step(dt) {
      cord.visible = iron.visible && !S.noCord; plug.visible = iron.visible && !!S.cord; wound.visible = iron.visible && S.wound; if (iron.visible) { const a = iron.localToWorld(tmp.set(0, 0, 2.2)).clone(), b = iron.localToWorld(tmp.set(0, 0, 2.6)).clone(), key = a.toArray().map(x => x.toFixed(3)).join() + S.wound + !!S.cord; if (cord.key != key) { cord.key = key; const pts = S.cord ? [a, b, ...S.cord.map(p => V(p[0], TY + .05, p[1]))] : (() => { const e = V(2.7, TY + .05, -1.55), q = b.clone().lerp(e, .5); q.y = Math.max(TY + .05, Math.min(b.y, TY + .5) - .2); q.x += .25; return [a, b, q, e]; })(); cord.set(...pts); if (S.cord) { const p = S.cord.at(-1); m.lay(plug, p[0], TY, p[1], Math.PI / 2); const c = new T.CatmullRomCurve3(pts), A = []; for (let i = 0; i <= 8; i++) A.push(c.getPointAt(.66 + i * .007)); S.woundAt = A[4].clone(); const w = wound.children[0]; w.geometry.dispose(); w.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(A), 12, .042, 10); } } }
      ironTip.material.emissive.set('#FF5A1E'); ironTip.material.emissiveIntensity = S.hot * .1;
      smoke.children.forEach(s => { s.t = (s.t + dt * .55) % 1; s.position.set(Math.sin(s.t * 7) * .06, s.t * 1.1, -s.t * .2); s.scale.setScalar(.5 + s.t * 1.3); s.material.opacity = S.smoking * (1 - s.t) * .3; });
      D.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy -= dt * 4; p.y += p.vy * dt; if (p.y < p.f) { p.y = p.f; p.vx *= .8; p.vz *= .8; p.vy = 0; } p.x += p.vx * dt; p.z += p.vz * dt; } M.makeRotationY(i); M.setPosition(p.x, p.l > 0 ? p.y : -99, p.z); dust.setMatrixAt(i, M); }); dust.instanceMatrix.needsUpdate = true; bendAll();
    }
  };
  m.pos = { brush: at(brush, 0, .2, .3), card: at(card, 0, .1, .2), cloth: at(cloth, 0, .05, 0), oil: at(oil, 0, 0, .9), chalk: at(chalk, 0, 0, .5), sponge: at(sponge, 0, .05, 0), tag: at(tag, 0, 0, 0), chest: at(chest, 0, .35, .4) };
  part.sponge = sponge; m.rest0(); return m;
}
