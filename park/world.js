// 3D 走動：分身、鏡頭、點地走路、帶我去、火箭升空。
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as Z from './zzz-model.js';
import { makePark, HALLS, label } from './park.js';
const V = Z.V;
export async function start(A) {
  const { $, say } = A, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
  $('pad').hidden = $('fly').hidden = !touch;
  await Promise.race([Promise.all([['900 60px "Big Shoulders Stencil Display"', 'ZERO CREW 0123'], ['900 60px "Noto Sans TC"', '榮譽館任務區發射台金牌第一等優勝無人機足球'], ['700 60px "Noto Sans TC"', '去挑戰小零阿Z']].map(([f, t]) => document.fonts.load(f, t))).catch(() => { }), new Promise(r => setTimeout(r, 4000))]);
  const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); let ratio = Math.min(touch ? 1.6 : 2, devicePixelRatio || 1);
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .95; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(); S.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .42;
  const sun = new T.DirectionalLight('#FFF1DC', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 }); S.add(sun, sun.target);
  const rim = new T.DirectionalLight('#9FC4FF', .7); rim.position.set(8, 6, -10); S.add(rim);
  const cam = new T.PerspectiveCamera(42, 1, .1, 260), ctl = new OrbitControls(cam, R.domElement); Object.assign(ctl, { enablePan: false, enableDamping: true, minPolarAngle: .55, maxPolarAngle: 1.6, minDistance: 5, maxDistance: 42 });
  const park = makePark(S), H = park.halls;

  /* ---------- 角色 ---------- */
  const people = [];
  const mk = (who, o, x, z, ry, extra) => { const p = { x, y: 0, z, ry, vy: 0, walk: 0, hop: -1, t0: Math.random() * 4, ...extra }; dress(p, who, o); people.push(p); return p; };
  function dress(p, who, o) { if (p.ch) S.remove(p.ch.root); p.o = { ...Z.DEFAULTS[who], lh: '', head: '', rh: '', buddy: '', ...o }; p.ch = Z.makeChar(who, p.o); p.who = who; for (const n of ['L', 'R']) p.ch['arm' + n].quaternion.copy(Z.armTarget(p.ch, p.o, n, 'rest')); S.add(p.ch.root); if (p.tag) { S.remove(p.tag); p.tag.material.map.dispose(); p.tag.material.dispose(); } if (p.nick) { p.tag = label(p.nick, p.me ? '#FFB45C' : ''); S.add(p.tag); } }
  const mine = () => ({ ...A.av(), card: false, tag: false, grade: 0, patch: '', no: 'GUEST', skill: false, match: false, help: false });
  const me = mk(A.av().who, mine(), 0, 9, Math.PI, { me: true, nick: '' });
  const other = () => A.av().who == 'a' ? 'c' : 'a', look = { card: false, tag: false, grade: 0, patch: '', no: 'ZERO', skill: false, match: false, help: false, back: 'pack', face: 'wink' };
  const pal = mk(other(), look, 5, 2, Math.atan2(-5, 7), { pal: true, nick: other() == 'c' ? '阿Z' : '小零' }); pal.home = pal.ry;
  const rebuild = hop => { dress(me, A.av().who, mine()); if (pal.who != other()) { pal.nick = other() == 'c' ? '阿Z' : '小零'; dress(pal, other(), look); } if (hop && !reduce) me.hop = 0; };
  { const h = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 3.2, 8), new T.MeshBasicMaterial()); h.visible = false; h.position.set(pal.x, 1.6, pal.z); h.userData.pal = 1; S.add(h); h.updateMatrixWorld(); park.hits.push(h); }
  const turn = (a, to, k) => { let d = (to - a.ry) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; a.ry += d * k; };
  function animate(p, t, dt) {
    const c = p.ch, o = p.o; t += p.t0; let kind = { L: 'rest', R: 'rest' }, face = p.face || o.face, y = 0, sq = 1;
    if (p.wave > 0) { p.wave -= dt; kind.R = 'up'; } if (p.thrust || p.party > 0) { kind = { L: 'up', R: 'up' }; face = 'happy'; } if (p.party > 0) { p.party -= dt; if (p.hop < 0) p.hop = 0; }
    c.flame.visible = !!p.thrust; if (p.thrust) c.flame.scale.set(1, .95 + Math.random() * .25, 1);
    if (p.hop >= 0) { p.hop += dt; const u = p.hop / .62; if (u >= 1) p.hop = -1; else { y = Math.sin(Math.PI * u) * .5; sq = 1 + Math.sin(Math.PI * 2 * u) * .06; } }
    const br = reduce ? 0 : Math.sin(t * 2.2) * .008, s = Math.sin(t * 11), m = p.walk; c.body.scale.set(1 / Math.sqrt(sq) - br, sq + br, 1 / Math.sqrt(sq) - br); c.body.position.y = Math.abs(s) * .05 * m; c.body.rotation.set(m * .1 + (p.thrust ? .08 : 0), 0, s * .045 * m);
    c.legL.rotation.x = -s * .6 * m; c.legR.rotation.x = s * .6 * m; if (p.y > .1) { c.legL.rotation.x = .18; c.legR.rotation.x = .3; }
    for (const n of ['L', 'R']) { const g = n == 'L' ? 1 : -1, e = new T.Quaternion(); if (kind[n] == 'up') e.setFromAxisAngle(V(0, 0, 1), Math.sin(t * 7) * .2); else if (m > .05) e.setFromAxisAngle(V(1, 0, 0), g * s * .5 * m); c['arm' + n].quaternion.slerp(e.multiply(Z.armTarget(c, o, n, kind[n])), 1 - Math.exp(-dt * 11)); } Z.holdTool(c);
    if (face == 'normal' && t % 3.7 < .13) face = 'blink'; if (c.face != face) c.setFace(face);
    c.root.position.set(p.x, p.y + y, p.z); c.root.rotation.y = p.ry; if (p.tag) p.tag.position.set(p.x, p.y + y + 3.75, p.z);
    if (c.buddy) { const b = c.buddy; b.position.set((p.who == 'a' ? -1.45 : 1.6) + Math.sin(t * .9) * .12, 2.35 + Math.sin(t * 1.7) * .16, .1 + Math.cos(t * .9) * .25); b.rotation.set(0, Math.sin(t * .7) * .4, -.12 + Math.sin(t * 1.3) * .1); }
  }
  /* 巡邏的小火箭：點牠會翻筋斗 */
  const pat = Z.itemOnly('buddy', 'rocket'); pat.scale.setScalar(2.1); S.add(pat); const ph = new T.Mesh(new T.SphereGeometry(1.5, 8, 6), new T.MeshBasicMaterial()); ph.visible = false; ph.userData.rocket = 1; S.add(ph); park.hits.push(ph); let loopT = -1, patA = 1;

  /* ---------- 輸入 ---------- */
  const keys = {}, map = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', KeyW: 'w', KeyS: 's', KeyA: 'a', KeyD: 'd', Space: 'up' }; let pad = [0, 0], fly = false, goal = null, near = null, drag = false;
  const typing = e => e.target.closest?.('input,select,textarea,#panel,button,a');
  addEventListener('keydown', e => { const k = map[e.code]; if (A.full() || typing(e) && (e.code == 'Space' || e.target.closest('input,#panel'))) return; if (k) { keys[k] = true; goal = null; e.preventDefault(); } if ((e.code == 'KeyE' || e.code == 'Enter') && near && !typing(e)) $('enter').click(); });
  addEventListener('keyup', e => { const k = map[e.code]; if (k) keys[k] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; fly = false; pad = [0, 0]; });
  const Pd = $('pad'), knob = Pd.firstElementChild, mv = e => { const r = Pd.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } pad = [x, y]; goal = null; knob.style.transform = `translate(${x * 34}px,${-y * 34}px)`; };
  Pd.onpointerdown = e => { Pd.setPointerCapture(e.pointerId); mv(e); }; Pd.onpointermove = e => { if (Pd.hasPointerCapture(e.pointerId)) mv(e); }; Pd.onpointerup = Pd.onpointercancel = () => { pad = [0, 0]; knob.style.transform = ''; };
  const F = $('fly'); F.onpointerdown = e => { F.setPointerCapture(e.pointerId); fly = true; }; F.onpointerup = F.onpointercancel = () => fly = false; F.oncontextmenu = e => e.preventDefault();
  const el = R.domElement, ray = new T.Raycaster(); let dn = null;
  el.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; drag = true; document.activeElement?.blur?.(); }); addEventListener('pointerup', () => drag = false); addEventListener('pointercancel', () => { drag = false; dn = null; });
  el.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 7) return; dn = null; const r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const vis = park.hits.map(h => { h.visible = true; const x = ray.intersectObject(h, false)[0]; h.visible = false; return x; }).filter(Boolean), fl = ray.intersectObject(park.floor, false)[0]; const x = [...vis, fl].filter(Boolean).sort((a, b) => a.distance - b.distance)[0]; if (!x) return; const u = x.object.userData;
    if (u.rocket) { loopT = 0; say('小火箭翻了一圈！'); } else if (u.pal) { pal.wave = 2.5; pal.hop = 0; say(`我是${pal.nick}，歡迎來到中正 Zero 空間！`); } else if (u.hall) go(u.hall); else { goal = { x: x.point.x, z: x.point.z }; mark.position.set(goal.x, .04, goal.z); mark.material.opacity = .9; } });
  const mark = new T.Mesh(new T.RingGeometry(.35, .5, 32), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false })); mark.rotation.x = -Math.PI / 2; S.add(mark);
  function go(id, noPanel) { const h = H[id]; goal = { x: h.front[0], z: h.front[1], hall: h, noPanel, stuck: 0 }; say(`往${h.name}走，${h.tip}。`); }
  $('go').innerHTML = HALLS.map(h => `<button class="btn" data-h="${h.id}">${h.name}</button>`).join('');
  $('go').onclick = e => { const h = e.target.dataset.h; if (h) { e.target.blur(); go(h); } };

  $('enter').onclick = () => near && A.show(near.tab, false);

  /* ---------- 每一步 ---------- */
  let clock = 0, shot = null, viewed = null; const f = V(0, 0, 0), off = V(0, 0, 0), aim = V(0, 2.9, 0), lead = V(0, 2.9, 0), UP = V(0, 1, 0);
  function step(dt) {
    clock += dt; const ox = me.x, oy = me.y, oz = me.z; cam.getWorldDirection(f); f.y = 0; f.normalize();
    let ix = pad[0] + (keys.d ? 1 : 0) - (keys.a ? 1 : 0), iy = pad[1] + (keys.w ? 1 : 0) - (keys.s ? 1 : 0), dx = f.x * iy - f.z * ix, dz = f.z * iy + f.x * ix, sp = 6.5;
    if (shot) dx = dz = 0; else if (goal) { dx = goal.x - me.x; dz = goal.z - me.z; const d = Math.hypot(dx, dz); sp = 9; if (d < .25) { const g = goal; goal = null; dx = dz = 0; if (g.hall) { g.face = 1; faceTo = g.hall.ry + Math.PI; if (!g.noPanel) A.show(g.hall.tab, false); } } }
    /* 換裝時轉向廣場，鏡頭才不會跑進展館裡 */
    const av = A.open() == 'avatar'; if (av != dressing) { dressing = av; viewed = null; faceTo = av ? Math.atan2(-me.x, -me.z) : near ? near.ry + Math.PI : null; if (av) goal = null; }
    const m = Math.min(1, Math.hypot(dx, dz) * (goal ? 2 : 1)); if (m > .05) { faceTo = null; const h = Math.hypot(dx, dz); me.x += dx / h * sp * m * dt; me.z += dz / h * sp * m * dt; turn(me, Math.atan2(dx, dz), 1 - Math.exp(-dt * 11)); } else if (faceTo != null) turn(me, faceTo, 1 - Math.exp(-dt * 6));
    park.wall(me, .85); for (const p of people) if (p != me) { const ax = me.x - p.x, az = me.z - p.z, d = Math.hypot(ax, az) || .01; if (d < 2.1) { me.x = p.x + ax / d * 2.1; me.z = p.z + az / d * 2.1; } if (d < 5.5 && p.y == 0) { turn(p, Math.atan2(ax, az), dt * 5); if (!p.met) { p.met = 1; p.wave = 2.4; } } else { turn(p, p.home, dt * 2); if (d > 9) p.met = 0; } }
    if (goal) { if (Math.hypot(me.x - ox, me.z - oz) < sp * dt * .3) { if ((goal.stuck = (goal.stuck || 0) + dt) > .7) { if (goal.hall) { me.x = goal.x; me.z = goal.z; } else goal = null; } } else goal.stuck = 0; }
    const up = !shot && (fly || keys.up); me.thrust = up ? 1 : 0; me.vy = Math.max(-9, Math.min(5, me.vy + (up ? 13 : -13) * dt)); me.y += me.vy * dt; if (me.y > 10) { me.y = 10; me.vy = 0; } if (me.y <= 0) { me.y = 0; me.vy = 0; } me.walk += ((me.y < .02 ? m : 0) - me.walk) * Math.min(1, dt * 12);
    for (const p of people) animate(p, clock, dt);
    /* 鏡頭：跟著走，走路時慢慢轉到背後；換裝時轉到正面 */
    if (!shot) { off.set(me.x - ox, me.y - oy, me.z - oz); cam.position.add(off); off.copy(cam.position).sub(ctl.target); const hv = faceTo != null && near && A.open() != 'avatar', tall = near?.id == 'launch'; aim.set(hv ? Math.sin(faceTo) * 3 : 0, A.open() == 'avatar' ? 1.9 : hv ? (tall ? 6 : 3.5) : 2.9, hv ? Math.cos(faceTo) * 3 : 0); lead.lerp(aim, 1 - Math.exp(-dt * 3.5)); ctl.target.set(me.x, me.y, me.z).add(lead); if (hv && !drag && viewed != near) { const L = (tall ? 25 : 16) * (cam.aspect < .8 ? (tall ? 1.65 : 1.85) : 1), n = off.length(); off.setLength(n + (L - n) * Math.min(1, dt * 3)); off.y += (L * .1 - off.y) * Math.min(1, dt * 3); if (Math.abs(L - n) < .2) viewed = near; } if (!hv) viewed = null; let want = null, k = 0; if (A.open() == 'avatar') { want = me.ry + .25; k = 3; const L = off.length(); off.setLength(L + ((cam.aspect < .8 ? 17 : 9) - L) * Math.min(1, dt * 3)); const el = Math.atan2(off.y, Math.hypot(off.x, off.z)); if (el > .2) off.y -= off.length() * (el - .2) * Math.min(1, dt * 3); } else if (faceTo != null) { want = me.ry + Math.PI; k = 2.2; } else if (m > .05 && !drag) { want = me.ry + Math.PI; k = goal ? 2 : .9; }
      if (want != null && !drag) { let d = (want - Math.atan2(off.x, off.z)) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; if (k > 1 || Math.abs(d) < 2.5) off.applyAxisAngle(UP, d * Math.min(1, dt * k)); } cam.position.copy(ctl.target).add(off); if (cam.position.y < .5) cam.position.y = .5; }
    sun.position.set(me.x * .6 - 12, 26, me.z * .6 + 18); sun.target.position.set(me.x * .6, 0, me.z * .6);
    /* 靠近展館 */
    const n = HALLS.find(h => Math.hypot(me.x - h.front[0], me.z - h.front[1]) < 3.6) || null; if (n != near) { near = n; document.querySelectorAll('#go button').forEach(b => b.ariaCurrent = b.dataset.h == n?.id); } $('enter').hidden = !near || !!A.open() || !!shot; if (near) { const t = '看' + near.name + (touch ? '' : '（E）'); if ($('enter').textContent != t) $('enter').textContent = t; }
    /* 發射台火箭 */
    const L = H.launch; if (shot) shotStep(dt, L); else L.y += (L.to - L.y) * Math.min(1, dt * 1.6); L.light(); const hov = L.y > .1; L.rocket.position.y = L.y + (hov && !reduce ? Math.sin(clock * 1.4) * .12 : 0); L.flame.visible = hov || shot?.n >= 3; if (L.flame.visible) L.flame.scale.set(1.5, (shot && !shot.done ? 2.4 : 1.2) + Math.random() * .3, 1.5);
    /* 小火箭 */
    if (!reduce || loopT >= 0) patA += dt * .22; let py = 7.2 + Math.sin(clock * .8) * .7, tilt = 0; if (loopT >= 0) { loopT += dt; const u = loopT / 1.3; if (u >= 1) loopT = -1; else { tilt = u * Math.PI * 2; py += (1 - Math.cos(tilt)) * 1.5; } } pat.position.set(Math.sin(patA) * 13, py, Math.cos(patA) * 13); pat.rotation.set(0, patA + Math.PI / 2, 0); pat.rotateX(1.05 + tilt); ph.position.copy(pat.position); ph.updateMatrixWorld();
    mark.material.opacity = Math.max(0, mark.material.opacity - dt * .9); ctl.update();
  }
  let faceTo = null, dressing = false;
  /* 看火箭升空：3・2・1・0 */
  function launch() { const L = H.launch; goal = null; faceTo = null; me.x = L.front[0]; me.z = L.front[1]; me.y = 0; me.ry = L.ry + Math.PI; L.y = -.4; const c = L.group.localToWorld(V(cam.aspect < .8 ? -2 : -4, 4, cam.aspect < .8 ? 34 : 22)); shot = { t: 0, n: -1 }; ctl.enabled = false; cam.position.copy(c); ctl.target.copy(L.group.localToWorld(V(-.6, 6.5, 0))); ctl.maxDistance = 60; say(''); }
  function shotStep(dt, L) { shot.t += dt; const i = Math.floor(shot.t / .7); if (i != shot.n && i < 4) { shot.n = i; $('num').textContent = 3 - i; $('num').classList.remove('hit'); void $('num').offsetWidth; $('num').classList.add('hit'); } const u = Math.max(0, Math.min(1, (shot.t - 2.8) / 2.6)); L.y = -.4 + 8.4 * (u * u * (3 - 2 * u)); if (u == 1 && !shot.done) { shot.done = 1; me.party = 2.2; say('T-0，出發！把平面的夢想，長成立體的作品。'); } if (shot.t > 7.6) { shot = null; ctl.enabled = true; ctl.maxDistance = 42; home(); } }
  function home() { const back = V(-Math.sin(me.ry), 0, -Math.cos(me.ry)), d = cam.aspect < .8 ? 16 : 13; lead.set(0, 2.9, 0); ctl.target.set(me.x, 2.9, me.z); cam.position.set(me.x + back.x * d, 2.9 + d * .17, me.z + back.z * d); ctl.update(); }

  /* ---------- 縮圖 ---------- */
  const TS = new T.Scene(), tc = new T.PerspectiveCamera(20, 1, .1, 60), cache = {}; TS.environment = S.environment; TS.environmentIntensity = .7; { const l = new T.DirectionalLight('#fff3e2', 2); l.position.set(-3, 6, 5); TS.add(l); } TS.background = new T.Color('#E6E9EE');
  function thumb(cv) { const id = cv.dataset.item; if (!cache[id]) { const c = cache[id] = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const [k, v] = id.split(':'), o = Z.itemOnly(k, v), d = { head: V(-.5, .35, 1), rh: V(-.35, .2, 1), back: v == 'cape' ? V(.5, .2, -1) : V(-.6, .3, -1), buddy: V(-.4, .15, 1) }[k]; TS.add(o); o.updateMatrixWorld(true); const s = new T.Box3().setFromObject(o).getBoundingSphere(new T.Sphere()); tc.aspect = c.width / c.height; tc.updateProjectionMatrix(); tc.position.copy(s.center).addScaledVector(d.normalize(), s.radius * .95 / Math.sin(tc.fov * Math.PI / 360)); tc.lookAt(s.center); R.setPixelRatio(1); R.setSize(c.width, c.height, false); R.render(TS, tc); c.getContext('2d').drawImage(el, 0, 0); TS.remove(o); layout(); } cv.getContext('2d').drawImage(cache[id], 0, 0); }

  /* ---------- 版面：面板打開時，把畫面中心移到看得見的地方 ---------- */
  function layout() { const w = innerWidth, h = innerHeight; R.setPixelRatio(ratio); R.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 50 : 42; const p = $('panel').getBoundingClientRect(); if (A.open() && !A.full()) { if (w > 820) cam.setViewOffset(w, h, p.width / 2, 0, w, h); else cam.setViewOffset(w, h, 0, p.height / 2 - 45, w, h); } else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
  addEventListener('resize', layout); $('stage').prepend(el); layout(); home();
  let lastT = 0, slow = 0, cnt = 0; const draw = () => R.render(S, cam);
  const loop = t => { const raw = (t - lastT) / 1000 || 0, dt = Math.min(.05, raw); lastT = t; if (A.full()) return; step(dt); draw(); if (raw < .5) { slow += raw; if (++cnt == 60) { if (slow / 60 > .034) { if (ratio > 1) { ratio = Math.max(1, ratio * .7); layout(); } else if (R.shadowMap.enabled) { R.shadowMap.enabled = false; S.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); } else if (ratio > .7) { ratio = .7; layout(); } } slow = cnt = 0; } } };
  const showAll = () => park.show();
  if (!window.PARK_TEST) R.setAnimationLoop(loop);
  say(touch ? '搖桿走路，或直接點地面和展館。拖曳可以轉視角。' : '方向鍵或 WASD 走路，空白鍵噴射。也可以直接點地面和展館，拖曳轉視角。', 9000);
  return { rebuild, layout, launch, thumb, show: showAll, step, draw, go, me, people, R, S, cam, ctl, park, home };
}
