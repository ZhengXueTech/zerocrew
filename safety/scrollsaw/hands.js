// 操作者的手（不戴手套、袖子捲高），四台設備共用同一份。關節手的做法來自手工具教學的 tools.js。
// 單位：1 = 100 mm，再乘 SIZE。用法：hands.children[0] 是操作者的左手、[1] 是右手；
//   h.pose('flat')            平放：手指朝 -x、手心朝下，原點在手掌中心，離桌面約 .08
//   h.pose('grip')            握桿：桿子沿 z 軸（+z 靠手腕）、半徑 .1，右手的手掌在 +x、拇指在上面
//   h.pose('pinch')           捏住薄板：板子在 y = 0，四指在下、拇指在上，手指朝 -x
//   h.aim(V(x, y, z))         前臂往哪個方向離開手腕（機器座標）。位置和角度都設好以後再呼叫
import * as T from 'three';
import { mat } from './zzz-model.js';

export const SIZE = .85;
const V = (x, y, z) => new T.Vector3(x, y, z), Xx = () => V(1, 0, 0), Zx = () => V(0, 0, 1);
const SKIN = mat('#DDA77F', { roughness: .7, clearcoat: 0 }), NAIL = mat('#F3CDB4', { roughness: .4, clearcoat: .4 }), WHITE = mat('#F4F4F2', { roughness: .8, clearcoat: 0 });
const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
// 沿著點長出圓滑的管子，兩端收圓。rad 是每個點的 [半寬, 半厚]，hint(t) 是寬度方向
function skin(pts, rad, hint, m = SKIN) {
  const cv = new T.CatmullRomCurve3(pts, false, 'centripetal'), N = pts.length * 8, K = 24, pos = [], id = [], rows = [];
  const at = t => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i, e = k * k * (3 - 2 * k); return [0, 1].map(j => rad[i][j] + (rad[i + 1][j] - rad[i][j]) * e); };
  for (let i = 0; i <= 6; i++) rows.push([0, i / 6]); for (let i = 1; i < N; i++) rows.push([i / N, 1]); for (let i = 6; i >= 0; i--) rows.push([1, i / 6]);
  for (const [t, c] of rows) {
    const o = cv.getPoint(t), d = cv.getTangent(t), h = hint(t), u = h.addScaledVector(d, -h.dot(d)).normalize(), v = d.clone().cross(u), [a, b] = at(t), q = Math.sqrt(1 - (1 - c) ** 2);
    if (c < 1) o.addScaledVector(d, (t ? 1 : -1) * Math.min(a, b) * Math.sqrt(1 - q * q));
    for (let j = 0; j < K; j++) { const w = j / K * Math.PI * 2, x = Math.cos(w), y = Math.sin(w), p = o.clone().addScaledVector(u, a * q * Math.sign(x) * Math.abs(x) ** .8).addScaledVector(v, b * q * Math.sign(y) * Math.abs(y) ** .8); pos.push(p.x, p.y, p.z); }
  }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K; id.push(a, b, a + K, b, b + K, a + K); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals(); return mesh(g, m);
}
function finger(g, pts, r, hint, out) {
  g.add(skin(pts, pts.map((_, i) => { const k = r * (1 - i * .2 / (pts.length - 1)); return [k, k]; }), hint));
  const t = pts.at(-1), d = t.clone().sub(pts.at(-2)).normalize(), n = mesh(new T.SphereGeometry(1, 16, 12), NAIL); n.scale.set(r * .55, r * .25, r * .75); n.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(out.clone().cross(d).normalize(), out, d)); n.position.copy(t).addScaledVector(out, r * .68); g.add(n);
}

/* 三種手勢。平放和捏住畫的是左手（手指朝 -z、拇指在 +x 或 -x），握桿畫的是右手；wrist 是手腕的位置 */
const X4 = [-.27, -.09, .09, .26];
const MAKE = {
  flat(g) {
    const len = [.42, .54, .57, .5], f = [.066, .078, .08, .078], bz = [-.26, -.36, -.38, -.33], w = V(-.02, .1, .56);
    X4.forEach((x, i) => { const s = x * .16; finger(g, [V(x, .035, bz[i] + .12), V(x + s * .3, .06, bz[i] - len[i] * .3), V(x + s * .7, .03, bz[i] - len[i] * .72), V(x + s, -.01, bz[i] - len[i])], f[i], Xx, V(0, 1, 0)); });
    g.add(skin([V(0, .03, -.36), V(0, .05, -.12), V(-.01, .065, .2), w], [[.33, .085], [.36, .115], [.31, .135], [.17, .135]], Xx));
    finger(g, [V(.16, .04, .28), V(.31, .02, .08), V(.375, 0, -.12), V(.385, -.01, -.27)], .086, Xx, V(.45, .89, 0).normalize());
    g.rotation.y = Math.PI / 2; return w;
  },
  pinch(g) {
    const len = [.5, .57, .54, .42], f = [.078, .08, .078, .066], bz = [-.02, -.06, -.04, .03], w = V(.02, -.08, .8);
    X4.forEach((x, i) => { finger(g, [V(x, -.13, bz[i] + .14), V(x, -.17, bz[i] - len[i] * .25), V(x, -.14, bz[i] - len[i] * .7), V(x, -.1, bz[i] - len[i])], f[i], Xx, V(0, -1, 0)); });
    g.add(skin([V(0, -.14, -.02), V(0, -.16, .2), V(.01, -.15, .48), w], [[.33, .085], [.36, .12], [.3, .14], [.17, .135]], Xx));
    finger(g, [V(-.14, -.13, .44), V(-.28, .04, .22), V(-.26, .14, -.04), V(-.2, .1, -.27)], .088, Xx, V(0, 1, 0));
    g.rotation.y = Math.PI / 2; return w;
  },
  grip(g) {
    const r = .1, R = r + .07, A = (deg, rad, z) => V(Math.cos(deg * Math.PI / 180) * rad, Math.sin(deg * Math.PI / 180) * rad, z), out = deg => A(deg, 1, 0), w = V(R + .42, r + .36, .5);
    for (let i = 0; i < 4; i++) { const z = -.26 + i * .165, e = [-205, -212, -205, -190][i]; finger(g, [A(12, R + .05, z), A(-35, R + .03, z), A(-80, R + .01, z), A(-125, R, z), A(-168, R, z + .01), A(e, R, z + .02)], [.078, .082, .078, .068][i], Zx, out(e)); }
    const end = V(.88, 0, -.42).negate(); g.add(skin([A(14, R + .07, 0), V(R + .2, r + .14, .12), V(R + .33, r + .27, .3), w], [[.3, .09], [.33, .12], [.27, .14], [.17, .14]], t => Zx().lerp(end, Math.max(0, Math.min(1, (t - .3) / .7)))));
    finger(g, [V(R + .24, r + .26, .2), A(62, R + .16, .06), A(100, R + .06, -.08), A(128, R + .01, -.22), A(142, R + .005, -.31)], .092, Zx, out(140)); return w;
  }
};
/* 前臂和袖子：沿 +z 長出去，袖子很長，尾端在畫面外，末端也是封口的 */
const foreArm = () => { const g = new T.Group(), P = (...z) => z.map(k => V(0, 0, k)); g.add(skin(P(0, .5, 1.5), [[.17, .14], [.185, .165], [.25, .23]], Xx), skin(P(1.12, 1.2, 1.32), [[.29, .27], [.31, .29], [.3, .28]], Xx, WHITE), skin(P(1.25, 2, 9), [[.27, .25], [.32, .3], [.4, .38]], Xx, WHITE)); return g; };

function makeHand(side) { // side：1 左手、-1 右手
  const h = new T.Group(), arm = foreArm(), made = {}, wrist = V(0, 0, 0), M = new T.Matrix4(), Q = new T.Quaternion(); let now = ''; h.add(arm); arm.scale.setScalar(SIZE);
  h.pose = name => {
    if (name == now) return h; now = name;
    if (!made[name]) { const g = new T.Group(), flip = new T.Group(), left = name != 'grip', w = MAKE[name](g); g.updateMatrix(); w.applyMatrix4(g.matrix); flip.add(g); flip.scale.setScalar(SIZE); if (left && side < 0) flip.scale.z *= -1; if (!left && side > 0) flip.scale.x *= -1; h.add(flip); made[name] = { flip, w: w.multiply(flip.scale) }; }
    for (const k in made) made[k].flip.visible = k == name; wrist.copy(made[name].w); return h;
  };
  h.aim = dir => { const z = dir.clone().normalize(), x = V(0, 1, 0).cross(z).normalize(); Q.setFromRotationMatrix(M.makeBasis(x, z.clone().cross(x), z)); arm.quaternion.copy(h.quaternion).invert().multiply(Q); arm.position.copy(wrist); };
  h.pose('flat').aim(V(.85, .3, side * .3)); return h;
}
export function makeHands() { const g = new T.Group(); g.add(makeHand(1), makeHand(-1)); g.visible = false; return g; }
