import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as Z from './zzz-model.js';
import { makeHands } from './hands.js';
import { makeSaw, TOP, BX } from './saw.js';

const $ = i => document.getElementById(i), V = Z.V, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };

/* ---------- 題目與文字：要改內容改這一段 ---------- */
const STAGES = ['認識', '穿戴', '檢查', '切割', '狀況', '收工', '小考'];
const PARTS = [
  ['blade', '鋸條', '切木頭的就是它。它會很快地上下跑，手指絕對不能靠近。', [1.7, 1.5], [.55, .2, 1]],
  ['foot', '壓料腳', '輕輕壓住木板，不讓木板跟著鋸條跳起來。高度要剛好碰到木板。', [1.9, 1.5], [.5, .5, 1]],
  ['guard', '護桿', '圍在鋸條前面的鐵圈，提醒手指停在外面。不可以拆掉。', [1.9, 1.7], [.9, .35, .8]],
  ['lever', '張力桿', '扳平會把鋸條拉緊，豎起來會放鬆。換鋸條的時候才會動它。', [2.2, 1.8], [.4, .3, 1]],
  ['blower', '吹屑管', '會吹走木屑，讓你看得到鉛筆線。不用自己低頭用嘴吹。', [2.4, 2], [.2, .45, 1]],
  ['switch', '開關和調速', '開關控制啟動和停止，圓形旋鈕調快慢。按下去慢一點才動是正常的，不用一直按。', [2.4, 1.9], [1, .15, .35]],
  ['tilt', '檯面固定鈕', '鎖住檯面的角度。切之前要確認有鎖緊，檯面不會晃。', [2.6, 2], [1, .2, .7]],
  ['plug', '插頭', '要碰鋸條、調整或清潔之前，一定先拔掉它。插的時候，接地線也要接好。', [2.6, 1.8], [.3, .6, 1]]
];
const WEAR = { goggles: ['護目鏡', '木屑會彈進眼睛，護目鏡要戴上。一般眼鏡擋不住旁邊飛來的木屑。', true], gloves: ['棉手套', '手套的線會被鋸條勾住，把手一起拉過去。用線鋸機不戴手套。', false], cape: ['披風', '寬鬆的東西會垂到機器上被捲進去。披風、外套、圍巾都要先脫掉。', false], card: ['識別證和吊牌', '掛在脖子上的吊繩會垂到鋸條旁邊，先拿下來放好。', false] };
const SELF = ['長頭髮綁好、收好', '袖子捲到手肘以上', '項鍊、手環、吊繩拿掉', '護目鏡戴好'];
const HANDS = [
  ['side', '兩手放木板兩側', '對，兩手在兩側往下壓著木板，再慢慢往前推。手永遠不在鋸條的正前方。', true],
  ['front', '手放鋸條正前方', '木板一滑，手指就會直接撞上鋸條。鋸條的正前方不能放手。', false],
  ['under', '手指伸到壓料腳下', '壓料腳下面緊鄰鋸條，手指會被壓住也會被切到。木片小到手會伸進去，就不能切。', false],
  ['one', '一隻手推就好', '只有一隻手壓不穩，木板會跟著鋸條上下跳。要兩隻手。', false]
];
const QUIZ = [
  ['操作線鋸機時，手上應該怎樣？', ['不戴手套', '戴棉手套', '戴一隻手套'], '手套會被鋸條勾住，把手拉過去。'],
  ['鋸條裝好後，鋸齒要朝哪邊？', ['朝下', '朝上', '都可以'], '齒朝下，往下切的時候會把木板壓在檯面上。'],
  ['壓料腳要調到多高？', ['剛好碰到木板', '調到最高', '用力壓到木板推不動'], '太高木板會跳，太緊會推不動。'],
  ['要調整鋸條前，第一件事是什麼？', ['關機並拔掉插頭', '把速度調慢', '請同學幫忙扶著'], '只關開關還可能被誤碰，拔掉插頭才安全。'],
  ['切到轉彎的地方要怎麼做？', ['慢慢推，邊推邊轉木板', '停住不推，用力扭過去', '加快推過去'], '硬扭鋸條會斷，要邊前進邊轉。'],
  ['鋸條突然斷了，先做什麼？', ['關掉開關', '伸手把斷掉的拿出來', '繼續切完'], '先關機，等它完全停下來，再拔插頭。'],
  ['剛切完，可以馬上摸鋸條嗎？', ['不行，鋸條很燙', '可以，已經關機了', '戴手套就可以'], '剛用完的鋸條溫度很高，會燙傷。'],
  ['檯面上的木屑要怎麼清？', ['關機拔插頭後用刷子', '用手撥掉', '低頭用嘴吹'], '木屑會刺手，吹起來會跑進眼睛。'],
  ['想離開一下去拿東西，機器正在轉，怎麼辦？', ['關機，等停了再離開', '很快回來就不用關', '請同學幫忙看著'], '轉動中的機器不能沒有操作的人。'],
  ['木片很小，手快要碰到壓料腳了，怎麼辦？', ['不切，去問老師', '小心一點切', '用指尖壓著切'], '太小的木片手會離鋸條太近，不能這樣切。'],
  ['開機前，檯面上可以留什麼？', ['只留要切的木板', '尺和鉛筆', '螺絲和備用鋸條'], '其他東西會被震動帶到鋸條旁邊或飛出去。']
];

/* ---------- 狀態 ---------- */
const KEY = 'zzz-saw-1'; let st = { v: 1, stage: -1, done: [], miss: 0, pass: null };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v == 1) st = { ...st, ...s }; } catch (e) { }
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
const K = .8, saw = makeSaw(), sawG = new T.Group(); sawG.scale.setScalar(K); sawG.add(saw.root); S.add(sawG);
const W = p => p.clone().multiplyScalar(K);
const cam = new T.PerspectiveCamera(26, 1, .1, 80), ctl = new OrbitControls(cam, R.domElement); Object.assign(ctl, { enablePan: false, enableDamping: true, minPolarAngle: .2, maxPolarAngle: 1.52 });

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
const put = where => { const P = { front: [[-1.25, 2.5, .25], [1.25, 2.65, -.25]], back: [[20, 0, 0], [24, 0, 0]], dress: [[0, 2.5, .62], [1.55, 1.7, -.4]] }[where]; ['a', 'c'].forEach((w, i) => { [act[w].x, act[w].z, act[w].ry] = P[i]; }); };
function stepChar(w, t, dt) {
  const c = chars[w], a = act[w], u = t + (w == 'a' ? 0 : 1.7); let y = 0, sq = 1, pose = a.pose, face = a.face;
  if (a.hop >= 0) { a.hop += dt; const q = a.hop / .55; if (q >= 1) a.hop = -1; else { y = Math.sin(Math.PI * q) * .3; sq = 1 + Math.sin(Math.PI * 2 * q) * .06; } }
  c.flame.visible = a.fly >= 0; if (a.fly >= 0) { a.fly += dt; y = .7 * (1 - Math.exp(-a.fly * 2)) + Math.sin(a.fly * 4) * .05; pose = 'cheer'; c.flame.scale.set(1, .9 + Math.random() * .3, 1); }
  const br = reduce ? 0 : Math.sin(u * 2.2) * .008; c.body.scale.set(1 / Math.sqrt(sq) - br, sq + br, 1 / Math.sqrt(sq) - br);
  const k = Z.poseKinds(pose); for (const n of ['L', 'R']) { const e = new T.Quaternion(); if (!reduce) e.setFromAxisAngle(V(0, 0, 1), k[n] == 'up' ? Math.sin(u * 7) * .2 : (n == 'L' ? 1 : -1) * Math.sin(u * 2.2) * .025); c['arm' + n].quaternion.slerp(e.multiply(Z.armTarget(c, a.o, n, k[n])), 1 - Math.exp(-dt * 11)); }
  if (face == 'normal' && !reduce && u % 3.7 < .13) face = 'blink'; if (c.face != face) c.setFace(face); c.root.position.set(a.x, y, a.z); c.root.rotation.y = a.ry;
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

/* ---------- 木板 ---------- */
const WL = 1.5, WD = 1.9, WT = .1, AMP = .12, pathW = u => -AMP * Math.cos(u / WL * Math.PI * 2), pathS = u => AMP * Math.PI * 2 / WL * Math.sin(u / WL * Math.PI * 2);
const cv = document.createElement('canvas'); cv.width = 1050; cv.height = 1330; const cg = cv.getContext('2d'), woodT = new T.CanvasTexture(cv); woodT.colorSpace = T.SRGBColorSpace; woodT.anisotropy = 8;
const side = Z.mat('#D9AE76', { roughness: .8, clearcoat: 0 }), face = Z.mat('#ffffff', { map: woodT, roughness: .8, clearcoat: 0 });
const wood = new T.Group(), woodIn = new T.Group(); wood.add(woodIn); saw.root.add(wood);
const plank = new T.Mesh(new T.BoxGeometry(WL, WT, WD), [side, side, face, side, side, side]); plank.castShadow = plank.receiveShadow = true; plank.position.set(WL / 2, WT / 2, 0); woodIn.add(plank);
let halves = null, trail = [], cut = null;
const cx = (u, w) => [u / WL * cv.width, (w + WD / 2) / WD * cv.height];
function drawWood() { const g = cg, w = cv.width, h = cv.height; g.fillStyle = '#E9C48F'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D2A468'; for (let i = 0; i < 38; i++) { g.lineWidth = 2 + i % 3 * 2; g.globalAlpha = .45; g.beginPath(); for (let x = 0; x <= w; x += 30) g.lineTo(x, i * 36 + Math.sin(x / 170 + i) * 9 + Math.sin(x / 60 + i * 2) * 2); g.stroke(); } g.globalAlpha = 1;
  g.setLineDash([26, 14]); g.lineWidth = 9; g.strokeStyle = '#24282E'; g.beginPath(); for (let i = 0; i <= 60; i++) g.lineTo(...cx(i / 60 * WL, pathW(i / 60 * WL))); g.stroke(); g.setLineDash([]);
  if (trail.length > 1) { g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = '#7A4315'; g.beginPath(); trail.forEach(p => g.lineTo(...cx(...p))); g.stroke(); } woodT.needsUpdate = true; }
function poseWood() { wood.position.set(BX, TOP + .012, 0); wood.rotation.y = cut.th; woodIn.position.set(-cut.u, 0, -cut.w); }
function resetWood() { trail = []; cut = { u: -.12, w: 0, th: Math.atan(pathS(0)), v: 0, r: 0, sx: 0, run: false, err: 0, n: 0, snap: 0 }; cut.w = pathW(0) - .12 * Math.tan(cut.th); if (halves) { woodIn.remove(halves); halves = null; } plank.visible = true; wood.visible = true; drawWood(); poseWood(); }
function split() { plank.visible = false; halves = new T.Group(); for (const s of [-1, 1]) { const sh = new T.Shape(), P = [[0, trail[0][1]], ...trail.filter(p => p[0] > 0 && p[0] < WL), [WL, trail.at(-1)[1]]]; P.forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](p[0], -(p[1] + s * .012))); sh.lineTo(WL, -s * WD / 2); sh.lineTo(0, -s * WD / 2); sh.closePath(); const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: WT, bevelEnabled: false }), side); m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = true; const g = new T.Group(); g.add(m); g.userData.s = s; halves.add(g); } woodIn.add(halves); }

/* 操作者的手：不戴手套、袖子捲高。模型在 hands.js */
const hands = makeHands(); saw.root.add(hands);
// 手的位置 [離鋸條多遠, 左右]；手掌約 60 公釐寬，兩手放在鋸條左右約 70 公釐的地方
const SIDE = .7, HP = { side: [[.62, SIDE], [.62, -SIDE]], front: [[.95, .04], [.75, -SIDE]], under: [[.62, .1], [.62, -SIDE]], one: [[.62, SIDE], null] };
let hp = 'side', hv = [[.62, .7], [.62, -.7]];

/* 木屑（物件池） */
const N = 90, dust = new T.InstancedMesh(new T.BoxGeometry(.03, .018, .022), Z.mat('#D8A765', { roughness: 1, clearcoat: 0 }), N), DP = Array.from({ length: N }, () => ({ l: 0, x: 0, y: -9, z: 0, a: 0, vx: 0, vy: 0, vz: 0 })); dust.frustumCulled = false; saw.root.add(dust); let di = 0; const M4 = new T.Matrix4(), Q4 = new T.Quaternion(), E4 = new T.Euler(), ONE = V(1, 1, 1);
const spit = () => { const p = DP[di = (di + 1) % N]; Object.assign(p, { l: 1, x: BX + .03, y: TOP + WT, z: (Math.random() - .5) * .08, vx: .2 + Math.random() * .7, vy: .5 + Math.random() * .7, vz: (Math.random() - .5) * 1.1, a: Math.random() * 6 }); };
const pileC = [[.9, .62], [1.35, -.72], [2.45, .55], [2.35, -.6]], piles = pileC.map(([x, z]) => { const g = new T.Group(); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.3, r = Math.random() ** .7 * .26, m = new T.Mesh(dust.geometry, dust.material); m.scale.setScalar(1.5 + Math.random()); m.position.set(Math.cos(a) * r, .02 + Math.max(0, .1 - r * .4) * Math.random(), Math.sin(a) * r); m.rotation.set(Math.random(), a, Math.random()); g.add(m); } g.position.set(x, TOP + .01, z); saw.root.add(g); g.visible = false; return g; });
const brush = new T.Group(); { const h = new T.Mesh(new T.CapsuleGeometry(.07, .8, 8, 16), Z.mats.O); h.rotation.z = -1.0; h.position.set(.42, .5, 0); const f = new T.Mesh(new T.BoxGeometry(.2, .14, .5), Z.mats.D); f.position.y = .26; const b = new T.Mesh(new T.BoxGeometry(.15, .22, .46), cotton); b.position.y = .11; brush.add(h, f, b); brush.traverse(x => { x.castShadow = true; }); } brush.visible = false; saw.root.add(brush); let sweep = null;
/* 檯面雜物 */
const mess = new T.Group(); { const r = new T.Mesh(new T.BoxGeometry(1.2, .03, .2), Z.mat('#F2C94C')); r.position.set(2.2, TOP + .035, .75); r.rotation.y = .3; mess.add(r); for (const [x, z] of [[2.5, -.4], [2.62, -.62], [2.35, -.75]]) { const s = new T.Mesh(new T.CylinderGeometry(.035, .02, .2, 10), Z.mats.G); s.rotation.z = Math.PI / 2; s.rotation.y = x * 5; s.position.set(x, TOP + .05, z); mess.add(s); } mess.traverse(x => { x.castShadow = true; }); } mess.visible = false; saw.root.add(mess);

/* ---------- 關卡 ---------- */
let mode = '', timers = [];
const later = (f, ms) => timers.push(setTimeout(f, ms));
const finish = (i, w, text) => { if (!st.done.includes(i)) st.done.push(i); save(); steps(); good(w, text); [523, 659, 784].forEach((h, k) => later(() => beep(h, .25), k * 110)); go(i < 6 ? `下一關：${STAGES[i + 1]}` : '', () => enter(i + 1)); ctrl(); };
function wipe() { timers.forEach(clearTimeout); timers = []; clearTimeout(bad.t); clearPins(); glow(); mode = ''; hands.visible = brush.visible = mess.visible = false; piles.forEach(p => p.visible = false); wood.visible = false; sweep = null; keys.clear(); handV = [0, 0]; hand = [0, 0]; ctl.enabled = true; for (const w of ['a', 'c']) { mood(w, 'normal'); act[w].fly = -1; } Object.assign(saw.st, { run: false, plugT: 1, leverT: 1, footT: .13, up: false, snapped: false }); if (Object.keys(act.a.look).length) { act.a.look = { goggles: 0 }; act.a.look = {}; build('a'); } }
const safeLook = () => { act.a.look = { card: false, tag: false, head: 'goggles' }; act.c.look = { card: false, tag: false, head: 'goggles' }; build('a'); build('c'); };
function enter(i) { wipe(); st.stage = i; save(); steps(); $('app').dataset.s = i; if (i > 1) safeLook(); else { act.c.look = {}; build('c'); act.a.look = {}; build('a'); } [intro, meet, wear, check, slice, trouble, tidy, quiz][i + 1](); resize(); }

function intro() {
  put('front'); mood('a', 'wink', 'wave'); mood('c', 'happy'); look(V(.1, 1.0, 1), 5.7, 4.1, [.18, .5, 1]);
  say('a', 'happy', '我是新隊員小零，今天第一次用線鋸機。阿Z 學長姐說，先過完七關，才能站到機器前面。陪我一起練吧！');
  ctrl(el('button', { className: 'link', textContent: '給老師：內容來源與待確認', onclick: () => $('info').showModal() }));
  const n = st.done.length; go(n ? (n < 7 ? '繼續練習' : '再練一次') : '開始練習', () => { if (n == 7) { st.done = []; st.miss = 0; st.pass = null; } const k = [0, 1, 2, 3, 4, 5, 6].find(x => !st.done.includes(x)); enter(k ?? 0); });
}
$('close').onclick = () => $('info').close();

function meet() {
  put('back'); let i = 0; const seen = new Set();
  const show = k => { i = k; seen.add(k); clearPins(); const [id, n, t, [w, h], d] = PARTS[k]; const p = W(saw.pos[id]()); look(p, w * 1.1, h * 1.1, d); glow(id); pin(n, () => W(saw.pos[id]()), null, 58); say(k % 2 ? 'c' : 'a', k % 2 ? 'normal' : 'focus', t); if (id == 'lever') saw.st.leverT = 0; else saw.st.leverT = 1;
    ctrl(opts(PARTS.map((q, j) => { const b = btn(q[1], () => show(j), '', j == k); if (seen.has(j) && j != k) b.classList.add('right'); return b; }))); const left = PARTS.findIndex((_, j) => !seen.has(j)); go(left < 0 ? '都認識了' : '下一個零件', () => { if (left >= 0) show(left); else { glow(); clearPins(); saw.st.leverT = 1; look(V(0, 1.2, 0), 5.2, 3, [.35, .35, 1]); finish(0, 'a', '八個零件都認識了！最重要的是鋸條和插頭：手離鋸條遠一點，要碰機器先拔插頭。'); } }); };
  show(0);
}

function wear() {
  put('dress'); const o = { goggles: false, gloves: true, cape: true, card: true }; look(V(.0, 1.02, 2.5), 2.6, 2.5, [.02, .1, 1]); act.c.x = 9;
  const dress = () => { act.a.look = { head: o.goggles ? 'goggles' : '', gloves: o.gloves, back: o.cape ? 'cape' : 'fins', card: o.card, tag: o.card }; build('a'); };
  const draw = () => ctrl(opts(Object.entries(WEAR).map(([k, [n]]) => btn(n, () => { o[k] = !o[k]; dress(); if (!reduce) act.a.hop = 0; draw(); }, o[k] ? '穿戴中' : '沒有穿戴', o[k]))));
  dress(); draw(); say('a', 'wow', '我這樣穿可以去用線鋸機了嗎？幫我把該戴的戴上，該拿掉的拿掉。');
  go('這樣可以了', () => { const w = Object.keys(WEAR).find(k => o[k] != WEAR[k][2]); if (w) return bad(WEAR[w][1]); mood('a', 'happy', 'cheer', true); self(); });
  const self = () => { const ok = new Set(); const d = () => { ctrl(opts(SELF.map((t, i) => btn(t, () => { ok.has(i) ? ok.delete(i) : ok.add(i); d(); }, '', ok.has(i))), true)); go('我都做到了', () => finish(1, 'c', '很好，小零和你都準備好了。每次開機前都要重新檢查一遍。'), ok.size < SELF.length); }; good('c', '小零穿對了。換你自己：低頭看看，做到的就勾起來。'); d(); };
}

function check() {
  put('back'); const s = saw.st; Object.assign(s, { plugT: 1, leverT: 0, up: true, footT: .5 }); mess.visible = true; resetWood(); wood.rotation.y = 0; woodIn.position.set(-.35, 0, 0); let messy = true;
  const V0 = () => look(V(.35, 1.15, .45), 5.6, 3.3, [.3, .42, 1]), Vb = () => look(W(V(BX, TOP + .4, 0)), 1.7, 1.55, [.45, .12, 1]);
  const live = () => { if (s.plugT) { bad('插頭還插著！萬一有人碰到開關，機器會突然動起來。先拔插頭，再碰機器。'); look(W(saw.pos.plug()), 2.8, 2, [.3, .6, 1]); return true; } };
  const footTxt = () => s.footT < WT - .012 ? '壓得太緊' : s.footT < WT + .035 ? '剛好碰到木板' : '離木板還有空隙';
  const draw = () => { const r = el('input', { type: 'range', min: 0, max: 100, value: Math.round((s.footT - .06) / .44 * 100), id: 'foot' }), lab = el('small', { textContent: footTxt() }); r.oninput = () => { if (s.plugT) { r.value = Math.round((s.footT - .06) / .44 * 100); live(); return; } if (!s._f) { s._f = 1; look(W(V(BX - .2, TOP + .25, 0)), 2, 1.5, [.5, .14, 1]); } s.footT = .06 + r.value / 100 * .44; lab.textContent = footTxt(); }; r.onchange = () => { s._f = 0; };
    ctrl(opts([
      btn('插頭', () => { s.plugT = s.plugT ? 0 : 1; look(W(saw.pos.plug()), 2.8, 2, [.3, .6, 1]); if (!s.plugT) say('c', 'happy', '拔掉了，現在可以放心碰機器。'); draw(); }, s.plugT ? '插著' : '已拔掉', !s.plugT),
      btn('清空檯面', () => { if (live()) return; messy = !messy; mess.visible = messy; look(W(V(1.9, TOP, 0)), 2.7, 2, [.6, .8, 1]); draw(); }, messy ? '尺和螺絲還在上面' : '只剩木板', !messy),
      btn('鋸條翻面', () => { if (live()) return; Vb(); if (s.leverT) return bad('鋸條還被拉緊，硬拆會彈開。先把張力桿豎起來放鬆，再翻面。'); s.up = !s.up; draw(); }, s.up ? '鋸齒朝上' : '鋸齒朝下', !s.up),
      btn('張力桿', () => { if (live()) return; s.leverT = s.leverT ? 0 : 1; look(W(V(1.7, 2.75, 0)), 2.4, 1.7, [.4, .25, 1]); draw(); }, s.leverT ? '扳平，鋸條拉緊' : '豎起，鋸條是鬆的', !!s.leverT)
    ]), el('label', { className: 'sl' }, '壓料腳高度', lab, r)); };
  V0(); draw(); say('c', 'normal', '上一個人沒有收好機器，這台有好幾個地方不對。找出來、調好，再按「檢查完成」。要從哪裡開始？');
  go('檢查完成', () => {
    if (live()) return; if (messy) { look(W(V(1.9, TOP, 0)), 2.7, 2, [.6, .8, 1]); return bad('檯面上還有尺和螺絲，震動會把它們帶到鋸條旁邊。只留要切的木板。'); }
    if (s.up) { Vb(); return bad('看鋸齒的方向，現在是朝上的，切的時候會把木板往上拉。鋸齒要朝下。'); }
    if (!s.leverT) { look(W(V(1.7, 2.75, 0)), 2.4, 1.7, [.4, .25, 1]); return bad('張力桿還豎著，鋸條是鬆的，一切就會歪掉或斷掉。把它扳平。'); }
    if (footTxt()[0] != '剛') { look(W(V(BX - .2, TOP + .25, 0)), 2, 1.5, [.5, .14, 1]); return bad(s.footT < WT ? '壓太緊，木板會推不動。往上調到剛好碰到。' : '壓料腳離木板太遠，木板會跟著鋸條跳起來。調到剛好碰到木板。'); }
    V0(); good('c', '全部正確。再看一眼，開關是關著的，才可以把插頭插回去。'); ctrl(); go('插上插頭', () => { s.plugT = 1; look(W(saw.pos.plug()), 2.8, 2, [.3, .6, 1]); later(V0, 1100); finish(2, 'a', '記住了：先拔插頭才調整，全部調好才插回去。'); });
  });
}

const CUTV = () => look(W(V(BX + .28, TOP + .12, 0)), 2.0, 1.7, [1, .66, .0]);
function slice() {
  put('back'); saw.st.footT = WT + .02; resetWood(); hands.visible = true; hp = 'side'; CUTV();
  say('a', 'wow', '換我站在機器前面了。我的手要放哪裡？選一個，看看位置對不對。'); go();
  ctrl(opts(HANDS.map(([id, n, t, ok]) => btn(n, () => { hp = id; if (!ok) return bad(t); good('c', t); ctrl(); go('倒數開機', count); })), true));
  const count = () => { go(); say('c', 'focus', '看著鋸條，手不要動。等鋸條轉穩了才開始推。'); [3, 2, 1, 0].forEach((n, i) => later(() => { $('num').textContent = n; $('num').classList.remove('hit'); void $('num').offsetWidth; $('num').classList.add('hit'); beep(n ? 440 : 880, .2); if (!n) { saw.st.run = true; later(ready, 1200); } }, i * 800)); };
}
function ready() {
  mode = 'cut'; cut.run = true; ctl.enabled = false; say('a', 'focus', '兩隻手一起往上推，木板就會前進。要往右切，左手多推一點；要往左切，右手多推一點。');
  const zone = () => el('b', { className: 'zone' }), one = (id, n) => el('div', { className: 'hand', id }, el('span', { textContent: n }), zone(), el('i'));
  const pad = el('div', { id: 'two', tabIndex: 0, ariaLabel: '左右手推木板。鍵盤：F 是左手、J 是右手；也可以用方向鍵，上是一起推，左右是轉彎' }, one('hL', '左手'), one('hR', '右手')); pad.setAttribute('role', 'application');
  const touch = matchMedia('(pointer:coarse)').matches;
  ctrl(el('div', { className: 'cut' }, el('div', {}, el('div', { className: 'meter' }, '鋸條壓力', el('div', {}, el('i', { id: 'mS' }))), el('div', { className: 'meter' }, '切割進度', el('div', { className: 'p' }, el('i', { id: 'mP' }))), el('p', { id: 'hint', textContent: touch ? '兩根拇指各推一邊，停在綠色那段' : '滑鼠往上拖，靠左是左手多推。鍵盤：F 左手、J 右手', style: 'font-size:15px;color:var(--gray);min-height:3em' })), pad));
  // 觸控：每根手指管一隻手。滑鼠只有一個指標，所以上下是一起推，左右是兩手的差別
  const own = new Map(), val = (e, r) => clamp((.8 - (e.clientY - r.top) / r.height) / .6, 0, 1);
  const set = e => { if (e.pointerType == 'mouse') { const r = pad.getBoundingClientRect(), y = val(e, r), x = clamp((e.clientX - r.left) / r.width * 2 - 1, -.8, .8) / .8; handV = mix(-x, y); } else handV[own.get(e.pointerId)] = val(e, pad.children[own.get(e.pointerId)].getBoundingClientRect()); };
  pad.onpointerdown = e => { e.preventDefault(); const r = pad.getBoundingClientRect(); own.set(e.pointerId, e.clientX < r.left + r.width / 2 ? 0 : 1); pad.setPointerCapture(e.pointerId); set(e); }; pad.onpointermove = e => { if (own.has(e.pointerId)) set(e); }; pad.onpointerup = pad.onpointercancel = e => { if (e.pointerType == 'mouse') handV = [0, 0]; else if (own.has(e.pointerId)) handV[own.get(e.pointerId)] = 0; own.delete(e.pointerId); }; go();
}
const keys = new Set(); let handV = [0, 0], hand = [0, 0];
// x 是鋸路要往哪邊（右為正），y 是推的力氣：往右切要左手多推
const mix = (x, y) => y ? [clamp(y + x * .42, 0, 1), clamp(y - x * .42, 0, 1)] : [0, 0];
const KEY2 = e => e.key.startsWith('Arrow') ? e.key : e.code == 'KeyF' || e.code == 'KeyJ' ? e.code : '';
addEventListener('keydown', e => { if (mode == 'cut' && KEY2(e)) { keys.add(KEY2(e)); e.preventDefault(); } }); addEventListener('keyup', e => keys.delete(KEY2(e))); addEventListener('blur', () => keys.clear());
function input() {
  let h = handV; if (keys.has('KeyF') || keys.has('KeyJ')) h = [keys.has('KeyF') ? .55 : 0, keys.has('KeyJ') ? .55 : 0]; else if (keys.size) h = mix((keys.has('ArrowRight') ? .6 : 0) - (keys.has('ArrowLeft') ? .6 : 0), keys.has('ArrowUp') ? .55 : keys.has('ArrowLeft') || keys.has('ArrowRight') ? .25 : 0);
  for (const g of navigator.getGamepads?.() || []) if (g && g.axes.length > 3) { const a = v => v < -.12 ? -v : 0; if (a(g.axes[1]) || a(g.axes[3])) h = [a(g.axes[1]), a(g.axes[3])]; }
  hand = h; return [clamp((h[0] - h[1]) * 1.2, -1, 1), (h[0] + h[1]) / 2];
}
function stepCut(dt) {
  const c = cut, [x, y] = input(); c.v = lerp(c.v, y, 1 - Math.exp(-dt * 6)); c.r = lerp(c.r, x, 1 - Math.exp(-dt * 8)); const inn = c.u > 0;
  const load = inn ? 1.25 * c.v ** 2 + Math.abs(c.r) * (c.v < .12 ? 1.15 : .5) : 0; c.sx = lerp(c.sx, load, 1 - Math.exp(-dt * 1.3));
  // 判定寬鬆：有一部分轉向由系統幫忙貼回線上。競賽模式建議把 .6 改成 0
  const want = Math.atan(pathS(clamp(c.u, 0, WL))) - clamp((c.w - pathW(clamp(c.u, 0, WL))) * 4, -.5, .5); c.th += (-c.r * 1.5 + (want - c.th) * .6) * c.v * dt; c.th = clamp(c.th, -1, 1);
  const v = c.v * .17 * dt; c.u += Math.cos(c.th) * v; c.w += Math.sin(c.th) * v;
  if (inn && v > 1e-5) { const l = trail.at(-1); if (!l || Math.hypot(l[0] - c.u, l[1] - c.w) > .008) { trail.push([c.u, c.w]); c.err += Math.abs(c.w - pathW(Math.min(WL, c.u))); c.n++; drawWood(); } if (Math.random() < c.v) spit(); }
  poseWood(); const m = $('mS'); if (m) { m.style.width = clamp(c.sx * 100, 0, 100) + '%'; m.className = c.sx > .7 ? 'hot' : ''; $('mP').style.width = clamp(c.u / WL * 100, 0, 100) + '%'; const h = $('hint'), t = c.sx > .7 ? (c.v > .6 ? '太快了，放慢一點！' : '轉太硬，邊推邊轉！') : Math.abs(c.w - pathW(clamp(c.u, 0, WL))) > .06 ? (c.w > pathW(clamp(c.u, 0, WL)) ? '偏左了，左手多推一點' : '偏右了，右手多推一點') : hand[0] + hand[1] > .2 && Math.min(...hand) < .05 ? '兩隻手都要推' : c.v > .1 ? '很穩，保持這樣' : ''; if (t && h.textContent != t) h.textContent = t; ['hL', 'hR'].forEach((id, i) => { $(id).lastChild.style.transform = `translateY(${-hand[i] * 90}px)`; }); }
  if (c.sx > 1) { mode = ''; c.run = false; saw.st.snapped = true; saw.st.run = false; ctl.enabled = true; crack(); ctrl(); bad(c.v > .6 ? '啪！推太快，鋸條撐不住斷了。放慢，讓鋸條自己切。' : '啪！鋸條被扭斷了。轉彎時要邊推邊轉，不能停在原地硬轉。'); go('換好鋸條再試一次', () => { saw.st.snapped = false; resetWood(); saw.st.run = true; ready(); }); }
  else if (c.u >= WL + .03) { mode = 'cutEnd'; c.run = false; c.t = 0; trail.push([WL, c.w]); split(); saw.st.run = false; ctl.enabled = true; const mm = c.err / Math.max(1, c.n) * 100; finish(3, 'a', `切開了！${mm < 1 ? '平均離線不到 1' : '平均離線 ' + Math.round(mm)} mm。切完先關機，等鋸條停了才拿木板。剛切完的鋸條很燙，不要摸。`); hands.visible = false; }
  if (Math.abs(c.w) > WD / 2 - .1) { resetWood(); bad('切到木板外面去了，換一塊重來。'); cut.run = true; }
}

function trouble() {
  put('back'); Object.assign(saw.st, { footT: WT + .02, run: true }); saw.st.rpm = 1; resetWood(); hands.visible = true; hp = 'side'; for (let u = 0; u < .8; u += .02) trail.push([u, pathW(u)]); Object.assign(cut, { u: .8, w: pathW(.8), th: Math.atan(pathS(.8)) }); drawWood(); poseWood(); CUTV(); go(); ctrl();
  say('a', 'focus', '切得很順，快要好了……');
  let off = false, un = false; const moving = () => saw.st.rpm > 0; // 順序照 MSJ401 手冊：關開關、等停、拔插頭
  const draw = () => ctrl(opts([
    btn('把木板抽出來', () => bad(!off ? '機器還在動！斷掉的鋸條會甩出來。手先離開，關掉開關。' : moving() ? '鋸條還在慢慢停，等它完全不動。' : !un ? '還沒拔插頭，開關被碰到就會再動起來。' : '木板先不要硬抽，斷掉的鋸條還卡在裡面。先告訴老師。')),
    btn('告訴老師', () => { if (!un) return bad(!off ? '要告訴老師，但先把機器關掉再去，不能讓它自己轉。' : moving() ? '等鋸條完全停下來，再離開機器。' : '先拔掉插頭，再去找老師。'); look(W(V(BX, TOP + .3, 0)), 2.6, 2, [.8, .5, 1]); finish(4, 'c', '順序完全正確：關開關、等它停、拔插頭、告訴老師。換鋸條由老師帶著做。'); }),
    btn('拔掉插頭', () => { if (un) return; if (!off) return bad('先按機器上的開關，那個最快。'); if (moving()) return bad('鋸條還在動，先看著它完全停下來，再去拔插頭。'); un = true; saw.st.plugT = 0; look(W(saw.pos.plug()), 2.8, 2, [.3, .6, 1]); good('a', '插頭拔掉了，現在不會突然動起來。最後呢？'); draw(); later(CUTV, 1500); }, un ? '已拔掉' : '', un),
    btn('關掉開關', () => { if (off) return; off = true; saw.st.run = false; hands.visible = false; look(W(saw.pos.switch()), 2.4, 1.9, [1, .2, .35]); good('a', '關掉了！可是鋸條還會動一下，先看著它。', 'focus'); draw(); later(CUTV, 1200); }, off ? '已關' : '', off)
  ]));
  later(() => { saw.st.snapped = true; crack(); mood('a', 'fail'); say('a', 'fail', '啪！鋸條斷了，木板卡在裡面，機器還在動！我該先做什麼？', 'bad'); draw(); look(W(V(BX + .05, TOP + .35, 0)), 1.9, 1.6, [1, .55, .6]); }, 2200);
}

function tidy() {
  put('back'); saw.st.run = true; saw.st.rpm = 1; saw.st.footT = WT; piles.forEach(p => { p.visible = true; p.scale.setScalar(1); }); const BV = () => look(W(V(1.6, TOP, 0)), 3.3, 2.5, [.65, .95, 1]); BV(); let off = false, un = false, left = 4;
  say('a', 'normal', '切完了！檯面上都是木屑，要怎麼收才安全？'); go();
  const draw = () => ctrl(opts([
    btn('用手撥掉木屑', () => bad(off && un ? '木屑又尖又細，會刺進手裡，旁邊還有鋸條。用刷子。' : '機器還沒關好，手不能伸到檯面上！')),
    btn('用嘴吹乾淨', () => bad('低頭吹會讓臉靠近鋸條，木屑還會飛進眼睛和鼻子。用刷子。')),
    btn('用刷子掃', () => { if (!off) return bad('機器還在轉，刷毛會被捲進去。先關開關。'); if (!un) return bad('還沒拔插頭。清潔的時候也要先拔插頭。'); BV(); brush.visible = true; brush.position.set(2.9, TOP + .02, 0); ctrl(); good('c', '對。點檯面上的「掃」，把四堆木屑掃乾淨。'); pileC.forEach(([x, z], i) => { const p = pin('掃', () => W(V(x, TOP + .1, z)), () => { if (sweep) return; p.e.remove(); pins = pins.filter(q => q != p); sweep = { i, t: 0 }; if (!--left) later(() => { brush.visible = false; look(V(0, 1.2, 0), 5.2, 3, [.35, .35, 1]); finish(5, 'a', '收好了！關機、拔插頭、用刷子清，下一個人來就能安心用。'); }, 1000); }); }); }),
    btn('拔掉插頭', () => { if (un) return; if (!off) return bad('先關開關再拔插頭。不然下次一插電，機器就會自己動。'); if (saw.st.rpm > 0) return bad('鋸條還沒停，等它完全不動再拔插頭。'); un = true; saw.st.plugT = 0; look(W(saw.pos.plug()), 2.8, 2, [.3, .6, 1]); say('a', 'happy', '插頭拔掉了。'); draw(); later(BV, 1300); }, un ? '已拔掉' : '', un),
    btn('關掉開關', () => { if (off) return; off = true; saw.st.run = false; say('a', 'happy', '關掉了，等鋸條慢慢停下來。'); draw(); }, off ? '已關' : '', off)
  ]));
  draw();
}

function quiz() {
  put('front'); look(V(.1, 1.0, 1), 5.7, 4.1, [.18, .5, 1]); const mix = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]); const list = mix(QUIZ).slice(0, 5); let right = 0;
  if (st.done.length < 6) { say('c', 'normal', `前面還有 ${6 - st.done.filter(x => x < 6).length} 關沒完成。六關都亮了，再來考試。`); ctrl(); const k = [0, 1, 2, 3, 4, 5].find(x => !st.done.includes(x)); if (k !== undefined) return go(`先去：${STAGES[k]}`, () => enter(k)); }
  const next = () => { if (!list.length) return passed(); const [q, a, why] = list[0]; say('c', 'normal', `第 ${right + 1} 題，共 5 題：${q}`); go(); const o = mix(a); ctrl(opts(o.map(t => btn(t, () => { list.shift(); if (t == a[0]) { right++; good('a', '答對了！' + why); } else { list.push([q, a, why]); bad(`這題再想想：${why}等一下會再問一次。`); } ctrl(); go(list.length ? '下一題' : '點火', next); })), true)); };
  next();
}
function passed() {
  if (!st.done.includes(6)) st.done.push(6); st.pass = st.pass || { t: Date.now(), miss: st.miss }; save(); steps(); go(); ctrl(); say('c', 'happy', '五題都答對，七格燈全亮。倒數到 0，就出發！', 'good');
  [3, 2, 1, 0].forEach((n, i) => later(() => { $('num').textContent = n; $('num').classList.remove('hit'); void $('num').offsetWidth; $('num').classList.add('hit'); beep(n ? 440 : 990, .25); if (!n) { for (const w of ['a', 'c']) { mood(w, 'happy', 'cheer'); act[w].fly = 0; } look(V(.1, 1.3, 1), 5.7, 4.7, [.18, .4, 1]); passCard(); } }, i * 800));
}
function passCard() {
  const d = new Date(st.pass.t), p = n => String(n).padStart(2, '0');
  ctrl(el('div', { className: 'pass' }, el('h2', { textContent: '線鋸機安全練習：通過' }), el('dl', {}, el('dt', { textContent: '機型' }), el('dd', { textContent: 'Makita MSJ401' }), el('dt', { textContent: '完成時間' }), el('dd', { textContent: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}` }), el('dt', { textContent: '練習中犯錯' }), el('dd', { textContent: st.pass.miss + ' 次' })), el('p', { textContent: '把這張卡給老師看。實際操作時，老師要在旁邊，也要聽老師的規定。' })));
  go('從頭再練一次', () => { st.done = []; st.miss = 0; st.pass = null; enter(0); });
}

/* ---------- 迴圈 ---------- */
let last = 0, clock = 0;
function tick(dt) {
  clock += dt; saw.step(dt); for (const w of ['a', 'c']) stepChar(w, clock, dt);
  if (mode == 'cut') stepCut(dt); else if (mode == 'cutEnd' && halves) { cut.t = Math.min(1, cut.t + dt); halves.children.forEach(g => { g.position.z = g.userData.s * .16 * cut.t; }); }
  if (hands.visible) { const t = HP[hp], sh = saw.st.rpm > .3 ? Math.sin(clock * 60) * .003 : 0; hands.children.forEach((h, i) => { h.visible = !!t[i]; if (!t[i]) return; let [x, z] = t[i], k = 7, up = 0, yaw = 0;
    if (hp == 'side' && (mode == 'cut' || cut.u > .3)) { // 手跟著木板前進，推一段就換回後面再推；左右手各自出力
      const go = Math.max(0, cut.u), ph = (go % .3) / .3, back = ph > .85 ? 1 - (ph - .85) / .15 : ph / .85, bx = Math.max(.1, Math.min(.62, WL - go - .05) - back * .2 - hand[i] * .1), bz = i ? -SIDE : SIDE; yaw = cut.th * .7; x = bx * Math.cos(yaw) + bz * Math.sin(yaw); z = bz * Math.cos(yaw) - bx * Math.sin(yaw); k = 14; up = ph > .85 ? .05 : 0; }
    hv[i][0] = lerp(hv[i][0], x, 1 - Math.exp(-dt * k)); hv[i][1] = lerp(hv[i][1], z, 1 - Math.exp(-dt * k)); h.rotation.y = yaw; h.position.set(BX + hv[i][0], TOP + WT + .09 + sh + up, hv[i][1]); h.aim(V(.9, .34, i ? -.2 : .2)); }); }
  DP.forEach((p, i) => { if (p.l > 0) { p.l -= dt * .7; p.x += p.vx * dt; p.z += p.vz * dt; p.vy -= dt * 5; p.y += p.vy * dt; if (p.y < TOP + .12 && p.x < 3.1 && Math.abs(p.z) < 1.17) { p.y = TOP + .12; p.vx *= .8; p.vz *= .8; p.vy = 0; } } M4.compose(q3.set(p.x, p.l > 0 ? p.y : -9, p.z), Q4.setFromEuler(E4.set(p.a, p.a * 2, 0)), ONE); dust.setMatrixAt(i, M4); }); dust.instanceMatrix.needsUpdate = true;
  if (sweep) { sweep.t += dt / .85; const [x, z] = pileC[sweep.i], k = sweep.t; brush.position.set(x + .3 - Math.sin(k * Math.PI * 3) * .18, TOP + .02, z + k * .5 * Math.sign(z) - .2 * Math.sign(z)); const p = piles[sweep.i]; p.scale.setScalar(Math.max(.01, 1 - k)); p.position.z = z + k * .5 * Math.sign(z); if (k >= 1) { p.visible = false; p.position.z = z; sweep = null; } }
  if (moving) { const k = 1 - Math.exp(-dt * 5); cam.position.lerp(goal.p, k); ctl.target.lerp(goal.t, k); if (cam.position.distanceTo(goal.p) < .01) moving = 0; } if (!reduce || moving || ctl.enabled) ctl.update(); placePins();
  if (AC && mot) { mot.g.gain.setTargetAtTime(on ? saw.st.rpm * .05 : 0, AC.currentTime, .05); mot.o.frequency.setTargetAtTime(40 + saw.st.rpm * 30 - (cut?.v || 0) * 8, AC.currentTime, .05); }
}
function resize() { const w = Math.max(1, $('stage').clientWidth), h = Math.max(1, $('stage').clientHeight); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); aim(!last); pins.forEach(p => { p.w = 0; }); placePins(); R.render(S, cam); }
async function start(d) {
  if (d && d.v == 1) st = { ...st, ...d };
  const f = Promise.all(['900 60px "Big Shoulders Stencil Display"', '700 60px "Space Grotesk"'].map(x => document.fonts.load(x, 'ZERO CREW 0123 MSJ')).concat(document.fonts.load('900 60px "Noto Sans TC"', '小零阿Z七八九年級中正創客社'))).catch(() => { }); await Promise.race([f, new Promise(r => setTimeout(r, 4000))]);
  portraits(); build('a'); build('c'); $('stage').prepend(R.domElement); new ResizeObserver(resize).observe($('stage')); resize();
  if (st.stage > 6) st.stage = -1; if (d) enter(st.stage); else enter(-1); resize(); aim(true); $('wait').remove();
  if (!window.ZZZ_TEST) R.setAnimationLoop(t => { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tick(dt); R.render(S, cam); });
}
const hot = window.claude?.hot; hot?.snapshot?.(() => st);
window.ZZZ = { get st() { return st; }, get cut() { return cut; }, pathW, pathS, keys, set pad(v) { handV = mix(...v); }, get hand() { return hand; }, saw, enter, tick, draw: () => R.render(S, cam), cam, get mode() { return mode; } };
const boot = d => start(d).catch(e => { console.error(e); const w = $('wait'); if (w) w.textContent = '3D 畫面沒有載入成功，請重新整理，或換一台支援 WebGL 的裝置。'; });
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
