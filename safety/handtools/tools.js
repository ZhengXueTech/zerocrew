// 手工具模型：工作桌、圍裙、護目鏡、美工刀、切割墊和鐵尺、雙面鋸、F 型夾、熱熔膠槍、電烙鐵，以及四關要用的材料。
// 單位：1 公分 = 0.1。桌面高度是 TY；學生站在 +z 這一邊，工具的尖端都朝 -z，原點都在尖端。
import * as T from 'three';
import { makeHand } from './hand.js';
import { mat, V } from './zzz-model.js';

export const TY = .9, SEG = .11, SPOTS = [[-.4, -.48], [.4, -.48], [0, .48]], LINE = .5, CUTX = -3.35, JOINT = V(0, TY + .5, .1);
const DARK = mat('#2B3037', { roughness: .55 }), ORG = mat('#E8922E'), STEEL = mat('#B9C0C9', { roughness: .28, metalness: .75 }), WHITE = mat('#F4F4F2', { roughness: .6 }), RED = mat('#C8402E'), WOOD = mat('#D9AE76', { roughness: .8, clearcoat: 0 }), RAW = mat('#E9C48F', { roughness: .8, clearcoat: 0 }), CARD = mat('#C79A66', { roughness: .95, clearcoat: 0 }), SKIN = mat('#DDA77F', { roughness: .7, clearcoat: 0 }), CLOTH = mat('#3A4049', { roughness: .9, clearcoat: 0, side: T.DoubleSide }), GLUE = mat('#FFF3D0', { roughness: .15, transparent: true, opacity: .85 }), GLASS = mat('#CFE4EE', { roughness: .1, transparent: true, opacity: .5 }), WATER = mat('#7CC4E8', { roughness: .05, transparent: true, opacity: .65 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r1, r2, h, m, x, y, z) => mesh(new T.CylinderGeometry(r1, r2, h, 28), m, x, y, z);
const rod = (r1, r2, l, m, x, y, z) => mesh(new T.CylinderGeometry(r1, r2, l, 28).rotateX(Math.PI / 2), m, x, y, z); // 沿 z 軸，r1 在 +z 端
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return mat('#ffffff', { map: t, roughness: .7, clearcoat: 0 }); };
const slab = (w, h, d, side, top) => mesh(new T.BoxGeometry(w, h, d), [side, side, top, side, side, side]);
const grp = (...k) => { const g = new T.Group(); g.add(...k); return g; };
const tube = (pts, r, m, seg = 40) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg, r, 8), m);
/* 側面形狀：在 (z, y) 平面畫，厚度往 x */
const plate = (pts, th, m) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(([z, y]) => new T.Vector2(z, y))), { depth: th, bevelEnabled: false }); g.translate(0, 0, -th / 2); g.rotateY(-Math.PI / 2); return mesh(g, m); };

/* ---------- 手：模型在 hand.js。下面是每種握法的關節角度（用程式算過：手指貼著握柄、不穿進去），f 食指到小指、t 拇指、e 手的方向、w 手腕位置 ---------- */
const NAIL = mat('#F3CDB4', { roughness: .4, clearcoat: .4 }), DEG = Math.PI / 180;
const POSE = {
  knife: {f: [[5, 15, 37, 20], [-6, 48, 39, 48], [-4, 82, 63, 38], [-6, 88, 76, 34]], t: [18, 28, -27, 19, -1], e: [10.9, -19.7, -17], w: [-0.11, 0.244, 1.488]}, // 食指壓在刀背，拇指在左側，其他三指從右邊包到下面
  pen: {f: [[2, -3, 79, 65], [-12, 29, 91, 56], [0, 58, 68, 38], [0, 59, 70, 38]], t: [18, 36, 45, -5, -15], e: [37.7, -5.9, -37.5], w: [0.335, -0.487, 1.047]}, // 握筆：拇指、食指、中指
  wire: {f: [[-2, 57, 57, 29], [-1, 54, 69, 35], [0, 55, 62, 34], [0, 56, 62, 34]], t: [17, 43, -5, 11, 28], e: [-6.2, -6.9, -78.4], w: [0.54, 0.068, 0.943]}, // 捏住細線（照右手算，用的時候鏡射成左手）
  grip: {f: [[-1, 52, 77, 47], [-4, 72, 83, 42], [-3, 77, 81, 39], [0, 75, 77, 25]], t: [46, 29, -28, 22, 65], e: [-61.5, 18.9, -120.9], w: [0.375, 0.53, 0.39]}, // 整隻手握住木柄
  gun: {f: [[-1, -10, 78, 53], [-2, 57, 84, 49], [0, 60, 71, 49], [1, 54, 48, 35]], t: [41, 14, -11, 26, 60], e: [-69.6, 7.2, -85.1], w: [0.35, 0.744, 0.325]}, // 握住槍柄，食指扣扳機
  press: { f: [[5, 20.9, 38, 20], [1, 16.9, 42, 22], [-3, 18.3, 42, 22], [-8, 28.7, 38, 20]], t: [36, 21.6, -10, 8, 16], e: [4, 0, 0], w: [0, .47, 0] }, // 指尖往下壓，指節拱起來
  flat: { f: [[3, -2.6, 14, 7], [1, -2.7, 15, 8], [-2, -2.7, 15, 8], [-5, -2.1, 14, 7]], t: [22, -1.9, 0, 8, 10], e: [-2, 0, 0], w: [0, .2, 0] } // 整隻手放平
};
/* 依握法做一隻手。dir：前臂要往哪裡去（和工具同一個座標） */
function grab(name, dir, left = false) {
  const p = POSE[name], s = left ? -1 : 1, q = new T.Quaternion().setFromEuler(new T.Euler(p.e[0] * DEG, p.e[1] * DEG, p.e[2] * DEG, 'YXZ')), d = V(dir.x * s, dir.y, dir.z).normalize().applyQuaternion(q.clone().invert());
  const h = makeHand({ ...p, arm: d.toArray() }, { left, skin: SKIN, nail: NAIL, cloth: WHITE }), g = new T.Group(); h.quaternion.set(q.x, q.y * s, q.z * s, q.w); h.position.set(p.w[0] * s, p.w[1], p.w[2]); g.add(h); return g;
}
const aim = (x, y, z, rx, ry = 0) => V(x, y, z).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0, 'YXZ')).invert()); // 世界的方向換成工具的方向
const hold = (tool, name, x, y, z, dir, left) => { const h = tool.fist = grab(name, dir, left); h.position.set(x, y, z); h.visible = false; tool.add(h); return h; };
/* 左手有兩種：flat 放平（扶東西、沖水）、press 指尖壓住尺。原點：flat 在手掌中心離桌面 .09，press 在指尖附近的桌面 */
function leftHand() {
  const g = new T.Group(), flat = g.flat = new T.Group(), press = g.press = new T.Group(), a = grab('flat', V(-.35, .22, .9), true), b = grab('press', aim(-.62, .42, .7, 0, PY), true);
  a.position.set(0, -.09, .62); flat.add(a); b.rotation.y = PY; b.position.set(-1.0, 0, .72); press.add(b); g.add(flat, press); g.visible = false; return g;
}
const PY = -58 * DEG;

/* 電線：起點跟著工具跑，終點在插頭 */
function cable(color = DARK) {
  const o = mesh(new T.BufferGeometry(), color); let key = '';
  o.link = pts => { const k = pts.map(p => p.toArray().map(x => x.toFixed(2))).join(); if (k == key) return; key = k; o.geometry.dispose(); o.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(new T.CatmullRomCurve3(pts).getPoints(44).map(p => { if (Math.abs(p.x) < 3.02 && Math.abs(p.z) < 1.72 && p.y > TY - .4 && p.y < TY + .04) p.y = TY + .04; return p; })), 90, .035, 8); };
  return o;
}

export function makeTools() {
  const root = new T.Group(), left = leftHand(), part = {}, st = { rpm: 0 }, all = {}, add = (n, o) => { all[n] = o; root.add(o); return o; };
  root.add(left);
  /* 工作桌：一直都在 */
  const plank = canvas(1200, 700, (g, w, h) => { g.fillStyle = '#C9CED6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B7BDC7'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); });
  { const t = slab(6, .16, 3.4, DARK, plank); t.position.y = TY - .08; root.add(t); for (const x of [-2.75, 2.75]) for (const z of [-1.45, 1.45]) root.add(box(.2, TY - .16, .2, DARK, x, (TY - .16) / 2, z)); }

  /* 圍裙和掛架 */
  { const g = part.apron = new T.Group(), s = new T.Shape(); s.moveTo(-.28, .8); s.lineTo(.28, .8); s.quadraticCurveTo(.32, .3, .62, .2); s.lineTo(.6, -.8); s.quadraticCurveTo(0, -.88, -.6, -.8); s.lineTo(-.62, .2); s.quadraticCurveTo(-.32, .3, -.28, .8);
    const c = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 20 }); g.add(mesh(c, CLOTH)); const p = box(.72, .36, .03, mat('#4C535E', { roughness: .9, clearcoat: 0 }), 0, -.24, .055); g.add(p, box(.72, .03, .035, ORG, 0, -.06, .058));
    g.add(tube([V(-.24, .78, .02), V(-.2, 1.05, 0), V(0, 1.2, -.03), V(.2, 1.05, 0), V(.24, .78, .02)], .03, ORG)); for (const x of [-1, 1]) g.add(tube([V(x * .6, .16, .02), V(x * .74, -.05, .05), V(x * .7, -.45, .06), V(x * .76, -.62, .05)], .024, ORG));
    g.position.set(-3.55, 1.5, .2); g.rotation.y = .35; g.add(cyl(.05, .05, 2.75, STEEL, 0, -.13, -.16), cyl(.42, .46, .08, DARK, 0, -1.46, -.16)); { const k = rod(.035, .035, .3, STEEL, 0, 1.2, -.05); g.add(k); } add('apron', g); }
  /* 護目鏡 */
  { const g = part.goggles = new T.Group(); for (const x of [-.27, .27]) { const f = mesh(new T.TorusGeometry(.22, .05, 12, 36), DARK, x, .24, 0); f.scale.set(1.12, .86, 1.6); const l = mesh(new T.SphereGeometry(.22, 24, 16), GLASS, x, .24, .02); l.scale.set(1.12, .86, .3); g.add(f, l); } g.add(box(.12, .07, .08, DARK, 0, .28, 0), tube([V(-.5, .24, 0), V(-.62, .2, -.35), V(-.25, .15, -.75), V(.25, .15, -.75), V(.62, .2, -.35), V(.5, .24, 0)], .045, ORG)); add('goggles', g); }

  /* 切割墊、尺（鐵尺／塑膠尺）、厚紙板 */
  const matTop = canvas(1200, 900, (g, w, h) => { g.fillStyle = '#343A43'; g.fillRect(0, 0, w, h); for (let i = 0; i <= 24; i++) { g.strokeStyle = i % 4 ? '#454C57' : '#59616D'; g.lineWidth = 3; g.beginPath(); g.moveTo(i * 50, 0); g.lineTo(i * 50, h); g.moveTo(0, i * 50); g.lineTo(w, i * 50); g.stroke(); } g.strokeStyle = '#E8922E'; g.lineWidth = 9; g.strokeRect(20, 20, w - 40, h - 40); });
  const cutmat = add('mat', slab(4, .05, 3, DARK, matTop));
  const scale = (bg, ink) => canvas(320, 1040, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ink; for (let i = 0; i <= 100; i++) g.fillRect(i % 5 ? w - 38 : i % 10 ? w - 54 : w - 74, 20 + i * 10 - 1, 80, 2.4); g.font = '700 34px "Space Grotesk",sans-serif'; g.textAlign = 'right'; for (let i = 1; i < 10; i++) g.fillText(i, w - 84, 32 + i * 100); });
  const rulers = [slab(.8, .035, 2.7, mat('#F0A64B', { transparent: true, opacity: .8 }), scale('#F4B561', '#5B3208')), slab(.8, .025, 2.7, STEEL, scale('#D3D8DE', '#1B1F24'))]; // 原點在右邊那條畫線邊
  rulers.forEach(r => { r.geometry.translate(-.4, .015, 0); }); add('plastic', rulers[0]); add('steel', rulers[1]);
  const cardL = box(1.9, .06, 2.4, CARD), cardR = box(1.1, .06, 2.4, CARD), card = add('card', grp(cardL, cardR)), groove = box(.02, .004, 1, mat('#3A2A18')), pencil = box(.012, .003, 2.4, DARK); card.add(groove, pencil);
  /* 美工刀：刀片一格一格 */
  const knife = part.knife = add('knife', new T.Group()), kIn = new T.Group(), kBlade = new T.Group(), kBody = new T.Group(); knife.add(kIn); kIn.add(kBlade, kBody);
  { const L = SEG * 9; kBlade.add(plate([[0, 0], [L, 0], [L, .17], [.08, .17]], .014, STEEL)); for (let i = 1; i < 9; i++) kBlade.add(plate([[i * SEG, .004], [i * SEG + .008, .004], [i * SEG + .088, .166], [i * SEG + .08, .166]], .018, DARK));
    kBlade.dull = plate([[-.002, -.002], [.1, -.002], [.06, .05], [.03, .1]], .024, mat('#7A4A2C', { roughness: 1 })); kBlade.add(kBlade.dull);
    const b = mesh(new T.CapsuleGeometry(.13, 1.35, 8, 20).rotateX(Math.PI / 2), ORG, 0, .085, .82); b.scale.x = .55; kBody.add(b, box(.05, .2, .3, STEEL, 0, .085, .16), box(.07, .05, .22, DARK, 0, .22, .86)); }
  hold(kBody, 'knife', 0, .085, .46, aim(.3, .12, 1, -.6)); knife.fist = kBody.fist;

  /* 雙面鋸：下面是細齒，翻過來是粗齒。原點在鋸身中間的下緣 */
  const saw = part.saw = add('saw', new T.Group()), sIn = new T.Group(); saw.add(sIn);
  { const pts = [], n1 = 60, n2 = 24; for (let i = 0; i < n1; i++) { const z = -1.2 + i * .04; pts.push([z, .035], [z + .02, 0]); } pts.push([1.2, .035]);
    for (let i = 0; i < n2; i++) { const z = 1.2 - i * .1; pts.push([z, .66], [z - .05, .74]); } pts.push([-1.2, .66]);
    sIn.add(plate(pts, .016, STEEL), box(.05, .3, .5, STEEL, 0, .36, 1.35)); const h = rod(.12, .1, 2.2, WOOD, 0, .36, 2.6); h.scale.y = 1.35; sIn.add(h, rod(.115, .115, .5, ORG, 0, .36, 1.85), rod(.135, .135, .06, DARK, 0, .36, 3.7)); hold(sIn, 'grip', 0, .36, 2.6, V(.42, .32, .8)); saw.fist = sIn.fist; }
  const sheath = box(.07, .82, 2.5, ORG, 0, .37, -.02); sheath.visible = false; sIn.add(sheath);
  sIn.position.y = 0; const flip = f => { sIn.rotation.z = f ? Math.PI : 0; sIn.position.y = f ? .74 : 0; saw.fist.rotation.z = f ? Math.PI : 0; };

  /* 要鋸的木板 */
  const woodTop = canvas(1000, 300, (g, w, h) => { g.fillStyle = '#EBC995'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D2A468'; g.globalAlpha = .5; for (let i = 0; i < 11; i++) { g.lineWidth = 2 + i % 3 * 2; g.beginPath(); for (let x = 0; x <= w; x += 30) g.lineTo(x, i * 30 + Math.sin(x / 170 + i) * 9); g.stroke(); } });
  const board = add('board', new T.Group()), bL = slab(2.35, .2, .9, WOOD, woodTop), bR = slab(.95, .2, .9, WOOD, woodTop), kerf = box(.03, 1, .91, mat('#5B4022', { roughness: 1 })), mark = box(.014, .004, .9, DARK);
  bL.position.set(CUTX + 1.175, TY + .1, 1.15); bR.position.set(CUTX - .475, TY + .1, 1.15); mark.position.set(CUTX, TY + .203, 1.15); board.add(bL, bR, kerf, mark);
  /* F 型夾：原點在上顎夾到的那一點 */
  const clamp = () => { const g = new T.Group(); g.add(box(.09, 1.1, .16, STEEL, 0, -.25, .6), box(.12, .16, .72, DARK, 0, .12, .28), cyl(.12, .14, .08, DARK, 0, .03, 0), box(.12, .16, .72, DARK, 0, -.62, .28), cyl(.04, .04, .5, STEEL, 0, -.6, 0), cyl(.12, .12, .05, DARK, 0, -.38, 0), cyl(.085, .1, .42, ORG, 0, -.96, 0)); return g; };
  part.clamp = add('clamp', clamp()); const clamps = add('clamps', grp(clamp(), clamp())); clamps.children.forEach((c, i) => c.position.set(-1.5 - i * .9, TY + .2, 1.15));

  /* 熱熔膠槍：原點在槍嘴 */
  const gun = part.gun = add('gun', new T.Group()); { const b = mesh(new T.CapsuleGeometry(.21, .85, 10, 24).rotateX(Math.PI / 2), ORG, 0, .02, .85); b.scale.x = .8; const h = mesh(new T.CapsuleGeometry(.16, .55, 10, 22), ORG, 0, -.5, 1.12); h.scale.x = .8; h.rotation.x = -.18; gun.add(b, h, mesh(new T.ConeGeometry(.075, .2, 20).rotateX(-Math.PI / 2), STEEL, 0, 0, .1), rod(.13, .1, .22, DARK, 0, .01, .28), rod(.055, .055, .75, GLUE, 0, .06, 1.68)); gun.trig = box(.09, .3, .1, DARK, 0, -.3, .82); gun.add(gun.trig); hold(gun, 'gun', 0, -.5, 1.12, aim(.4, .12, .9, Math.PI / 2 - .18)).rotation.x = Math.PI / 2 - .18; }
  const gunStand = add('gunStand', new T.Group()); gunStand.add(tube([V(-.3, 0, .15), V(-.22, .5, .3), V(-.12, .74, .34), V(.12, .74, .34), V(.22, .5, .3), V(.3, 0, .15)], .025, STEEL), box(.9, .05, 1.7, DARK, 0, .025, .75));
  const pad = add('pad', slab(2.6, .04, 2, mat('#6B7380', { roughness: .95, clearcoat: 0 }), mat('#7C8694', { roughness: .95, clearcoat: 0 }))), scraps = add('scraps', new T.Group()); for (let i = 0; i < 9; i++) { const a = i * 2.4, s = box(.34 + i % 3 * .1, .012, .26, i % 2 ? WHITE : CARD, Math.cos(a) * (.4 + i * .07), .012 + i * .008, Math.sin(a) * (.3 + i * .04)); s.rotation.y = a; scraps.add(s); }
  const base = add('base', slab(1.9, .14, 1.7, WOOD, woodTop)), blobs = SPOTS.map(() => { const b = mesh(new T.SphereGeometry(1, 24, 16), GLUE); base.add(b); return b; });
  const zed = add('zed', new T.Group()); { const s = new T.Shape([[-.62, .62], [.62, .62], [.62, .34], [-.12, -.34], [.62, -.34], [.62, -.62], [-.62, -.62], [-.62, -.34], [.12, .34], [-.62, .34]].map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); zed.add(mesh(g, ORG)); }
  /* 水龍頭 */
  const tap = add('tap', new T.Group()), water = cyl(.07, .09, .95, WATER, 0, .75, .1); { const b = mesh(new T.LatheGeometry([[0, .06], [.5, .06], [.82, .3], [.9, .42], [.96, .42], [.88, .26], [.55, 0], [0, 0]].map(p => new T.Vector2(...p)), 48), mat('#EEF1F4', { side: T.DoubleSide, roughness: .25 })); tap.add(b, tube([V(0, 0, -1.02), V(0, 1.1, -1.02), V(0, 1.5, -.7), V(0, 1.45, -.1), V(0, 1.22, .1)], .085, STEEL), cyl(.13, .13, .1, ORG, 0, 1.68, -.75), box(.5, .06, .12, ORG, 0, 1.76, -.75), water); }

  /* 電烙鐵：原點在尖端 */
  const iron = part.iron = add('iron', new T.Group()); iron.tip = rod(.05, .008, .22, mat('#8F969F', { roughness: .4, metalness: .6 }), 0, 0, .11); iron.shaft = rod(.06, .06, .62, STEEL, 0, 0, .52); iron.add(iron.tip, iron.shaft, rod(.17, .13, .08, DARK, 0, 0, .86), rod(.13, .115, 1.2, ORG, 0, 0, 1.48), rod(.08, .12, .16, DARK, 0, 0, 2.15)); hold(iron, 'pen', 0, 0, 1.12, aim(.55, .3, .8, -.55, .75));
  const stand = add('stand', new T.Group()); { const c = new T.Group(); for (let i = 0; i < 9; i++) { const r = mesh(new T.TorusGeometry(.1 + i * .012, .018, 8, 26), STEEL, 0, 0, i * .085); c.add(r); } c.position.set(0, .3, .12); c.rotation.x = -.62; stand.add(box(1, .1, 1.7, DARK, 0, .05, .35), c, box(.05, .5, .05, STEEL, -.16, .3, .5), box(.05, .5, .05, STEEL, .16, .3, .5)); } const sponge = add('sponge', box(.55, .1, .4, mat('#E8C24A', { roughness: 1, clearcoat: 0 })));
  const INSTAND = { p: V(0, .3, .14), r: -.62 };
  const pcb = add('pcb', new T.Group()); { const face = canvas(700, 460, (g, w, h) => { g.fillStyle = '#A9713C'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#E3B778'; g.lineWidth = 14; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(80, 80 + i * 75); g.lineTo(260 + i * 40, 80 + i * 75); g.lineTo(320 + i * 40, 60 + i * 80); g.lineTo(620, 60 + i * 80); g.stroke(); for (const x of [80, 350, 620]) { g.beginPath(); g.arc(x, 80 + i * 75, 18, 0, 7); g.fill(); } } });
    const b = slab(1.7, .05, 1.1, mat('#8A5A2C'), face); b.position.set(0, .42, 0); pcb.add(b); for (const x of [-.98, .98]) pcb.add(box(.26, .5, .5, DARK, x, .25, 0), box(.1, .14, .5, ORG, x * .9, .46, 0)); pcb.add(cyl(.013, .013, .16, STEEL, 0, .5, .1), cyl(.07, .07, .008, mat('#E8B25F', { metalness: .6 }), 0, .448, .1)); }
  const solder = add('solder', mesh(new T.SphereGeometry(.085, 24, 16), STEEL)), wire = add('wire', new T.Group()); solder.position.copy(JOINT).y -= .045; { const w = rod(.018, .018, 1.5, STEEL, 0, 0, .75); wire.add(w); hold(wire, 'wire', 0, 0, .95, aim(-.6, .3, .75, -.35, -1.15), true).visible = true; wire.rotation.set(-.35, -1.15, 0, 'YXZ'); }
  const smoke = add('smoke', new T.Group()); for (let i = 0; i < 10; i++) { const s = mesh(new T.SphereGeometry(.09, 12, 10), new T.MeshBasicMaterial({ color: '#8A93A0', transparent: true, opacity: 0, depthWrite: false })); s.castShadow = false; s.t = i / 10; smoke.add(s); }
  const fan = add('fan', new T.Group()), blades = new T.Group(); for (let i = 0; i < 4; i++) { const b = box(.3, .5, .03, ORG, 0, .3, 0); const p = grp(b); b.rotation.y = .5; p.rotation.z = i * Math.PI / 2; blades.add(p); } blades.position.set(0, .8, .1); fan.add(mesh(new T.TorusGeometry(.66, .06, 10, 40), DARK, 0, .8, .1), blades, rod(.12, .12, .3, DARK, 0, .8, 0), box(.7, .1, .4, DARK, 0, .05, 0), box(.1, .3, .08, DARK, 0, .15, -.02));

  /* 插座、插頭、電線 */
  const socket = add('socket', new T.Group()); socket.add(box(1, .22, .42, WHITE, 0, .11, 0)); for (const x of [-.25, .25]) socket.add(box(.3, .01, .26, mat('#C9CED6'), x, .222, 0)); const plug = add('plug', grp(box(.22, .26, .2, DARK, 0, .13, 0), box(.02, .12, .07, STEEL, -.05, -.05, 0), box(.02, .12, .07, STEEL, .05, -.05, 0))), cord = add('cord', cable()), burnt = add('burnt', mesh(new T.TorusGeometry(.05, .035, 8, 18), RED));

  /* 地上和桌上的碎屑 */
  const N = 90, dust = new T.InstancedMesh(new T.BoxGeometry(.03, .025, .03), RAW, N), D = Array.from({ length: N }, () => ({ l: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0 })), M = new T.Matrix4(); dust.frustumCulled = false; root.add(dust); let di = 0;

  const q = V(0, 0, 0), S = { plug: 0, live: 0, route: null, fanOn: false, smoking: 0, hot: 0 }, at = (o, x, y, z) => () => o.localToWorld(V(x, y, z)), tipHot = iron.tip.material; tipHot.emissive.set('#FF5A1E');
  const m = {
    root, left, part, st, S, all, knife, saw, gun, iron, board, wire, solder, tap, water, zed, base, blobs, plug,
    show(...names) { for (const n in all) all[n].visible = names.includes(n); for (const t of [knife, saw, gun, iron]) t.fist.visible = false; left.visible = false; },
    lay(o, x, y, z, ry = 0, rx = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); return o; },
    blade(n, dull = false) { const e = n * SEG; kBody.position.z = e; kBlade.position.z = 0; kBlade.dull.visible = dull && n > 0; kBlade.children.forEach((c, i) => { if (i && c != kBlade.dull) c.visible = i <= n; }); kBlade.children[0].visible = n > 0; },
    flip, sheath, cutCard(k, open = 0) { groove.visible = k > 0; groove.scale.set(.6 + k, 1, Math.max(.001, m.cutLen)); groove.position.set(LINE, .034, -1.1 + m.cutLen / 2); pencil.position.set(LINE, .032, 0); pencil.visible = groove.visible = open ? false : k >= 0; cardL.position.x = LINE - .95; cardR.position.x = LINE + .55 + open; cardR.rotation.y = -open * .25; }, cutLen: 0,
    sawn(d) { const h = Math.max(.001, d * .2); kerf.visible = d > 0; kerf.scale.y = h; kerf.position.set(CUTX, TY + .204 - h / 2, 1.15); bR.position.set(CUTX - .475, TY + .1, 1.15); bR.rotation.set(0, 0, 0); bR.visible = true; mark.visible = d < .02; }, off: bR,
    gunRest(x, z) { m.lay(gunStand, x, TY, z); m.lay(gun, x, TY + .87, z); }, ironRest(x, z) { m.lay(stand, x, TY, z); m.lay(iron, x, TY + INSTAND.p.y, z + INSTAND.p.z, 0, INSTAND.r); m.lay(sponge, x - .95, TY + .05, z + .35); },
    wet(on) { sponge.material.color.set(on ? '#C9952A' : '#EBD07A'); sponge.scale.y = on ? 1.35 : .8; }, cardAt(x, z) { m.lay(card, x, TY + .08, z); },
    spit(x, y, z) { const r = () => Math.random() - .5; Object.assign(D[di = (di + 1) % N], { l: 1, x, y, z: z + r() * .5, vx: r() * .8, vy: .3 + Math.random() * .5, vz: .5 + r() }); },
    /* 全部排在桌上 */
    rest() {
      S.plug = 0; S.live = 0; S.hot = 0; S.smoking = 0; S.fanOn = false; S.route = null; sheath.visible = false; m.show('apron', 'goggles', 'mat', 'steel', 'knife', 'saw', 'clamp', 'gun', 'gunStand', 'iron', 'stand', 'sponge');
      m.lay(all.goggles, -2.3, TY, -.85, .25); cutmat.scale.set(.52, 1, .5); m.lay(cutmat, -.85, TY + .025, -.35); m.lay(rulers[1], -1.55, TY + .055, -.32, -1.45); rulers[1].scale.set(.7, 1, .7); m.blade(2); m.lay(knife, -2.35, TY + .07, .85, 2.3); knife.rotation.set(0, 2.3, 0); kIn.rotation.z = -Math.PI / 2; kIn.position.y = 0;
      flip(0); saw.position.set(-.55, TY + .02, 1.05); saw.rotation.set(0, Math.PI / 2, 0); sIn.rotation.z = Math.PI / 2; sIn.position.y = 0; m.lay(part.clamp, .75, TY + .08, -.55, .5); part.clamp.rotation.set(0, .5, Math.PI / 2, 'YXZ'); m.gunRest(1.45, -1.45); m.ironRest(2.5, -1.3); m.wet(true);
    },
    /* 回到工作的姿勢 */
    ready() { cutmat.scale.set(1, 1, 1); rulers[1].scale.set(1, 1, 1); kIn.rotation.z = 0; kIn.position.y = 0; flip(0); sheath.visible = false; solder.visible = false; }, sIn, kIn,
    step(dt) {
      D.forEach((p, i) => { if (p.l > 0) { p.l -= dt * .8; p.x += p.vx * dt; p.z += p.vz * dt; p.vy -= dt * 5; p.y = Math.max(.02, p.y + p.vy * dt); } M.makeTranslation(p.x, p.l > 0 ? p.y : -9, p.z); dust.setMatrixAt(i, M); }); dust.instanceMatrix.needsUpdate = true;
      S.live += ((S.plug ? 1 : 0) - S.live) * (1 - Math.exp(-dt * 9)); const t = gun.visible ? gun : iron.visible ? iron : null;
      if (cord.visible && t) { const a = t == gun ? t.localToWorld(q.set(0, -.86, 1.2)).clone() : t.localToWorld(q.set(0, 0, 2.2)).clone(), sx = socket.position.x - .25, sz = socket.position.z; plug.position.set(sx - (1 - S.live) * .7, TY + .24 + Math.sin(S.live * Math.PI) * .25 - (1 - S.live) * .2, sz + (1 - S.live) * .35); const b = plug.position.clone().add(V(0, .24, 0)), mid = S.route || [V((a.x + b.x) / 2 + .5, TY + .05, (a.z + b.z) / 2)]; const a2 = t.localToWorld(t == gun ? q.set(0, -.98, 1.3) : q.set(0, 0, 2.5)).clone(); a2.y = Math.max(a2.y, t.position.y < .3 ? .06 : TY + .05); cord.link([a, a2, ...mid, b.clone().add(V(0, .18, .1)), b]); }
      tipHot.emissiveIntensity = S.hot * .55; if (S.fanOn) blades.rotation.z -= dt * 14;
      smoke.children.forEach(s => { s.t = (s.t + dt * .55) % 1; s.position.set(Math.sin(s.t * 7) * .06 + (S.fanOn ? s.t * s.t * 1.8 : 0), s.t * 1.3, -s.t * .2); s.scale.setScalar(.5 + s.t * 1.5); s.material.opacity = S.smoking * (1 - s.t) * .3; });
      water.scale.x = water.scale.z = 1 + Math.sin(performance.now() / 60) * .06;
    }
  };
  m.pos = { apron: () => at(part.apron, 0, .1, 0)(), goggles: at(part.goggles, 0, .2, -.2), knife: at(knife, 0, 0, .8), mat: () => V(-.85, TY, -.35), saw: () => V(.35, TY, 1.05), clamp: at(part.clamp, 0, -.3, .3), gun: at(gun, 0, -.2, .9), iron: at(iron, 0, 0, 1) }; part.mat = { traverse(f) { cutmat.traverse(f); rulers[1].traverse(f); } };
  m.blade(2); m.rest(); return m;
}
