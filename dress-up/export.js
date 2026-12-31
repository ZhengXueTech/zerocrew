// 匯出 GLB（通用 3D 格式），附三個動作；zip() 是不壓縮的簡單打包
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import * as Z from './zzz-model.js';
export async function makeGLB(who, o) {
  const c = Z.makeChar(who, o), k = Z.poseKinds(o.pose), rest = {};
  for (const n of ['L', 'R']) { c['arm' + n].quaternion.copy(Z.armTarget(c, o, n, k[n])); rest[n] = Z.armTarget(c, o, n, 'rest'); } Z.holdTool(c);
  const N = 24, ax = (x, y, z, a) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z), a), up = Z.armTarget(c, o, 'R', 'up');
  const track = (node, sec, f) => { const t = [], v = []; for (let i = 0; i <= N; i++) { t.push(sec * i / N); v.push(...f(i / N * Math.PI * 2).toArray()); } return new T.QuaternionKeyframeTrack(node + '.quaternion', t, v); };
  const bob = (sec, f) => { const t = [], v = []; for (let i = 0; i <= N; i++) { t.push(sec * i / N); v.push(0, f(i / N * Math.PI * 2), 0); } return new T.VectorKeyframeTrack('body.position', t, v); };
  const arms = (sec, f, g) => [track('arm_L', sec, a => f(a).multiply(rest.L)), track('arm_R', sec, a => (g || f)(a))];
  const clips = [
    new T.AnimationClip('idle', 2.8, [bob(2.8, a => Math.sin(a) * .012), ...arms(2.8, a => ax(0, 0, 1, Math.sin(a) * .03), a => ax(0, 0, 1, -Math.sin(a) * .03).multiply(rest.R))]),
    new T.AnimationClip('walk', .8, [bob(.8, a => Math.abs(Math.sin(a)) * .05), track('leg_L', .8, a => ax(1, 0, 0, -Math.sin(a) * .55)), track('leg_R', .8, a => ax(1, 0, 0, Math.sin(a) * .55)), ...arms(.8, a => ax(1, 0, 0, Math.sin(a) * .5), a => ax(1, 0, 0, -Math.sin(a) * .5).multiply(rest.R))]),
    new T.AnimationClip('wave', 1, [track('arm_L', 1, () => rest.L.clone()), track('arm_R', 1, a => ax(0, 0, 1, Math.sin(a) * .24).multiply(up))])
  ];
  return new GLTFExporter().parseAsync(c.root, { binary: true, animations: clips, onlyVisible: true });
}
const tb = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export function zip(files) {
  const out = [], dir = []; let off = 0;
  for (const [name, data] of files) {
    let c = ~0; for (const b of data) c = tb[(c ^ b) & 255] ^ (c >>> 8); c = ~c >>> 0;
    const nm = new TextEncoder().encode(name), h = (sig, extra) => { const v = new DataView(new ArrayBuffer(extra ? 46 : 30)); let p = 0; const w2 = x => { v.setUint16(p, x, true); p += 2; }, w4 = x => { v.setUint32(p, x, true); p += 4; }; w4(sig); if (extra) w2(20); w2(20); w2(0x800); w2(0); w2(0); w2(0x5A21); w4(c); w4(data.length); w4(data.length); w2(nm.length); w2(0); if (extra) { w2(0); w2(0); w2(0); w4(0); w4(off); } return new Uint8Array(v.buffer); };
    dir.push(h(0x02014b50, true), nm); const l = h(0x04034b50); out.push(l, nm, data); off += l.length + nm.length + data.length;
  }
  const n = dir.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, n, true); e.setUint32(16, off, true);
  return new Blob([...out, ...dir, e.buffer], { type: 'application/zip' });
}
