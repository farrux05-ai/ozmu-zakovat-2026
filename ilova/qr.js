// QR yasovchi: bayt rejimi, M darajali xato tuzatish, 1–10-versiya (213 baytgacha). Tashqi kutubxona yo'q.
const EC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BL = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const xom = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
const kop = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
function bolinma(n) { const r = new Array(n).fill(0); r[n - 1] = 1; let root = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = kop(r[j], root); if (j + 1 < n) r[j] ^= r[j + 1]; } root = kop(root, 2); } return r; }
function qoldiq(d, b) { const r = b.map(() => 0); for (const x of d) { const f = x ^ r.shift(); r.push(0); b.forEach((c, i) => r[i] ^= kop(c, f)); } return r; }

export function qr(matn) {
  const d = [...new TextEncoder().encode(matn)];
  let v = 1, sig; for (; ; v++) { if (v > 10) throw new Error("QR uchun matn uzun"); sig = Math.floor(xom(v) / 8) - EC[v - 1] * BL[v - 1]; if (4 + (v < 10 ? 8 : 16) + d.length * 8 <= sig * 8) break; }
  const bit = [], qo = (x, n) => { for (let i = n - 1; i >= 0; i--) bit.push((x >>> i) & 1); };
  qo(4, 4); qo(d.length, v < 10 ? 8 : 16); d.forEach(x => qo(x, 8)); qo(0, Math.min(4, sig * 8 - bit.length)); qo(0, (8 - bit.length % 8) % 8);
  for (let p = 0xec; bit.length < sig * 8; p ^= 0xec ^ 0x11) qo(p, 8);
  const kod = []; for (let i = 0; i < bit.length; i += 8) kod.push(parseInt(bit.slice(i, i + 8).join(""), 2));
  const nb = BL[v - 1], ec = EC[v - 1], jam = Math.floor(xom(v) / 8), qisqa = nb - jam % nb, uz = Math.floor(jam / nb), g = bolinma(ec), bl = [];
  for (let i = 0, k = 0; i < nb; i++) { const x = kod.slice(k, k += uz - ec + (i < qisqa ? 0 : 1)), e = qoldiq(x, g); if (i < qisqa) x.push(0); bl.push(x.concat(e)); }
  const hamma = []; for (let i = 0; i < bl[0].length; i++) bl.forEach((b, j) => { if (i !== uz - ec || j >= qisqa) hamma.push(b[i]); });

  const N = v * 4 + 17, M = Array.from({ length: N }, () => new Array(N).fill(false)), F = Array.from({ length: N }, () => new Array(N).fill(false));
  const set = (x, y, q) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = q; F[y][x] = true; } };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const m = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, m !== 2 && m !== 4); }
  if (v > 1) { const n = Math.floor(v / 7) + 2, q = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, p = [6]; for (let s = N - 7; p.length < n; s -= q) p.splice(1, 0, s);
    p.forEach((cx, i) => p.forEach((cy, j) => { if (!(i === 0 && j === 0 || i === 0 && j === n - 1 || i === n - 1 && j === 0)) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); })); }
  const format = m => { let r = m; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = (m << 10 | r) ^ 0x5412, g = i => ((b >>> i) & 1) === 1;   // M darajasi = 00
    for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) set(N - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, g(i)); set(8, N - 8, true); };
  format(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = v << 12 | r; for (let i = 0; i < 18; i++) { const q = ((b >>> i) & 1) === 1, a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, q); set(c, a, q); } }
  let i = 0; for (let o = N - 1; o >= 1; o -= 2) { if (o === 6) o = 5; for (let w = 0; w < N; w++) for (let j = 0; j < 2; j++) { const x = o - j, y = ((o + 1) & 2) === 0 ? N - 1 - w : w; if (!F[y][x] && i < hamma.length * 8) { M[y][x] = ((hamma[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
  const NIQ = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  const niqob = k => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && NIQ[k](x, y)) M[y][x] = !M[y][x]; };
  const jarima = () => { let p = 0, qora = 0; const at = (a, b, t) => t ? M[b][a] : M[a][b];
    for (const t of [0, 1]) for (let a = 0; a < N; a++) { let r = 1; for (let b = 1; b <= N; b++) { if (b < N && at(a, b, t) === at(a, b - 1, t)) r++; else { if (r >= 5) p += r - 2; r = 1; } } let s = ""; for (let b = 0; b < N; b++) s += at(a, b, t) ? 1 : 0; for (const z of ["00001011101", "10111010000"]) for (let q = s.indexOf(z); q >= 0; q = s.indexOf(z, q + 1)) p += 40; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { qora += M[y][x]; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) p += 3; }
    return p + Math.floor(Math.abs(qora * 20 - N * N * 10) / (N * N)) * 10; };
  let eng = 0, min = Infinity; for (let k = 0; k < 8; k++) { niqob(k); format(k); const p = jarima(); if (p < min) { min = p; eng = k; } niqob(k); }
  niqob(eng); format(eng); return M;
}
export function qrSvg(matn, olcham = 200) {
  const m = qr(matn), n = m.length + 8; let d = "";
  m.forEach((q, y) => q.forEach((b, x) => { if (b) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${olcham}" height="${olcham}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR kod"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
