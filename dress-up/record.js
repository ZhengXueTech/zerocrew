// 動態圖（GIF）：把舞台上的動作一格一格畫下來。頭尾接得起來，會一直循環。
import * as T from 'three';
import { GIFEncoder, quantize, applyPalette } from './lib/gifenc.js';
export const ACTS = { now: ['現在的動作', 4, 80], launch: ['點火升空', 8, 100], spin: ['轉一圈', 4, 80] }; // 名稱、秒數、格數
export const BGS = { '': '透明', '#FFFFFF': '白', '#24282E': '炭灰' };
const MAX = 480;
// step(秒) 讓動作往前走；begin() 重設到開頭
export async function makeGif({ R, S, cam, target, step, begin, act, bg, size, onProgress }) {
  const [, sec, frames] = ACTS[act], [w, h] = size, dt = sec / frames, home = cam.position.clone(), arm = home.clone().sub(target);
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), rest = () => new Promise(r => setTimeout(r, 0));
  const pose = i => { if (act == 'spin') cam.position.copy(target).add(arm.clone().applyAxisAngle(new T.Vector3(0, 1, 0), i / frames * Math.PI * 2)); else cam.position.copy(home); cam.lookAt(target); };
  const grab = () => { R.render(S, cam); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(R.domElement, 0, 0, cv.width, cv.height); return g.getImageData(0, 0, cv.width, cv.height).data; };
  R.setPixelRatio(1);
  try {
    // 第一輪：小圖快速走一遍，找出整段動作會用到的範圍
    const k = 200 / Math.max(w, h), sw = Math.round(w * k), sh = Math.round(h * k); let x0 = sw, y0 = sh, x1 = 0, y1 = 0;
    R.setSize(sw, sh, false); cv.width = sw; cv.height = sh; begin();
    for (let i = 0; i < frames; i++) { step(dt); if (i % 2) continue; pose(i); const d = grab(); for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (d[(y * sw + x) * 4 + 3] > 100) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (i % 10 == 0) { onProgress(i / frames * .2); await rest(); } }
    if (x1 < x0) throw new Error('empty');
    x0 = Math.max(0, x0 - 4) / k; y0 = Math.max(0, y0 - 4) / k; x1 = Math.min(sw, x1 + 5) / k; y1 = Math.min(sh, y1 + 5) / k;
    const cw = x1 - x0, ch = y1 - y0, z = MAX / Math.max(cw, ch), W = Math.round(cw * z), H = Math.round(ch * z);
    // 第二輪：正式畫。先收集全部的格，再配一組共用的 255 色，顏色才不會閃
    R.setSize(W, H, false); cv.width = W; cv.height = H; cam.setViewOffset(w, h, x0, y0, cw, ch); begin();
    const all = [], pick = [];
    for (let i = 0; i < frames; i++) {
      step(dt); pose(i); let d = grab();
      if (bg) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; d = g.getImageData(0, 0, W, H).data; }
      all.push(d); if (i % 8 == 0) for (let p = 0; p < W * H; p += 5) if (d[p * 4 + 3] >= 128) pick.push(d[p * 4], d[p * 4 + 1], d[p * 4 + 2], 255);
      if (i % 4 == 0) { onProgress(.2 + i / frames * .4); await rest(); }
    }
    const pal = quantize(new Uint8Array(pick), 255, { format: 'rgb565' }); const table = [...pal]; while (table.length < 256) table.push([0, 0, 0]); // 第 256 格留給透明
    const gif = GIFEncoder(), delay = Math.round(dt * 100) * 10;
    for (let i = 0; i < frames; i++) {
      const d = all[i], ix = applyPalette(d, pal, 'rgb565'); if (!bg) for (let p = 0; p < ix.length; p++) if (d[p * 4 + 3] < 128) ix[p] = 255;
      gif.writeFrame(ix, W, H, { palette: i ? undefined : table, delay, repeat: 0, transparent: !bg, transparentIndex: bg ? 0 : 255, dispose: bg ? 1 : 2 }); all[i] = null;
      if (i % 4 == 0) { onProgress(.6 + i / frames * .4); await rest(); }
    }
    gif.finish(); return new Blob([gif.bytes()], { type: 'image/gif' });
  } finally { cam.clearViewOffset(); cam.position.copy(home); cam.lookAt(target); }
}
