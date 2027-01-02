// （這份從「手工具安全教學」複製：穿戴關多了口罩；小零阿Z 可以站到桌上，用 act.a.y 設定高度。）
// 設備安全任務共用引擎：場景、小零阿Z、對話面板、認識／穿戴／小考三關、通過卡。每台設備只要寫自己的模型和 app.js。
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as Z from './zzz-model.js';

const $ = i => document.getElementById(i), V = Z.V, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
export { T, Z, $, V, clamp, lerp, el, reduce };

/* ---------- 每台設備給的設定（見 app.js 的 run({...})） ---------- */
let C = null, STAGES = [], PARTS = [], QUIZ = [], KEY = '', K = 1;
export let saw = null;
/* ---------- 狀態 ---------- */
export let st = { v: 1, stage: -1, done: [], miss: 0, pass: null };
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v == 1) st = { ...st, ...s }; } catch (e) { } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };

/* ---------- 聲音（預設關） ---------- */
let AC = null, on = false, mot = null;
const audio = () => { if (AC) return; AC = new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(), n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.sin(i / AC.sampleRate * Math.PI * 2 * 16) * .4 + .6); n.buffer = b; n.loop = true; o.type = 'sawtooth'; o.frequency.value = 62; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0; const ng = AC.createGain(); ng.gain.value = .35; n.connect(ng).connect(f); o.connect(f); f.connect(g).connect(AC.destination); o.start(); n.start(); mot = { o, g, buf: b }; };
const beep = (hz, t = .15, v = .12) => { if (!on || !AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + t); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + t); };
const crack = () => { if (!on || !AC) return; const n = AC.createBufferSource(), g = AC.createGain(); n.buffer = mot.buf; g.gain.setValueAtTime(.5, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .18); n.connect(g).connect(AC.destination); n.start(); n.stop(AC.currentTime + .2); };
$('snd').onclick = () => { try { audio(); AC.resume(); on = !on; } catch (e) { on = false; } $('snd').textContent = on ? '聲音：開' : '聲音：關'; $('snd').ariaPressed = on; beep(660); };

/* ---------- 場景 ---------- */
const R = new T.WebGLRenderer({ antialias: true, alpha: true });
R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .92; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const S = new T.Scene(); S.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .62;
const sun = new T.DirectionalLight(0xfff3e2, 2.1); sun.position.set(-2, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 5, bottom: -4, near: .1, far: 20 }); S.add(sun);
const rim = new T.DirectionalLight(0xffc98a, .9); rim.position.set(4, 3, -4); S.add(rim);
{ const b = new T.Mesh(new T.CylinderGeometry(4.6, 4.6, .16, 96), Z.mat('#F6F7F9', { roughness: .8, clearcoat: 0 })); b.position.y = -.08; b.receiveShadow = true; S.add(b); const r = new T.Mesh(new T.TorusGeometry(4.6, .05, 12, 128), Z.mat('#24282E')); r.rotation.x = Math.PI / 2; r.position.y = -.08; S.add(r); }

const W = p => p.clone().multiplyScalar(K);
const cam = new T.PerspectiveCamera(26, 1, .1, 80), ctl = new OrbitControls(cam, R.domElement); Object.assign(ctl, { enablePan: false, enableDamping: true, minPolarAngle: .001, maxPolarAngle: 1.52 });

/* 鏡頭：取景範圍一定放得下 */
let view = null, goal = null, moving = 0;
function look(t, w, h, dir, snap) { view = { t, w, h, dir: V(...dir).normalize() }; aim(snap); }
function aim(snap) { if (!view) return; const k = Math.tan(cam.fov * Math.PI / 360), top = $('stage').clientHeight < 420 ? 1.22 : 1.12, d = Math.max(view.h / 2 / k, view.w / 2 / k / cam.aspect) * top; goal = { t: view.t.clone(), p: view.t.clone().addScaledVector(view.dir, d) }; ctl.minDistance = d * .35; ctl.maxDistance = d * 1.8; moving = 1; if (snap || reduce) { cam.position.copy(goal.p); ctl.target.copy(goal.t); moving = 0; ctl.update(); } }
R.domElement.addEventListener('pointerdown', () => { moving = 0; }); R.domElement.addEventListener('wheel', () => { moving = 0; }, { passive: true });

/* 角色 */
const act = { a: { x: -1.25, z: 2.5, ry: .25, look: {}, pose: 'stand', face: 'normal', hop: -1, fly: -1 }, c: { x: 1.25, z: 2.65, ry: -.25, look: {}, pose: 'stand', face: 'normal', hop: -1, fly: -1 } }, chars = {}, CS = .62;
const cotton = Z.mat('#E9DFC6', { roughness: .95, clearcoat: 0 }), cuff = Z.mat('#C8402E', { roughness: .9, clearcoat: 0 });
function build(w) {
  if (chars[w]) S.remove(chars[w].root); const a = act[w], l = a.look, o = a.o = { ...Z.DEFAULTS[w], card: true, face: a.face, ...l }, c = chars[w] = Z.makeChar(w, o);
  if (l.gloves) for (const n of ['L', 'R']) { const g = c['arm' + n], d = V((n == 'L' ? 1 : -1) * c.spec.d[0], c.spec.d[1], c.spec.d[2]), b = new T.Mesh(new T.SphereGeometry(c.spec.r * 1.28, 24, 18), cotton); b.position.copy(d); b.castShadow = true; const q = new T.Mesh(new T.TorusGeometry(c.spec.r * 1.02, .05, 10, 32), cuff); q.position.copy(d).multiplyScalar(.72); q.quaternion.setFromUnitVectors(V(0, 0, 1), d.clone().normalize()); g.add(b, q); }
  c.root.scale.setScalar(CS); S.add(c.root); const k = Z.poseKinds(a.pose); for (const n of ['L', 'R']) c['arm' + n].quaternion.copy(Z.armTarget(c, o, n, k[n]));
}
const mood = (w, face, pose = 'stand', hop) => { act[w].face = face; act[w].pose = pose; if (hop && !reduce) act[w].hop = 0; };
const put = where => { const P = { front: [[-1.3, -2.75, .2], [1.3, -2.75, -.2]], back: [[-1.3, -2.75, .2], [1.3, -2.75, -.2]], dress: [[0, 2.9, .35], [1.55, 1.7, -.4]] }[where]; ['a', 'c'].forEach((w, i) => { [act[w].x, act[w].z, act[w].ry] = P[i]; }); };
function stepChar(w, t, dt) {
  const c = chars[w], a = act[w], u = t + (w == 'a' ? 0 : 1.7); let y = 0, sq = 1, pose = a.pose, face = a.face;
  if (a.hop >= 0) { a.hop += dt; const q = a.hop / .55; if (q >= 1) a.hop = -1; else { y = Math.sin(Math.PI * q) * .3; sq = 1 + Math.sin(Math.PI * 2 * q) * .06; } }
  c.flame.visible = a.fly >= 0; if (a.fly >= 0) { a.fly += dt; y = .7 * (1 - Math.exp(-a.fly * 2)) + Math.sin(a.fly * 4) * .05; pose = 'cheer'; c.flame.scale.set(1, .9 + Math.random() * .3, 1); }
  const br = reduce ? 0 : Math.sin(u * 2.2) * .008; c.body.scale.set(1 / Math.sqrt(sq) - br, sq + br, 1 / Math.sqrt(sq) - br);
  const k = Z.poseKinds(pose); for (const n of ['L', 'R']) { const e = new T.Quaternion(); if (!reduce) e.setFromAxisAngle(V(0, 0, 1), k[n] == 'up' ? Math.sin(u * 7) * .2 : (n == 'L' ? 1 : -1) * Math.sin(u * 2.2) * .025); c['arm' + n].quaternion.slerp(e.multiply(Z.armTarget(c, a.o, n, k[n])), 1 - Math.exp(-dt * 11)); }
  if (face == 'normal' && !reduce && u % 3.7 < .13) face = 'blink'; if (c.face != face) c.setFace(face); c.root.position.set(a.x, y + (a.y || 0), a.z); c.root.rotation.y = a.ry;
}

/* 對話頭像：開場先拍好 */
const pics = {};
function portraits() { const p = new T.PerspectiveCamera(20, 1, .1, 40), hide = S.children.filter(x => !x.isLight && x.visible); hide.forEach(x => x.visible = false); R.setPixelRatio(1); R.setSize(184, 184, false);
  for (const [w, fs] of [['a', ['normal', 'happy', 'fail', 'focus', 'wow']], ['c', ['normal', 'happy', 'focus', 'wink']]]) for (const f of fs) { const c = Z.makeChar(w, { ...Z.DEFAULTS[w], card: false, tag: false, skill: false, match: false, help: false, patch: '', face: f }); c.root.remove(c.flame); S.add(c.root); const y = w == 'a' ? 1.78 : 2.0; p.position.set(-.9, y + .25, w == 'a' ? 6.6 : 7.2); p.lookAt(0, y, 0); R.render(S, p); const v = document.createElement('canvas'); v.width = v.height = 184; v.getContext('2d').drawImage(R.domElement, 0, 0); pics[w + f] = v; S.remove(c.root); }
  hide.forEach(x => x.visible = true); }

/* ---------- 面板 ---------- */
function say(w, face, text, tone = '') { const c = $('av').getContext('2d'); c.clearRect(0, 0, 184, 184); const p = pics[w + face] || pics[w + 'normal']; if (p) c.drawImage(p, 0, 0); $('who').textContent = w == 'a' ? '小零' : '阿Z'; $('txt').textContent = text; $('talk').className = 'talk ' + tone; $('body').scrollTop = 0; }
const ctrl = (...k) => $('ctrl').replaceChildren(...k);
const btn = (t, f, sub, press) => { const b = el('button', { className: 'opt', onclick: () => f(b) }, t); if (sub) b.append(el('small', { textContent: sub })); if (press !== undefined) b.ariaPressed = press; return b; };
const opts = (list, one) => el('div', { className: 'opts' + (one ? ' one' : '') }, ...list);
const go = (t, f, off) => { $('go').replaceChildren(...(t ? [el('button', { className: 'go', textContent: t, disabled: !!off, onclick: f })] : [])); };
const bad = text => { st.miss++; save(); say('c', 'focus', text, 'bad'); mood('a', 'fail'); mood('c', 'focus', 'point'); beep(170, .3); clearTimeout(bad.t); bad.t = setTimeout(() => { if (act.a.face == 'fail') mood('a', 'normal'); mood('c', 'normal'); }, 2600); };
const good = (w, text, face = 'happy') => { say(w, face, text, 'good'); mood(w, face == 'focus' ? 'focus' : 'happy', 'stand', true); beep(880); };
function steps() { $('steps').replaceChildren(...STAGES.map((n, i) => { const b = el('button', { onclick: () => enter(i) }, el('i'), n); if (st.done.includes(i)) b.className = 'ok'; if (i == st.stage) b.setAttribute('aria-current', 'step'); b.ariaLabel = n + (st.done.includes(i) ? '，已完成' : ''); return b; })); }
/* 3D 上的標籤和按鈕 */
let pins = [];
const clearPins = () => { pins = []; $('pins').replaceChildren(); };
function pin(text, at, f, up = 0) { const e = el(f ? 'button' : 'div', { className: f ? 'pin' : 'tagline', textContent: text }); if (f) e.onclick = f; $('pins').append(e); const p = { e, at, up }; pins.push(p); return p; }
const q3 = V(0, 0, 0);
function placePins() { const w = $('stage').clientWidth, h = $('stage').clientHeight; for (const p of pins) { q3.copy(p.at()).project(cam); const ew = p.w || (p.w = p.e.offsetWidth), eh = p.h || (p.h = p.e.offsetHeight), x = clamp((q3.x + 1) / 2 * w - ew / 2, 6, w - ew - 6), y = clamp((1 - q3.y) / 2 * h - eh / 2 - p.up, 62, h - eh - 6); p.e.style.transform = `translate(${x}px,${y}px)`; } }
/* 零件發亮 */
let lit = [];
function glow(name) { for (const [m, o] of lit) m.material = o; lit = []; if (!name) return; const g = saw.part[name]; g.traverse(m => { if (m.isMesh && m.material.emissive) { lit.push([m, m.material]); m.material = m.material.clone(); m.material.emissive.set('#E8922E'); m.material.emissiveIntensity = .75; } }); }
/* 操作者的手：不戴手套、袖子捲高 */
const hands = new T.Group(); { const skin = Z.mat('#DDA77F', { roughness: .7, clearcoat: 0 }), M = (g, m, p) => { const x = new T.Mesh(g, m); x.position.set(...p); x.castShadow = true; return x; };
  for (const s of [1, -1]) { const g = new T.Group(), palm = M(new T.SphereGeometry(.16, 24, 18), skin, [.02, 0, 0]); palm.scale.set(1.1, .42, .95); g.add(palm);
    for (let i = 0; i < 4; i++) { const f = M(new T.CapsuleGeometry(.038, .17 - Math.abs(i - 1.4) * .025, 6, 12), skin, [-.2 + Math.abs(i - 1.4) * .015, -.01, (i - 1.5) * .078]); f.rotation.z = Math.PI / 2; f.rotation.y = (i - 1.5) * -.09; g.add(f); }
    const th = M(new T.CapsuleGeometry(.043, .13, 6, 12), skin, [-.07, -.01, -s * .18]); th.rotation.set(0, s * .7, Math.PI / 2); g.add(th);
    const d = V(.8, .16, s * .5).normalize(), arm = M(new T.CylinderGeometry(.13, .088, 1.1, 24), skin, d.clone().multiplyScalar(.62).toArray()), slv = M(new T.CylinderGeometry(.21, .18, 1.6, 24), Z.mats.W, d.clone().multiplyScalar(1.8).toArray()); for (const x of [arm, slv]) x.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.add(arm, slv); hands.add(g); } }
hands.visible = false;
const brush = new T.Group(); { const h = new T.Mesh(new T.CapsuleGeometry(.07, .8, 8, 16), Z.mats.O); h.rotation.z = -1.0; h.position.set(.42, .5, 0); const f = new T.Mesh(new T.BoxGeometry(.2, .14, .5), Z.mats.D); f.position.y = .26; const b = new T.Mesh(new T.BoxGeometry(.15, .22, .46), cotton); b.position.y = .11; brush.add(h, f, b); brush.traverse(x => { x.castShadow = true; }); } brush.visible = false;
/* ---------- 關卡 ---------- */
let mode = '', timers = [];
const later = (f, ms) => timers.push(setTimeout(f, ms));
const finish = (i, w, text) => { if (!st.done.includes(i)) st.done.push(i); save(); steps(); good(w, text); [523, 659, 784].forEach((h, k) => later(() => beep(h, .25), k * 110)); go(i < STAGES.length - 1 ? `下一關：${STAGES[i + 1]}` : '', () => enter(i + 1)); ctrl(); };
function wipe() { timers.forEach(clearTimeout); timers = []; clearTimeout(bad.t); clearPins(); glow(); hands.visible = brush.visible = false; ctl.enabled = true; for (const w of ['a', 'c']) { mood(w, 'normal'); act[w].fly = -1; act[w].y = 0; } C.reset(); }
const safeLook = () => { const l = { card: false, tag: false, head: 'goggles', apron: true, mask: true, skill: false, match: false, help: false }; act.a.look = { ...l }; act.c.look = { ...l }; build('a'); build('c'); };
function enter(i) { wipe(); st.stage = i; save(); steps(); $('app').dataset.s = i; if (i > 1) safeLook(); else { act.c.look = {}; build('c'); act.a.look = {}; build('a'); } [intro, meet, wear, ...C.play, quiz][i + 1](); resize(); }

const count = done => [3, 2, 1, 0].forEach((n, i) => later(() => { $('num').textContent = n; $('num').classList.remove('hit'); void $('num').offsetWidth; $('num').classList.add('hit'); beep(n ? 440 : 990, .25); if (!n) done(); }, i * 800));
const dropPin = p => { p.e.remove(); pins = pins.filter(q => q != p); };

function intro() {
  put('front'); mood('a', 'wink', 'wave'); mood('c', 'happy'); look(...C.front);
  say('a', 'happy', C.hello);
  ctrl(el('button', { className: 'link', textContent: '給老師：內容來源與待確認', onclick: () => $('info').showModal() }));
  const n = st.done.length; go(n ? (n < STAGES.length ? '繼續練習' : '再練一次') : '開始練習', () => { if (n == STAGES.length) { st.done = []; st.miss = 0; st.pass = null; } const k = STAGES.map((_, i) => i).find(x => !st.done.includes(x)); enter(k ?? 0); });
}
$('close').onclick = () => $('info').close();

function meet() {
  put('back'); let i = 0; const seen = new Set();
  const show = k => { i = k; seen.add(k); clearPins(); const [id, n, t, [w, h], d] = PARTS[k]; const p = W(saw.pos[id]()); look(p, w * 1.1, h * 1.1, d); glow(id); pin(n, () => W(saw.pos[id]()), null, 58); say(k % 2 ? 'c' : 'a', k % 2 ? 'normal' : 'focus', t); C.onPart?.(id);
    ctrl(opts(PARTS.map((q, j) => { const b = btn(q[1], () => show(j), '', j == k); if (seen.has(j) && j != k) b.classList.add('right'); return b; }))); const left = PARTS.findIndex((_, j) => !seen.has(j)); go(left < 0 ? '都認識了' : '下一樣工具', () => { if (left >= 0) show(left); else { glow(); clearPins(); C.onPart?.(''); look(...C.whole); finish(0, 'a', C.metAll); } }); };
  show(0);
}

function wear() {
  put('dress'); const o = { apron: false, goggles: false, mask: false, gloves: true, cape: true, card: true }; look(V(.0, 1.02, 2.9), 2.6, 2.5, [.02, .1, 1]); act.c.x = 9;
  const dress = () => { act.a.look = { head: o.goggles ? 'goggles' : '', gloves: o.gloves, back: o.cape ? 'cape' : 'fins', card: o.card, tag: o.card, apron: o.apron, mask: o.mask }; build('a'); };
  const draw = () => ctrl(opts(Object.entries(C.wear).map(([k, [n]]) => btn(n, () => { o[k] = !o[k]; dress(); if (!reduce) act.a.hop = 0; draw(); }, o[k] ? '穿戴中' : '沒有穿戴', o[k]))));
  dress(); draw(); say('a', 'wow', '我這樣穿，可以開始鋸東西了嗎？幫我把該戴的戴上，該拿掉的拿掉。');
  go('這樣可以了', () => { const w = Object.keys(C.wear).find(k => o[k] != C.wear[k][2]); if (w) return bad(C.wear[w][1]); mood('a', 'happy', 'cheer', true); C.afterWear(self); });
  const self = () => { const ok = new Set(); const d = () => { ctrl(opts(C.self.map((t, i) => btn(t, () => { ok.has(i) ? ok.delete(i) : ok.add(i); d(); }, '', ok.has(i))), true)); go('我都做到了', () => finish(1, 'c', '很好，小零和你都準備好了。每次動手前都要重新檢查一遍。'), ok.size < C.self.length); }; good('c', '換你自己：低頭看看，做到的就勾起來。'); d(); };
}

function quiz() {
  put('front'); look(...C.front); const mix = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]); const list = mix(QUIZ).slice(0, 5); let right = 0;
  if (st.done.length < STAGES.length - 1) { say('c', 'normal', `前面還有 ${STAGES.length - 1 - st.done.filter(x => x < STAGES.length - 1).length} 關沒完成。每一關都亮了，再來考試。`); ctrl(); const k = STAGES.map((_, i) => i).slice(0, -1).find(x => !st.done.includes(x)); if (k !== undefined) return go(`先去：${STAGES[k]}`, () => enter(k)); }
  const next = () => { if (!list.length) return passed(); const [q, a, why] = list[0]; say('c', 'normal', `第 ${right + 1} 題，共 5 題：${q}`); go(); const o = mix(a); ctrl(opts(o.map(t => btn(t, () => { list.shift(); if (t == a[0]) { right++; good('a', '答對了！' + why); } else { list.push([q, a, why]); bad(`這題再想想：${why}等一下會再問一次。`); } ctrl(); go(list.length ? '下一題' : '點火', next); })), true)); };
  next();
}
function passed() {
  if (!st.done.includes(STAGES.length - 1)) st.done.push(STAGES.length - 1); st.pass = st.pass || { t: Date.now(), miss: st.miss }; save(); steps(); go(); ctrl(); say('c', 'happy', '五題都答對，八格燈全亮。倒數到 0，就出發！', 'good');
  count(() => { for (const w of ['a', 'c']) { mood(w, 'happy', 'cheer'); act[w].fly = 0; } look(...C.launch); passCard(); });
}
function passCard() {
  const d = new Date(st.pass.t), p = n => String(n).padStart(2, '0');
  ctrl(el('div', { className: 'pass' }, el('h2', { textContent: C.name + '安全練習：通過' }), el('dl', {}, el('dt', { textContent: '工具' }), el('dd', { textContent: C.model }), el('dt', { textContent: '完成時間' }), el('dd', { textContent: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}` }), el('dt', { textContent: '練習中犯錯' }), el('dd', { textContent: st.pass.miss + ' 次' })), el('p', { textContent: '把這張卡給老師看。真的拿起工具時，老師要在旁邊，也要聽老師的規定。' })));
  go('從頭再練一次', () => { st.done = []; st.miss = 0; st.pass = null; enter(0); });
}

/* ---------- 迴圈 ---------- */
let last = 0, clock = 0;
function tick(dt) {
  clock += dt; saw.step(dt); for (const w of ['a', 'c']) stepChar(w, clock, dt); C.tick(dt, clock);
  if (moving) { const k = 1 - Math.exp(-dt * 5); cam.position.lerp(goal.p, k); ctl.target.lerp(goal.t, k); if (cam.position.distanceTo(goal.p) < .01) moving = 0; } if (!reduce || moving || ctl.enabled) ctl.update(); placePins();
  if (AC && mot) { mot.g.gain.setTargetAtTime(on ? saw.st.rpm * .05 : 0, AC.currentTime, .05); mot.o.frequency.setTargetAtTime(C.hum(saw.st.rpm), AC.currentTime, .05); }
}
function resize() { const w = Math.max(1, $('stage').clientWidth), h = Math.max(1, $('stage').clientHeight); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); aim(!last); pins.forEach(p => { p.w = 0; }); placePins(); R.render(S, cam); }
async function start(d) {
  if (d && d.v == 1) st = { ...st, ...d };
  const f = Promise.all(['900 60px "Big Shoulders Stencil Display"', '700 60px "Space Grotesk"'].map(x => document.fonts.load(x, 'ZERO CREW 0123 MSJ')).concat(document.fonts.load('900 60px "Noto Sans TC"', '小零阿Z七八九年級中正創客社'))).catch(() => { }); await Promise.race([f, new Promise(r => setTimeout(r, 4000))]);
  portraits(); build('a'); build('c'); $('stage').prepend(R.domElement); new ResizeObserver(resize).observe($('stage')); resize();
  if (st.stage > STAGES.length - 1) st.stage = -1; if (d) enter(st.stage); else enter(-1); resize(); aim(true); $('wait').remove();
  if (!window.ZZZ_TEST) R.setAnimationLoop(t => { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tick(dt); R.render(S, cam); });
}
const hot = window.claude?.hot; hot?.snapshot?.(() => st);
const boot = d => start(d).catch(e => { console.error(e); const w = $('wait'); if (w) w.textContent = '3D 畫面沒有載入成功，請重新整理，或換一台支援 WebGL 的裝置。'; });
export function run(cfg) {
  C = cfg; ({ stages: STAGES, parts: PARTS, quiz: QUIZ, key: KEY, scale: K, machine: saw } = C); load();
  const g = new T.Group(); g.scale.setScalar(K); g.add(saw.root); S.add(g); saw.root.add(hands, brush);
  window.ZZZ = { get st() { return st; }, saw, enter, tick, draw: () => R.render(S, cam), cam, C: cfg }; Object.defineProperties(window.ZZZ, Object.getOwnPropertyDescriptors(C.test));
  if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
export { R, cam, look, W, ctl, act, build, mood, put, say, ctrl, btn, opts, go, bad, good, pin, clearPins, dropPin, glow, hands, brush, later, finish, enter, count, beep, crack };
