// 操作者的手（不戴手套、袖子捲高），四台設備共用同一份。手的模型在 hand.js（和手工具教學同一份）。
// 單位：1 = 100 mm，再乘 SIZE。用法：hands.children[0] 是操作者的左手、[1] 是右手；
//   h.pose('flat')            平放：手指朝 -x、手心朝下，原點在手掌中心，離桌面約 .08
//   h.pose('grip')            握桿：桿子沿 z 軸（+z 靠手腕）、半徑 .1，右手的手掌在 +x、前臂往 +y，拇指靠 -z 那一端
//   h.pose('pinch')           捏住薄板：板子在 y = 0，四指在下、拇指在上，手指朝 -x
//   h.aim(V(x, y, z))         前臂往哪個方向離開手腕（機器座標）。位置和角度都設好以後再呼叫
import * as T from 'three';
import { mat } from './zzz-model.js';
import { makeHand } from './hand.js';

export const SIZE = .85;
const D = Math.PI / 180, LOOK = { skin: mat('#DDA77F', { roughness: .7, clearcoat: 0 }), nail: mat('#F3CDB4', { roughness: .4, clearcoat: .4 }), cloth: mat('#F4F4F2', { roughness: .8, clearcoat: 0 }), bend: true, reach: 9 };
/* 每種手勢的關節角度（度）。f：食指到小指 [張開, 三節各彎多少]；t：拇指；e：手的方向；w：手腕位置（照右手寫，左手會鏡射） */
const POSE = {
  flat: { f: [[3, -2.6, 14, 7], [1, -2.7, 15, 8], [-2, -2.7, 15, 8], [-5, -2.1, 14, 7]], t: [22, -1.9, 0, 8, 10], e: [-2, 0, 0], w: [0, .11, .62] },
  pinch: { f: [[3, -4.2, 15.2, 7.6], [1, -3.4, 15.2, 7.6], [-2, -3.6, 15.2, 7.6], [-6, -4.8, 15.2, 7.6]], t: [36.3, 15.6, -50, 54.5, 27], e: [0, 0, 180], w: [0, -.13, .75] },
  grip: { f: [[3, 64, 80, 52], [-4, 76, 88, 51], [-3, 74, 91, 49], [-1, 59, 88, 40]], t: [53, 30, -41, 30, 65], e: [-74.9, 2.5, -103.3], w: [0.26, 0.684, 0.323] }
};
function hand(side) { // side：1 左手、-1 右手
  const h = new T.Group(), made = {}, Q = new T.Quaternion(), v = new T.Vector3(); let now = '';
  h.pose = name => {
    if (name == now) return h; now = name;
    if (!made[name]) { const p = POSE[name], m = -side, g = new T.Group(), o = made[name] = { g, m: makeHand(p, { ...LOOK, left: side > 0 }) }; o.m.rotation.set(p.e[0] * D, p.e[1] * D * m, p.e[2] * D * m, 'YXZ'); o.m.position.set(p.w[0] * m, p.w[1], p.w[2]); g.scale.setScalar(SIZE); if (name != 'grip') g.rotation.y = Math.PI / 2; g.add(o.m); h.add(g); }
    for (const k in made) made[k].g.visible = k == name; return h;
  };
  h.aim = dir => { const o = made[now]; Q.copy(h.quaternion).multiply(o.g.quaternion).multiply(o.m.quaternion).invert(); o.m.bend(v.copy(dir).applyQuaternion(Q)); };
  h.pose('flat').aim(v.set(.85, .3, side * .3)); return h;
}
export function makeHands() { const g = new T.Group(); g.add(hand(1), hand(-1)); g.visible = false; return g; }
