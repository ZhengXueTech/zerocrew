// 「走進空間」：小小的 3D 場地，試走、試飛。之後的元宇宙可以從這裡長大。
import * as T from 'three';
import * as Z from './zzz-model.js';
export function makeWorld({ S, cam, ctl, act, chars, $, sun, done }) {
  const V = Z.V, W = { on: false }, g = new T.Group(); g.visible = false; let ready = false;
  const RAD = 17, blocks = [], poles = [], rings = [], keys = {}; let lead = 'a', got = 0, fly = false, pad = [0, 0], fog = new T.Fog('#D7DCE3', 24, 60), bg = new T.Color('#D7DCE3');
  const floorTex = () => { const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d'), k = 2048 / (RAD * 2); x.fillStyle = '#E6EBF2'; x.fillRect(0, 0, 2048, 2048); x.strokeStyle = '#C3C9D1'; for (let i = 0; i <= RAD * 2; i++) { x.lineWidth = i % 5 == 2 ? 4 : 1.5; x.beginPath(); x.moveTo(i * k, 0); x.lineTo(i * k, 2048); x.moveTo(0, i * k); x.lineTo(2048, i * k); x.stroke(); }
    x.save(); x.translate(1024, 1024 + 1.5 * k); x.setLineDash([26, 18]); x.lineWidth = 7; x.strokeStyle = '#A85A12'; x.scale(1, 1); x.beginPath(); Z.Zp.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo']((a - 100) * 5.4, (b - 130) * 5.4)); x.closePath(); x.stroke(); x.restore();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  function make() {
    ready = true; S.add(g); const M = Z.mats;
    const f = new T.Mesh(new T.CircleGeometry(RAD, 96), new T.MeshStandardMaterial({ map: floorTex(), roughness: .95 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f);
    const edge = new T.Mesh(new T.CylinderGeometry(RAD, RAD - .6, .8, 96, 1, true), M.D); edge.position.y = -.41; g.add(edge);
    const lip = new T.Mesh(new T.TorusGeometry(RAD, .07, 10, 160), M.O); lip.rotation.x = Math.PI / 2; g.add(lip);
    // 年級台階：一年長一層
    [[-9.6, 1.1, 0], [-9.6, 2.2, -3.4], [-9.6, 3.3, -6.8]].forEach(([x, h, z], i) => { const b = new T.Group(), L = Math.round(h / .275); for (let j = 0; j < L; j++) { const m = new T.Mesh(new T.BoxGeometry(3.4, .24, 3.4), j == L - 1 ? M.O : j % 2 ? M.G : M.W); m.position.y = .12 + j * .275; m.castShadow = m.receiveShadow = true; b.add(m); } b.position.set(x, 0, z); g.add(b); blocks.push([x, z, 1.7, h]);
      const c = document.createElement('canvas'); c.width = 256; c.height = 128; const q = c.getContext('2d'); q.font = '900 78px "Noto Sans TC",sans-serif'; q.textAlign = 'center'; q.fillStyle = '#24282E'; q.fillText('七八九'[i] + '年級', 128, 92); const p = new T.Mesh(new T.PlaneGeometry(2, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true })); p.rotation.x = -Math.PI / 2; p.position.set(x, h + .015, z); g.add(p); });
    // 發射台上的 0Z 火箭
    const r = Z.inG('rocket', () => { Z.add(Z.se(1.15, 2.5, 1.15, 2.6, 3.6), M.W); Z.badge(Z.se(1.15, 2.5, 1.15, 2.6, 3.6).userData.se, 0, 3.8, 1.5); for (const a of [0, 1, 2, 3]) { const k = Z.inG('f' + a, () => Z.fin(.95, 1.9, 0, 2.3, 0)); k.rotation.y = a * Math.PI / 2 + Math.PI / 4; r0.push(k); } Z.cyl(.55, .8, .6, M.D, 0, 1.1, 0); }); r0.forEach(k => r.add(k)); r.position.set(9.6, -.45, -7); r.rotation.y = -.7; g.add(r); poles.push([9.6, -7, 1.6, 5.4]);
    const pd = new T.Mesh(new T.CylinderGeometry(3.4, 3.6, .35, 64), M.D); pd.position.set(9.6, .175, -7); pd.receiveShadow = true; g.add(pd); const pr = new T.Mesh(new T.TorusGeometry(3.1, .06, 10, 90), M.O); pr.rotation.x = Math.PI / 2; pr.position.set(9.6, .36, -7); g.add(pr); blocks.push([9.6, -7, 3.4, .35, 1]);
    // 大型層疊 Z
    const z = Z.layeredZ(3.4); z.position.set(0, 2.1, -12); g.add(z); const zb = new T.Mesh(new T.CylinderGeometry(3.1, 3.3, .3, 64), M.D); zb.position.set(0, .15, -11); g.add(zb); blocks.push([0, -11, 3.1, .3, 1]); poles.push([-1.4, -11.7, .8, 3.7], [0, -11.7, .8, 3.7], [1.4, -11.7, .8, 3.7]);
    // 燈環
    const core = new T.MeshBasicMaterial({ color: '#FFB24D', toneMapped: false }), halo = new T.MeshBasicMaterial({ color: '#FF9A2E', transparent: true, opacity: .22, depthWrite: false, toneMapped: false });
    [[3.5, 1.7, 4.5], [-4.5, 3.4, 6], [-9.6, 5.6, -6.8], [0, 6.2, -11.2], [9.6, 8.1, -7]].forEach(([x, y, z], i) => { const k = new T.Group(); k.add(new T.Mesh(new T.TorusGeometry(1.25, .07, 14, 70), core), new T.Mesh(new T.TorusGeometry(1.25, .17, 14, 70), halo)); k.position.set(x, y, z); k.rotation.y = i * .6; g.add(k); rings.push(k); });
  }
  const r0 = [];
  W.ground = (x, z, y) => { let h = 0; for (const [bx, bz, r, t, round] of blocks) if ((round ? Math.hypot(x - bx, z - bz) < r : Math.abs(x - bx) < r && Math.abs(z - bz) < r) && y >= t - .4) h = Math.max(h, t); return h; };
  const wall = (a, r) => { for (const [px, pz, pr, ph] of poles) { const dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz) || .01, m = pr + r; if (d < m && a.y < ph) { a.x = px + dx / d * m; a.z = pz + dz / d * m; } } for (const [bx, bz, s, t, round] of blocks) if (!round && a.y < t - .4) { const dx = a.x - bx, dz = a.z - bz, m = s + r * .7; if (Math.abs(dx) < m && Math.abs(dz) < m) { if (Math.abs(dx) > Math.abs(dz)) a.x = bx + Math.sign(dx) * m; else a.z = bz + Math.sign(dz) * m; } } const d = Math.hypot(a.x, a.z); if (d > RAD - 1) { a.x *= (RAD - 1) / d; a.z *= (RAD - 1) / d; } };
  const turn = (a, to, k) => { let d = (to - a.ry) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; a.ry += d * k; };
  function drive(a, dx, dz, up, dt) { const m = Math.min(1, Math.hypot(dx, dz)); if (m > .05) { const h = Math.hypot(dx, dz), sp = 4.6 * m * (a.y > .3 ? 1.25 : 1); a.x += dx / h * sp * dt; a.z += dz / h * sp * dt; turn(a, Math.atan2(dx, dz), 1 - Math.exp(-dt * 10)); }
    wall(a, .8); const gr = W.ground(a.x, a.z, a.y); a.thrust = up ? 1 : 0; a.vy += (up ? 11 : -12) * dt; a.vy = Math.max(-9, Math.min(4.6, a.vy)); a.y += a.vy * dt; if (a.y > 9) { a.y = 9; a.vy = 0; } if (a.y <= gr) { a.y = gr; a.vy = 0; } a.walk += ((a.y <= gr + .02 ? m : 0) - a.walk) * Math.min(1, dt * 12); }
  W.step = dt => {
    const a = act[lead], b = act[lead == 'a' ? 'c' : 'a'], f = V(0, 0, 0); cam.getWorldDirection(f); f.y = 0; f.normalize();
    const ix = pad[0] + (keys.d ? 1 : 0) - (keys.a ? 1 : 0), iy = pad[1] + (keys.w ? 1 : 0) - (keys.s ? 1 : 0), ox = a.x, oy = a.y, oz = a.z;
    drive(a, f.x * iy - f.z * ix, f.z * iy + f.x * ix, fly || keys.up, dt);
    const px = a.x - f.z * 2.7 - b.x, pz = a.z + f.x * 2.7 - b.z, e = Math.hypot(px, pz), go = e > .5 ? Math.min(1.25, e * .6) : 0; drive(b, px / (e || 1) * go, pz / (e || 1) * go, (a.y > b.y + .5 && a.y > .8), dt); if (!go) turn(b, a.ry, Math.min(1, dt * 4)); const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz);
    if (d < 2.1 && d > .01 && Math.abs(a.y - b.y) < 2.4) { b.x -= dx / d * (2.1 - d); b.z -= dz / d * (2.1 - d); }
    const m = V(a.x - ox, a.y - oy, a.z - oz); cam.position.add(m); ctl.target.add(m); if (cam.position.y < .5) cam.position.y = .5;
    sun.position.set(a.x - 3, a.y + 7, a.z + 5); sun.target.position.set(a.x, a.y, a.z);
    rings.forEach((r, i) => { if (!r.visible) return; r.rotation.y += dt * .7; if (Math.hypot(a.x - r.position.x, a.y + 1.4 - r.position.y, a.z - r.position.z) < 1.5) { r.visible = false; $('got').textContent = ++got; if (got == 5) { done(); tip('五個燈環都拿到了，小零和阿Z 出發！'); } } });
  };
  const tip = t => $('tip').textContent = t;
  W.enter = w => { if (!ready) make(); W.on = true; lead = w; got = 0; $('got').textContent = 0; rings.forEach(r => r.visible = true); const touch = matchMedia('(pointer:coarse)').matches; $('pad').hidden = $('fly').hidden = !touch; tip(touch ? '左邊搖桿走路，按住噴射往上飛，拖曳畫面轉視角。' : '方向鍵或 WASD 走路，按住空白鍵噴射，拖曳畫面轉視角。');
    g.visible = true; S.background = bg; S.fog = fog; const o = lead == 'a' ? 'c' : 'a'; Object.assign(act[lead], { x: 0, y: 0, z: 7, ry: Math.PI, vy: 0, walk: 0 }); Object.assign(act[o], { x: 2.7, y: 0, z: 7, ry: Math.PI, vy: 0, walk: 0 });
    cam.fov = 38; ctl.minDistance = 5; ctl.maxDistance = 22; ctl.target.set(0, 1.7, 7); const far = cam.aspect < .8 ? 1.35 : 1; cam.position.set(1.6 * far, 5.2 * far, 7 + 14 * far); cam.updateProjectionMatrix(); $('stage').focus?.(); document.activeElement?.blur(); };
  W.leave = () => { W.on = false; g.visible = false; S.background = S.fog = null; cam.fov = 24; cam.updateProjectionMatrix(); for (const k in keys) keys[k] = false; fly = false; pad = [0, 0]; for (const w of ['a', 'c']) { act[w].thrust = 0; act[w].party = 0; chars[w].body.rotation.x = 0; } sun.position.set(-3, 6, 5); sun.target.position.set(0, 0, 0); };
  const map = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', KeyW: 'w', KeyS: 's', KeyA: 'a', KeyD: 'd', Space: 'up' };
  addEventListener('keydown', e => { const k = map[e.code]; if (W.on && k) { keys[k] = true; e.preventDefault(); } if (W.on && e.code == 'Escape') $('exit').click(); });
  addEventListener('keyup', e => { const k = map[e.code]; if (k) keys[k] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; fly = false; });
  const P = $('pad'), knob = P.firstElementChild, mv = e => { const r = P.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } pad = [x, y]; knob.style.transform = `translate(${x * 38}px,${-y * 38}px)`; }, off = () => { pad = [0, 0]; knob.style.transform = ''; };
  P.onpointerdown = e => { P.setPointerCapture(e.pointerId); mv(e); }; P.onpointermove = e => { if (P.hasPointerCapture(e.pointerId)) mv(e); }; P.onpointerup = P.onpointercancel = off;
  const F = $('fly'); F.onpointerdown = e => { F.setPointerCapture(e.pointerId); fly = true; }; F.onpointerup = F.onpointercancel = () => fly = false; F.oncontextmenu = e => e.preventDefault();
  return W;
}
