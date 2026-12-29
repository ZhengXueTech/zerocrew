// 3D 走動：分身、隊友、鏡頭、點地走路、帶我去、火箭升空。
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as Z from './zzz-model.js?v=20261228';
import { makePark, HALLS, label, work } from './park.js?v=20261228';
import { makePods, makeRoom, furniture, stampArt } from './cabin.js?v=20261228';
const V = Z.V;
export async function start(A) {
  const { $, D, say } = A, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
  $('pad').hidden = $('fly').hidden = !touch;
  await Promise.race([Promise.all([['900 60px "Big Shoulders Stencil Display"', 'ZERO CREW 0123'], ['900 60px "Noto Sans TC"', '榮譽館勳章牆任務區發射台空的小艙區來過隊友好厲害想學這有創意謝幫忙加油我員金牌第一等優勝無人機足球'], ['700 60px "Noto Sans TC"', '去挑戰小零阿Z老師訪客']].map(([f, t]) => document.fonts.load(f, t))).catch(() => { }), new Promise(r => setTimeout(r, 4000))]);
  const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); let ratio = Math.min(touch ? 1.6 : 2, devicePixelRatio || 1);
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .95; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(); S.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .42;
  const sun = new T.DirectionalLight('#FFF1DC', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 }); S.add(sun, sun.target);
  const rim = new T.DirectionalLight('#9FC4FF', .7); rim.position.set(8, 6, -10); S.add(rim);
  const cam = new T.PerspectiveCamera(42, 1, .1, 260), ctl = new OrbitControls(cam, R.domElement); Object.assign(ctl, { enablePan: false, enableDamping: true, minPolarAngle: .55, maxPolarAngle: 1.6, minDistance: 5, maxDistance: 42 });
  const park = makePark(S), H = park.halls, pods = makePods(park), room = makeRoom(S), SPOTS = [...HALLS, ...pods.list]; let where = null;  // where：現在在誰的小艙裡

  /* ---------- 角色 ---------- */
  const people = [], rnd = () => Math.random() * 4;
  const mk = (who, o, x, z, ry, extra) => { const p = { x, y: 0, z, ry, vy: 0, walk: 0, hop: -1, t0: rnd(), ...extra }; dress(p, who, o); people.push(p); return p; };
  function dress(p, who, o) { if (p.ch) S.remove(p.ch.root); p.o = { ...Z.DEFAULTS[who], lh: '', head: '', rh: '', buddy: '', ...o }; p.ch = Z.makeChar(who, p.o); p.who = who; for (const n of ['L', 'R']) p.ch['arm' + n].quaternion.copy(Z.armTarget(p.ch, p.o, n, 'rest')); S.add(p.ch.root); if (p.tag) { S.remove(p.tag); p.tag.material.map.dispose(); p.tag.material.dispose(); } if (p.nick) { p.tag = label(p.nick, p.me ? '#FFB45C' : ''); S.add(p.tag); } }
  const mine = () => { const a = A.av(), e = D.ME; return { ...a, card: !!e, tag: !!e, grade: e ? e.grade : 0, patch: e ? D.coh(e) : '', no: e ? e.no : 'GUEST', skill: !!e && a.skill && D.hasCat(e, 'skill'), match: false, help: false }; };
  const mateLook = m => ({ ...m.av, grade: m.grade, patch: D.coh(m), no: m.no, card: true, tag: true, skill: m.av.skill && D.hasCat(m, 'skill'), match: false, help: false });
  const me = mk(A.av().who, mine(), 0, 9, Math.PI, { me: true, nick: '' });
  // 吉祥物：一直在廣場，選自己沒選的那一隻
  const other = () => A.av().who == 'a' ? 'c' : 'a', look = { card: false, tag: false, grade: 0, patch: '', no: 'ZERO', skill: false, match: false, help: false, back: 'pack', face: 'wink' }, palN = () => other() == 'c' ? '阿Z' : '小零';
  const hit = (x, z, u) => { const h = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 3.2, 8), new T.MeshBasicMaterial()); h.visible = false; h.position.set(x, 1.6, z); Object.assign(h.userData, u); S.add(h); h.updateMatrixWorld(); park.hits.push(h); return h; };
  const pal = mk(other(), look, 5, 2, Math.atan2(-5, 7), { pal: true, nick: palN() }); pal.home = pal.ry; hit(pal.x, pal.z, { pal: 1 });
  const rebuild = hop => { me.nick = D.ME ? D.ME.nick || '我' : D.STAFF ? '老師' : '訪客'; dress(me, A.av().who, mine()); if (pal.who != other()) { pal.nick = palN(); dress(pal, other(), look); } if (hop && !reduce) me.hop = 0; }; rebuild();
  // 隊友：登入後才放進廣場，最多五位（最近有更新的）
  const YARD = [[-9, 5], [10, 6], [-5, -5], [12, -2], [-11, -6]];
  const drop = p => { S.remove(p.ch.root); if (p.tag) { S.remove(p.tag); p.tag.material.map.dispose(); p.tag.material.dispose(); } if (p.hit) { S.remove(p.hit); park.hits.splice(park.hits.indexOf(p.hit), 1); } people.splice(people.indexOf(p), 1); };
  const join = (m, x, z) => { const p = mk(m.av.who, mateLook(m), x, z, Math.atan2(-x, 9 - z), { nick: m.nick, id: m.id }); p.home = p.ry; return p; };
  function mates() { for (const p of people.filter(p => p.id)) drop(p); D.MATES.slice(0, 5).forEach((m, i) => { const [x, z] = YARD[i], p = join(m, x, z); p.hit = hit(x, z, { mate: m.id }); }); }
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
    c.root.position.set(p.x, p.y + y, p.z); c.root.rotation.y = p.ry; c.root.visible = !p.away; if (p.tag) p.tag.visible = !p.away && (!p.me || A.open() == 'avatar'); if (p.tag) p.tag.position.set(p.x, p.y + y + 3.75, p.z);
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
    const vis = park.hits.filter(h => where ? h.userData.mate == where : true).map(h => { h.visible = true; const x = ray.intersectObject(h, false)[0]; h.visible = false; return x; }).filter(Boolean), fl = ray.intersectObject(where ? room.floor : park.floor, false)[0]; const x = [...vis, fl].filter(Boolean).sort((a, b) => a.distance - b.distance)[0]; if (!x) return; const u = x.object.userData;
    if (u.pod) goPod(u.pod); else if (u.rocket) { loopT = 0; say('小火箭翻了一圈！'); } else if (u.pal) { pal.wave = 2.5; pal.hop = 0; say(`我是${pal.nick}，歡迎來到中正 Zero 空間！`); } else if (u.mate) { const p = people.find(p => p.id == u.mate); p.wave = 2.5; where ? A.show('cabin', false) : A.pickMate(u.mate); } else if (u.hall) go(u.hall); else { goal = { x: x.point.x, z: x.point.z }; mark.position.set(goal.x, .04, goal.z); mark.material.opacity = .9; } });
  const mark = new T.Mesh(new T.RingGeometry(.35, .5, 32), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false })); mark.rotation.x = -Math.PI / 2; S.add(mark);
  const goPod = id => D.inside() ? go(id) : (say('登入後才能串門子。'), A.show('cabin', false));
  function go(id, noPanel) { if (where) leave(); const h = H[id]; goal = { x: h.front[0], z: h.front[1], hall: h, noPanel, stuck: 0 }; say(`往${h.name}走，${h.tip}。`); }
  const nav = () => { $('go').innerHTML = where ? `<button class="btn go" data-out>回園區</button><button class="btn" data-room>${where == D.ME?.id ? '布置' : D.ME ? '蓋章' : '看留言板'}</button>${D.ME && where != D.ME.id ? '<button class="btn" data-mine>我的小艙</button>' : ''}<button class="btn" data-dir>其他小艙</button>` : HALLS.map(h => `<button class="btn" data-h="${h.id}">${h.name}</button>`).join(''); };
  $('go').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { h } = b.dataset, on = k => k in b.dataset; b.blur(); if (h) go(h); else if (on('mine')) enter(D.ME.id); else if (on('out')) leave(); else if (on('dir')) A.show('rooms', false); else A.show('cabin', false); };

  /* ---------- 小艙：進去、出來 ---------- */
  const fade = () => { const f = $('fade'); f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit'); };
  const host = () => where ? people.find(p => p.id == where) : null;
  function sendHome() { const p = host(); if (!p) return; if (p.temp) return drop(p); [p.x, p.z, p.home] = p.spot; p.ry = p.home; }
  function enter(id) {
    if (!D.find(id)) return; sendHome(); where = id; if (id != D.ME?.id && !host()) join(D.find(id), 0, 0).temp = true; goal = null; faceTo = null; near = null; shot = null; viewed = null; fade();
    room.build(A.room(id)); room.group.visible = true; park.group.visible = false; pat.visible = false; room.lamp.intensity = 9;
    for (const p of people) p.away = !p.me && p.id != id; const p = host(); if (p) { p.spot = [p.x, p.z, p.home]; p.x = -2.1; p.z = -.4; p.y = 0; p.home = p.ry = .3; p.wave = 2.6; p.met = 1; }
    Object.assign(me, { x: p ? 1.4 : 0, z: p ? 1.6 : .6, y: 0, vy: 0, ry: p ? -2.4 : 0, walk: 0 }); ctl.minAzimuthAngle = -1; ctl.maxAzimuthAngle = 1; lead.set(0, 2.3, 0); ctl.target.set(0, 2.3, -.6); const d = roomDist(); cam.position.set(0, 2.3 + d * .3, d * .95); ctl.update(); nav(); $('enter').hidden = true; say(p ? `${D.find(id).nick}的小艙。${D.ME ? '看看布置，再蓋個章吧。' : ''}` : '這是你的小艙，按「布置」就能換家具。'); A.show(A.open() == 'cabin' || A.open() == 'rooms' && innerWidth > 820 ? 'cabin' : '', false);
  }
  function leave() { if (!where) return; sendHome(); const h = pods.list.find(h => h.owner == where) || H.cabins; where = null; fade(); room.group.visible = false; park.group.visible = true; pat.visible = true; room.lamp.intensity = 0; for (const p of people) p.away = false; ctl.minAzimuthAngle = -Infinity; ctl.maxAzimuthAngle = Infinity; Object.assign(me, { x: h.front[0], z: h.front[1], y: 0, vy: 0, ry: h.ry + Math.PI }); goal = null; faceTo = null; near = null; home(); nav(); if (A.open() == 'cabin' || A.open() == 'rooms') A.show('', false); }
  const roomDist = () => cam.aspect < .8 ? 30 : 15.5;
  $('enter').onclick = () => near && (near.pod ? goIn(near) : A.show(near.tab, false)); const goIn = h => !D.inside() ? goPod(h.id) : h.owner ? enter(h.owner) : say('這間還沒有人住。');

  /* ---------- 每一步 ---------- */
  let clock = 0, shot = null, viewed = null; const f = V(0, 0, 0), off = V(0, 0, 0), aim = V(0, 2.9, 0), lead = V(0, 2.9, 0), UP = V(0, 1, 0);
  function step(dt) {
    clock += dt; const ox = me.x, oy = me.y, oz = me.z; cam.getWorldDirection(f); f.y = 0; f.normalize();
    let ix = pad[0] + (keys.d ? 1 : 0) - (keys.a ? 1 : 0), iy = pad[1] + (keys.w ? 1 : 0) - (keys.s ? 1 : 0), dx = f.x * iy - f.z * ix, dz = f.z * iy + f.x * ix, sp = 6.5;
    if (shot) dx = dz = 0; else if (goal) { dx = goal.x - me.x; dz = goal.z - me.z; const d = Math.hypot(dx, dz); sp = 9; if (d < .25) { const g = goal; goal = null; dx = dz = 0; if (g.hall) { g.face = 1; faceTo = g.hall.ry + Math.PI; if (g.hall.pod) { faceTo = null; goIn(g.hall); } else if (!g.noPanel) A.show(g.hall.tab, false); } } }
    /* 換裝時轉向廣場，鏡頭才不會跑進展館裡 */
    const av = A.open() == 'avatar'; if (av != dressing) { dressing = av; viewed = null; faceTo = av ? where ? 0 : Math.atan2(-me.x, -me.z) : near ? near.ry + Math.PI : null; if (av) goal = null; }
    const m = Math.min(1, Math.hypot(dx, dz) * (goal ? 2 : 1)); if (m > .05) { faceTo = null; const h = Math.hypot(dx, dz); me.x += dx / h * sp * m * dt; me.z += dz / h * sp * m * dt; turn(me, Math.atan2(dx, dz), 1 - Math.exp(-dt * 11)); } else if (faceTo != null) turn(me, faceTo, 1 - Math.exp(-dt * 6));
    (where ? room : park).wall(me, .85); for (const p of people) if (p != me && !p.away) { const ax = me.x - p.x, az = me.z - p.z, d = Math.hypot(ax, az) || .01; if (d < 2.1) { me.x = p.x + ax / d * 2.1; me.z = p.z + az / d * 2.1; } if (d < 5.5 && p.y == 0) { turn(p, Math.atan2(ax, az), dt * 5); if (!p.met) { p.met = 1; p.wave = 2.4; } } else { turn(p, p.home, dt * 2); if (d > 9) p.met = 0; } }
    if (goal) { if (Math.hypot(me.x - ox, me.z - oz) < sp * dt * .3) { if ((goal.stuck = (goal.stuck || 0) + dt) > .7) { if (goal.hall) { me.x = goal.x; me.z = goal.z; } else goal = null; } } else goal.stuck = 0; }
    const up = !shot && (fly || keys.up); me.thrust = up ? 1 : 0; me.vy = Math.max(-9, Math.min(5, me.vy + (up ? 13 : -13) * dt)); me.y += me.vy * dt; const top = where ? 1.6 : 10; if (me.y > top) { me.y = top; me.vy = 0; } if (me.y <= 0) { me.y = 0; me.vy = 0; } me.walk += ((me.y < .02 ? m : 0) - me.walk) * Math.min(1, dt * 12);
    for (const p of people) animate(p, clock, dt);
    /* 鏡頭：跟著走，走路時慢慢轉到背後；換裝時轉到正面 */
    if (where && A.open() != 'avatar') { /* 房間裡鏡頭留在前面，只跟著輕輕移動 */ off.copy(cam.position).sub(ctl.target); ctl.target.lerp(aim.set(me.x * .3, 2.3, me.z * .2 - .6), 1 - Math.exp(-dt * 3)); if (viewed != 'room') { const L = roomDist(), n = off.length(); off.setLength(n + (L - n) * Math.min(1, dt * 4)); off.y += (L * .3 - off.y) * Math.min(1, dt * 4); if (Math.abs(L - n) < .2) viewed = 'room'; } cam.position.copy(ctl.target).add(off); }
    else if (!shot) { off.set(me.x - ox, me.y - oy, me.z - oz); cam.position.add(off); off.copy(cam.position).sub(ctl.target); const hv = faceTo != null && near && A.open() != 'avatar', tall = near?.id == 'launch', wide = near?.id == 'cabins'; aim.set(hv ? Math.sin(faceTo) * 3 : 0, A.open() == 'avatar' ? 1.9 : hv ? (tall ? 6 : 3.5) : 2.9, hv ? Math.cos(faceTo) * 3 : 0); lead.lerp(aim, 1 - Math.exp(-dt * 3.5)); ctl.target.set(me.x, me.y, me.z).add(lead); if (hv && !drag && viewed != near) { const L = (tall ? 25 : wide ? 21 : 16) * (cam.aspect < .8 ? (tall ? 1.65 : wide ? 1.1 : 1.85) : 1), n = off.length(); off.setLength(n + (L - n) * Math.min(1, dt * 3)); off.y += (L * .1 - off.y) * Math.min(1, dt * 3); if (Math.abs(L - n) < .2) viewed = near; } if (!hv) viewed = null; let want = null, k = 0; if (A.open() == 'avatar') { want = me.ry + .25; k = 3; const L = off.length(); off.setLength(L + ((cam.aspect < .8 ? 17 : 9) - L) * Math.min(1, dt * 3)); const el = Math.atan2(off.y, Math.hypot(off.x, off.z)); if (el > .2) off.y -= off.length() * (el - .2) * Math.min(1, dt * 3); } else if (faceTo != null) { want = me.ry + Math.PI; k = 2.2; } else if (m > .05 && !drag) { want = me.ry + Math.PI; k = goal ? 2 : .9; }
      if (want != null && !drag) { let d = (want - Math.atan2(off.x, off.z)) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; if (k > 1 || Math.abs(d) < 2.5) off.applyAxisAngle(UP, d * Math.min(1, dt * k)); } cam.position.copy(ctl.target).add(off); if (cam.position.y < .5) cam.position.y = .5; }
    if (where) { sun.position.set(-7, 20, 17); sun.target.position.set(0, 0, 0); } else { sun.position.set(me.x * .6 - 12, 26, me.z * .6 + 18); sun.target.position.set(me.x * .6, 0, me.z * .6); }
    /* 靠近展館 */
    const n = where ? null : SPOTS.find(h => Math.hypot(me.x - h.front[0], me.z - h.front[1]) < (h.pod ? 2.4 : 3.6)) || null; if (n != near) { near = n; document.querySelectorAll('#go button').forEach(b => b.ariaCurrent = b.dataset.h == n?.id); } $('enter').hidden = !near || !!A.open() || !!shot; if (near) { const t = (near.pod ? '進' : '看') + near.name + (touch ? '' : '（E）'); if ($('enter').textContent != t) $('enter').textContent = t; }
    /* 發射台火箭 */
    const L = H.launch; if (shot) shotStep(dt, L); else L.y += (L.to - L.y) * Math.min(1, dt * 1.6); L.light(); const hov = L.y > .1; L.rocket.position.y = L.y + (hov && !reduce ? Math.sin(clock * 1.4) * .12 : 0); L.flame.visible = hov || shot?.n >= 3; if (L.flame.visible) L.flame.scale.set(1.5, (shot && !shot.done ? 2.4 : 1.2) + Math.random() * .3, 1.5);
    /* 小火箭 */
    if (!reduce || loopT >= 0) patA += dt * .22; let py = 7.2 + Math.sin(clock * .8) * .7, tilt = 0; if (loopT >= 0) { loopT += dt; const u = loopT / 1.3; if (u >= 1) loopT = -1; else { tilt = u * Math.PI * 2; py += (1 - Math.cos(tilt)) * 1.5; } } pat.position.set(Math.sin(patA) * 13, py, Math.cos(patA) * 13); pat.rotation.set(0, patA + Math.PI / 2, 0); pat.rotateX(1.05 + tilt); ph.position.copy(pat.position); ph.updateMatrixWorld();
    mark.material.opacity = Math.max(0, mark.material.opacity - dt * .9); ctl.update();
  }
  let faceTo = null, dressing = false;
  /* 看火箭升空：3・2・1・0 */
  function launch() { if (where) leave(); const L = H.launch; goal = null; faceTo = null; me.x = L.front[0]; me.z = L.front[1]; me.y = 0; me.ry = L.ry + Math.PI; L.y = -.4; const c = L.group.localToWorld(V(cam.aspect < .8 ? -2 : -4, 4, cam.aspect < .8 ? 34 : 22)); shot = { t: 0, n: -1 }; ctl.enabled = false; cam.position.copy(c); ctl.target.copy(L.group.localToWorld(V(-.6, 6.5, 0))); ctl.maxDistance = 60; say(''); }
  function shotStep(dt, L) { shot.t += dt; const i = Math.floor(shot.t / .7); if (i != shot.n && i < 4) { shot.n = i; $('num').textContent = 3 - i; $('num').classList.remove('hit'); void $('num').offsetWidth; $('num').classList.add('hit'); } const u = Math.max(0, Math.min(1, (shot.t - 2.8) / 2.6)); L.y = -.4 + 8.4 * (u * u * (3 - 2 * u)); if (u == 1 && !shot.done) { shot.done = 1; me.party = 2.2; say('T-0，出發！把平面的夢想，長成立體的作品。'); } if (shot.t > 7.6) { shot = null; ctl.enabled = true; ctl.maxDistance = 42; home(); } }
  function home() { const back = V(-Math.sin(me.ry), 0, -Math.cos(me.ry)), d = cam.aspect < .8 ? 16 : 13; lead.set(0, 2.9, 0); ctl.target.set(me.x, 2.9, me.z); cam.position.set(me.x + back.x * d, 2.9 + d * .17, me.z + back.z * d); ctl.update(); }

  /* ---------- 縮圖 ---------- */
  const TS = new T.Scene(), tc = new T.PerspectiveCamera(20, 1, .1, 60), cache = {}; TS.environment = S.environment; TS.environmentIntensity = .7; { const l = new T.DirectionalLight('#fff3e2', 2); l.position.set(-3, 6, 5); TS.add(l); } TS.background = new T.Color('#E6E9EE');
  function thumb(cv) { if (cv.dataset.stamp) return stampArt(cv.getContext('2d'), cv.dataset.stamp, cv.width); const id = cv.dataset.work || cv.dataset.item; if (!cache[id]) { const c = cache[id] = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const [k, v] = id.split(':'), o = cv.dataset.work ? work(k) : k == 'furn' ? furniture(v) : Z.itemOnly(k, v), d = cv.dataset.work ? V(-.45, .4, 1) : { head: V(-.5, .35, 1), rh: V(-.35, .2, 1), back: v == 'cape' ? V(.5, .2, -1) : V(-.6, .3, -1), buddy: V(-.4, .15, 1), furn: V(-.5, .45, 1) }[k]; TS.add(o); o.updateMatrixWorld(true); const s = new T.Box3().setFromObject(o).getBoundingSphere(new T.Sphere()); tc.aspect = c.width / c.height; tc.updateProjectionMatrix(); tc.position.copy(s.center).addScaledVector(d.normalize(), s.radius * .95 / Math.sin(tc.fov * Math.PI / 360)); tc.lookAt(s.center); R.setPixelRatio(1); R.setSize(c.width, c.height, false); R.render(TS, tc); c.getContext('2d').drawImage(el, 0, 0); TS.remove(o); layout(); } cv.getContext('2d').drawImage(cache[id], 0, 0); }

  /* ---------- 版面：面板打開時，把畫面中心移到看得見的地方 ---------- */
  function layout() { const w = innerWidth, h = innerHeight; R.setPixelRatio(ratio); R.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 50 : 42; const p = $('panel').getBoundingClientRect(); if (A.open() && !A.full()) { if (w > 820) cam.setViewOffset(w, h, p.width / 2, 0, w, h); else cam.setViewOffset(w, h, 0, p.height / 2 - 45, w, h); } else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
  addEventListener('resize', layout); $('stage').prepend(el); layout(); home();
  let lastT = 0, slow = 0, cnt = 0; const draw = () => R.render(S, cam);
  const loop = t => { const raw = (t - lastT) / 1000 || 0, dt = Math.min(.05, raw); lastT = t; if (A.full()) return; step(dt); draw(); if (raw < .5) { slow += raw; if (++cnt == 60) { if (slow / 60 > .034) { if (ratio > 1) { ratio = Math.max(1, ratio * .7); layout(); } else if (R.shadowMap.enabled) { R.shadowMap.enabled = false; S.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); } else if (ratio > .7) { ratio = .7; layout(); } } slow = cnt = 0; } } };
  const showAll = () => park.show(A.person());
  // 登入、登出、重新讀取之後：換門牌、請隊友進廣場
  async function team() { if (where) leave(); if (D.inside()) { const t = [D.ME, ...D.MATES].map(p => p?.nick || '').join(''); await Promise.race([Promise.all([700, 900].map(w => document.fonts.load(w + ' 60px "Noto Sans TC"', t))).catch(() => { }), new Promise(r => setTimeout(r, 3000))]); } rebuild(); mates(); pods.assign(); showAll(); }
  const redo = cheer => { if (!where) return; room.build(A.room(where)); if (cheer) { const p = host(); if (p) p.party = 1; me.hop = 0; } }; nav();
  if (!window.PARK_TEST) R.setAnimationLoop(loop);
  say(touch ? '搖桿走路，或直接點地面和展館。拖曳可以轉視角。' : '方向鍵或 WASD 走路，空白鍵噴射。也可以直接點地面和展館，拖曳轉視角。', 9000);
  return { enter, leave, redo, team, plates: () => pods.assign(), where: () => where, rebuild, layout, launch, thumb, show: showAll, step, draw, go, me, people, R, S, cam, ctl, park, home };
}
