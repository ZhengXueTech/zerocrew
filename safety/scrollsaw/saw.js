// Makita MSJ401 桌上型線鋸機模型。單位：1 = 100 mm（查到的尺寸：全長 600、寬 290、高 330、檯面 370×235、喉深 406、行程 18 mm）。
// 外形照 MSJ401 日文手冊第 11、18 頁的圖和 SJ401 產品照；小零件大小是估的。前端（操作者那一側）是 +x。
import * as T from 'three';
import { mat } from './zzz-model.js';

export const TOP = 1.72, BX = 1.8;             // 檯面高度、鋸條的 x 位置
const V = (x, y, z) => new T.Vector3(x, y, z);
const CREAM = mat('#E9E6DA', { roughness: .5 }), BLK = mat('#24272C', { roughness: .62, clearcoat: .15 }), BLK2 = mat('#363B42', { roughness: .5 }),
  ALU = mat('#B9BEC5', { roughness: .3, metalness: .75 }), TBL = mat('#DDDEDD', { roughness: .35 }), STEEL = mat('#8D949D', { roughness: .25, metalness: .85 }),
  ORG = mat('#E8922E'), HOSE = mat('#F5F8FA', { transparent: true, opacity: .55, roughness: .2 });

export function makeSaw() {
  const root = new T.Group(), part = {};
  let G = root;
  const grp = (name, p = G) => { const g = new T.Group(); g.name = name; g.userData.part = name; p.add(g); G = g; part[name] = part[name] || g; return g; };
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  const box = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (r, h, m, x, y, z, ax = 'y', r2 = r, seg = 32) => { const o = add(new T.CylinderGeometry(r, r2, h, seg), m, x, y, z); if (ax == 'x') o.rotation.z = Math.PI / 2; if (ax == 'z') o.rotation.x = Math.PI / 2; return o; };
  const tube = (p, r, m, seg = 60) => add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => V(...q))), seg, r, 10), m);
  const extr = (s, d, b = .03) => { const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
  const rrect = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const flat = (w, d, r, h, m, x, y, z) => { const o = add(extr(rrect(w, d, r), h, .02), m, x, y, z); o.rotation.x = -Math.PI / 2; return o; };

  // 底座：外擴的底邊＋主體
  grp('base', root); flat(6, 2.9, .18, .14, BLK, 0, .07, 0);
  { const s = new T.Shape([[-2.75, 0], [2.7, 0], [2.55, 1.02], [1.9, 1.16], [-.2, 1.16], [-.5, .62], [-2.6, .62]].map(p => new T.Vector2(...p))); add(extr(s, 1.9, .06), BLK, 0, .12, 0); }
  for (const [x, z] of [[-2.7, 1.2], [2.7, 1.2], [-2.7, -1.2], [2.7, -1.2]]) cyl(.09, .05, STEEL, x, .16, z, 'y', .09, 6);
  // C 形機身
  grp('frame', root);
  { const s = new T.Shape(); s.moveTo(-2.95, .62); s.lineTo(-2.95, 2.95); s.quadraticCurveTo(-2.95, 3.3, -2.6, 3.3); s.lineTo(-1.9, 3.28); s.lineTo(.55, 3.0); s.quadraticCurveTo(.72, 2.98, .72, 2.82); s.lineTo(.72, 2.6); s.quadraticCurveTo(.72, 2.46, .55, 2.46); s.lineTo(-1.95, 2.52); s.quadraticCurveTo(-2.26, 2.52, -2.26, 2.22); s.lineTo(-2.26, 1.86); s.quadraticCurveTo(-2.26, 1.56, -1.95, 1.56); s.lineTo(-.4, 1.5); s.lineTo(-.4, .62); s.closePath(); add(extr(s, .78, .1), CREAM);
    for (const [x, y] of [[-1.5, 2.86], [-2.1, 1.2]]) cyl(.09, .82, BLK, x, y, 0, 'z');
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#24282E'; g.beginPath(); g.roundRect(0, 0, 512, 128, 12); g.fill(); g.fillStyle = '#fff'; g.font = '700 84px "Space Grotesk",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MSJ401', 256, 68);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const l = add(new T.PlaneGeometry(.72, .18), new T.MeshBasicMaterial({ map: t, transparent: true }), -2.1, 2.98, .396); l.castShadow = false; }
  // 上臂前端、夾具
  grp('head', root); box(1.25, .2, .24, BLK, 1.25, 2.72, 0); box(.3, .34, .34, BLK2, 1.0, 2.74, .1); box(.2, .22, .2, BLK2, BX, 2.56, 0);
  grp('foot_knob', root); { const k = cyl(.17, .16, BLK, .95, 2.74, .4, 'z', .17, 8); k.scale.set(1.1, 1, 1.1); cyl(.06, .2, ALU, .95, 2.74, .42, 'z'); }
  // 張力桿：軸心在上臂前端，水平＝鎖緊、垂直＝放鬆
  const lever = grp('lever', root); lever.position.set(1.72, 2.88, 0); cyl(.11, .3, BLK2, 0, 0, 0, 'z'); { const a = box(.62, .11, .2, BLK2, .32, .03, 0); a.name = 'arm'; }
  // 檯面
  grp('table', root); { const top = (k, h, m, y) => { const s = new T.Shape(), a = 1.85 - k, b = 1.175 - k; s.moveTo(-a, -b + .5); s.lineTo(-a + .5, -b); s.lineTo(a - .62, -b); s.quadraticCurveTo(a - .1, -b + .06, a - .04, -b + .5); s.quadraticCurveTo(a + .03, 0, a - .04, b - .5); s.quadraticCurveTo(a - .1, b - .06, a - .62, b); s.lineTo(-a + .5, b); s.lineTo(-a, b - .5); s.closePath(); const o = add(extr(s, h, .02), m, 1.25, y, 0); o.rotation.x = -Math.PI / 2; }; top(.02, .1, TBL, TOP - .05); top(.05, .16, BLK, TOP - .18); } { const d = cyl(.17, .012, BLK2, BX, TOP + .003, 0); d.castShadow = false; }
  grp('tilt', root); cyl(.5, .09, ALU, 2.62, 1.2, 0, 'x'); cyl(.13, .34, BLK, 2.86, 1.0, .5, 'x'); box(.1, .1, .42, BLK, 3.04, 1.0, .62);
  // 前面板：速度旋鈕與開關、集塵口
  // 前面板，操作者看過去由左到右：集塵口、調速旋鈕、開關（黃色是開關鎖）
  grp('switch', root); cyl(.2, .14, BLK2, 2.74, .6, .08, 'x'); cyl(.15, .24, ALU, 2.8, .6, .08, 'x'); box(.04, .13, .03, ORG, 2.93, .65, .08);
  box(.08, .5, .32, BLK2, 2.72, .62, -.42); const sw = box(.1, .34, .2, BLK, 2.78, .62, -.42); sw.rotation.z = -.2; { const k = new T.Mesh(new T.BoxGeometry(.04, .13, .13), mat('#E3C23A')); k.position.set(.05, .07, 0); sw.add(k); }
  const lamp = add(new T.SphereGeometry(.045, 16, 12), new T.MeshBasicMaterial({ color: '#4A5058', toneMapped: false }), 2.77, .95, -.42);
  grp('port', root); cyl(.2, .3, BLK2, 2.78, .5, .66, 'x'); { const h = cyl(.15, .31, mat('#0c0e12'), 2.785, .5, .66, 'x'); h.castShadow = false; }
  // 馬達（操作者右側）
  grp('motor', root); cyl(.42, .95, BLK2, .9, .85, -1.2, 'z'); cyl(.36, .12, BLK, .9, .85, -1.72, 'z'); cyl(.12, .06, ALU, .9, .85, -1.79, 'z');
  grp('case', root); { const c = add(extr(rrect(1.3, .56, .06), .06, .015), BLK2, 1.1, .74, .98); cyl(.05, .05, STEEL, .6, .38, .99, 'z'); cyl(.05, .05, STEEL, 1.6, .38, .99, 'z'); c.name = 'c'; }

  // 鋸條：齒放大畫，看得出方向
  const blade = grp('blade', root); blade.position.set(BX, 1.83, 0);
  const strip = (y0, y1) => { const s = new T.Shape(), p = .09, w = .05; s.moveTo(-w / 2, y1); s.lineTo(w / 2, y1); for (let y = y1; y > y0 + 1e-6; y -= p) { const e = Math.max(y0, y - p); s.lineTo(w / 2 + .045, e + p * .1); s.lineTo(w / 2, e); } s.lineTo(-w / 2, y0); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .014, bevelEnabled: false }); g.translate(0, 0, -.007); return g; };
  const whole = add(strip(-.63, .63), STEEL), lo = add(strip(-.63, -.03), STEEL), hi = add(strip(.34, .63), STEEL); lo.rotation.z = .1; lo.position.x = .03; hi.rotation.z = -.22; lo.visible = hi.visible = false;
  G = root;
  // 壓料腳（升降的一組）
  const foot = grp('foot', root); cyl(.05, 1.35, BLK, 1.0, .66, .1); box(.85, .1, .13, ALU, 1.33, .1, .1); { const u = new T.Shape(); u.moveTo(-.2, -.17); u.lineTo(.2, -.17); u.lineTo(.2, -.06); u.lineTo(-.05, -.06); u.lineTo(-.05, .06); u.lineTo(.2, .06); u.lineTo(.2, .17); u.lineTo(-.2, .17); u.closePath(); const f = add(new T.ExtrudeGeometry(u, { depth: .035, bevelEnabled: false }), ALU, BX, 0, 0); f.rotation.x = -Math.PI / 2; }
  const guard = grp('guard', foot); tube([[1.72, .06, .12], [2.02, .1, .12], [2.12, .5, .1], [2.06, .8, .05], [2.0, .84, 0], [2.06, .8, -.05], [2.12, .5, -.1], [2.02, .1, -.12], [1.72, .06, -.12]], .022, BLK);
  // 吹屑管
  const blow = grp('blower', root); let hose; const setHose = h => { if (hose) { hose.geometry.dispose(); blow.remove(hose); } G = blow; hose = tube([[.1, 2.95, .42], [.35, 3.0, .5], [.62, 2.5, .5], [.8, 2.05 + h * .5, .4], [1.2, TOP + h + .28, .27], [1.62, TOP + h + .16, .16]], .035, HOSE); };
  // 插頭（兩腳插頭，側邊接出綠色接地線）與延長線座
  const plug = grp('plug', root); box(.34, .24, .3, BLK, 0, 0, 0); for (const z of [-.07, .07]) box(.16, .1, .025, ALU, -.24, .03, z); const GRN = mat('#3E9B4F'); tube([[.1, 0, .15], [.16, .02, .32], [.02, -.02, .46], [-.12, -.08, .52]], .022, GRN); box(.16, .06, .07, ALU, -.2, -.1, .54); cyl(.05, .2, BLK, .24, 0, 0, 'x');
  grp('outlet', root); { const o = add(extr(rrect(1.2, .62, .1), .26, .03), mat('#F2F3F5'), -3.0, .14, 2.3); o.rotation.x = -Math.PI / 2; const f = box(.05, .34, .5, mat('#D5D9DF'), -2.4, .2, 2.3); f.name = 'f'; }
  const cordG = grp('cord', root); let cord; const setCord = p => { if (cord) { cord.geometry.dispose(); cordG.remove(cord); } G = cordG; cord = tube([[p.x + .3, p.y, p.z], [p.x + .75, .06, p.z + .02], [-1.0, .05, 1.95], [-2.4, .05, 1.72], [-3.6, .05, .9], [-3.6, .05, -.9], [-2, .05, -1.9], [.6, .05, -2.0], [1.75, .1, -1.6], [1.95, .4, -1.0]], .045, BLK, 90); };

  const st = { run: false, rpm: 0, ph: 0, plug: 1, plugT: 1, lever: 1, leverT: 1, foot: .1, footT: .1, up: false, flipA: 0, snapped: false };
  const pos = {
    blade: () => V(BX, TOP + .42, 0), foot: () => V(1.5, TOP + st.foot + .1, .1), guard: () => V(2.1, TOP + st.foot + .5, 0), lever: () => V(1.95, 2.95, 0), foot_knob: () => V(.95, 2.74, .5), blower: () => V(.75, 2.2, .5), switch: () => V(2.8, .65, -.18), port: () => V(2.9, .5, .66), tilt: () => V(3.0, 1.0, .7), table: () => V(.6, TOP, .7), case: () => V(1.1, .74, 1.0), plug: () => plug.position.clone(), base: () => V(-2.7, .2, 1.2)
  };
  const ease = (a, b, k) => Math.abs(b - a) < 1e-3 ? b : a + (b - a) * k;
  function step(dt) {
    const k = 1 - Math.exp(-dt * 8);
    if (st.plug != st.plugT || !cord) { st.plug = ease(st.plug, st.plugT, k); plug.position.set(-2.14 + (1 - st.plug) * .85, .2 + Math.sin(Math.PI * Math.min(1, st.plug)) * .1 - (1 - st.plug) * .05, 2.3 + (1 - st.plug) * .3); plug.rotation.y = (1 - st.plug) * -.5; setCord(plug.position); }
    st.lever = ease(st.lever, st.leverT, k); lever.rotation.z = (1 - st.lever) * Math.PI / 2;
    if (st.foot != st.footT || !hose) { st.foot = ease(st.foot, st.footT, k); foot.position.y = TOP + st.foot; setHose(st.foot); }
    st.flipA = ease(st.flipA, st.up ? Math.PI : 0, k); blade.rotation.x = st.flipA;
    const want = st.run && st.plugT ? 1 : 0; st.rpm += (want - st.rpm) * (1 - Math.exp(-dt * (want ? 3 : 1.1))); if (!want && st.rpm < .03) st.rpm = 0;
    st.ph += dt * 46 * st.rpm; const y = Math.sin(st.ph) * .09 * (st.rpm > .001 ? 1 : 0) * Math.min(1, st.rpm * 4);
    blade.position.y = 1.83 + y; root.position.x = st.rpm > .3 ? Math.sin(st.ph * 1.7) * .004 : 0;
    whole.visible = !st.snapped; lo.visible = hi.visible = st.snapped; lamp.material.color.set(want ? '#FFA23A' : '#4A5058'); sw.rotation.z = st.run ? .2 : -.2;
  }
  return { root, part, st, pos, step };
}
