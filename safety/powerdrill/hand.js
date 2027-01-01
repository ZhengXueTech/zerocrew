// 會動關節的手：骨架（和真手一樣的長度比例）加上一整片連續的皮膚。教學裡每一隻手都從這裡做出來。
// 單位：1 = 10 公分。原點在手腕，手指朝 -z、手心朝 -y，右手的拇指在 -x 那邊；左手是右手的鏡像。
import * as T from 'three';

/* ---------- 骨架 ---------- */
const MCP = [[-.235, .0, -.86], [-.06, .022, -.885], [.105, .012, -.835], [.255, -.022, -.755]], LEN = [[.4, .235, .165], [.44, .27, .175], [.41, .255, .17], [.31, .185, .155]];
const RAD = [[.098, .083, .073, .062], [.1, .085, .075, .064], [.095, .08, .07, .06], [.084, .068, .06, .053]], TR = [.125, .108, .09, .07], TL = [.4, .3, .22], CMC = [-.17, -.05, -.17];
const D = Math.PI / 180, add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const turn = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), x = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };
// pose.f：食指到小指，每指 [張開, 第一節彎, 第二節彎, 第三節彎]（度）；pose.t：拇指 [往外張, 往手心, 轉向, 第一節彎, 第二節彎]
export function joints(pose) {
  const fing = pose.f.map(([a, ...b], i) => { const fa = [-Math.sin(a * D), 0, -Math.cos(a * D)]; let p = MCP[i], q = 0; return [p, ...LEN[i].map((l, j) => { q += b[j] * D; return p = add(p, add(fa.map(x => x * Math.cos(q)), [0, -1, 0], Math.sin(q)), l); })]; });
  const [o, i, w, b1, b2] = pose.t.map(x => x * D), m = unit([-Math.sin(o) * Math.cos(i), -Math.sin(i), -Math.cos(o) * Math.cos(i)]); let ax = unit(cross(m, unit(add([.75, -.65, 0], m, -dot([.75, -.65, 0], m))))); ax = turn(ax, m, w);
  const p1 = add(CMC, m, TL[0]), d2 = turn(m, ax, b1), p2 = add(p1, d2, TL[1]), d3 = turn(d2, ax, b2); return { fing, thumb: [CMC, p1, p2, add(p2, d3, TL[2])], flex: ax };
}
export const radii = { RAD, TR };

/* ---------- 皮膚：每一節是兩端粗細不同的圓柱，用平滑聯集接起來。手指和手指之間不融合，所以會有指縫 ---------- */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const cone = (px, py, pz, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], x = px - a[0], y = py - a[1], z = pz - a[2], t = Math.max(0, Math.min(1, (x * bx + y * by + z * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(x - bx * t, y - by * t, z - bz * t) - ra - (rb - ra) * t; };
export function skinOf(pose, H = .027) {
  const J = joints(pose), arm = unit(pose.arm || [0, .12, 1]), side = unit(cross([0, 1, 0], arm)), W = [0, 0, .02], palm = [], groups = [];
  MCP.forEach((p, i) => palm.push([[[-.1, -.035, 0, .1][i] * .8, 0, -.06], add(p, [0, -.008, 0]), .118, RAD[i][0] * 1.02])); palm.push([[.12, -.05, -.14], [.2, -.05, -.5], .115, .1], [[-.1, -.045, -.2], [-.12, -.03, -.62], .11, .085]);
  for (const s of [-1, 1]) { const e = add(add(W, arm, .55), side, s * .075), g = add(add(W, arm, 1.35), side, s * .09); palm.push([[s * .062, 0, -.05], add(add(W, arm, .12), side, s * .06), .118, .112], [add(add(W, arm, .12), side, s * .06), e, .112, .15], [e, g, .15, .19]); }
  J.fing.forEach((p, i) => groups.push([0, 1, 2].map(j => [p[j], p[j + 1], RAD[i][j], RAD[i][j + 1]]))); groups.push([0, 1, 2].map(j => [J.thumb[j], J.thumb[j + 1], TR[j], TR[j + 1]]));
  const all = [...palm, ...groups.flat()], lo = [9, 9, 9], hi = [-9, -9, -9]; for (const [a, b, r, q] of all) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], a[k] - r, b[k] - q); hi[k] = Math.max(hi[k], a[k] + r, b[k] + q); } for (let k = 0; k < 3; k++) { lo[k] -= H * 3; hi[k] += H * 3; }
  const n = lo.map((l, k) => Math.ceil((hi[k] - l) / H) + 1), N = n[0] * n[1] * n[2], at = (i, j, k) => i + n[0] * (j + n[1] * k), M = .13;
  const paint = (list, k0) => { const f = new Float32Array(N).fill(9); for (const [a, b, r, q] of list) { const s = [0, 1, 2].map(k => [Math.max(0, Math.floor((Math.min(a[k] - r, b[k] - q) - M - lo[k]) / H)), Math.min(n[k] - 1, Math.ceil((Math.max(a[k] + r, b[k] + q) + M - lo[k]) / H))]); for (let k = s[2][0]; k <= s[2][1]; k++) for (let j = s[1][0]; j <= s[1][1]; j++) for (let i = s[0][0]; i <= s[0][1]; i++) { const c = at(i, j, k), d = cone(lo[0] + i * H, lo[1] + j * H, lo[2] + k * H, a, b, r, q); f[c] = f[c] > 8 ? d : smin(f[c], d, k0); } } return f; };
  const P = paint(palm, .1), F = new Float32Array(N).fill(9); groups.forEach((g, q) => { const f = paint(g, .03), kk = q == 4 ? .1 : .055; for (let i = 0; i < N; i++) { const d = P[i] > 8 ? f[i] : f[i] > 8 ? P[i] : smin(P[i], f[i], kk); if (d < F[i]) F[i] = d; } });
  /* 把距離場變成網格（surface nets） */
  const pos = [], nor = [], idx = [], cell = new Int32Array(N).fill(-1), E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], v = new Float32Array(8);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) { let m = 0; for (let c = 0; c < 8; c++) { v[c] = F[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; } if (!m || m == 255) continue; let x = 0, y = 0, z = 0, q = 0; for (const [a, b] of E) if ((v[a] < 0) != (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; q++; }
    cell[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / q) * H, lo[1] + (j + y / q) * H, lo[2] + (k + z / q) * H); let gx = 0, gy = 0, gz = 0; for (let c = 0; c < 8; c++) { gx += (c & 1 ? 1 : -1) * v[c]; gy += (c & 2 ? 1 : -1) * v[c]; gz += (c & 4 ? 1 : -1) * v[c]; } const l = Math.hypot(gx, gy, gz) || 1; nor.push(gx / l, gy / l, gz / l); }
  const quad = (a, b, c, d, flip) => { if (Math.min(a, b, c, d) < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const s = F[at(i, j, k)] < 0; if (s != F[at(i + 1, j, k)] < 0) quad(cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j, k)], cell[at(i, j - 1, k)], !s); if (s != F[at(i, j + 1, k)] < 0) quad(cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k)], cell[at(i, j, k - 1)], !s); if (s != F[at(i, j, k + 1)] < 0) quad(cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i, j, k)], cell[at(i - 1, j, k)], !s); }
  return { pos, nor, idx, J, arm, W };
}

/* ---------- 組成一隻手 ---------- */
// bend：前臂可以隨時改方向，用 g.bend(方向)（手自己的座標）。reach：袖子多長
export function makeHand(pose, { left = false, skin, nail, cloth, bend = false, reach = 5 }) {
  const s = skinOf(pose), sx = left ? -1 : 1, g = new T.Group(), geo = new T.BufferGeometry(); for (let i = 0; i < s.pos.length; i += 3) { s.pos[i] *= sx; s.nor[i] *= sx; } if (left) for (let i = 0; i < s.idx.length; i += 3) [s.idx[i], s.idx[i + 1]] = [s.idx[i + 1], s.idx[i]];
  geo.setAttribute('position', new T.Float32BufferAttribute(s.pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(s.nor, 3)); geo.setIndex(s.idx); const put = (q, m) => { const o = new T.Mesh(q, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  if (!bend) put(geo, skin); else {
    /* 手腕前後的皮膚慢慢從「跟著手」變成「跟著前臂」。沿著手和前臂的角平分線量：前臂往旁邊或往上彎的時候，整段前臂才會跟袖子一起動 */
    const mid = unit([s.arm[0], s.arm[1], s.arm[2] + 1]), n = s.pos.length / 3, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { let k = Math.max(0, Math.min(1, ((s.pos[i * 3] * sx - s.W[0]) * mid[0] + (s.pos[i * 3 + 1] - s.W[1]) * mid[1] + (s.pos[i * 3 + 2] - s.W[2]) * mid[2] + .16) / .42)); k = k * k * (3 - 2 * k); si[i * 4 + 1] = 1; sw[i * 4] = 1 - k; sw[i * 4 + 1] = k; }
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); const o = new T.SkinnedMesh(geo, skin), b0 = new T.Bone(), b1 = g.arm = new T.Bone(); b1.position.set(...s.W); b0.add(b1); o.add(b0); o.updateMatrixWorld(true); o.bind(new T.Skeleton([b0, b1])); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o);
    const rest = new T.Vector3(s.arm[0] * sx, s.arm[1], s.arm[2]), q = new T.Vector3(); g.bend = d => { b1.quaternion.setFromUnitVectors(rest, q.copy(d).normalize()); return g; };
  }
  /* 指甲：在最後一節的手背那一面 */
  const V = a => new T.Vector3(a[0] * sx, a[1], a[2]), tip = (p, back, r) => { const d = unit(add(p[3], p[2], -1)), o = unit(add(back, d, -dot(back, d))), c = add(add(p[3], d, r * .04), o, r * .72), n = put(new T.SphereGeometry(1, 20, 14), nail), a = V(d), b = V(o); n.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(b.clone().cross(a), b, a)); n.scale.set(r * .66, r * .42, r * .9); n.position.copy(V(c)); };
  s.J.fing.forEach((p, i) => { const a = pose.f[i][0] * D; tip(p, cross([Math.cos(a), 0, -Math.sin(a)], unit(add(p[3], p[2], -1))), RAD[i][3]); });
  { const p = s.J.thumb, d = unit(add(p[3], p[2], -1)); tip(p, cross(d, s.J.flex), TR[3]); }
  /* 袖子 */
  const a = V(s.arm), w = V(s.W), sl = put(new T.LatheGeometry([[.2, 0], [.27, -.03], [.305, .02], [.31, .3], [.36, 1.2], [.42, reach], [0, reach]].map(p => new T.Vector2(...p)), 40), cloth); sl.position.copy(w).addScaledVector(a, .85); if (bend) { sl.position.sub(w); g.arm.add(sl); } sl.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), a); return g;
}
