import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as Z from './zzz-model.js';
import { makeWorld } from './world.js';
import { makeGLB, zip } from './export.js';
import { makeGif, ACTS, BGS } from './record.js';

const $ = i => document.getElementById(i), V = Z.V;
/* ---------- 選項表：要加新配件，在 zzz-model.js 畫好後加一行 ---------- */
const TOOL = { '': '空手', sign: '牌子', flag: '隊旗', pencil: '大鉛筆', wrench: '扳手', hammer: '鐵鎚', zprint: '立體 Z', trophy: '獎盃' };
const TABS = {
  常用: [],
  頭和手: [['head', '頭上', 't', { '': '不戴', helmet: '安全帽', goggles: '護目鏡', cap: '棒球帽', phones: '耳機', arrow: 'Z 軸箭頭', grad: '畢業帽' }], ['rh', '右手拿', 't', TOOL], ['lh', '左手拿', 't', TOOL], ['sign', '牌子上的字', 'p', Object.fromEntries(Z.SIGNS.map(x => [x, x]))]],
  背後: [['back', '背後', 't', { '': '不背', fins: '尾翼', pack: '0Z 火箭背包', jet: '雙噴射筒', cape: '披風' }], ['buddy', '飛行跟班', 't', { '': '沒有', rocket: '小火箭', sat: '小衛星', zcube: '飛行 Z' }]],
  表情動作: [['face', '表情', 'p', { normal: '待機', happy: '完成', focus: '專注', wow: '靈感', wink: '歡迎', fail: '失敗', sleep: '休眠 Z', zero: 'T-0' }], ['pose', '動作', 'p', { stand: '站好', wave: '打招呼', cheer: '歡呼', point: '指前面', march: '原地走' }]],
  隊員: [['grade', '年級（燈環、吊牌、識別證一起換）', 'p', { 1: '七年級', 2: '八年級', 3: '九年級' }], ['no', '編號', 'p', Object.fromEntries(['ZZ-00', 'ZZ-01', 'ZZ-02', 'ZZ-03', 'ZZ-04', 'ZZ-05'].map(x => [x, x]))], ['patch', '臂章屆別色', 'p', { '': '不貼', orange: '橘', green: '草綠', blue: '天藍' }], ['+', '身上掛的', 'm', { card: '識別證', tag: '疊層吊牌', apron: '工坊圍裙', skill: '技能勳章', match: '比賽勳章', help: '貢獻勳章' }], ['suit', '太空衣', 'p', { warm: '暖白', white: '純白', gray: '中灰', ink: '炭灰' }], ['light', '燈光', 'p', { orange: '金橘', white: '白' }]],
  帶走: []
};
const DOT = { patch: k => Z.COHORT[k], suit: k => Z.SUITS[k], light: k => ({ orange: '#FFA23A', white: '#fff' })[k] };
const READY = [['迎新', { pose: 'wave', face: 'wink' }], ['招生', { rh: 'sign', sign: '報名在這邊', face: 'happy', card: true }], ['出隊', { lh: 'flag', back: 'pack', pose: 'point', head: 'cap', buddy: 'rocket' }], ['動工', { head: 'goggles', apron: true, rh: 'hammer', lh: 'wrench', face: 'focus' }], ['畫草圖', { rh: 'pencil', apron: true, face: 'wow', buddy: 'zcube' }], ['列印完成', { rh: 'zprint', face: 'happy', head: 'phones', apron: true }], ['得獎', { rh: 'trophy', pose: 'cheer', face: 'happy', back: 'cape', match: true }], ['試飛', { head: 'helmet', back: 'jet', face: 'zero', buddy: 'rocket', pose: 'cheer' }], ['畢業', { head: 'grad', back: 'cape', grade: 3, face: 'happy', pose: 'wave', skill: true, match: true, help: true }]];
const blank = w => ({ ...Z.DEFAULTS[w], card: true, head: '', rh: '', lh: '', buddy: '' });

/* ---------- 狀態 ---------- */
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
let st = { v: 1, cur: 'a', duo: true, tab: '常用', move: !reduce, a: { ...blank('a'), ...READY[0][1], buddy: 'rocket' }, c: { ...blank('c'), rh: 'zprint', face: 'happy' } }, undo = [];
const KEY = 'zzz-dress-1';
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v == 1) st = { ...st, ...s, a: { ...st.a, ...s.a }, c: { ...st.c, ...s.c } }; } catch (e) { }
const say = t => { $('say').textContent = t || ''; };

/* ---------- 場景 ---------- */
const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .92; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const S = new T.Scene(); S.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .62;
const sun = new T.DirectionalLight(0xfff3e2, 2.1); sun.position.set(-3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: .1, far: 20 }); S.add(sun, sun.target);
const rim = new T.DirectionalLight(0xffc98a, 1.1); rim.position.set(4, 3, -4); S.add(rim);
const cam = new T.PerspectiveCamera(24, 1, .1, 120), ctl = new OrbitControls(cam, R.domElement);
Object.assign(ctl, { enablePan: false, enableDamping: true, minPolarAngle: .5, maxPolarAngle: 1.62 });
const sheet = document.createElement('canvas'); sheet.width = sheet.height = 256; { const g = sheet.getContext('2d'), r = g.createRadialGradient(128, 128, 10, 128, 128, 126); r.addColorStop(0, 'rgba(20,24,30,.5)'); r.addColorStop(.5, 'rgba(20,24,30,.22)'); r.addColorStop(1, 'rgba(20,24,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }
const shMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(sheet), transparent: true, depthWrite: false });
const mkShadow = () => { const s = new T.Mesh(new T.PlaneGeometry(3.1, 2.3), shMat.clone()); s.rotation.x = -Math.PI / 2; s.position.y = .02; return s; };

const act = {}; // 每隻的動作狀態，換裝重組時保留
for (const w of ['a', 'c']) act[w] = { x: 0, y: 0, z: 0, ry: 0, vy: 0, walk: 0, hop: -1, t0: w == 'a' ? 0 : 1.7, launch: -1, thrust: 0, sh: mkShadow(), arm: null };
const chars = {};
function build(w) {
  const old = chars[w]; if (old) { S.remove(old.root); act[w].arm = { L: old.armL.quaternion.clone(), R: old.armR.quaternion.clone() }; }
  const c = chars[w] = Z.makeChar(w, st[w]); const k = Z.poseKinds(st[w].pose);
  for (const n of ['L', 'R']) c['arm' + n].quaternion.copy(act[w].arm ? act[w].arm[n] : Z.armTarget(c, st[w], n, k[n]));
  S.add(c.root); S.add(act[w].sh);
}
const shown = () => world.on || st.duo ? ['a', 'c'] : [st.cur];
const world = makeWorld({ S, cam, ctl, act, chars, $, sun, done: () => { for (const w of ['a', 'c']) act[w].party = 3; } });

const size = () => { const b = $('stage').getBoundingClientRect(); return [Math.max(1, b.width), Math.max(1, b.height)]; };
function resize() { if (rec) return; const [w, h] = size(); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); if (!world.on) frame(); }
let far = 0, side = null;
function frame(reset) { // 讓角色剛好放進舞台
  const h = st.duo ? 4.2 : 4.1, w = st.duo ? 6.6 : 4.1, t = Math.tan(cam.fov * Math.PI / 360), d = Math.max(h / 2 / t, w / 2 / t / cam.aspect) * 1.08, y = 1.42;
  const dir = reset || !far ? V(st.duo ? 0 : -.32, .13, 1).normalize() : cam.position.clone().sub(ctl.target).normalize();
  far = d; ctl.target.set(0, y, 0); cam.position.copy(ctl.target).addScaledVector(dir, d); ctl.minDistance = d * .45; ctl.maxDistance = d * 1.5; ctl.update();
}
function place() { for (const w of ['a', 'c']) { const on = shown().includes(w), a = act[w]; chars[w].root.visible = a.sh.visible = on; if (!world.on) { a.x = st.duo ? (w == 'a' ? -1.55 : 1.55) : 0; a.z = 0; a.y = 0; a.vy = 0; a.ry = st.duo ? (w == 'a' ? .2 : -.2) : 0; a.walk = 0; } } }

/* ---------- 動作 ---------- */
const ease = (a, b, k) => a + (b - a) * k;
let puffs = [];
const pg = new T.SphereGeometry(1, 14, 10);
function puff(x, y, z, r = .16) { if (puffs.length > 60) return; const m = new T.Mesh(pg, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .8, depthWrite: false })); m.position.set(x + (Math.random() - .5) * .4, y, z + (Math.random() - .5) * .4); m.userData = { l: 1, r, vx: (Math.random() - .5) * 2.4, vz: (Math.random() - .5) * 2.4 }; S.add(m); puffs.push(m); }
// 錄動態圖時，把每個擺動的速度調成剛好整數圈，頭尾才接得起來
let rec = 0;
const fq = f => rec ? Math.max(1, Math.round(f * rec / Math.PI / 2)) * Math.PI * 2 / rec : f;
function animate(w, t, dt, move) {
  const c = chars[w], a = act[w], o = st[w], k = Z.poseKinds(o.pose); t += a.t0;
  let kind = { ...k }, y = 0, face = o.face, sway = 0, march = o.pose == 'march' && !world.on && move ? 1 : a.walk;
  // 倒數升空
  if (a.launch >= 0) {
    a.launch += dt; const q = a.launch, T0 = 2.4;
    if (q < T0) { const i = Math.floor(q / .6); face = ['three', 'two', 'one', 'zero'][i]; if (a.n != i) { a.n = i; if (a.lead) { $('num').textContent = 3 - i; $('num').classList.remove('hit'); void $('num').offsetWidth; $('num').classList.add('hit'); } } y = q > 1.8 ? Math.random() * .03 : 0; if (q > 1.8 && Math.random() < .6) puff(a.x, .15, a.z); }
    else { const u = q - T0; y = u < 3.4 ? .95 * (1 - Math.exp(-u * 2.2)) + Math.sin(u * 5) * .06 : Math.max(0, .95 * (1 - ((u - 3.4) / .75) ** 2)); sway = Math.sin(u * 3.2) * .07 * (u < 3.4 ? 1 : 0); face = u < 3.4 ? 'happy' : 'wow'; kind = { L: 'up', R: 'up' }; if (u < .8 && Math.random() < .7) puff(a.x, .15, a.z, .22); if (u > 4.15) { a.launch = -1; a.hop = 0; a.n = -1; } }
  }
  const burn = a.thrust || (a.launch > 1.9 && a.launch < 5.9); c.flame.visible = !!burn; if (burn) c.flame.scale.set(1, (a.launch > 0 && a.launch < 2.5 ? .45 : .95) + Math.random() * .25, 1);
  if (a.thrust) { kind = { L: 'up', R: 'up' }; }
  if (a.party > 0) { a.party -= dt; kind = { L: 'up', R: 'up' }; face = 'happy'; if (a.hop < 0) a.hop = 0; }
  // 跳一下
  let sq = 1; if (a.hop >= 0) { a.hop += dt; const u = a.hop / .62; if (u >= 1) a.hop = -1; else { y += Math.sin(Math.PI * u) * .5; sq = 1 + Math.sin(Math.PI * 2 * u) * .06; } }
  const br = move ? Math.sin(t * fq(2.2)) * .008 : 0;
  c.body.scale.set(1 / Math.sqrt(sq) - br, sq + br, 1 / Math.sqrt(sq) - br); const st8 = march ? Math.sin(t * fq(9)) : 0;
  c.body.position.y = Math.abs(st8) * .05 * march; c.body.rotation.z = st8 * .045 * march; c.body.rotation.x = world.on ? ease(c.body.rotation.x, a.walk * .09 + (a.thrust ? .08 : 0), .15) : 0;
  c.legL.rotation.x = -st8 * .55 * march; c.legR.rotation.x = st8 * .55 * march; if (a.y > .1 || y > .15) { c.legL.rotation.x = .18; c.legR.rotation.x = .3; }
  const target = { L: Z.armTarget(c, o, 'L', kind.L), R: Z.armTarget(c, o, 'R', kind.R) }, f = dt ? 1 - Math.exp(-dt * 11) : 1;
  for (const n of ['L', 'R']) { const s = n == 'L' ? 1 : -1, e = new T.Quaternion(); if (move) { if (kind[n] == 'up') e.setFromAxisAngle(V(0, 0, 1), Math.sin(t * fq(7)) * (o.pose == 'cheer' || a.launch > 0 ? .12 : .24)); else if (march) e.setFromAxisAngle(V(1, 0, 0), s * st8 * .5 * march); else e.setFromAxisAngle(V(0, 0, 1), s * Math.sin(t * fq(2.2)) * .025); } c['arm' + n].quaternion.slerp(e.multiply(target[n]), f); }
  Z.holdTool(c);
  if (face == 'normal' && move && t % (rec ? 4 : 3.7) < .13) face = 'blink'; if (c.face != face) c.setFace(face);
  c.root.position.set(a.x, a.y + y, a.z); c.root.rotation.set(0, a.ry, sway);
  const g = world.on ? world.ground(a.x, a.z, a.y) : 0, hgt = a.y + y - g; a.sh.position.set(a.x, g + .02, a.z); a.sh.scale.setScalar(Math.max(.35, 1 - hgt * .25)); a.sh.material.opacity = Math.max(.15, 1 - hgt * .35);
  if (c.buddy) { const b = c.buddy, r = w == 'a' ? 1.42 : 1.55, s = w == 'a' ? -1 : 1, bt = move ? t : 1.2;
    if (world.on || !st.duo) b.position.set(Math.sin(bt * fq(.9)) * r, 2.35 + Math.sin(bt * fq(2.3)) * .22, Math.cos(bt * fq(.9)) * r * .8); else b.position.set(s * (r - .2) + Math.sin(bt * fq(1.3)) * .22, 2.75 + Math.sin(bt * fq(2.1)) * .2, .1 + Math.cos(bt * fq(1.3)) * .4);
    if (o.buddy == 'rocket') { b.rotation.set(.12, Math.sin(bt * fq(1.3)) * .5, Math.sin(bt * fq(1.8)) * .38); b.getObjectByName('flame').scale.y = .38 * (move ? .8 + Math.random() * .5 : 1); } else b.rotation.set(.1, Math.sin(bt * fq(.8)) * .7, Math.sin(bt * fq(1.4)) * .15); }
}
let last = 0, clock = 0;
function tick(dt) {
  clock += dt; const busy = act.a.launch >= 0 || act.c.launch >= 0; if (world.on) world.step(dt);
  for (const w of shown()) animate(w, clock, dt, st.move || busy || world.on || !!rec);
  puffs = puffs.filter(p => { const u = p.userData; u.l -= dt * 1.4; if (u.l <= 0) { S.remove(p); p.material.dispose(); return false; } p.position.x += u.vx * dt; p.position.z += u.vz * dt; p.position.y += dt * .3; p.scale.setScalar(u.r * (1.8 - u.l)); p.material.opacity = u.l * .75; return true; });
  ctl.update();
}
const loop = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tick(dt); R.render(S, cam); };

/* ---------- 縮圖 ---------- */
const tc = new T.PerspectiveCamera(20, 1, .1, 60);
function shoot(obj, cv, dir, pad = 1.08) { // 用同一個 renderer 畫好再複製
  const hide = S.children.filter(x => x.visible && !x.isLight); hide.forEach(x => x.visible = false); S.add(obj); obj.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(obj), s = b.getBoundingSphere(new T.Sphere()); tc.aspect = cv.width / cv.height; tc.updateProjectionMatrix();
  tc.position.copy(s.center).addScaledVector(dir.clone().normalize(), s.radius * pad / Math.sin(tc.fov * Math.PI / 360)); tc.lookAt(s.center);
  R.setPixelRatio(1); R.setSize(cv.width, cv.height, false); R.render(S, tc); const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(R.domElement, 0, 0);
  S.remove(obj); hide.forEach(x => x.visible = true);
}
const items = {};
const itemPic = (k, v) => { const id = (k == 'lh' ? 'rh' : k) + v; if (!items[id]) { const c = items[id] = document.createElement('canvas'); c.width = c.height = 200; const d = { head: V(-.5, .35, 1), rh: V(-.35, .2, 1), back: V(-.6, .3, -1), buddy: V(-.4, .15, 1) }[k == 'lh' ? 'rh' : k]; if (v == 'cape') d.set(.5, .2, -1); shoot(Z.itemOnly(k, v), c, d, .92); } return items[id]; };
const presetPic = {};
function presets(w) { if (presetPic[w]) return presetPic[w]; return presetPic[w] = READY.map(([, q]) => { const o = { ...blank(w), ...q }, c = Z.makeChar(w, o), k = Z.poseKinds(o.pose), cv = document.createElement('canvas'); cv.width = 260; cv.height = 273; for (const n of ['L', 'R']) c['arm' + n].quaternion.copy(Z.armTarget(c, o, n, k[n])); Z.holdTool(c); c.root.remove(c.flame); shoot(c.root, cv, V(-.3, .12, 1), .8); return cv; }); }
const paste = (b, src) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); b.prepend(c); };

/* ---------- 面板 ---------- */
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
function panel() {
  const o = st[st.cur], B = $('body'), y = B.scrollTop, same = B.dataset.t == st.tab; B.dataset.t = st.tab;
  $('tabs').replaceChildren(...Object.keys(TABS).map(t => { const b = el('button', { textContent: t, onclick: () => { st.tab = t; panel(); save(); } }); b.role = 'tab'; b.ariaSelected = t == st.tab; return b; }));
  const out = [];
  if (st.duo) out.push(el('p', { textContent: `現在換的是${st.cur == 'a' ? '小零' : '阿Z'}。點另一隻就能換牠。`, style: 'margin-bottom:14px' }));
  if (st.tab == '常用') { const g = el('div', { className: 'grid big' }), pics = presets(st.cur); READY.forEach(([n, q], i) => { const b = el('button', { className: 'tile', onclick: () => set({ ...blank(st.cur), no: o.no, suit: o.suit, light: o.light, patch: o.patch, grade: o.grade, ...q }) }, n); b.ariaPressed = Object.keys(q).every(k => o[k] === q[k]); paste(b, pics[i]); g.append(b); }); out.push(g); }
  else if (st.tab == '帶走') out.push(takeaway());
  else for (const [k, n, type, vs] of TABS[st.tab]) {
    if (k == 'sign' && o.rh != 'sign' && o.lh != 'sign') continue;
    const f = el('fieldset', {}, el('legend', { textContent: n })), g = el('div', { className: type == 't' ? 'grid' : 'pills' });
    for (const [v, label] of (k == 'grade' || type != 'x') ? Object.entries(vs) : []) {
      const val = k == 'grade' ? +v : v, b = el('button', { onclick: () => set(type == 'm' ? { [v]: !st[st.cur][v] } : { [k]: val }) }, label); b.ariaPressed = type == 'm' ? !!o[v] : o[k] === val; b.dataset.k = k + ':' + v;
      if (type == 't') { b.className = v ? 'tile' : 'tile no'; if (v) paste(b, itemPic(k, v)); } else if (DOT[k] && v) b.prepend(el('i', { style: 'background:' + DOT[k](v) }));
      g.append(b);
    }
    f.append(g); out.push(f);
  }
  const fk = document.activeElement?.dataset?.k; B.replaceChildren(...out); B.scrollTop = same ? y : 0; if (fk) B.querySelector(`[data-k="${fk}"]`)?.focus();
  document.querySelectorAll('#who button').forEach(b => b.ariaPressed = st.duo ? b.dataset.w == 'duo' : b.dataset.w == st.cur);
  restore(); $('undo').disabled = !undo.length; $('mv').textContent = st.move ? '先別動' : '動起來';
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
const push = () => { undo.push(JSON.stringify({ cur: st.cur, a: st.a, c: st.c })); if (undo.length > 40) undo.shift(); };
function set(q) { push(); Object.assign(st[st.cur], q); build(st.cur); place(); act[st.cur].hop = st.move ? 0 : -1; say(''); refresh(); }
function refresh() { panel(); save(); }
function restore() { const [w, h] = size(); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h); }
$('who').onclick = e => { const w = e.target.dataset.w; if (!w) return; if (w == 'duo') st.duo = true; else { st.duo = false; st.cur = w; } for (const k of ['a', 'c']) act[k].launch = -1; place(); frame(true); say(''); refresh(); };
$('undo').onclick = () => { const s = undo.pop(); if (!s) return; Object.assign(st, JSON.parse(s)); build('a'); build('c'); place(); if (!st.duo) frame(); refresh(); };
$('mv').onclick = () => { st.move = !st.move; refresh(); };
$('rnd').onclick = () => { const any = a => a[Math.floor(Math.random() * a.length)], q = {}; for (const t of ['頭和手', '背後', '表情動作', '隊員']) for (const [k, , type, vs] of TABS[t]) { if (type == 'm') for (const m in vs) q[m] = Math.random() < .5; else if (!['no', 'patch', 'grade'].includes(k)) q[k] = any(Object.keys(vs)); } set(q); };
$('launch').onclick = () => { if (act.a.launch >= 0 || act.c.launch >= 0) return; shown().forEach((w, i) => { act[w].launch = 0; act[w].n = -1; act[w].lead = i == 0; }); say(''); };
// 點角色：一起上場時先選牠，已選到就跳一下
const ray = new T.Raycaster(); let down = null;
R.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
R.domElement.addEventListener('pointerup', e => { if (world.on || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const r = R.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); for (const w of shown()) if (ray.intersectObject(chars[w].root, true).length) { act[w].hop = 0; if (st.cur != w) { st.cur = w; refresh(); } return; } });
$('walk').onclick = () => { $('app').classList.add('walk'); $('hud').hidden = false; for (const w of ['a', 'c']) { act[w].launch = -1; act[w].hop = -1; } world.enter(st.cur); place(); resize(); };
$('exit').onclick = () => { world.leave(); $('app').classList.remove('walk'); $('hud').hidden = true; far = 0; place(); resize(); frame(true); };

/* ---------- 帶走 ---------- */
const dl = (async () => { try { return window.claude?.use ? await window.claude.use('downloads') : null; } catch (e) { return null; } })();
async function give(name, blob) {
  try { const d = await dl; if (d) await d.save({ filename: name, data: blob }); else if (window.claude) throw 0; else { const a = el('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } note('已下載。'); }
  catch (e) { note(e?.code == 'declined' ? '沒有下載。' : '沒有下載成功，請再按一次，或換一個瀏覽器試試。'); }
}
const note = t => { const n = $('note'); if (n) n.textContent = t; };
const gifOpt = { gact: 'now', gbg: '' };
const pills = (n, key, list) => el('fieldset', { style: 'margin:6px 0' }, el('legend', { textContent: n }), el('div', { className: 'pills' }, ...list.map(([v, t]) => { const b = el('button', { textContent: t, onclick: () => { gifOpt[key] = v; for (const x of b.parentNode.children) x.ariaPressed = x == b; } }); b.ariaPressed = gifOpt[key] === v; return b; })));
let gifUrl = '';
async function gifBlob(onProgress) {
  const keep = { clock, cam: cam.position.clone(), damp: ctl.enableDamping }, list = shown(); rec = ACTS[gifOpt.gact][1]; R.setAnimationLoop(null); ctl.enableDamping = false; $('num').hidden = true;
  const clean = () => { puffs.forEach(p => { S.remove(p); p.material.dispose(); }); puffs = []; for (const w of ['a', 'c']) Object.assign(act[w], { launch: -1, hop: -1, party: 0, n: -1, lead: false }); };
  const begin = () => { clean(); clock = 0; for (let i = 0; i < 40; i++) tick(.05); clock = 0; if (gifOpt.gact == 'launch') for (const w of list) act[w].launch = 0; };
  for (const w of ['a', 'c']) act[w].sh.visible = false;
  try { return await makeGif({ R, S, cam, target: ctl.target, step: tick, begin, act: gifOpt.gact, bg: gifOpt.gbg, size: size(), onProgress }); }
  finally { clean(); rec = 0; clock = keep.clock; cam.position.copy(keep.cam); ctl.enableDamping = keep.damp; ctl.update(); $('num').hidden = false; place(); restore(); resizeKeep(); if (!window.ZZZ_TEST) R.setAnimationLoop(loop); }
}
const resizeKeep = () => { const [w, h] = size(); cam.aspect = w / h; cam.updateProjectionMatrix(); R.render(S, cam); };
async function record() {
  if (rec) return; R.render(S, cam);
  const still = el('img', { src: R.domElement.toDataURL(), alt: '', style: 'position:absolute;inset:0;width:100%;height:100%' }), t = el('b', { textContent: '動態圖製作中 0%' }), cover = el('div', { id: 'cover' }, still, t);
  $('stage').append(cover); $('app').inert = true; note('製作中…'); await new Promise(r => setTimeout(r, 40)); let b = null;
  try { b = await gifBlob(p => { t.textContent = `動態圖製作中 ${Math.round(p * 100)}%`; }); } catch (e) { console.error(e); }
  $('app').inert = false; cover.remove(); if (!b) return note('動態圖沒有做成功，請再按一次。');
  if (gifUrl) URL.revokeObjectURL(gifUrl); gifUrl = URL.createObjectURL(b); const pic = $('gifpic'); if (pic) { pic.src = gifUrl; pic.hidden = false; }
  await give(`${st.duo ? '小零與阿Z' : st.cur == 'a' ? '小零' : '阿Z'}_${ACTS[gifOpt.gact][0]}.gif`, b);
}
function takeaway() {
  const b = (t, f) => el('button', { className: 'btn', textContent: t, onclick: async () => { note('製作中…'); await new Promise(r => setTimeout(r, 30)); await f(); } });
  const one = st.cur == 'a' ? '小零' : '阿Z';
  return el('div', { className: 'out' }, b('下載透明圖（PNG）', async () => { const c = picture(), x = await new Promise(r => c.toBlob(r, 'image/png')); await give(`${st.duo ? '小零與阿Z' : one}_換裝.png`, x); }), el('p', { textContent: '照舞台上現在的角度和動作拍，背景透明，可以直接放進海報或貼文。' }), pills('動態圖的動作', 'gact', Object.entries(ACTS).map(([k, v]) => [k, v[0]])), pills('動態圖的背景', 'gbg', Object.entries(BGS)), el('button', { className: 'btn', textContent: '下載動態圖（GIF）', onclick: record }), el('p', { textContent: '會自動循環播放，照舞台上現在的裝扮和角度錄。貼到深色或淺色底都可以用透明背景；想要邊緣更平滑，就選和貼文一樣的底色。' }), el('img', { id: 'gifpic', hidden: true, alt: '剛做好的動態圖' }), b(`下載${one}的 3D 模型（GLB）`, async () => { const g = await makeGLB(st.cur, st[st.cur]); await give(`${one}_3D模型.zip`, zip([[st.cur == 'a' ? 'xiaoling.glb' : 'az.glb', new Uint8Array(g)]])); }), el('p', { textContent: 'GLB 是通用的 3D 格式，Blender、Unity 等軟體都能開。壓縮檔裡的模型帶著現在的裝扮，還有待機、走路、打招呼三個動作。' }), el('p', { id: 'note', role: 'status', style: 'color:#fff' }));
}
function picture() {
  const [w, h] = size(), k = 2400 / Math.max(w, h); for (const p of ['a', 'c']) act[p].sh.visible = false;
  R.setPixelRatio(1); R.setSize(w * k, h * k, false); R.render(S, cam); const c = el('canvas', { width: R.domElement.width, height: R.domElement.height }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(R.domElement, 0, 0); place(); restore();
  const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 4) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const m = 24, o = el('canvas', { width: Math.max(1, x1 - x0) + 2 * m, height: Math.max(1, y1 - y0) + 2 * m }); o.getContext('2d').drawImage(c, m - x0, m - y0); return o;
}

/* ---------- 開始 ---------- */
async function start(d) {
  if (d && d.v == 1) st = { ...st, ...d };
  const f = (async () => { try { await Promise.all(['900 60px "Big Shoulders Stencil Display"', '700 60px "Space Grotesk"'].map(x => document.fonts.load(x, 'ZERO CREW 0123')).concat(document.fonts.load('900 60px "Noto Sans TC"', '小零阿Z七八九年級中正創客社歡迎加入報名在這邊一起動手做倒數到'), document.fonts.load('700 60px "Noto Sans TC"', '中正創客社七八九年級'))); } catch (e) { } })();
  await Promise.race([f, new Promise(r => setTimeout(r, 4000))]);
  build('a'); build('c'); place(); $('stage').prepend(R.domElement); panel(); restore(); resize(); frame(true); $('wait').remove();
  say('拖曳可以轉著看，點牠會跳一下。'); new ResizeObserver(resize).observe($('stage')); if (!window.ZZZ_TEST) R.setAnimationLoop(loop);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => st);
window.ZZZ = { gifOpt, gifBlob, get st() { return st; }, act, chars, tick, draw: () => R.render(S, cam), R, S, cam, ctl, world, picture, set, makeGLB, zip, start };
const boot = d => start(d).catch(e => { console.error(e); const w = $('wait'); if (w) w.textContent = '3D 畫面沒有載入成功，請重新整理，或換一台支援 WebGL 的裝置。'; });
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
