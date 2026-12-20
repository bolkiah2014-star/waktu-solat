'use strict';
/* ========== PENJANA POSTER ========== */
const PAL = [ /* nama, latar atas, latar bawah, teks, aksen, panel, teks panel */
  ['Zamrud', '#0b3b34', '#14766f', '#fdf7e4', '#e3bd62', '#fbf6e8', '#17332d'], ['Malam', '#081a33', '#1d3f6e', '#f3f1e6', '#f0cf7a', '#f7f3e6', '#14264a'], ['Gading', '#fbf6e8', '#efe4c6', '#17332d', '#a87b1f', '#fffdf6', '#17332d'], ['Delima', '#4a0f22', '#8e2a3e', '#fff3e6', '#f2c879', '#fff6ec', '#4a0f22'],
  ['Senja', '#2b2350', '#b25339', '#fff4e2', '#ffd27a', '#fff6e8', '#3a2350'], ['Laut', '#06404c', '#2a8f93', '#f2fbf7', '#ffe08a', '#f4fbf8', '#06404c'], ['Lavender', '#f3eef8', '#dccfea', '#35274f', '#8a5aa8', '#fffdff', '#35274f'], ['Kelabu', '#23282c', '#4a5459', '#f3f3ef', '#c9c4b2', '#f6f6f2', '#23282c']];
const tau = Math.PI * 2;
function bintang(c, x, y, r, isi) { for (const a of [0, Math.PI / 4]) { c.save(); c.translate(x, y); c.rotate(a); const s = r * Math.SQRT1_2; isi ? c.fillRect(-s, -s, 2 * s, 2 * s) : c.strokeRect(-s, -s, 2 * s, 2 * s); c.restore(); } }
function cahaya(c, x, y, r, w) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, w); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function kubah(c, x, y, w, h) { /* kubah berpusat x, tapak y */ c.beginPath(); c.moveTo(x - w / 2, y); c.bezierCurveTo(x - w * .62, y - h * .55, x - w * .12, y - h * .62, x, y - h); c.bezierCurveTo(x + w * .12, y - h * .62, x + w * .62, y - h * .55, x + w / 2, y); c.fill(); }
function menara(c, x, y, w, h) { c.fillRect(x - w / 2, y - h, w, h); c.fillRect(x - w * .85, y - h * .72, w * 1.7, w * .4); c.beginPath(); c.moveTo(x - w * .6, y - h); c.lineTo(x, y - h - w * 1.9); c.lineTo(x + w * .6, y - h); c.fill(); }
function masjid(c, W, H, t) { const y = H, u = W / 10; c.fillRect(0, y - t * .22, W, t * .22); c.fillRect(W / 2 - u * 2.1, y - t * .45, u * 4.2, t * .45); kubah(c, W / 2, y - t * .45, u * 2.9, t * .5); for (const s of [-1, 1]) { const x = W / 2 + s * u * 3; c.fillRect(x - u * .8, y - t * .34, u * 1.6, t * .34); kubah(c, x, y - t * .34, u * 1.3, t * .26); menara(c, W / 2 + s * u * 4.35, y, u * .34, t * .82); } }
function lentera(c, x, p, s, warna, api) { c.strokeStyle = warna; c.lineWidth = s * .035; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, p); c.stroke(); c.fillStyle = warna; c.beginPath(); c.arc(x, p, s * .08, 0, tau); c.fill(); c.beginPath(); c.moveTo(x - s * .3, p + s * .3); c.quadraticCurveTo(x - s * .05, p + s * .22, x, p + s * .06); c.quadraticCurveTo(x + s * .05, p + s * .22, x + s * .3, p + s * .3); c.fill(); c.globalAlpha = .9; c.fillStyle = api; c.beginPath(); c.moveTo(x - s * .24, p + s * .33); c.lineTo(x + s * .24, p + s * .33); c.lineTo(x + s * .33, p + s * .62); c.lineTo(x + s * .18, p + s * .95); c.lineTo(x - s * .18, p + s * .95); c.lineTo(x - s * .33, p + s * .62); c.closePath(); c.fill(); c.globalAlpha = 1; c.stroke(); c.beginPath(); c.moveTo(x, p + s * .33); c.lineTo(x, p + s * .95); c.stroke(); c.fillStyle = warna; c.fillRect(x - s * .24, p + s * .95, s * .48, s * .08); }
function sabit(c, x, y, r, w, lubang) { c.save(); c.fillStyle = w; c.beginPath(); c.arc(x, y, r, .55, tau - .55); c.arc(x + r * .38, y, r * .78, tau - .78, .78, true); c.closePath(); c.fill(); c.restore(); }
function gerbang(c, x, y, w, h) { const k = Math.min(w * .62, h * .4); c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + k); c.bezierCurveTo(x, y + k * .45, x + w * .34, y + k * .34, x + w / 2, y); c.bezierCurveTo(x + w * .66, y + k * .34, x + w, y + k * .45, x + w, y + k); c.lineTo(x + w, y + h); c.closePath(); }
function ketupat(c, x, p, s, a, b) { c.strokeStyle = a; c.lineWidth = s * .03; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, p); c.stroke(); c.save(); c.translate(x, p + s * .55); c.rotate(Math.PI / 4); const n = 5, q = s * .78 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(-s * .39 + i * q, -s * .39 + j * q, q * .93, q * .93); } c.restore(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x, p + s * 1.1); c.quadraticCurveTo(x + d * s * .1, p + s * 1.35, x + d * s * .28, p + s * 1.6); c.stroke(); } }
function songket(c, W, y, t, w) { c.save(); c.strokeStyle = c.fillStyle = w; c.lineWidth = t * .04; const n = Math.round(W / (t * .9)), q = W / n; for (let i = 0; i < n; i++) { const x = q * (i + .5); for (const r of [.46, .3]) { c.beginPath(); c.moveTo(x, y + t / 2 - t * r); c.lineTo(x + q * r, y + t / 2); c.lineTo(x, y + t / 2 + t * r); c.lineTo(x - q * r, y + t / 2); c.closePath(); c.stroke(); } bintang(c, x, y + t / 2, t * .1, true); } c.fillRect(0, y - t * .07, W, t * .04); c.fillRect(0, y + t * 1.03, W, t * .04); c.restore(); }
function dahan(c, x, y, s, a, w) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = c.fillStyle = w; c.lineWidth = s * .012; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .5, -s * .12, s, 0); c.stroke(); for (let i = 1; i < 9; i++) { const t = i / 9, px = s * t, py = -s * .24 * t * (1 - t), l = s * .26 * (1 - t * .55); for (const d of [-1, 1]) { c.save(); c.translate(px, py); c.rotate(d * .85); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .24, l, 0); c.quadraticCurveTo(l * .5, l * .24, 0, 0); c.fill(); c.restore(); } } c.restore(); }
const titik = (c, W, H, n, w) => { c.fillStyle = w; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { c.globalAlpha = .3 + r() * .7; c.beginPath(); c.arc(r() * W, r() * H, W * (.0012 + r() * .0022), 0, tau); c.fill(); } c.globalAlpha = 1; };
/* Setiap templat melukis latar dan memulangkan ruang teks [x, y, w, h, gunaPanel, kiri] */
const TPL = [
  ['Kubah', (c, W, H, p) => { cahaya(c, W / 2, H * .82, W * .7, p[4] + '55'); titik(c, W, H * .5, 40, p[4]); c.fillStyle = p[1]; const t = Math.min(H * .3, W * .42); c.save(); c.fillStyle = gelapkan(p[1]); masjid(c, W, H, t); c.restore(); return [.09, .07, .82, 1 - t * .95 / H - .09]; }],
  ['Khatam', (c, W, H, p) => { c.strokeStyle = p[4]; c.globalAlpha = .3; c.lineWidth = W * .002; const q = W / 6; for (let y = 0; y <= H + q; y += q) for (let x = 0; x <= W + q; x += q) { bintang(c, x, y, q * .5); c.beginPath(); c.arc(x, y, q * .24, 0, tau); c.stroke(); } c.globalAlpha = 1; panel(c, W, H, p, .09); return [.15, .11, .7, .78, 1]; }],
  ['Mihrab', (c, W, H, p) => { c.strokeStyle = p[4]; const m = W * .075; c.lineWidth = W * .004; gerbang(c, m * .6, m * .7, W - m * 1.2, H - m * 1.2); c.stroke(); c.fillStyle = p[5]; gerbang(c, m, m * 1.3, W - m * 2, H - m * 2.2); c.fill(); const k = Math.min(W * .53, H * .36); return [.15, (m * 1.3 + k * .62) / H, .7, 1 - (m * 1.3 + k * .62) / H - .1, 1]; }],
  ['Lentera', (c, W, H, p) => { const l = [[.12, .13, .2], [.29, .05, .13], [.73, .07, .15], [.89, .16, .2]]; for (const [x, y, s] of l) { cahaya(c, W * x, H * y + W * s * .6, W * s, p[4] + '50'); lentera(c, W * x, H * y, W * s * .85, p[4], '#ffe9a8'); } return [.1, Math.min(.33, (H * .16 + W * .2) / H), .8, 1 - Math.min(.33, (H * .16 + W * .2) / H) - .06]; }],
  ['Bulan sabit', (c, W, H, p) => { titik(c, W, H, 90, '#ffffff'); cahaya(c, W * .78, W * .2, W * .34, p[4] + '50'); sabit(c, W * .78, W * .2, W * .12, p[4]); c.fillStyle = p[4]; bintang(c, W * .85, W * .2, W * .016, true); return [.09, W * .36 / H, .82, 1 - W * .36 / H - .07]; }],
  ['Bingkai', (c, W, H, p) => { const m = W * .045; c.fillStyle = p[5]; c.fillRect(0, 0, W, H); c.strokeStyle = p[4]; c.lineWidth = W * .006; c.strokeRect(m, m, W - 2 * m, H - 2 * m); c.lineWidth = W * .002; c.strokeRect(m * 1.45, m * 1.45, W - 2.9 * m, H - 2.9 * m); for (const x of [m, W - m]) for (const y of [m, H - m]) { c.fillStyle = p[5]; c.beginPath(); c.arc(x, y, m * .85, 0, tau); c.fill(); c.lineWidth = W * .003; bintang(c, x, y, m * .7); c.fillStyle = p[4]; c.beginPath(); c.arc(x, y, m * .22, 0, tau); c.fill(); } return [.12, .1, .76, .8, 1]; }],
  ['Jubin', (c, W, H, p) => { const t = W * .15; c.fillStyle = p[5]; c.fillRect(t, 0, W - t, H); const n = Math.round(H / t), q = H / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? p[1] : p[2]; c.fillRect(0, i * q, t, q); c.fillStyle = p[4]; bintang(c, t / 2, (i + .5) * q, t * .34, true); c.fillStyle = i % 2 ? p[1] : p[2]; c.beginPath(); c.arc(t / 2, (i + .5) * q, t * .17, 0, tau); c.fill(); } c.fillStyle = p[4]; c.fillRect(t, 0, W * .006, H); return [.22, .07, .71, .86, 1, 1]; }],
  ['Fajar', (c, W, H, p) => { const x = W / 2, y = H * .99; c.fillStyle = p[4]; for (let i = 0; i < 18; i++) { c.globalAlpha = i % 2 ? .1 : .2; c.beginPath(); c.moveTo(x, y); c.arc(x, y, H * 1.3, Math.PI + i * Math.PI / 18, Math.PI + (i + 1) * Math.PI / 18); c.fill(); } c.globalAlpha = 1; cahaya(c, x, y, W * .5, p[4] + 'aa'); c.beginPath(); c.arc(x, y, W * .13, 0, tau); c.fillStyle = p[4]; c.fill(); return [.1, .07, .8, 1 - (W * .13 + H * .12) / H]; }],
  ['Pelepah', (c, W, H, p) => { for (const [x, y, s, a] of [[0, 0, .5, .75], [0, 0, .36, .2], [0, 0, .36, 1.3], [1, 1, .5, Math.PI + .75], [1, 1, .36, Math.PI + .2], [1, 1, .36, Math.PI + 1.3]]) { c.globalAlpha = .5; dahan(c, W * x, H * y, W * s, a, p[4]); } c.globalAlpha = 1; return [.13, .16, .74, .68]; }],
  ['Sungai', (c, W, H, p) => { const t = Math.min(H * .24, W * .34); cahaya(c, W * .5, H - t * 1.1, W * .45, p[4] + '60'); for (let i = 0; i < 5; i++) { c.globalAlpha = .28 + i * .16; c.fillStyle = i % 2 ? p[4] : gelapkan(p[1]); const y = H - t + i * t * .2; c.beginPath(); c.moveTo(0, H); c.lineTo(0, y); for (let k = 0; k < 4; k++) c.bezierCurveTo(W * (k + .33) / 4, y - t * .16 * (k % 2 ? 1 : -1), W * (k + .66) / 4, y + t * .16 * (k % 2 ? 1 : -1), W * (k + 1) / 4, y); c.lineTo(W, H); c.fill(); } c.globalAlpha = 1; return [.09, .07, .82, 1 - t * 1.1 / H - .07]; }],
  ['Ringkas', (c, W, H, p) => { c.strokeStyle = p[4]; c.lineWidth = W * .003; c.globalAlpha = .3; for (const r of [.5, .42, .2]) bintang(c, W * .98, H * .12, W * r); c.globalAlpha = 1; c.fillStyle = p[4]; c.fillRect(W * .08, H * .075, W * .12, W * .012); return [.08, .12, .76, .8, 0, 1]; }],
  ['Ketupat', (c, W, H, p) => { for (const [x, y, s] of [[.14, .05, .2], [.33, .015, .13], [.68, .02, .14], [.86, .06, .2]]) ketupat(c, W * x, H * y, W * s, p[4], p[5]); const y = (H * .06 + W * .33) / H; return [.1, y, .8, 1 - y - .06]; }],
  ['Songket', (c, W, H, p) => { const t = W * .12; songket(c, W, W * .03, t, p[4]); songket(c, W, H - t - W * .03, t, p[4]); const y = (t + W * .09) / H; return [.09, y, .82, 1 - 2 * y]; }],
  ['Tenang', (c, W, H, p) => { const m = W * .06; c.strokeStyle = p[4]; c.globalAlpha = .75; c.lineWidth = W * .0025; gerbang(c, m, m, W - 2 * m, H - 2 * m); c.stroke(); c.globalAlpha = 1; const k = Math.min(W * .55, H * .38) * .55; return [.14, (m + k) / H, .72, 1 - (m + k) / H - .1]; }]
];
const gelapkan = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .55).toString(16).padStart(2, '0')).join('');
function panel(c, W, H, p, m) { const a = W * m; c.fillStyle = p[5]; c.fillRect(a, a, W - 2 * a, H - 2 * a); c.strokeStyle = p[4]; c.lineWidth = W * .004; c.strokeRect(a * 1.22, a * 1.22, W - 2.44 * a, H - 2.44 * a); }
const SAIZ = { '1:1': [1080, 1080], '4:5': [1080, 1350], '9:16': [1080, 1920], A4: [1240, 1754] };
const UCAP = [['Salam Jumaat', 'جُمُعَة مُبَارَكَة', 'Semoga Jumaat ini membawa keberkatan, ketenangan dan keampunan. Perbanyakkan selawat dan bacaan Surah Al-Kahfi.', 0], ['Ramadan Mubarak', 'رَمَضَان مُبَارَك', 'Selamat menyambut bulan Ramadan. Semoga puasa, solat dan bacaan Al-Quran kita diterima Allah.', 3], ['Salam Aidilfitri', 'عِيد مُبَارَك', 'Selamat Hari Raya Aidilfitri. Maaf zahir dan batin.', 11], ['Salam Aidiladha', 'عِيد مُبَارَك', 'Selamat Hari Raya Aidiladha. Semoga pengorbanan kita mendekatkan diri kepada Allah.', 12], ['Salam Maal Hijrah', '', 'Selamat menyambut tahun baharu Hijrah. Semoga tahun ini lebih baik daripada tahun yang lalu.', 4], ['Salam Maulidur Rasul', 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', 'Marilah kita mencontohi akhlak Rasulullah SAW dan memperbanyakkan selawat ke atas baginda.', 1], ['Salam takziah', 'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ', 'Takziah kepada keluarga Allahyarham/Allahyarhamah ____________. Semoga rohnya dicucuri rahmat dan ditempatkan bersama orang yang soleh.', 13], ['Tahniah', 'بَارَكَ اللَّهُ فِيكُمْ', 'Tahniah atas kejayaan anda. Semoga ilmu dan usaha ini diberkati Allah.', 7], ['Jemputan majlis', 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ', 'Anda dijemput hadir ke ____________ pada ____________ di ____________.', 2]];
const O = Object.assign({ j: 'waktu', tpl: 0, pal: 0, saiz: '4:5', nama: '' }, ls.get('ws:poster', {}), { j: 'waktu', t: '', a: '', x: '', s: '', q: 0 });
if (!TPL[O.tpl]) O.tpl = 0; if (!PAL[O.pal]) O.pal = 0; if (!SAIZ[O.saiz]) O.saiz = '4:5';
let oLogo = null, oLatar = null;
const osimpan = () => ls.set('ws:poster', { tpl: O.tpl, pal: O.pal, saiz: O.saiz, nama: O.nama });

/* ---------- enjin lukisan ---------- */
function balut(c, t, w) { const o = []; for (const p of String(t).split('\n')) { let b = ''; for (const k of p.split(/\s+/)) { const n = b ? b + ' ' + k : k; if (b && c.measureText(n).width > w) { o.push(b); b = k; } else b = n; } o.push(b); } return o; }
function lukisPoster(cv, o, W, H) {
  cv.width = W; cv.height = H; const c = cv.getContext('2d'), p = PAL[o.pal]; c.save();
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p[1]); g.addColorStop(1, p[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (o.latar) { const s = Math.max(W / o.latar.width, H / o.latar.height), w = o.latar.width * s, h = o.latar.height * s; c.drawImage(o.latar, (W - w) / 2, (H - h) / 2, w, h); c.globalAlpha = .68; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  const [bx, by, bw, bh, pn, kiri] = TPL[o.tpl][1](c, W, H, p); c.restore();
  if (o.kosong) return;
  const x = bx * W, y = by * H, w = bw * W, h = bh * H, ink = p[pn ? 6 : 3], aks = pn && kontras(p[4], p[5]) < 3 ? p[6] : p[4], u = W / 1080;
  if ('wordSpacing' in c) c.wordSpacing = Math.round(5 * u) + 'px'; /* jarak perkataan untuk fon Kufi */
  const kaki = (o.nama || o.logo) ? 74 * u : 0, jadual = o.baris || null;
  let B, s = 1.5;
  for (; s > .32; s -= .035) { /* kecilkan sehingga semua teks muat */
    B = []; const F = (sz, f, wt) => `${wt || 400} ${Math.round(sz * u * s)}px ${f}`, add = (t, font, lh, col, gap, dir) => { if (!t) return; c.font = font; c.direction = dir || 'ltr'; const L = balut(c, t, w); B.push({ L, font, lh: lh * u * s, col, gap: gap * u * s, dir }); };
    add(o.t, F(64, 'Kufi', 500), 74, ink, 26);
    add(o.a, F(58, o.q ? 'AQ, Amiri' : 'Amiri'), 116, aks, 18, 'rtl');
    if (jadual) B.push({ tbl: jadual, lh: 66 * u * s, font: F(40, 'Fig', 600), gap: 18 * u * s, L: jadual });
    add(o.x, F(36, 'Fig', 500), 51, ink, 20); add(o.s, F(26, 'Fig', 500), 36, ink, 0);
    if (B.reduce((a, b) => a + b.L.length * b.lh + b.gap, 0) <= h - kaki && B.every(b => b.tbl || b.L.every(l => { c.font = b.font; return c.measureText(l).width <= w * 1.01; }))) break;
  }
  const tot = B.reduce((a, b) => a + b.L.length * b.lh + b.gap, 0); let cy = y + Math.max(0, (h - kaki - tot) / (kiri ? 3 : 2)); c.textBaseline = 'middle';
  for (const b of B) {
    c.font = b.font;
    if (b.tbl) { const tw = Math.min(w, 620 * u * Math.max(s, .7)), tx = kiri ? x : x + (w - tw) / 2; c.direction = 'ltr'; for (const [n, v] of b.tbl) { c.fillStyle = ink; c.textAlign = 'left'; c.fillText(n, tx, cy + b.lh / 2); c.textAlign = 'right'; c.fillText(v, tx + tw, cy + b.lh / 2); c.fillStyle = aks; c.globalAlpha = .5; c.fillRect(tx, cy + b.lh - u, tw, 1.5 * u); c.globalAlpha = 1; cy += b.lh; } cy += b.gap; continue; }
    c.fillStyle = b.col; c.direction = b.dir || 'ltr'; c.textAlign = kiri && !b.dir ? 'left' : kiri ? 'right' : 'center'; const px = kiri && !b.dir ? x : kiri ? x + w : x + w / 2;
    for (const l of b.L) { c.fillText(l, px, cy + b.lh / 2); cy += b.lh; } cy += b.gap;
  }
  if (kaki) {
    c.direction = 'ltr'; let fs = 30; do { c.font = `600 ${fs * u}px Fig`; fs--; } while (c.measureText(o.nama || '').width > w - 90 * u && fs > 14);
    const lh = 60 * u, lw = o.logo ? Math.min(lh * o.logo.width / o.logo.height, 150 * u) : 0, jw = lw + (lw && o.nama ? 16 * u : 0) + c.measureText(o.nama || '').width, sx = kiri ? x : x + (w - jw) / 2, my = y + h - 32 * u;
    if (lw) { const dh = lw * o.logo.height / o.logo.width; c.drawImage(o.logo, sx, my - dh / 2, lw, dh); } c.textAlign = 'left'; c.fillStyle = ink; c.fillText(o.nama || '', sx + jw - c.measureText(o.nama || '').width, my);
  }
  return s;
}
function kontras(a, b) { const l = h => { const v = [1, 3, 5].map(i => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, x = l(a), y = l(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }

/* ---------- kandungan ---------- */
const JEN = [['waktu', 'Waktu solat'], ['doa', 'Doa'], ['hadis', 'Hadis'], ['tazkirah', 'Tazkirah'], ['ucapan', 'Ucapan'], ['sendiri', 'Tulis sendiri']];
const isiDari = d => ({ t: d.t, a: d.ar || '', x: d.isi && d.ar ? d.ms : (d.ms || d.isi || ''), s: d.src || '', q: d.q || d.isi ? 1 : 0 });
const ucapan = () => UCAP.concat(AW.ucapan.map(u => [u.t, u.ar || '', u.x || '', Math.max(0, TPL.findIndex(t => t[0].toLowerCase() === String(u.tpl || '').toLowerCase()))]));
function senaraiO() { return O.j === 'doa' ? [...new Set(DOA.flatMap(d => d[1]))].filter(nampak).map(k => [k, ISI[k].t]) : O.j === 'hadis' ? HADIS.filter(x => nampak(x.k)).map(x => [x.k, x.t]) : O.j === 'tazkirah' ? TAZKIRAH.filter(x => nampak(x.k)).map(x => [x.k, x.t]) : O.j === 'ucapan' ? ucapan().map((u, i) => [String(i), u[0]]) : null; }
function pilihO(k) {
  let d = { t: '', a: '', x: '', s: '', q: 0 };
  if (O.j === 'ucapan') { const u = ucapan()[+k] || UCAP[0]; d = { t: u[0], a: u[1], x: u[2], s: '', q: 0 }; O.tpl = u[3]; } else if (O.j !== 'sendiri' && O.j !== 'waktu') { const b = cariK(k); if (b) d = isiDari(b); }
  Object.assign(O, d); medan(); lukisO();
}
function tukarJ(j, k) {
  O.j = j; const l = senaraiO(); $('oPilihW').hidden = !l; $('oJenis').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.v === j); b.setAttribute('aria-pressed', b.dataset.v === j); });
  if (l) { const q = { doa: pilihHari('doa'), hadis: pilihHari('hadis'), tazkirah: pilihHari('tazkirah') }[j]; $('oPilih').innerHTML = l.map(([a, b]) => `<option value="${esc(a)}">${esc(b)}</option>`).join(''); $('oPilih').value = k || (l.some(x => x[0] === q) ? q : (l[0] || [''])[0]); return pilihO($('oPilih').value); }
  if (j === 'waktu') { const q = keadaan(now()); Object.assign(O, { t: 'Waktu solat', a: '', x: q ? '' : 'Jadual belum dimuatkan.', s: '', q: 0 }); } else Object.assign(O, { t: 'Tajuk poster', a: '', x: 'Tulis mesej anda di ruangan Isi.', s: '', q: 0 });
  medan(); lukisO();
}
function posterDari(d) { pergi('poster'); const k = d.k || Object.keys(ISI).find(x => ISI[x] === d); O.j = HADIS.includes(d) ? 'hadis' : TAZKIRAH.includes(d) ? 'tazkirah' : 'doa'; tukarJ(O.j, k); if ($('oPilih').value !== k) { Object.assign(O, isiDari(d)); medan(); lukisO(); } }
const medan = () => { $('oT').value = O.t; $('oA').value = O.a; $('oX').value = O.x; $('oS').value = O.s; $('oN').value = O.nama; $('oBuang').hidden = !oLogo && !oLatar; };
function dataO() {
  const o = Object.assign({}, O, { logo: oLogo, latar: oLatar });
  if (O.j === 'waktu') { const t = now(), q = keadaan(t), z = zonKini(); if (q) { o.baris = W.filter(([k]) => q.h[k] && k !== 'dhuha').map(([k]) => [label(k, q.h[k]), jam(q.h[k])]); o.s = [O.s, `${tarikh(t)}, ${hijri(q.h.hijri)}`, `${z.k}: ${z.d.split(',').slice(0, 4).join(',')}`, 'Sumber: JAKIM (e-Solat)'].filter(Boolean).join('\n'); } }
  return o;
}
let fonSedia = null; const fon = () => fonSedia || (fonSedia = Promise.all([['500 20px Kufi', 'A'], ['600 20px Fig', 'A'], ['400 20px Amiri', 'ا'], ['400 20px AQ', 'ا']].map(x => document.fonts.load(...x))).catch(() => { }));
let oT = 0; function lukisO() { clearTimeout(oT); oT = setTimeout(async () => { await fon(); const [w, h] = SAIZ[O.saiz]; lukisPoster($('oKanvas'), dataO(), w, h); $('oTpl').querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', i === O.tpl); b.setAttribute('aria-pressed', i === O.tpl); }); $('oPal').querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === O.pal)); $('oSaiz').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === O.saiz)); $('oJenis').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === O.j)); }, 60); }
const mini = () => $('oTpl').querySelectorAll('canvas').forEach((c, i) => lukisPoster(c, { tpl: i, pal: O.pal, kosong: 1 }, 180, 225));
$('oJenis').innerHTML = JEN.map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('');
$('oTpl').innerHTML = TPL.map((t, i) => `<button data-i="${i}"><canvas width="180" height="225"></canvas><span>${t[0]}</span></button>`).join('');
$('oPal').innerHTML = PAL.map((p, i) => `<button data-i="${i}" aria-label="${p[0]}" title="${p[0]}" style="background:linear-gradient(${p[1]},${p[2]})"><i style="background:${p[4]}"></i></button>`).join('');
$('oJenis').onclick = e => { if (e.target.dataset.v) tukarJ(e.target.dataset.v); };
$('oPilih').onchange = e => pilihO(e.target.value);
$('oTpl').onclick = e => { const b = e.target.closest('button'); if (b) { O.tpl = +b.dataset.i; osimpan(); lukisO(); } };
$('oPal').onclick = e => { const b = e.target.closest('button'); if (b) { O.pal = +b.dataset.i; osimpan(); mini(); lukisO(); } };
$('oSaiz').onclick = e => { if (e.target.dataset.v) { O.saiz = e.target.dataset.v; osimpan(); lukisO(); } };
for (const [i, k] of [['oT', 't'], ['oA', 'a'], ['oX', 'x'], ['oS', 's'], ['oN', 'nama']]) $(i).oninput = e => { O[k] = e.target.value; if (k === 'nama') osimpan(); lukisO(); };
function muatGambar(f, maks) { return new Promise((ok, no) => { if (!f || !/^image\//.test(f.type)) return no(); const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { const s = Math.min(1, maks / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, i.width * s); c.height = Math.max(1, i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); }; i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u; }); }
$('oLogo').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { oLogo = await muatGambar(f, 300); ls.set('ws:logo', oLogo.toDataURL('image/png')); medan(); lukisO(); } catch (x) { toast('Gambar tidak dapat dibuka'); } };
$('oLatar').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { oLatar = await muatGambar(f, 1800); medan(); lukisO(); } catch (x) { toast('Gambar tidak dapat dibuka'); } };
$('oBuang').onclick = () => { oLogo = oLatar = null; ls.del('ws:logo'); medan(); lukisO(); };
{ const d = ls.get('ws:logo', null); if (d) { const i = new Image(); i.onload = () => oLogo = i; i.src = d; } }

/* ---------- simpan ---------- */
/* PDF satu halaman: gambar JPEG dibenamkan terus, tanpa pustaka luar. */
async function buatPdf(jpg, W, H) {
  const b = new Uint8Array(await jpg.arrayBuffer()), pw = O.saiz === 'A4' ? 595.28 : 595.28, ph = O.saiz === 'A4' ? 841.89 : pw * H / W, isi = `q ${pw} 0 0 ${ph.toFixed(2)} 0 0 cm /G Do Q`, enc = new TextEncoder(), bh = [], of = []; let n = 0;
  const t = s => { const x = typeof s === 'string' ? enc.encode(s) : s; bh.push(x); n += x.length; }, ob = (i, s) => { of[i] = n; t(`${i} 0 obj\n${s}`); };
  t('%PDF-1.4\n'); ob(1, '<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); ob(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n'); ob(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph.toFixed(2)}]/Resources<</XObject<</G 4 0 R>>>>/Contents 5 0 R>>\nendobj\n`);
  ob(4, `<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n`); t(b); t('\nendstream\nendobj\n'); ob(5, `<</Length ${isi.length}>>\nstream\n${isi}\nendstream\nendobj\n`);
  const x = n; t(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(i => String(of[i]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(bh, { type: 'application/pdf' });
}
async function failO(j) {
  await fon(); const [w, h] = SAIZ[O.saiz], c = document.createElement('canvas'), z = j === 'pdf' ? 1.6 : 1; lukisPoster(c, dataO(), Math.round(w * z), Math.round(h * z));
  const bl = await new Promise(r => c.toBlob(r, j === 'png' ? 'image/png' : 'image/jpeg', .93)), nm = (O.t || 'poster').normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'poster';
  return new File([j === 'pdf' ? await buatPdf(bl, c.width, c.height) : bl], `${nm}.${j}`, { type: j === 'pdf' ? 'application/pdf' : j === 'png' ? 'image/png' : 'image/jpeg' });
}
function muatTurun(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }
document.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => { try { muatTurun(await failO(b.dataset.o)); toast('Poster disimpan'); } catch (e) { toast('Poster tidak dapat dihasilkan. Cuba buang gambar latar.'); } });
$('oKongsi').onclick = async () => { try { const f = await failO('jpg'); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') muatTurun(f); } } else { muatTurun(f); toast('Poster dimuat turun. Lampirkan dalam WhatsApp.'); } } catch (e) { toast('Poster tidak dapat dihasilkan'); } };
document.addEventListener('laman', async e => { if (e.detail !== 'poster') return; if (!O.nama && AW.tetap.Nama_Organisasi) O.nama = AW.tetap.Nama_Organisasi; if (!O.t) tukarJ('waktu'); else { medan(); lukisO(); } await fon(); mini(); });
