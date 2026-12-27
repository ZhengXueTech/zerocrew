// 畫線工作台模型：木板、直尺、直角規、圓規、鉛筆、錐子、工作圖。單位：1 公釐 = 0.02（U）。
// 木板座標用公釐：左下角是 (0,0)，x 往右 0~150，y 往上 0~80。左邊和下邊是直的（基準邊），上邊和右邊故意做歪。
// 作品是吊牌：長 100、寬 50、右邊是半徑 25 的半圓，圓心 (75,25) 有一個直徑 10 的洞。
import * as T from 'three';
import { mat } from './zzz-model.js';

export const U = .02, MAT = .06, TH = .2, BT = MAT + TH, CX = 75, CY = 25, RR = 25, PX = 12;
export const P = (x, y, h = 0) => new T.Vector3((x - 75) * U, BT + h, (40 - y) * U);
const WOOD = mat('#D9AE76', { roughness: .8, clearcoat: 0 }), STEEL = mat('#AEB5BE', { roughness: .3, metalness: .7 }), DARK = mat('#2B3037', { roughness: .55 }), ORG = mat('#E8922E'), LEAD = mat('#33373D', { roughness: .6 }), RAW = mat('#E9C48F', { roughness: .8, clearcoat: 0 }), WHITE = mat('#F4F4F2', { roughness: .6 });
const FONT = '"Space Grotesk","Noto Sans TC",sans-serif';
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { t, g }; };
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const topBox = (w, h, d, side, top) => mesh(new T.BoxGeometry(w, h, d), [side, side, top, side, side, side]);
const face = t => mat('#ffffff', { map: t, roughness: .7, clearcoat: 0 });

/* 木板外形 */
const topY = x => 80 - 1.7 - 1.7 * Math.sin(x / 9) * Math.cos(x / 31), rightX = y => 150 - 2.2 - 2.2 * Math.sin(y / 5.5 + 1) * Math.cos(y / 17);
const rough = () => { const a = []; for (let y = 0; y <= 76; y += 2) a.push([rightX(y), y]); for (let x = 146; x >= 0; x -= 2) a.push([x, topY(x)]); return a; };
/* 吊牌輪廓往外移 o 公釐：從左邊走到下邊 */
export const pts = o => { const r = RR + o, a = [[0, 2 * RR + o]], end = o >= 0 ? -Math.asin(RR / r) : -Math.PI / 2; for (let i = 0; i <= 48; i++) { const q = Math.PI / 2 + (end - Math.PI / 2) * i / 48; a.push([CX + r * Math.cos(q), CY + r * Math.sin(q)]); } if (o < 0) a.push([CX, 0]); return a; };
const shape = (list, hole) => { const s = new T.Shape(list.map(([x, y]) => new T.Vector2(x * U, y * U))); if (hole) { const h = new T.Path(); h.absarc(CX * U, CY * U, 5 * U, 0, Math.PI * 2, true); s.holes.push(h); } return s; };
const solid = (list, hole) => new T.ExtrudeGeometry(shape(list, hole), { depth: TH, bevelEnabled: false, curveSegments: 32 });

export function makeBench() {
  const root = new T.Group(), part = {}, st = { rpm: 0, r: 25 };
  /* 切割墊 */
  const mt = canvas(1600, 1000, (g, w, h) => { g.fillStyle = '#343A43'; g.fillRect(0, 0, w, h); for (let i = 0; i <= 32; i++) { g.strokeStyle = i % 5 ? '#454C57' : '#59616D'; g.lineWidth = i % 5 ? 2 : 3; g.beginPath(); g.moveTo(i * 50, 0); g.lineTo(i * 50, h); g.moveTo(0, i * 50); g.lineTo(w, i * 50); g.stroke(); } g.strokeStyle = '#E8922E'; g.lineWidth = 8; g.strokeRect(22, 22, w - 44, h - 44); });
  { const b = topBox(6.4, MAT, 4, DARK, face(mt.t)); b.position.y = MAT / 2; b.castShadow = false; root.add(b); }

  /* 木板：上面這張畫布就是鉛筆畫的地方 */
  const grain = document.createElement('canvas'); grain.width = 150 * PX; grain.height = 80 * PX; { const g = grain.getContext('2d'); g.fillStyle = '#EBC995'; g.fillRect(0, 0, 1800, 960); g.strokeStyle = '#D6AB72'; g.globalAlpha = .4; for (let i = 0; i < 22; i++) { g.lineWidth = 3 + i % 3 * 3; g.beginPath(); for (let x = 0; x <= 1800; x += 40) g.lineTo(x, i * 46 + Math.sin(x / 260 + i) * 13); g.stroke(); } }
  const top = canvas(1800, 960, g => g.drawImage(grain, 0, 0)), g = top.g; top.t.repeat.set(1 / (150 * U), 1 / (80 * U));
  const skin = face(top.t), slab = geo => { const o = new T.Mesh(geo, [skin, WOOD]); o.rotation.x = -Math.PI / 2; o.position.set(-75 * U, MAT, 40 * U); o.castShadow = o.receiveShadow = true; o.visible = false; root.add(o); return o; };
  const all = [[0, 0], ...rough()], geoA = solid(all), geoB = solid(all, true), board = slab(geoA), piece = slab(new T.BufferGeometry()), waste = slab(new T.BufferGeometry());
  part.board = board;
  const kerf = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#E0503A', transparent: true, opacity: .75 })); kerf.rotation.x = -Math.PI / 2; kerf.position.set(-75 * U, BT + .006, 40 * U); kerf.visible = false; root.add(kerf);
  const swap = (o, geo) => { if (o.geometry != geoA && o.geometry != geoB) o.geometry.dispose(); o.geometry = geo; };
  const ink = {
    clear() { g.globalAlpha = 1; g.drawImage(grain, 0, 0); top.t.needsUpdate = true; },
    line(x0, y0, x1, y1, w = .45, c = '#2E3238') { g.globalAlpha = .9; g.strokeStyle = c; g.lineWidth = w * PX; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 * PX, (80 - y0) * PX); g.lineTo(x1 * PX, (80 - y1) * PX); g.stroke(); top.t.needsUpdate = true; },
    dot(x, y, r = .75, c = '#2E3238') { g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); g.arc(x * PX, (80 - y) * PX, r * PX, 0, 7); g.fill(); top.t.needsUpdate = true; },
    text(s, x, y, a = 0, size = 5) { g.save(); g.globalAlpha = .85; g.translate(x * PX, (80 - y) * PX); g.rotate(a); g.fillStyle = '#2E3238'; g.font = `700 ${size * PX}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0); g.restore(); top.t.needsUpdate = true; }
  };

  /* 直尺：原點在 0 刻度。0 前面有 5 公釐空白 */
  const rt = canvas(1600, 220, (c, w, h) => { c.fillStyle = '#F7F8F9'; c.fillRect(0, 0, w, h); c.fillStyle = '#1B1F24'; for (let i = 0; i <= 150; i++) { const l = i % 10 ? i % 5 ? 45 : 62 : 82; c.fillRect(50 + i * 10 - 1.2, 0, 2.4, l); } c.font = `700 52px ${FONT}`; c.textAlign = 'center'; for (let i = 0; i <= 15; i++) c.fillText(i, 50 + i * 100, 136); c.font = `700 34px ${FONT}`; c.fillStyle = '#A85A12'; c.fillText('公分 cm', 800, 194); });
  const ruler = part.ruler = new T.Group(); { const b = topBox(160 * U, .024, 22 * U, WHITE, face(rt.t)); b.position.set(75 * U, .012, 11 * U); ruler.add(b); } root.add(ruler);
  /* 直角規：原點在握柄和尺身的內角，右側是畫線邊 */
  const square = part.square = new T.Group(); square.add(mesh(new T.BoxGeometry(18 * U, .024, 100 * U), STEEL, -9 * U, .02, -50 * U), mesh(new T.BoxGeometry(70 * U, .3, 16 * U), DARK, 17 * U, -.04, 8 * U)); for (const x of [-9, 40]) square.add(mesh(new T.CylinderGeometry(.045, .045, .02, 20), ORG, x * U, .115, 8 * U)); root.add(square);
  /* 鉛筆：原點在筆尖 */
  const pencil = part.pencil = new T.Group(), pin = new T.Group(); pin.add(mesh(new T.ConeGeometry(.018, .07, 12).rotateX(Math.PI), LEAD, 0, .035), mesh(new T.CylinderGeometry(.07, .018, .16, 12), RAW, 0, .15), mesh(new T.CylinderGeometry(.07, .07, 1.35, 6), ORG, 0, .905), mesh(new T.CylinderGeometry(.072, .072, .1, 16), STEEL, 0, 1.62), mesh(new T.CylinderGeometry(.066, .066, .1, 16), DARK, 0, 1.72)); pencil.add(pin); root.add(pencil);
  /* 圓規：原點在針尖，筆尖朝 +x */
  const compass = part.compass = new T.Group(), L = 1.75, legs = [0, 1].map(i => { const l = new T.Group(); l.add(mesh(new T.CylinderGeometry(.045, .03, L - .2, 14), i ? DARK : STEEL, 0, .2 + (L - .2) / 2), mesh(new T.ConeGeometry(i ? .022 : .016, .2, 12).rotateX(Math.PI), i ? LEAD : STEEL, 0, .1)); if (i) l.add(mesh(new T.CylinderGeometry(.06, .06, .16, 14), ORG, 0, .32)); compass.add(l); return l; }), knob = mesh(new T.CylinderGeometry(.035, .035, .3, 14), STEEL), hub = mesh(new T.SphereGeometry(.09, 20, 14), ORG); compass.add(knob, hub); root.add(compass);
  const open = r => { st.r = r; const w = r * U, h = Math.sqrt(L * L - w * w / 4), a = Math.asin(w / 2 / L); legs[0].rotation.z = -a; legs[1].position.x = w; legs[1].rotation.z = a; hub.position.set(w / 2, h, 0); knob.position.set(w / 2, h + .2, 0); };
  /* 錐子、橡皮擦 */
  const awl = part.awl = new T.Group(); awl.add(mesh(new T.ConeGeometry(.026, .7, 14).rotateX(Math.PI), STEEL, 0, .35), mesh(new T.CylinderGeometry(.055, .055, .08, 18), STEEL, 0, .72), mesh(new T.CapsuleGeometry(.11, .42, 8, 20), ORG, 0, 1.05)); root.add(awl);
  const eraser = part.eraser = new T.Group(); eraser.add(mesh(new T.BoxGeometry(.5, .2, .3), WHITE, 0, .1), mesh(new T.BoxGeometry(.34, .206, .306), DARK, .09, .1)); root.add(eraser);
  /* 工作圖 */
  const dt = canvas(1140, 840, (c, w, h) => { c.fillStyle = '#FBFBF9'; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#24282E'; c.lineWidth = 9; const k = 7.4, X = x => 210 + x * k, Y = y => 620 - y * k; c.beginPath(); c.moveTo(X(75), Y(0)); c.lineTo(X(0), Y(0)); c.lineTo(X(0), Y(50)); c.lineTo(X(75), Y(50)); c.arc(X(75), Y(25), 25 * k, -Math.PI / 2, Math.PI / 2); c.stroke(); c.beginPath(); c.arc(X(75), Y(25), 5 * k, 0, 7); c.stroke(); c.lineWidth = 3; c.setLineDash([26, 8, 6, 8]); c.beginPath(); c.moveTo(X(62), Y(25)); c.lineTo(X(88), Y(25)); c.moveTo(X(75), Y(12)); c.lineTo(X(75), Y(38)); c.stroke(); c.setLineDash([]);
    const dim = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); for (const [x, y, s] of [[x0, y0, 1], [x1, y1, -1]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 22 * Math.cos(a + .35), y + s * 22 * Math.sin(a + .35)); c.lineTo(x + s * 22 * Math.cos(a - .35), y + s * 22 * Math.sin(a - .35)); c.fill(); } };
    dim(X(0), 710, X(100), 710); dim(140, Y(0), 140, Y(50)); dim(X(0), 190, X(75), 190); c.font = `700 56px ${FONT}`; c.textAlign = 'center'; c.fillText('100', X(50), 772); c.fillText('75', X(37), 172); c.save(); c.translate(118, Y(25)); c.rotate(-Math.PI / 2); c.fillText('50', 0, 0); c.restore(); c.textAlign = 'left'; c.fillText('R25', X(97), Y(47)); c.fillText('直徑 10', X(30), Y(22)); c.font = `700 50px ${FONT}`; c.fillText('吊牌', 50, 80); c.font = `400 38px ${FONT}`; c.fillText('單位：公釐', 170, 80); });
  const plan = part.plan = new T.Group(); { const b = topBox(76 * U, .012, 56 * U, WHITE, face(dt.t)); b.position.y = .006; plan.add(b); } root.add(plan);
  /* 鑽頭、鋸條（示意）、木屑 */
  const drill = new T.Group(); drill.add(mesh(new T.ConeGeometry(.1, .09, 20).rotateX(Math.PI), STEEL, 0, .045), mesh(new T.CylinderGeometry(.1, .1, 1.1, 20), STEEL, 0, .64), mesh(new T.CylinderGeometry(.2, .16, .4, 24), DARK, 0, 1.35)); for (let i = 0; i < 5; i++) { const r = mesh(new T.TorusGeometry(.098, .014, 6, 24), DARK, 0, .2 + i * .19); r.rotation.set(Math.PI / 2 + .5, 0, 0); drill.add(r); } root.add(drill);
  const blade = mesh(new T.BoxGeometry(.06, 1.5, .02), STEEL); root.add(blade);
  const N = 90, dust = new T.InstancedMesh(new T.BoxGeometry(.025, .02, .025), WOOD, N), D = Array.from({ length: N }, () => ({ l: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0 })), M = new T.Matrix4(); dust.frustumCulled = false; root.add(dust); let di = 0;
  const spit = v => { const r = () => Math.random() - .5; Object.assign(D[di = (di + 1) % N], { l: 1, x: v.x, y: v.y, z: v.z, vx: r() * 1.3, vy: .8 + Math.random(), vz: r() * 1.3 }); };

  const lay = (o, x, y, h, ry = 0) => { o.position.copy(P(x, y)); o.position.y = h; o.rotation.set(0, ry, 0); o.visible = true; };
  const LEAN = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(.5, .85, -.45).normalize()), FLAT = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -Math.PI / 2 + .04);
  const m = {
    root, part, st, ink, board, piece, waste, kerf, awl, drill, blade, pencil, ruler, square, compass, open, spit,
    /* 工具放回墊子上 */
    rest() {
      lay(plan, -45, 78, MAT); plan.rotation.y = .04; lay(ruler, 0, -30, MAT); lay(square, 178, 0, MAT + .2); lay(eraser, 10, 112, MAT, .2); open(25); compass.rotation.set(-Math.PI / 2, 0, 0); compass.visible = true; compass.position.copy(P(-58, -56)); compass.position.y = MAT + .05;
      lay(pencil, 40, 108, MAT + .07); pin.quaternion.copy(FLAT); lay(awl, 160, 118, MAT + .11); awl.rotation.z = -Math.PI / 2; drill.visible = blade.visible = kerf.visible = false;
    },
    /* 筆尖放到木板 (x,y) */
    pen(x, y, h = 0) { pencil.visible = true; pencil.position.copy(P(x, y, h)); pin.quaternion.copy(LEAN); },
    setRuler(x, y, a = 0, h = BT) { lay(ruler, x, y, h, a); },
    setSquare(x, gap = 0, a = 0) { lay(square, x, -gap, BT, a); },
    setCompass(x, y, a = 0, h = BT) { lay(compass, x, y, h, a); },
    whole(hole) { board.geometry = hole ? geoB : geoA; board.visible = true; piece.visible = waste.visible = false; },
    /* 鋸開：o1 是吊牌外緣，o2 是廢料內緣（離線幾公釐） */
    split(o1, o2) { swap(piece, solid([[0, 0], ...pts(o1)], true)); board.visible = false; piece.visible = true; if (o2 !== undefined) { swap(waste, solid([...pts(o2), ...rough()])); waste.position.set(-75 * U, MAT, 40 * U); waste.visible = true; } },
    showKerf(o1, o2) { kerf.geometry.dispose(); kerf.geometry = new T.ShapeGeometry(shape([...pts(o1), ...pts(o2).reverse()])); kerf.visible = true; },
    step(dt) { D.forEach((p, i) => { if (p.l > 0) { p.l -= dt * .9; p.x += p.vx * dt; p.z += p.vz * dt; p.vy -= dt * 4; p.y = Math.max(BT + .01, p.y + p.vy * dt); } M.makeTranslation(p.x, p.l > 0 ? p.y : -9, p.z); dust.setMatrixAt(i, M); }); dust.instanceMatrix.needsUpdate = true; }
  };
  const at = (o, x, y, z) => () => o.localToWorld(new T.Vector3(x, y, z));
  m.pos = { plan: at(plan, 0, 0, -.42), board: () => P(75, 40), ruler: at(ruler, 75 * U, 0, .2), pencil: at(pencil, .85, 0, 0), square: at(square, .2, 0, -.9), compass: at(compass, .25, .9, 0), awl: at(awl, 0, .65, 0), eraser: at(eraser, 0, .1, 0) };
  return m;
}
