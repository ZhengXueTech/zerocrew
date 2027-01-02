// 生活科技教室模型：牆、門、總開關、滅火器、急救箱、工具板、鑽床、工作桌、清潔角，以及各關要用的東西。
// 這是「一般教室」的假設配置。要照真的教室改位置，改 POS 這一段。
import * as T from 'three';
import { mat, V } from './zzz-model.js';

export const TY = .95;
export const POS = { door: [-3.75, 0, 1.45, Math.PI / 2], ext: [-3.45, 0, -.3, Math.PI / 2], power: [-3.05, 1.1, -2.58, 0], board: [-.95, 1.7, -2.6, 0], kit: [1.12, 1.25, -2.38, 0], clean: [3.45, 0, 1.3, -Math.PI / 2], mach: [2.75, 0, -2, 0], table: [-.75, 0, .2, 0] };
const DARK = mat('#2B3037', { roughness: .55 }), GREY = mat('#7A808A'), ORG = mat('#E8922E'), STEEL = mat('#B9C0C9', { roughness: .28, metalness: .75 }), WHITE = mat('#F4F4F2', { roughness: .6 }), RED = mat('#C8322A', { roughness: .35 }), GREEN = mat('#2F9E63'), WOOD = mat('#D9AE76', { roughness: .8, clearcoat: 0 }), WALL = mat('#DDE2E8', { roughness: .95, clearcoat: 0 }), YEL = mat('#F2C230', { roughness: .8, clearcoat: 0 }), GRIT = mat('#C08A4E', { roughness: 1, clearcoat: 0 }), SHADE = mat('#3F4650', { roughness: .95, clearcoat: 0 }), BLUE = mat('#3E6FA8', { roughness: .8, clearcoat: 0 }), SKY = mat('#CFE4EE', { roughness: .2 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z), cyl = (a, b, h, m, x, y, z) => mesh(new T.CylinderGeometry(a, b, h, 32), m, x, y, z), tor = (r, t, m, x, y, z) => mesh(new T.TorusGeometry(r, t, 12, 40), m, x, y, z);
const tube = (p, r, m) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, r, 8), m), grp = (...k) => { const g = new T.Group(); if (k.length) g.add(...k); return g; };
const sign = (w, h, bg, text, size) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 ${size}px "Noto Sans TC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + size * .04); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return mat('#ffffff', { map: t, roughness: .7, clearcoat: 0 }); };
const flat = (pts, d, m) => mesh(new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p))), { depth: d, bevelEnabled: false }), m);

/* 四件手工具：畫在直立的平面上，中心在原點。m 有給就整件同一個顏色（工具板上的影子） */
export const TOOLS = [['hammer', '鐵鎚'], ['saw', '手鋸'], ['pliers', '鉗子'], ['square', '直角規']];
function tool(k, m) {
  const g = grp();
  if (k == 'hammer') g.add(cyl(.035, .045, .72, m || WOOD, 0, -.06, .04), box(.34, .13, .1, m || DARK, .02, .33, .04), box(.09, .16, .13, m || STEEL, .2, .33, .04));
  if (k == 'saw') { const b = flat([[-.1, -.12], [.1, -.12], [.07, .46], [-.05, .46]], .02, m || STEEL); b.position.z = .03; g.add(b, mesh(new T.TorusGeometry(.11, .045, 10, 24), m || ORG, 0, -.25, .04), box(.2, .07, .07, m || ORG, 0, -.12, .04)); }
  if (k == 'pliers') for (const s of [-1, 1]) { const j = box(.07, .24, .06, m || STEEL, s * .035, .24, .04), h = mesh(new T.CapsuleGeometry(.04, .42, 6, 12), m || RED, s * .1, -.14, .04); h.rotation.z = s * .22; g.add(j, h); }
  if (k == 'pliers') { const p = cyl(.075, .075, .08, m || STEEL, 0, .11, .04); p.rotation.x = Math.PI / 2; g.add(p); }
  if (k == 'square') g.add(box(.1, .68, .05, m || STEEL, -.17, 0, .04), box(.42, .12, .09, m || WOOD, 0, -.3, .05));
  return g;
}

export function makeRoom() {
  const root = new T.Group(), part = {}, all = {}, st = { rpm: 0 }, S = { spin: 0, power: true, smoke: false, t: 0, shake: 0 }, add = (n, o) => { all[n] = o; root.add(o); return o; };
  const piece = (n, o) => { part[n] = o; const [x, y, z, r] = POS[n]; o.position.set(x, y, z); o.rotation.y = r; return add(n, o); };

  /* 地板和兩面牆 */
  add('walls', grp(box(7.9, .06, 5.5, mat('#ECE7DF', { roughness: .95, clearcoat: 0 }), 0, .0, -.0), box(7.9, 2.75, .1, WALL, 0, 1.38, -2.72), box(.1, 2.75, 2.35, WALL, -3.9, 1.38, -1.55), box(.1, 2.75, .55, WALL, -3.9, 1.38, 2.45), box(.1, .45, 1.55, WALL, -3.9, 2.53, 1.4), box(7.9, .1, .03, GREY, 0, .1, -2.66)));
  { const s = box(1.5, .3, .03, [YEL, YEL, YEL, YEL, sign(1000, 200, '#24282E', '一次一人操作', 130), YEL], 2.75, 2.42, -2.64); all.walls.add(s); }

  /* ---------- 八個地方 ---------- */
  { const d = piece('door', grp(box(.1, 2.3, .16, GREY, -.72, 1.15, 0), box(.1, 2.3, .16, GREY, .72, 1.15, 0), box(1.54, .1, .16, GREY, 0, 2.3, 0), box(.9, .32, .06, [GREEN, GREEN, GREEN, GREEN, sign(540, 192, '#1F8A53', '出口', 140), GREEN], 0, 2.55, .06))), leaf = grp(box(1.3, 2.2, .07, WOOD, .65, 1.13, 0), mesh(new T.SphereGeometry(.055, 16, 12), STEEL, 1.16, 1.05, .07)); leaf.position.set(-.66, 0, 0); leaf.rotation.y = 1.2; d.add(leaf); }
  { const e = piece('ext', new T.Group()), pts = [[0, 0], [.17, 0], [.18, .03], [.18, .58], [.15, .67], [.06, .73], [.06, .8], [0, .8]].map(p => new T.Vector2(...p)); e.add(mesh(new T.LatheGeometry(pts, 40), RED), mesh(new T.CylinderGeometry(.184, .184, .28, 32, 1, true, -.8, 1.6), sign(640, 512, '#B3261E', '滅火器', 170), 0, .34, 0), box(.07, .035, .32, DARK, 0, .9, .08), box(.07, .035, .3, DARK, 0, .81, .08), tube([V(.05, .8, 0), V(.24, .74, .03), V(.28, .5, .05), V(.24, .25, .06)], .026, DARK), box(.56, .3, .03, [RED, RED, RED, RED, sign(560, 300, '#C8322A', '滅火器', 150), RED], 0, 1.5, -.34)); }
  { const p = piece('power', grp(box(.8, 1.05, .18, GREY, 0, .35, 0), box(.68, .2, .02, sign(640, 190, '#24282E', '總開關', 130), 0, .74, .1), box(.2, .5, .03, DARK, -.13, .32, .1))), l = p.lever = grp(box(.13, .27, .1, RED, 0, .13, 0)); l.position.set(-.13, .32, .14); p.lamp = mesh(new T.SphereGeometry(.07, 20, 14), mat('#38C172', { emissive: '#38C172', emissiveIntensity: .7 }), .2, .42, .1); p.add(l, p.lamp); }
  const shadow = {}, hung = {}; { const b = piece('board', grp(box(2.9, 1.35, .05, mat('#C9CED6', { roughness: .9, clearcoat: 0 }), 0, 0, 0), box(3, .06, .09, DARK, 0, .69, 0), box(3, .06, .09, DARK, 0, -.69, 0))); TOOLS.forEach(([k], i) => { const x = -1.05 + i * .7, s = shadow[k] = tool(k, SHADE), t = hung[k] = tool(k); s.scale.set(1.12, 1.08, .3); s.position.set(x, 0, .03); t.position.set(x, 0, .07); b.add(s, t); }); }
  piece('kit', grp(box(.8, .48, .36, WHITE, 0, .24, 0), box(.82, .03, .38, GREY, 0, .33, 0), box(.24, .05, .06, DARK, 0, .52, 0), box(.25, .075, .02, GREEN, 0, .17, .19), box(.075, .25, .02, GREEN, 0, .17, .191), box(1.1, .06, .46, WOOD, 0, -.03, -.02), box(.8, .2, .03, [GREEN, GREEN, GREEN, GREEN, sign(800, 200, '#1F8A53', '急救箱', 140), GREEN], 0, .85, -.25)));
  { const c = piece('clean', new T.Group()), bin = mesh(new T.LatheGeometry([[0, 0], [.24, 0], [.31, .66], [.33, .68], [.28, .68], [.22, .05], [0, .05]].map(p => new T.Vector2(...p)), 36), mat('#4F6B86', { side: T.DoubleSide, roughness: .6 }), .3, .03, .1), br = grp(cyl(.025, .025, 1.35, WOOD, 0, .85, 0), box(.46, .1, .1, ORG, 0, .2, 0), box(.44, .16, .08, GRIT, 0, .1, 0)), pan = grp(box(.42, .03, .36, RED, 0, 0, 0), box(.42, .12, .03, RED, 0, .05, -.17), cyl(.022, .022, .7, GREY, 0, .36, -.18)); br.position.set(-.35, .03, -.2); br.rotation.x = -.1; pan.position.set(-.3, .05, .2); c.add(bin, br, pan, box(1.7, .8, .08, WALL, 0, .42, -.36), box(1.76, .05, .13, WHITE, 0, .84, -.36)); }
  /* 鑽床：靠牆放在角落，黃線從牆邊圍出來，沒有人會從中間走過去。紅色是停止鈕 */
  const mach = piece('mach', new T.Group()), chuck = grp(cyl(.1, .07, .2, STEEL, 0, 0, 0), cyl(.022, .022, .36, DARK, 0, -.26, 0)); for (const a of [0, 2.1, 4.2]) chuck.add(box(.025, .17, .025, GREY, Math.cos(a) * .095, 0, Math.sin(a) * .095));
  { const TEAL = mat('#2F8F92'), stop = mach.stop = grp(cyl(.075, .075, .05, RED, 0, .05, 0), cyl(.1, .1, .03, YEL, 0, .01, 0)); stop.rotation.x = Math.PI / 2; stop.position.set(.26, .52, .47); chuck.position.set(0, 1.55, .12);
    mach.add(box(.95, .62, .85, GREY, 0, .33, 0), box(1.05, .06, .95, DARK, 0, .67, 0), box(.8, .06, .75, DARK, 0, .73, .05), cyl(.06, .06, 1.3, STEEL, 0, 1.35, -.24), mesh(new T.CapsuleGeometry(.21, .42, 10, 24).rotateX(Math.PI / 2), TEAL, 0, 1.83, -.05), chuck, box(.75, .1, .32, WOOD, 0, .81, .12), stop); const lev = grp(cyl(.018, .018, .5, STEEL, 0, .22, 0), mesh(new T.SphereGeometry(.05, 16, 12), ORG, 0, .48, 0)); lev.position.set(.24, 1.75, .05); lev.rotation.x = .9; mach.add(lev);
    for (const [w, d, x, z] of [[2.07, .07, 0, 1.9], [.07, 2.55, -1, .62], [.07, 2.55, 1, .62]]) { const l = box(w, .012, d, YEL, x, .038, z); l.castShadow = false; mach.add(l); } }
  piece('table', grp(box(3, .1, 1.45, mat('#E3C08F', { roughness: .8, clearcoat: 0 }), 0, TY - .05, 0), ...[[-1.38, -.6], [1.38, -.6], [-1.38, .6], [1.38, .6]].map(([x, z]) => box(.11, TY - .1, .11, DARK, x, (TY - .1) / 2, z))));

  /* ---------- 守則關：有問題的東西 ---------- */
  const on = (n, o, x, y, z, r = 0) => { o.position.set(x, y, z); o.rotation.y = r; return add(n, o); };
  on('cup', grp(mesh(new T.CylinderGeometry(.11, .085, .3, 28), mat('#F6E4C9', { roughness: .4 }), 0, .15, 0), cyl(.118, .118, .03, ORG, 0, .31, 0), cyl(.014, .014, .3, RED, .03, .42, 0)), -1.35, TY, .1);
  { const b = grp(mesh(new T.CapsuleGeometry(.27, .26, 10, 24), BLUE, 0, .38, 0), mesh(new T.CapsuleGeometry(.17, .14, 8, 20), mat('#2F5788', { roughness: .8, clearcoat: 0 }), 0, .28, .17), tor(.09, .02, DARK, 0, .82, 0)); b.children[0].scale.z = .7; on('bag', b, -2.5, .03, 1.6, .5); }
  { const s = tool('saw'); s.rotation.set(-Math.PI / 2, 0, .35, 'YXZ'); s.scale.setScalar(1.15); s.position.set(-.35, TY + .01, .95); add('edge', s); }
  on('goggles', (() => { const g = grp(); for (const s of [-1, 1]) { const l = tor(.1, .025, DARK, s * .12, .1, 0), c = cyl(.1, .1, .02, SKY, s * .12, .1, 0); c.rotation.x = Math.PI / 2; g.add(l, c); } g.add(tube([V(-.23, .1, 0), V(-.28, .08, -.18), V(0, .06, -.34), V(.28, .08, -.18), V(.23, .1, 0)], .02, ORG)); return g; })(), .5, TY, -.15, .2);

  /* ---------- 收拾關 ---------- */
  const loose = {}; TOOLS.forEach(([k], i) => { const t = loose[k] = tool(k); t.rotation.set(-Math.PI / 2, 0, [.5, -.4, .9, .2][i], 'YXZ'); t.position.set(-1.75 + i * .68, TY + .01, [.25, .45, .15, .4][i]); root.add(t); });
  const dust = Array.from({ length: 26 }, (_, i) => { const d = mesh(new T.SphereGeometry(.06 + (i * .37 % 1) * .05, 12, 8), GRIT, -1.95 + i / 25 * 2.4, TY, .05 + (i * .618 % 1) * .55); d.scale.y = .35; d.x0 = d.position.x; root.add(d); return d; });
  const plug = add('plug', grp(box(.34, .34, .05, WHITE, 0, 0, 0), box(.3, .3, .02, mat('#E4E7EB'), 0, 0, .03))); plug.position.set(1.98, .75, -2.63); const head = plug.head = grp(box(.16, .2, .16, DARK, 0, 0, .1), tube([V(0, -.04, .16), V(0, -.1, .27), V(.02, -.36, .32), V(.14, -.44, .36), V(.36, -.32, .4)], .028, DARK), box(.03, .05, .1, STEEL, -.04, .03, 0), box(.03, .05, .1, STEEL, .04, .03, 0)); plug.add(head);

  /* 煙 */
  const N = 40, puff = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: '#7D838C', transparent: true, opacity: .6, depthWrite: false }), N), P = Array.from({ length: N }, () => ({ l: 0 })), M = new T.Matrix4(); puff.frustumCulled = false; root.add(puff); let pi = 0;
  const OPT = ['cup', 'bag', 'edge', 'goggles'];
  const m = {
    root, part, all, st, S, loose, hung, dust, plug, chuck, mach,
    show(...n) { for (const k of OPT) all[k].visible = n.includes(k); },
    tools(where) { for (const [k] of TOOLS) { loose[k].visible = where == 'table'; hung[k].visible = where != 'table'; } }, dusty(v) { dust.forEach(d => { d.visible = v; d.position.x = d.x0; }); },
    setPower(v) { S.power = v; part.power.lever.rotation.z = v ? 0 : Math.PI; part.power.lamp.material.color.set(v ? '#38C172' : '#5B626C'); part.power.lamp.material.emissiveIntensity = v ? .7 : 0; },
    press(v) { mach.stop.children[0].position.y = v ? .025 : .05; },
    rest() { m.show(); m.tools('wall'); m.dusty(false); m.setPower(true); m.press(false); S.spin = st.rpm = 0; S.smoke = false; S.shake = 0; head.position.set(0, 0, 0); P.forEach(p => { p.l = 0; }); root.position.set(0, 0, 0); },
    /* 開機很快，關機要轉一陣子才停：3.5 秒 */
    step(dt) { S.t += dt; st.rpm = S.spin ? Math.min(1, st.rpm + dt * 2) : Math.max(0, st.rpm - dt / 3.5); chuck.rotation.y += st.rpm * dt * 22; root.position.x = S.shake ? Math.sin(S.t * 31) * .035 * S.shake : 0;
      if (S.smoke && Math.random() < dt * 10) { const p = P[pi = (pi + 1) % N]; p.l = 1.6; p.p = V(2.75 + (Math.random() - .5) * .2, 2, -2.05); p.v = V((Math.random() - .5) * .2, .6, .05); }
      P.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.p.addScaledVector(p.v, dt); const a = Math.max(0, p.l / 1.6), s = .1 * (2 - a) * Math.min(1, a * 3); M.makeScale(s, s, s).setPosition(p.p); } else M.makeScale(0, 0, 0); puff.setMatrixAt(i, M); }); puff.instanceMatrix.needsUpdate = true; },
    pos: { door: () => V(-3.75, 1.3, 1.45), ext: () => V(-3.45, .6, -.3), power: () => V(-3.05, 1.5, -2.5), board: () => V(-.95, 1.75, -2.5), kit: () => V(1.12, 1.6, -2.35), clean: () => V(3.35, .6, 1.3), mach: () => V(2.7, 1.1, -1.4), table: () => V(-.75, TY, .3) }
  };
  m.rest(); return m;
}
