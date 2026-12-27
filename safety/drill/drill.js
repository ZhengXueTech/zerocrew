// Makita TB131 桌上型鑽床模型。單位：1 = 100 mm。
// 手冊有的尺寸：全高 580、檯面 160×155、底座檯面 180×140、夾頭到底座最遠 255、主軸行程 52。其餘照手冊第 9～14 頁的圖估。前端（操作者）是 +x，操作者右手邊是 -z。
import * as T from 'three';
import { mat } from './zzz-model.js';

export const DX = .5, TT = 1.6, TIP = 2.32, VT = .3;   // 鑽頭軸線 x、工作台高度、鑽尖最高位置、虎鉗上木板底面離工作台的高度
const V = (x, y, z) => new T.Vector3(x, y, z);
const TEAL = mat('#1F7F86', { roughness: .5 }), GRY = mat('#C9CDD1', { roughness: .5 }), BLK = mat('#24272C', { roughness: .62, clearcoat: .15 }), BLK2 = mat('#363B42', { roughness: .5 }),
  ALU = mat('#B9BEC5', { roughness: .3, metalness: .75 }), STEEL = mat('#8D949D', { roughness: .25, metalness: .85 }), ORG = mat('#E8922E'), GRN = mat('#3E9B4F'), HOLE = mat('#4A5058', { roughness: .8 });

export function makeDrill() {
  const root = new T.Group(), part = {}; let G = root;
  const grp = (name, p = root) => { const g = new T.Group(); g.name = name; p.add(g); G = g; part[name] = g; return g; };
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  const box = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (r, h, m, x, y, z, ax = 'y', r2 = r, seg = 36) => { const o = add(new T.CylinderGeometry(r, r2, h, seg), m, x, y, z); if (ax == 'x') o.rotation.z = Math.PI / 2; if (ax == 'z') o.rotation.x = Math.PI / 2; return o; };
  const tube = (p, r, m, seg = 60) => add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => V(...q))), seg, r, 10), m);
  const rrect = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const flat = (w, d, r, h, m, x, y, z, b = .03) => { const g = new T.ExtrudeGeometry(rrect(w - 2 * b, d - 2 * b, r), { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, b); const o = add(g, m, x, y, z); o.rotation.x = -Math.PI / 2; return o; }; // y 是底面

  // 底座與立柱
  grp('base'); flat(2.0, 1.9, .16, .45, GRY, .55, 0, 0, .05); cyl(.95, .45, GRY, -.55, .225, 0); for (const z of [-.5, .5]) flat(1.1, .13, .06, .02, HOLE, .75, .445, z, .004); cyl(.46, .12, BLK2, -.55, .5, 0); for (let i = 0; i < 3; i++) cyl(.07, .06, STEEL, -.55 + Math.cos(i * 2.1 + .5) * .37, .59, Math.sin(i * 2.1 + .5) * .37, 'y', .07, 6);
  grp('column'); cyl(.23, 3.6, ALU, -.55, 2.2, 0);
  // 工作台與固定把手
  grp('table'); flat(1.6, 1.55, .1, .16, GRY, DX, TT - .16, 0, .02); { const h = cyl(.08, .012, HOLE, DX, TT + .002, 0); h.castShadow = false; } for (const z of [-.5, .5]) flat(1.0, .11, .05, .012, HOLE, DX, TT - .008, z, .002); box(.5, .34, .4, GRY, -.05, TT - .3, 0); cyl(.13, .5, STEEL, -.05, TT - .36, 0, 'z', .13, 6); cyl(.36, .5, GRY, -.55, TT - .3, 0);
  const lock = grp('lock'); lock.position.set(-.55, TT - .3, -.42); cyl(.06, .3, STEEL, 0, 0, 0, 'z'); cyl(.05, .62, STEEL, 0, -.18, -.14); { const k = add(new T.SphereGeometry(.08, 20, 14), BLK, 0, -.5, -.14); k.name = 'k'; }
  // 機頭、皮帶蓋、馬達
  grp('head'); box(1.5, 1.15, .84, TEAL, .1, 4.15, 0); cyl(.42, 1.15, TEAL, .85, 4.15, 0); box(.02, .62, .5, GRY, 1.262, 4.25, 0).scale.x = 1; cyl(.3, .2, BLK2, DX, 3.52, 0);
  { const c = document.createElement('canvas'); c.width = 400; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#24282E'; g.beginPath(); g.roundRect(0, 0, 400, 128, 12); g.fill(); g.fillStyle = '#fff'; g.font = '700 84px "Space Grotesk",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TB131', 200, 68); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const l = add(new T.PlaneGeometry(.46, .147), new T.MeshBasicMaterial({ map: t }), 1.275, 4.25, 0); l.rotation.y = Math.PI / 2; l.castShadow = false; }
  grp('motor'); cyl(.62, 1.35, BLK2, -1.55, 3.95, 0); cyl(.56, .1, BLK, -1.55, 3.24, 0); for (let i = 0; i < 9; i++) for (const y of [3.6, 4.35]) { const a = i / 9 * 6.28, o = box(.03, .2, .08, BLK, -1.55 + Math.cos(a) * .62, y, Math.sin(a) * .62); o.rotation.y = -a; } box(.22, .5, .5, BLK2, -2.25, 4.0, 0); box(.5, .2, .3, ALU, -.85, 4.3, 0);
  grp('cover'); flat(3.2, 1.36, .62, .2, TEAL, -.55, 4.72, 0); const lid = grp('lid', part.cover); lid.position.set(-.55, 4.92, -.64); flat(3.12, 1.28, .58, .88 - .02, TEAL, 0, 0, .64, .09); { const s = cyl(.07, .14, BLK, .6, .3, 1.34, 'z'); s.name = 's'; }
  grp('pulley', part.cover); for (const x of [DX - .1, -1.5]) for (let i = 0; i < 4; i++) cyl(.24 + (x > 0 ? 3 - i : i) * .07, .09, ALU, x, 5.0 + i * .1, 0); tube([[DX - .1, 5.1, .38], [-.5, 5.1, .42], [-1.5, 5.1, .3], [-1.8, 5.1, 0], [-1.5, 5.1, -.3], [-.5, 5.1, -.42], [DX - .1, 5.1, -.38], [.78, 5.1, 0], [DX - .1, 5.1, .38]], .04, BLK, 100);
  // 開關（操作者左手邊）：｜開、０關
  grp('switch'); box(.5, .5, .05, BLK2, .1, 4.25, .44); const rock = box(.3, .2, .1, BLK, .1, 4.28, .48); { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#24282E'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#fff'; g.font = '700 110px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('0', 64, 84); g.fillText('|', 192, 76); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const f = new T.Mesh(new T.PlaneGeometry(.29, .18), new T.MeshBasicMaterial({ map: t })); f.position.z = .052; rock.add(f); }
  const lamp = add(new T.SphereGeometry(.04, 16, 12), new T.MeshBasicMaterial({ color: '#4A5058', toneMapped: false }), .1, 4.44, .47);
  // 深度調整（左前方）
  grp('depth'); cyl(.045, .95, STEEL, 1.05, 3.72, .5); box(.3, .1, .22, BLK2, .98, 3.42, .42); for (const y of [3.95, 4.02]) cyl(.09, .05, ALU, 1.05, y, .5, 'y', .09, 6);
  // 主軸、夾頭、鑽頭
  const quill = grp('quill'), spin = grp('chuck', quill); G = quill; cyl(.17, .7, ALU, DX, 3.62, 0); G = spin; spin.position.x = DX; cyl(.21, .22, STEEL, 0, 3.4, 0); cyl(.23, .2, ALU, 0, 3.2, 0); cyl(.22, .1, STEEL, 0, 3.05, 0, 'y', .12); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; box(.02, .1, .03, BLK2, Math.cos(a) * .23, 3.14, Math.sin(a) * .23); }
  const bit = grp('bit', spin); cyl(.052, .72, STEEL, 0, TIP + .4, 0); cyl(.052, .06, STEEL, 0, TIP + .02, 0, 'y', .002); { const p = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 7; p.push([Math.cos(a) * .05, TIP + .04 + i / 60 * .5, Math.sin(a) * .05]); } tube(p, .014, HOLE, 160); }
  // 夾頭鑰匙
  const key = grp('key', spin); { cyl(.09, .14, STEEL, .3, 3.12, 0, 'x', .06, 10); cyl(.045, .42, STEEL, .52, 3.12, 0, 'x'); cyl(.03, .5, STEEL, .7, 3.12, 0); for (const y of [2.87, 3.37]) add(new T.SphereGeometry(.05, 14, 10), ORG, .7, y, 0); }
  // 進給把手（操作者右手邊）
  const handle = grp('handle'); handle.position.set(.4, 3.78, -.5); cyl(.17, .3, ALU, 0, 0, -.05, 'z'); for (let i = 0; i < 3; i++) { const a = new T.Group(); a.rotation.z = i * Math.PI * 2 / 3; handle.add(a); G = a; const r = cyl(.035, .95, STEEL, .5, 0, -.2, 'x'); r.rotation.y = .12; const k = add(new T.CapsuleGeometry(.09, .42, 8, 18), BLK, 1.0, 0, -.26); k.rotation.z = Math.PI / 2; } G = root;
  // 虎鉗：固定顎靠後，螺桿朝操作者左手邊
  const vise = grp('vise'); vise.position.set(DX, TT, 0); flat(1.15, 1.72, .06, .14, BLK2, 0, 0, .14, .02); box(1.0, .46, .14, BLK2, 0, .34, -.47); box(1.0, .36, .12, BLK2, 0, .28, .88);
  const jaw = grp('jaw', vise); box(1.0, .42, .14, BLK2, 0, .36, 0); cyl(.055, .8, STEEL, 0, .28, .42, 'z'); cyl(.04, .4, STEEL, 0, .28, 1.0, 'z'); cyl(.09, .7, BLK, 0, .28, 1.36, 'z'); G = root;
  // 插頭與延長線座
  const plug = grp('plug'); box(.42, .3, .36, BLK, 0, 0, 0); for (const z of [-.09, .09]) box(.2, .12, .03, ALU, -.3, .03, z); tube([[.12, 0, .18], [.2, .02, .4], [.02, -.02, .56], [-.14, -.1, .64]], .028, GRN); box(.2, .07, .09, ALU, -.24, -.12, .66); cyl(.06, .24, BLK, .3, 0, 0, 'x');
  grp('outlet'); flat(1.5, .8, .12, .32, mat('#F2F3F5'), -3.0, 0, 2.4, .03); box(.05, .36, .62, mat('#D5D9DF'), -2.25, .2, 2.4);
  const cordG = grp('cord'); let cord; const setCord = p => { if (cord) { cord.geometry.dispose(); cordG.remove(cord); } G = cordG; cord = tube([[p.x + .38, p.y, p.z], [p.x + .85, .07, p.z + .02], [-.8, .06, 1.9], [-1.4, .06, 1.35], [-1.55, .5, .95], [-1.0, 2.2, .75], [-.5, 3.4, .62], [-.15, 3.95, .52]], .05, BLK, 100); };

  const st = { run: false, rpm: 0, a: 0, plug: 1, plugT: 1, q: 0, qT: 0, key: false, lid: 0, lidT: 0, lock: 0, lockT: 0, jaw: 0, jawT: 0, stuck: false };
  const pos = { chuck: () => V(DX, 2.95 - st.q, 0), bit: () => V(DX, 2.6 - st.q, 0), handle: () => V(1.0, 3.85, -.75), switch: () => V(.1, 4.28, .5), table: () => V(.9, TT, .5), lock: () => V(-.55, 1.0, -.55), vise: () => V(DX, TT + .4, .4), depth: () => V(1.05, 3.8, .5), cover: () => V(-.2, 5.5, .6), plug: () => plug.position.clone(), key: () => V(DX + .5, 3.12, 0), jaw: () => V(DX, TT + .5, .5) };
  const ease = (a, b, k) => Math.abs(b - a) < 1e-3 ? b : a + (b - a) * k; const jawZ = .47;
  let put = -1;   // 插頭目前畫在哪裡
  function step(dt) {
    const k = 1 - Math.exp(-dt * 8);
    if (st.plug != st.plugT || st.plug != put) { st.plug = put = ease(st.plug, st.plugT, k); plug.position.set(-1.92 + (1 - st.plug) * .95, .22 + Math.sin(Math.PI * Math.min(1, st.plug)) * .1 - (1 - st.plug) * .05, 2.4 + (1 - st.plug) * .3); plug.rotation.y = (1 - st.plug) * -.5; setCord(plug.position); }
    st.lid = ease(st.lid, st.lidT, k); lid.rotation.x = -st.lid * 1.35; st.lock = ease(st.lock, st.lockT, k); lock.rotation.z = st.lock * 1.2; st.jaw = ease(st.jaw, st.jawT, k); jaw.position.z = jawZ + st.jaw * .14;
    st.q = ease(st.q, st.qT, 1 - Math.exp(-dt * 14)); quill.position.y = -st.q; handle.rotation.z = .25 - st.q * 1.3;
    const want = st.run && st.plugT ? 1 : 0; st.rpm += (want - st.rpm) * (1 - Math.exp(-dt * (want ? 3 : 1.1))); if (!want && st.rpm < .03) st.rpm = 0;
    st.a += dt * 31 * st.rpm; spin.rotation.y = -st.a; key.visible = st.key; root.position.x = st.rpm > .3 ? Math.sin(st.a * 1.7) * .003 : 0;
    lamp.material.color.set(want ? '#FFA23A' : '#4A5058'); rock.rotation.y = st.run ? .16 : -.16;
  }
  return { root, part, st, pos, step, vise, knob: () => { const a = handle.rotation.z; return V(.4 + Math.cos(a) * 1.0, 3.78 + Math.sin(a) * 1.0, -.76); } };
}
