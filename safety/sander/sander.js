// 力山 REXON BD-46A 桌上型圓盤／砂帶機模型。單位：1 = 100 mm。
// 官方資料有的尺寸：砂帶 4×36 吋、砂盤 6 吋、工作台 160×225。外形、顏色和開關位置照官網照片；其餘大小從照片估。前端（操作者）是 +x，操作者左手邊是 +z。
import * as T from 'three';
import { mat } from './zzz-model.js';

export const DZ = 1.5, DY = 2.4, FX = .9, R = .76, TY = 2.02, BT = 2.71, SZ = .9, IZ = -2.1;   // 圓盤中心 z/y、盤面 x、半徑、工作台面、砂帶面、擋板 z、右滾筒 z
const V = (x, y, z) => new T.Vector3(x, y, z), DR = .31, HB = .5;
const GRN = mat('#74B08C', { roughness: .55 }), PALE = mat('#D9E0D3', { roughness: .5 }), BLK = mat('#24272C', { roughness: .62, clearcoat: .15 }), BLK2 = mat('#363B42', { roughness: .5 }), ALU = mat('#B9BEC5', { roughness: .3, metalness: .75 }), STEEL = mat('#8D949D', { roughness: .25, metalness: .85 }), RED = mat('#CC2F2A', { roughness: .4 }), YEL = mat('#F0B81E', { roughness: .4 }), WIRE = mat('#3E9B4F'), HOLE = mat('#4A5058', { roughness: .8 }), ORG = mat('#E8922E');
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const grit = (g, w, h) => { g.fillStyle = '#B4705F'; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 26; i++) { g.fillStyle = Math.random() < .5 ? '#955040' : '#CB8A78'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };

export function makeSander() {
  const root = new T.Group(), part = {}; let G = root;
  const grp = (name, p = root) => { const g = new T.Group(); g.name = name; p.add(g); G = g; part[name] = g; return g; };
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  const box = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (r, h, m, x, y, z, ax = 'y', r2 = r, seg = 40) => { const o = add(new T.CylinderGeometry(r, r2, h, seg), m, x, y, z); if (ax == 'x') o.rotation.z = Math.PI / 2; if (ax == 'z') o.rotation.x = Math.PI / 2; return o; };
  const tube = (p, r, m, seg = 60) => add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => V(...q))), seg, r, 10), m);
  const rrect = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const slab = (s, h, m, b = .03) => add(new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 24 }).translate(0, 0, b), m);
  const flat = (w, d, r, h, m, x, y, z, b = .03) => { const o = slab(rrect(w - 2 * b, d - 2 * b, r), h, m, b); o.position.set(x, y, z); o.rotation.x = -Math.PI / 2; return o; }; // y 是底面
  const decal = (w, h, px, f, x, y, z) => { const o = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvas(px, Math.round(px * h / w), f) }), x, y, z); o.rotation.y = Math.PI / 2; o.castShadow = false; return o; };

  // 底座：上窄下寬，兩端有固定腳
  grp('base'); { const s = new T.Shape(); [[-1.95, 0], [1.4, 0], [1.4, .16], [1.22, .3], [1.05, 1.72], [-1.95, 1.72]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); const o = slab(s, 1.28, GRN, .05); o.position.set(-.7, .05, 0); o.rotation.y = Math.PI / 2; }
  for (const x of [-.45, .3]) { flat(.42, .5, .14, .16, GRN, x, 0, -1.55); cyl(.07, .02, HOLE, x, .165, -1.62); }
  box(1.0, .5, .5, GRN, -.05, 1.85, DZ - .15); cyl(.42, 1.1, GRN, .02, DY, DZ, 'x');
  decal(.95, .3, 760, (g, w, h) => { g.fillStyle = '#24282E'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#fff'; g.font = '700 130px "Space Grotesk",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BD-46A', w / 2, h / 2 + 8); }, .605, 1.42, -.1);
  // 開關：上紅＝開，下黃＝關
  grp('switch'); box(.03, .5, .95, BLK, .6, .92, -.1); box(.06, .4, .3, BLK2, .62, .92, -.32); const rock = new T.Group(); rock.position.set(.67, .92, -.32); G.add(rock); G = rock; box(.1, .17, .2, RED, 0, .085, 0); box(.13, .17, .2, YEL, 0, -.085, 0); G = part.switch;
  decal(.34, .4, 340, (g, w, h) => { g.fillStyle = '#24282E'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 84px "Space Grotesk",Arial'; g.fillText('ON', w / 2, 110); g.fillText('OFF', w / 2, 340); }, .62, .92, .02);
  // 砂帶：上面往操作者左邊走，和圓盤同一根軸
  const belt = grp('belt'), L1 = DZ - IZ, LEN = 2 * L1 + Math.PI * 2 * DR; const map = canvas(1024, 256, (g, w, h) => { grit(g, w, h); g.fillStyle = '#87493A'; g.beginPath(); g.moveTo(90, 0); g.lineTo(104, 0); g.lineTo(184, h); g.lineTo(170, h); g.fill(); g.globalAlpha = .18; g.fillStyle = '#4C2219'; for (const x of [330, 560, 830]) g.fillRect(x, 0, 60, h); }); map.wrapS = T.RepeatWrapping;
  { const P = [], n = 24, cy = BT - DR; P.push([IZ, BT]); for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - i / n * Math.PI; P.push([DZ + Math.cos(a) * DR, cy + Math.sin(a) * DR]); } for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 - i / n * Math.PI; P.push([IZ + Math.cos(a) * DR, cy + Math.sin(a) * DR]); } const pos = [], uv = [], id = []; let l = 0; P.forEach(([z, y], i) => { if (i) l += Math.hypot(z - P[i - 1][0], y - P[i - 1][1]); for (const s of [1, -1]) { pos.push(s * HB, y, z); uv.push(l / LEN, s > 0 ? 0 : 1); } if (i) { const a = i * 2; id.push(a - 2, a - 1, a, a - 1, a + 1, a); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); add(g, mat('#ffffff', { map, roughness: .95, clearcoat: 0, side: T.DoubleSide })); }
  const tear = grp('tear', belt); { const s = new T.Shape(); s.moveTo(-.16, 0); s.lineTo(.02, .36); s.lineTo(.12, 0); const o = add(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: '#1B1F24' }), HB + .002, BT + .006, -.55); o.rotation.set(-Math.PI / 2, 0, Math.PI / 2); o.castShadow = false; }
  grp('frame'); for (const x of [.47, -.47]) { const o = slab(rrect(3.1, .44, .1), .06, PALE, .015); o.position.set(x + (x > 0 ? .04 : -.1), BT - .34, -.42); o.rotation.y = Math.PI / 2; } box(.9, .5, 2.7, BLK2, 0, BT - .31, -.3); for (const z of [DZ, IZ]) cyl(DR - .02, .96, BLK, 0, BT - DR, z, 'x');
  { const o = slab(rrect(.5, .46, .1), .05, BLK, .012); o.position.set(-.6, BT - .3, DZ + .1); o.rotation.y = Math.PI / 2; }
  decal(.62, .2, 620, (g, w, h) => { g.fillStyle = '#24282E'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.roundRect(150, 58, w - 300, 84, 42); g.stroke(); }, .575, BT - .22, -.45);
  // 鬆緊桿、砂帶調整鈕
  grp('lever'); box(.02, .06, .9, HOLE, .575, BT - .42, -.4); cyl(.08, .16, STEEL, .62, BT - .5, .1); { const o = box(.16, .1, .46, BLK, .68, BT - .4, .02); o.rotation.y = -.35; }
  grp('track'); { const k = cyl(.14, .1, BLK, .66, BT - .36, -1.52, 'x', .14, 10); k.name = 'k'; } for (let i = 0; i < 6; i++) { const t = add(new T.TorusGeometry(.055, .014, 8, 20), STEEL, .66, BT - .36, -1.68 - i * .035); t.castShadow = false; } cyl(.035, .5, STEEL, .66, BT - .36, -1.75, 'z');
  // 擋板：橫在砂帶上，擋住被帶走的材料
  const stop = grp('stop'); stop.position.set(0, BT, SZ); box(1.16, .34, .07, BLK, 0, .2, .035); box(.07, .6, .3, BLK, .6, -.06, .08); cyl(.05, .05, STEEL, .65, -.22, .08, 'x', .05, 6); G = root; grp('cap'); { const o = box(1.1, .05, .5, BLK, 0, BT + .1, DZ - .1); o.rotation.x = .12; }
  // 圓盤：從前面看逆時針，左半邊往下
  const g0 = grp('guard'); cyl(R + .07, .22, BLK, FX - .15, DY, DZ, 'x', R + .07, 72); { const s = new T.Shape(); s.absarc(0, 0, R + .06, Math.PI * 1.2, Math.PI * 1.8); const o = slab(s, .1, BLK, .012); o.position.set(FX - .03, DY, DZ); o.rotation.y = Math.PI / 2; } { const s = rrect(1.1, 1.0, .3), o = slab(s, .3, BLK, .03); o.position.set(FX - .35, 1.5, DZ - .1); o.rotation.y = Math.PI / 2; }
  const disc = grp('disc'); disc.position.set(FX, DY, DZ); { const t = canvas(512, 512, (g, w, h) => { grit(g, w, h); g.globalAlpha = .28; g.fillStyle = '#4C2219'; for (const a of [.3, 1.9, 4.4]) { g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 256, a, a + .28); g.fill(); } }), o = add(new T.CylinderGeometry(R, R, .05, 72), [BLK, mat('#ffffff', { map: t, roughness: .95, clearcoat: 0 }), BLK], -.025, 0, 0); o.rotation.z = -Math.PI / 2; }
  // 轉向箭頭（教學用，機器上沒有）
  const arrow = grp('arrow'); arrow.position.set(FX + .1, DY, DZ); { const m = new T.MeshBasicMaterial({ color: '#FFB04A', toneMapped: false }), a0 = Math.PI * .42, arc = Math.PI * .72, o = add(new T.TorusGeometry(.56, .035, 12, 60, arc), m); o.rotation.set(0, Math.PI / 2, 0); o.geometry.rotateZ(a0); const e = a0 + arc, c = add(new T.ConeGeometry(.11, .24, 24), m, 0, Math.sin(e) * .56, -Math.cos(e) * .56); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, Math.cos(e), Math.sin(e)).normalize()); arrow.traverse(x => { x.castShadow = x.receiveShadow = false; }); arrow.visible = false; }
  // 工作台、推把量角器、支架
  const table = grp('table'), TC = DZ + .37; flat(1.6, 2.25, .05, .17, PALE, FX + .8, TY - .17, TC, .02); box(.2, .012, 2.24, HOLE, FX + .72, TY - .003, TC).castShadow = false;
  for (const z of [TC + .75, TC - .7]) { const o = box(.36, 1.15, .14, GRN, FX + .62, TY - .7, z); o.rotation.z = .12; cyl(.16, .18, GRN, FX + .56, .8, z, 'x'); cyl(.05, 1.2, BLK, FX + .1, .8, z, 'x'); } { const o = add(new T.TorusGeometry(.6, .06, 12, 30, Math.PI / 2), GRN, FX + .2, TY - .15, TC + .9); o.rotation.z = -Math.PI / 2; } const knob = grp('knob', table); knob.position.set(FX + .62, TY - .58, TC + 1.0); cyl(.15, .1, BLK, 0, 0, 0, 'z', .15, 8); cyl(.04, .3, STEEL, 0, 0, -.1, 'z');
  const gauge = grp('gauge'); { const x = FX + .72, z = DZ + .95; cyl(.3, .05, BLK, x, TY + .03, z); box(.7, .26, .08, BLK, x - .1, TY + .17, z - .26); cyl(.05, .3, STEEL, x, TY + .15, z); cyl(.14, .08, BLK, x, TY + .32, z, 'y', .14, 7); }
  // 集塵口
  grp('port'); { const o = cyl(.21, .5, BLK, FX + .16, 1.36, DZ - .5, 'x'); o.rotation.z = Math.PI / 2 - .2; const i = cyl(.17, .02, HOLE, FX + .41, 1.31, DZ - .5, 'x'); i.rotation.z = Math.PI / 2 - .2; }
  // 插頭與延長線座
  const plug = grp('plug'); box(.42, .3, .36, BLK, 0, 0, 0); for (const z of [-.09, .09]) box(.2, .12, .03, ALU, -.3, .05, z); cyl(.035, .2, ALU, -.3, -.08, 0, 'x'); cyl(.06, .24, BLK, .3, 0, 0, 'x');
  grp('outlet'); flat(1.5, .8, .12, .32, mat('#F2F3F5'), -3.0, 0, 2.4, .03); box(.05, .36, .62, mat('#D5D9DF'), -2.25, .2, 2.4);
  const cordG = grp('cord'); let cord; const setCord = p => { if (cord) { cord.geometry.dispose(); cordG.remove(cord); } G = cordG; cord = tube([[p.x + .38, p.y, p.z], [p.x + .75, .07, p.z], [-.95, .06, 1.9], [-1.15, .08, 1.2], [-1.0, .35, .8], [-.66, .5, .7]], .05, BLK, 100); };

  const st = { run: false, rpm: 0, a: 0, plug: 1, plugT: 1, gap: 0, gapT: 0, loose: 0, looseT: 0, tear: false, skew: 0, skewT: 0 };
  const pos = { disc: () => V(FX, DY + .35, DZ), belt: () => V(.1, BT, -.9), table: () => V(FX + 1.1, TY, DZ - .2), stop: () => V(.3, BT + .35, SZ), track: () => V(.7, BT - .36, -1.55), port: () => V(FX + .4, 1.36, DZ - .5), switch: () => V(.7, .92, -.3), plug: () => plug.position.clone() };
  const ease = (a, b, k) => Math.abs(b - a) < 1e-3 ? b : a + (b - a) * k;
  let put = -1;   // 插頭目前畫在哪裡
  function step(dt) {
    const k = 1 - Math.exp(-dt * 8);
    if (st.plug != st.plugT || st.plug != put) { st.plug = put = ease(st.plug, st.plugT, k); plug.position.set(-1.92 + (1 - st.plug) * .8, .22 + Math.sin(Math.PI * Math.min(1, st.plug)) * .1 - (1 - st.plug) * .05, 2.4 + (1 - st.plug) * .3); plug.rotation.y = (1 - st.plug) * -.5; setCord(plug.position); }
    st.gap = ease(st.gap, st.gapT, k); table.position.x = gauge.position.x = st.gap * .3; st.loose = ease(st.loose, st.looseT, k); stop.rotation.set(st.loose * .5, st.loose * .25, 0); st.skew += (st.skewT - st.skew) * (1 - Math.exp(-dt * 1.2)); belt.position.x = st.skew * .24; tear.visible = st.tear;
    const want = st.run && st.plugT ? 1 : 0; st.rpm += (want - st.rpm) * (1 - Math.exp(-dt * (want ? 3 : 1.1))); if (!want && st.rpm < .03) st.rpm = 0;
    const w = dt * 9 * st.rpm; st.a += w; disc.rotation.x = st.a; map.offset.x = (map.offset.x - w * DR / LEN) % 1; root.position.x = st.rpm > .3 ? Math.sin(st.a * 11) * .003 : 0; rock.rotation.z = st.run ? .14 : -.14;
  }
  return { root, part, st, pos, step };
}
