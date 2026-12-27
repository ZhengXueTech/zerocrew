// 依網頁目前的網址畫出 QR code（中間放 0Z 標誌）。網站搬到哪裡，QR code 就自動指到哪裡。
import qrcode from './lib/qrcode.js';
export function drawQR(url) {
  let q;
  for (let v = 6; ; v++) { try { q = qrcode(v, 'H'); q.addData(url); q.make(); break; } catch (e) { if (v > 20) throw e; } }
  const n = q.getModuleCount(), Q = 4, c = n / 2, K = '#24282E', k = .3;
  const fin = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const cen = (x, y) => Math.abs(x + .5 - c) < 3.5 && Math.abs(y + .5 - c) < 4.5;  // 中央留給標誌
  const on = (x, y) => x >= 0 && x < n && y >= 0 && y < n && q.isDark(y, x) && !fin(x, y) && !cen(x, y);
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!on(x, y)) continue;
    const l = on(x - 1, y), r = on(x + 1, y), u = on(x, y - 1), b = on(x, y + 1);
    const [tl, tr, br, bl] = [[l, u], [r, u], [r, b], [l, b]].map(([a, e]) => a || e ? 0 : k);
    const arc = (R, X, Y) => R ? `A${k} ${k} 0 0 1 ${X} ${Y}` : '';
    d += `M${x + tl} ${y}H${x + 1 - tr}${arc(tr, x + 1, y + tr)}V${y + 1 - br}${arc(br, x + 1 - br, y + 1)}H${x + bl}${arc(bl, x, y + 1 - bl)}V${y + tl}${arc(tl, x + tl, y)}Z`;
  }
  const eyes = [[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => `<rect x="${x + .5}" y="${y + .5}" width="6" height="6" rx=".5" fill="none" stroke="${K}"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".3" fill="${K}"/>`).join('');
  const P = '68,78 132,78 132,96 90,164 132,164 132,182 68,182 68,164 110,96 68,96';
  const logo = `<g transform="translate(${c} ${c}) scale(.0325) translate(-100 -130)"><rect x="34" y="20" width="132" height="220" rx="66" fill="#fff" stroke="${K}" stroke-width="24"/>${[8, 6, 4, 2].map(i => `<polygon points="${P}" fill="#8A4F12" transform="translate(${i} ${i})"/>`).join('')}<polygon points="${P}" fill="#E8922E"/></g>`;
  const s = n + 2 * Q;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-Q} ${-Q} ${s} ${s}"><rect x="${-Q}" y="${-Q}" width="${s}" height="${s}" rx="2.4" fill="#fff"/><path fill="${K}" d="${d}"/>${eyes}${logo}</svg>`;
}
