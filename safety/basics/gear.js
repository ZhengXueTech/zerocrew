// 防護與應變模型：護具、急救箱、滅火器、總開關，以及手套關、滅火關、受傷關要用的東西。
// 單位：1 公分 = 0.1。桌面高度是 TY；學生站在 +z 這一邊。
import * as T from 'three';
import { makeHand } from './hand.js';
import { mat, V, makeFlame } from './zzz-model.js';

export const TY = .9, FX = [.95, 1.4, 1.85, 2.3, 2.75];
const DARK = mat('#2B3037', { roughness: .55 }), GREY = mat('#7A808A'), ORG = mat('#E8922E'), STEEL = mat('#B9C0C9', { roughness: .28, metalness: .75 }), WHITE = mat('#F4F4F2', { roughness: .6 }), RED = mat('#C8322A', { roughness: .35 }), GREEN = mat('#2F9E63'), WOOD = mat('#D9AE76', { roughness: .8, clearcoat: 0 }), CARD = mat('#C79A66', { roughness: .95, clearcoat: 0 }), CLOTH = mat('#3A4049', { roughness: .9, clearcoat: 0, side: T.DoubleSide }), GLASS = mat('#CFE4EE', { roughness: .1, transparent: true, opacity: .5 }), WATER = mat('#7CC4E8', { roughness: .05, transparent: true, opacity: .65 }), GAUZE = mat('#FFFFFF', { roughness: 1, clearcoat: 0 }), GRIT = mat('#8A5A3C', { roughness: 1, clearcoat: 0 });
const SKIN = mat('#DDA77F', { roughness: .7, clearcoat: 0 }), NAIL = mat('#F3CDB4', { roughness: .4, clearcoat: .4 }), COTTON = mat('#E9DFC6', { roughness: 1, clearcoat: 0 }), HEAT = mat('#C8502E', { roughness: 1, clearcoat: 0 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z), cyl = (a, b, h, m, x, y, z) => mesh(new T.CylinderGeometry(a, b, h, 32), m, x, y, z), rod = (a, b, l, m, x, y, z) => mesh(new T.CylinderGeometry(a, b, l, 28).rotateX(Math.PI / 2), m, x, y, z);
const tor = (r, t, m, x, y, z) => mesh(new T.TorusGeometry(r, t, 12, 40), m, x, y, z), tube = (p, r, m, n = 40) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), n, r, 8), m), grp = (...k) => { const g = new T.Group(); if (k.length) g.add(...k); return g; };
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return mat('#ffffff', { map: t, roughness: .7, clearcoat: 0 }); };
const sign = (w, h, bg, fg, text, size) => canvas(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `900 ${size}px "Noto Sans TC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + size * .04); });
const slab = (w, h, d, side, top) => mesh(new T.BoxGeometry(w, h, d), [side, side, top, side, side, side]);

/* ---------- 手和手套：手的模型在 hand.js，握法和手工具教學的「放平」相同 ---------- */
const FLAT = { f: [[3, -2.6, 14, 7], [1, -2.7, 15, 8], [-2, -2.7, 15, 8], [-5, -2.1, 14, 7]], t: [22, -1.9, 0, 8, 10] };
function hand(skin, left) { const h = makeHand({ ...FLAT, arm: [.35, .2, .9] }, { left, skin, nail: NAIL, cloth: WHITE }), g = new T.Group(); if (skin != SKIN) for (let i = 1; i < 6; i++) h.children[i].visible = false; h.rotation.x = -2 * Math.PI / 180; h.position.set(0, .11, .62); g.add(h); return g; }
/* 沒有人戴的手套：把袖子換成一圈收口 */
function glove(skin, band, left) {
  const CUT = .42, g = hand(skin, left), h = g.children[0], s = left ? -1 : 1, d = V(.35 * s, .2, .9).normalize(), sk = h.children[0], geo = sk.geometry = sk.geometry.clone(), p = geo.attributes.position, ix = geo.index.array, keep = []; h.children[6].visible = false;
  const far = i => p.getX(i) * d.x + p.getY(i) * d.y + p.getZ(i) * d.z > CUT; for (let i = 0; i < ix.length; i += 3) if (!far(ix[i]) || !far(ix[i + 1]) || !far(ix[i + 2])) keep.push(ix[i], ix[i + 1], ix[i + 2]); geo.setIndex(keep);
  const c = tor(.165, .055, band), e = cyl(.16, .16, .01, DARK); c.position.copy(d).multiplyScalar(CUT + .01); c.scale.x = 1.15; c.quaternion.setFromUnitVectors(V(0, 0, 1), d); e.position.copy(d).multiplyScalar(CUT + .02); e.scale.x = 1.15; e.quaternion.setFromUnitVectors(V(0, 1, 0), d); h.add(c, e); return g;
}

export function makeGear() {
  const root = new T.Group(), part = {}, all = {}, st = { rpm: 0 }, add = (n, o) => { all[n] = o; root.add(o); return o; }, piece = (n, o) => { part[n] = o; return add(n, o); };
  const lay = (o, x, y, z, ry = 0, rx = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); return o; };

  /* 工作桌 */
  { const top = canvas(1200, 700, (g, w, h) => { g.fillStyle = '#C9CED6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B7BDC7'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); }), t = slab(6, .16, 3.4, DARK, top); t.position.y = TY - .08; const g = add('table', grp(t)); for (const x of [-2.75, 2.75]) for (const z of [-1.45, 1.45]) g.add(box(.2, TY - .16, .2, DARK, x, (TY - .16) / 2, z)); }

  /* ---------- 八樣防護用品 ---------- */
  { const g = piece('apron', new T.Group()), s = new T.Shape(); s.moveTo(-.28, .8); s.lineTo(.28, .8); s.quadraticCurveTo(.32, .3, .62, .2); s.lineTo(.6, -.8); s.quadraticCurveTo(0, -.88, -.6, -.8); s.lineTo(-.62, .2); s.quadraticCurveTo(-.32, .3, -.28, .8);
    g.add(mesh(new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 20 }), CLOTH), box(.72, .36, .03, mat('#4C535E', { roughness: .9, clearcoat: 0 }), 0, -.24, .055), box(.72, .03, .035, ORG, 0, -.06, .058), tube([V(-.24, .78, .02), V(-.2, 1.05, 0), V(0, 1.2, -.03), V(.2, 1.05, 0), V(.24, .78, .02)], .03, ORG));
    g.add(cyl(.05, .05, 2.75, STEEL, 0, -.13, -.16), cyl(.42, .46, .08, DARK, 0, -1.46, -.16), rod(.035, .035, .3, STEEL, 0, 1.2, -.05)); }
  { const g = piece('goggles', new T.Group()); for (const x of [-.27, .27]) { const f = mesh(new T.TorusGeometry(.22, .05, 12, 36), DARK, x, .24, 0), l = mesh(new T.SphereGeometry(.22, 24, 16), GLASS, x, .24, .02); f.scale.set(1.12, .86, 1.6); l.scale.set(1.12, .86, .3); g.add(f, l); } g.add(box(.12, .07, .08, DARK, 0, .28, 0), tube([V(-.5, .24, 0), V(-.62, .2, -.35), V(-.25, .15, -.75), V(.25, .15, -.75), V(.62, .2, -.35), V(.5, .24, 0)], .045, ORG)); }
  { const g = piece('mask', new T.Group()), m = mesh(new T.SphereGeometry(.42, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), GAUZE); m.scale.set(1.05, .75, .85); g.add(m); const r = tor(.42, .025, GREY); r.rotation.x = Math.PI / 2; r.scale.set(1.05, .85, 1); g.add(r, box(.3, .03, .06, STEEL, 0, .235, -.24)); g.children[2].rotation.x = -.7;
    g.add(cyl(.11, .11, .05, ORG, .0, .31, .02)); for (const s of [-1, 1]) g.add(tube([V(s * .42, .03, -.12), V(s * .72, .03, -.2), V(s * .72, .03, .2), V(s * .42, .03, .12)], .018, WHITE)); }
  { const g = piece('muffs', new T.Group()); g.add(tube(Array.from({ length: 21 }, (_, i) => { const a = Math.PI * i / 20; return V(Math.cos(a) * .5, .42 + Math.sin(a) * .56, 0); }), .05, DARK)); for (const s of [-1, 1]) { const c = cyl(.25, .25, .16, ORG, s * .52, .3, 0), p = tor(.18, .07, DARK, s * .4, .3, 0); c.rotation.z = Math.PI / 2; p.rotation.y = Math.PI / 2; c.scale.x = p.scale.y = 1.15; g.add(c, p); } }
  { const g = piece('gloves', new T.Group()), a = glove(HEAT, DARK), b = glove(HEAT, DARK, true); a.scale.setScalar(1.06); b.scale.setScalar(1.06); lay(a, .4, 0, .1, -.12); lay(b, -.4, 0, .1, .12); g.add(a, b); }
  { const g = piece('kit', new T.Group()); g.add(box(1.3, .75, .62, WHITE, 0, .375, 0), box(1.32, .04, .64, GREY, 0, .5, 0), box(.4, .06, .08, DARK, 0, .84, 0), box(.06, .12, .08, DARK, -.18, .79, 0), box(.06, .12, .08, DARK, .18, .79, 0), box(.36, .11, .02, GREEN, 0, .28, .315), box(.11, .36, .02, GREEN, 0, .28, .316)); }
  /* 滅火器：原點在瓶底。瓶身約 45 公分高，這裡縮小一點 */
  const ext = piece('ext', new T.Group()); { const pts = [[0, 0], [.32, 0], [.34, .04], [.34, 1.05], [.3, 1.2], [.16, 1.32], [.1, 1.34], [.1, 1.42], [0, 1.42]].map(p => new T.Vector2(...p)); ext.add(mesh(new T.LatheGeometry(pts, 48), RED));
    const lab = mesh(new T.CylinderGeometry(.345, .345, .5, 32, 1, true, -.75, 1.5), sign(640, 512, '#F4F4F2', '#B3261E', '滅火器', 170), 0, .62, 0); ext.add(lab, cyl(.12, .12, .16, STEEL, 0, 1.48, 0)); const up = box(.12, .05, .62, DARK, 0, 1.68, .2), lo = box(.12, .05, .6, DARK, 0, 1.54, .2); up.rotation.x = -.16; ext.up = up; ext.add(up, lo);
    const pin = ext.pin = grp(rod(.018, .018, .34, STEEL), tor(.09, .02, ORG, 0, 0, .24)); pin.rotation.y = Math.PI / 2; pin.position.set(0, 1.61, .1); ext.add(pin); const gauge = grp(cyl(.1, .1, .05, STEEL, 0, 0, 0), cyl(.085, .085, .052, mat('#4DB76E'), 0, .002, 0)); gauge.rotation.x = Math.PI / 2; gauge.position.set(.13, 1.46, .1); gauge.add(box(.012, .056, .08, DARK, 0, .004, -.02)); ext.add(gauge);
    ext.hose = tube([V(-.1, 1.46, 0), V(-.4, 1.42, .05), V(-.5, 1, .08), V(-.42, .5, .1)], .045, DARK); ext.tip = cyl(.05, .08, .3, DARK, -.42, .36, .1); ext.add(ext.hose, ext.tip); }
  /* 電源總開關 */
  const power = piece('power', new T.Group()); { power.add(box(.95, 1.2, .3, GREY, 0, .75, 0), box(.8, .22, .02, sign(640, 176, '#24282E', '#ffffff', '總開關', 120), 0, 1.18, .16), box(.5, .15, .5, DARK, 0, .075, 0)); const lev = power.lever = grp(box(.16, .34, .12, RED, 0, .17, 0)); lev.position.set(-.18, .72, .2); power.add(box(.24, .62, .04, DARK, -.18, .72, .16), lev); power.lamp = mesh(new T.SphereGeometry(.09, 20, 14), mat('#38C172', { emissive: '#38C172', emissiveIntensity: .7 }), .22, .85, .16); power.add(power.lamp); }
  const setPower = on => { power.lever.rotation.z = on ? 0 : Math.PI; power.lamp.material.color.set(on ? '#38C172' : '#5B626C'); power.lamp.material.emissiveIntensity = on ? .7 : 0; };

  /* ---------- 手 ---------- */
  const right = add('right', new T.Group()), kinds = { bare: hand(SKIN), work: hand(COTTON), heat: hand(HEAT) }; kinds.heat.scale.setScalar(1.08); kinds.work.scale.setScalar(1.04); right.add(...Object.values(kinds)); const wearHand = k => { for (const n in kinds) kinds[n].visible = n == k; };
  const loose = add('loose', glove(COTTON, RED)); loose.scale.setScalar(.8);
  const left = add('left', hand(SKIN, true)), cut = add('cut', mesh(new T.SphereGeometry(.05, 16, 12), RED)), gauze = add('gauze', grp(box(.34, .1, .3, GAUZE), box(.37, .03, .1, mat('#EDE6D6', { roughness: 1, clearcoat: 0 }), 0, .05, 0))), wrap = add('wrap', grp(mesh(new T.SphereGeometry(.5, 32, 18), GAUZE))); wrap.children[0].scale.set(.95, .32, 1.1); const sore = add('sore', mesh(new T.SphereGeometry(.13, 24, 14), mat('#E0523C', { roughness: .7, clearcoat: 0 }))); sore.scale.set(1, .3, 1.2);

  /* ---------- 手套關的四件工作 ---------- */
  const drill = add('drill', new T.Group()), chuck = drill.chuck = grp(cyl(.17, .12, .36, STEEL, 0, 0, 0), cyl(.035, .035, .62, DARK, 0, -.45, 0)); { drill.add(box(1.6, .1, 1.5, DARK, 0, .05, 0), cyl(.1, .1, 2.3, DARK, 0, 1.15, -.55), mesh(new T.CapsuleGeometry(.34, .75, 10, 24).rotateX(Math.PI / 2), mat('#2F8F92'), 0, 2.05, -.1), chuck, slab(1.9, .16, .7, WOOD, WOOD), box(.16, .14, .5, ORG, -.72, .33, .12), box(.16, .14, .5, ORG, .72, .33, .12)); chuck.position.set(0, 1.55, .12); drill.children[4].position.set(0, .18, .12); for (const q of [-.12, 0, .12]) { const b = box(.03, .3, .03, GREY, Math.cos(q * 26) * .15, 0, Math.sin(q * 26) * .15); chuck.add(b); } }
  const hot = add('hot', new T.Group()), soft = mat('#F2A04A', { transparent: true, opacity: .72, roughness: .1 }), glow = mat('#FF5A2E', { emissive: '#FF4A1E', emissiveIntensity: .9 }); { hot.add(box(3, .1, .5, DARK, -.2, .05, -.35), box(2.8, .03, .06, glow, -.2, .11, -.35)); const a = box(1.6, .05, 1.3, soft, .1, .2, .35), b = box(1.6, .05, .7, soft, .1, .48, -.52); b.rotation.x = .95; hot.add(a, b); }
  const sheet = add('sheet', new T.Group()); { const pts = [[-1.1, -.6], [1.1, -.6]]; for (let i = 0; i <= 11; i++) pts.push([1.1 - i * .2, i % 2 ? .68 : .56]); const s = new T.Shape(pts.map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, { depth: .025, bevelEnabled: false }); g.rotateX(-Math.PI / 2); sheet.add(mesh(g, STEEL, 0, .03, 0)); }
  const sander = add('sander', new T.Group()), disc = sander.disc = grp(); { const f = mesh(new T.CylinderGeometry(.72, .72, .05, 48).rotateX(Math.PI / 2), GRIT); disc.add(f, box(.1, .5, .012, mat('#6E452C', { roughness: 1, clearcoat: 0 }), 0, .4, .03), box(.1, .5, .012, mat('#6E452C', { roughness: 1, clearcoat: 0 }), 0, -.4, .03)); disc.position.set(-.6, .95, -.5); sander.add(disc, box(1.5, .5, .9, GREY, -.6, .25, -.95), mesh(new T.CapsuleGeometry(.34, .6, 10, 24).rotateX(Math.PI / 2), GREY, -.6, .95, -1.05), box(1.9, .08, .75, DARK, -.45, .62, 0), box(.12, .6, .5, DARK, -1.15, .3, .1), box(.12, .6, .5, DARK, .2, .3, .1)); const w = sander.wood = slab(2, .14, .42, WOOD, WOOD); w.position.set(.1, .73, -.2); sander.add(w); }
  const block = add('block', new T.Group()); block.add(slab(2, .16, .8, WOOD, WOOD), box(.7, .18, .42, ORG, .2, .2, 0), box(.72, .03, .44, GRIT, .2, .1, 0));
  const solder = add('solder', new T.Group()); { const i = grp(rod(.05, .008, .22, GREY, 0, 0, .11), rod(.06, .06, .62, STEEL, 0, 0, .52), rod(.13, .115, 1.2, ORG, 0, 0, 1.48), rod(.17, .13, .08, DARK, 0, 0, .86)); i.position.set(.1, .24, -.2); i.rotation.set(-.35, .7, 0, 'YXZ'); solder.add(box(1.5, .05, 1, GREEN, 0, .17, -.2), box(.2, .16, .5, DARK, -.6, .08, -.2), box(.2, .16, .5, DARK, .6, .08, -.2), i); for (let k = 0; k < 6; k++) solder.add(cyl(.05, .05, .03, STEEL, -.5 + k * .2, .205, .1)); }
  const cord = add('cord', grp(tube([V(-1.4, .05, -.3), V(-.6, .05, .25), V(.2, .05, -.1), V(1.2, .05, .3)], .05, DARK), mesh(new T.TorusGeometry(.05, .04, 8, 18), mat('#E8A03A', { metalness: .7 }), .2, .06, -.1)));

  /* 水龍頭和水盆 */
  const tap = add('tap', new T.Group()), water = cyl(.07, .09, .95, WATER, 0, .75, .1), pool = cyl(.84, .7, .04, WATER, 0, .3, 0); tap.add(mesh(new T.LatheGeometry([[0, .06], [.5, .06], [.82, .3], [.9, .42], [.96, .42], [.88, .26], [.55, 0], [0, 0]].map(p => new T.Vector2(...p)), 48), mat('#EEF1F4', { side: T.DoubleSide, roughness: .25 })), tube([V(0, 0, -1.02), V(0, 1.1, -1.02), V(0, 1.5, -.7), V(0, 1.45, -.1), V(0, 1.22, .1)], .085, STEEL), cyl(.13, .13, .1, ORG, 0, 1.68, -.75), box(.5, .06, .12, ORG, 0, 1.76, -.75), water, pool);

  /* ---------- 起火 ---------- */
  const door = add('door', grp(box(.14, 3, .2, GREY, -.75, 1.5, 0), box(.14, 3, .2, GREY, .75, 1.5, 0), box(1.64, .14, .2, GREY, 0, 3, 0), box(1.36, 2.9, .02, mat('#D7F0E1', { roughness: .9, clearcoat: 0 }), 0, 1.47, -.05), box(1.2, .42, .06, sign(600, 210, '#1F8A53', '#ffffff', '出口', 150), 0, 3.32, 0)));
  const leaf = door.leaf = grp(box(1.34, 2.86, .08, WOOD, .67, 1.47, 0), mesh(new T.SphereGeometry(.07, 16, 12), STEEL, 1.2, 1.4, .08)); leaf.position.set(-.67, 0, .02); door.add(leaf);
  const pile = add('pile', new T.Group()); for (const [x, y, z, w, h, d, r] of [[1.2, .2, -.1, .8, .4, .6, .2], [2.3, .25, -.15, .9, .5, .6, -.25], [1.8, .1, .3, .6, .2, .4, .5]]) { const b = box(w, h, d, CARD, x, y, z); b.rotation.y = r; pile.add(b); } for (let i = 0; i < 16; i++) { const p = box(.3, .012, .22, i % 3 ? WHITE : CARD, .7 + (i * .618 % 1) * 2.3, .02 + i * .006, -.3 + (i * .377 % 1) * .95); p.rotation.set(.1 * (i % 3 - 1), i * 1.7, 0); pile.add(p); }
  const flames = FX.map((x, i) => { const f = makeFlame(); f.rotation.z = Math.PI; f.position.set(x, .1, .42 + (i % 2) * .16); f.hp = 1; f.traverse(m => { m.castShadow = false; }); return f; }), fire = add('fire', grp(...flames)); const lamp = new T.PointLight('#FF8A2E', 0, 7); lamp.position.set(1.85, 1.1, 1.1); fire.add(lamp);
  const nozzle = add('nozzle', grp(rod(.05, .05, .3, DARK, 0, 0, .1), rod(.1, .05, .22, DARK, 0, 0, .36))), line = add('line', mesh(new T.BufferGeometry(), DARK)); let lk = '';
  const hose = (a, b) => { const k = [...a.toArray(), ...b.toArray()].map(x => x.toFixed(2)).join(); if (k == lk) return; lk = k; line.geometry.dispose(); line.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([a, V(a.x - .25, a.y - .05, a.z + .25), V((a.x + b.x) / 2 - .1, Math.min(a.y, b.y) - .35, (a.z + b.z) / 2 + .3), b]), 36, .045, 8); };

  /* 粉末、煙、木屑共用的小顆粒 */
  const N = 220, puff = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7, depthWrite: false }), N), P = Array.from({ length: N }, () => ({ l: 0 })), M = new T.Matrix4(), col = new T.Color(); puff.frustumCulled = false; root.add(puff); let pi = 0; for (let i = 0; i < N; i++) puff.setColorAt(i, col.set('#ffffff'));
  const spit = (p, v, life, size, color, grow = 1.5) => { const i = pi = (pi + 1) % N; Object.assign(P[i], { l: life, t: life, p: p.clone(), v: v.clone(), s: size, g: grow }); puff.setColorAt(i, col.set(color)); puff.instanceColor.needsUpdate = true; };
  const rnd = k => (Math.random() - .5) * k;

  const S = { spin: 0, big: 1, wind: 0, smoke: null, dust: null, t: 0 };
  const m = {
    root, part, st, S, all, right, left, loose, ext, power, setPower, wearHand, lay, chuck, disc, tap, water, pool, flames, pile, nozzle, hose, door, spit, cut, gauze, wrap, sore, sander,
    show(...n) { for (const k in all) all[k].visible = n.includes(k); },
    pullPin(k) { ext.pin.position.x = -k * .7; ext.pin.visible = k < 1; }, squeeze(on) { ext.up.rotation.x = on ? .06 : -.16; }, hoseOut(on) { ext.hose.visible = ext.tip.visible = !on; },
    rest() { P.forEach(q => { q.l = 0; }); S.spin = 0; S.smoke = S.dust = null; S.wind = 0; S.big = 1; st.rpm = 0; m.show('table', ...Object.keys(part)); setPower(true); m.pullPin(0); m.squeeze(false); m.hoseOut(false); ext.scale.setScalar(1); lk = '';
      lay(all.apron, -3.6, 1.5, .2, .35); lay(all.goggles, -2.2, TY, .75, .2); lay(all.mask, -.85, TY, .85, .1); lay(all.muffs, .45, TY, .75, -.15); lay(all.gloves, 1.95, TY, .75, 0); all.gloves.scale.setScalar(.72); lay(all.kit, -1.5, TY, -.85, .12); lay(power, 1.3, TY, -.95, -.1); lay(ext, 3.75, 0, .3, -.3); flames.forEach(f => { f.hp = 1; }); },
    step(dt) {
      S.t += dt; const w = S.spin * dt * 16; chuck.rotation.y += w; disc.rotation.z += w; st.rpm += ((S.spin ? 1 : 0) - st.rpm) * Math.min(1, dt * 6);
      if (S.smoke && Math.random() < dt * 9) spit(S.smoke.clone().add(V(rnd(.1), 0, rnd(.1))), V(rnd(.15) + S.wind, S.wind ? .25 : .55, rnd(.1)), 1.5, .05, '#8A93A0');
      if (S.dust && Math.random() < dt * 40) spit(S.dust.clone().add(V(rnd(.5), 0, rnd(.3))), V(rnd(.8), .3 + Math.random() * .5, rnd(.6) + .3), .9, .022, '#C89B62', .6);
      let heat = 0; flames.forEach((f, i) => { const k = f.hp * S.big; heat += k; f.visible = f.hp > .04; f.scale.set(.75 * Math.sqrt(k) + .1, Math.max(.05, k * (1 + Math.sin(S.t * (11 + i) + i * 2) * .12 + Math.sin(S.t * 23 + i) * .06)), .75 * Math.sqrt(k) + .1); }); lamp.intensity = fire.visible ? heat * 3 : 0;
      if (fire.visible && Math.random() < dt * heat * 2) spit(V(FX[Math.random() * 5 | 0], .9 * S.big, 0), V(rnd(.3), 1, 0), 1.6, .09, '#7D838C', 1.8);
      P.forEach((q, i) => { if (q.l > 0) { q.l -= dt; q.p.addScaledVector(q.v, dt); const a = Math.max(0, q.l / q.t), s = q.s * (1 + (1 - a) * q.g) * Math.min(1, a * 3); M.makeScale(s, s, s).setPosition(q.p); } else M.makeScale(0, 0, 0); puff.setMatrixAt(i, M); }); puff.instanceMatrix.needsUpdate = true;
    },
    pos: { apron: () => V(-3.6, 1.6, .2), goggles: () => V(-2.2, TY + .2, .65), mask: () => V(-.85, TY + .15, .85), muffs: () => V(.45, TY + .5, .75), gloves: () => V(1.95, TY + .1, .8), kit: () => V(-1.5, TY + .4, -.85), power: () => V(1.3, TY + .75, -.95), ext: () => V(3.75, .9, .3) }
  };
  m.rest(); return m;
}
