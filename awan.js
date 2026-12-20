'use strict';
/* ========== KANDUNGAN DARIPADA PANEL ADMIN ==========
   Kandungan asal sentiasa ada dalam aplikasi. Pindaan dan status semakan diambil dari Google Sheet,
   disimpan dalam peranti, kemudian digunakan di atas kandungan asal. */
const ASAL = JSON.parse(JSON.stringify({ ISI, PANDUAN, ASMA, HADIS, TAZKIRAH, DOA, ZK, DOA_HARI, KUIZ, JAWI }));
const AW = { st: {}, jz: {}, ann: [], tetap: {}, ucapan: [] };
const jzKod = [];
for (const j of ['L', 'P', 'KL', 'KP']) { for (const g of [0, 1]) for (const i of [0, 1]) jzKod.push(`jz-${j}-niat-${g}${i}`); jzKod.push(`jz-${j}-takbir3`, `jz-${j}-takbir4`); }
/* Panduan ditulis dalam teks mudah: "## tajuk", "- baris", "@kod bacaan" */
function bacaPanduan(t) {
  const o = []; for (const b of String(t).split('\n').map(x => x.trim()).filter(Boolean)) {
    if (b.startsWith('## ')) o.push([b.slice(3), []]);
    else if (o.length) { if (b[0] === '@') { const k = b.slice(1).trim(); if (ISI[k]) o[o.length - 1][1].push({ i: k }); } else o[o.length - 1][1].push(b.replace(/^-\s*/, '')); }
  } return o.length ? o : null;
}
const tulisPanduan = s => s.map(([h, l]) => `## ${h}\n` + l.map(x => typeof x === 'string' ? '- ' + x : '@' + x.i).join('\n')).join('\n');
const pilihanK = t => { const p = String(t || '').split('\n').map(x => x.trim()).filter(Boolean); return p.length > 1 && new Set(p).size === p.length ? p : null; };
function guna(d) {
  const salin = (a, b) => { a.length = 0; JSON.parse(JSON.stringify(b)).forEach(x => a.push(x)); };
  Object.keys(ISI).forEach(k => delete ISI[k]); Object.assign(ISI, JSON.parse(JSON.stringify(ASAL.ISI)));
  for (const [a, n] of [[PANDUAN, 'PANDUAN'], [ASMA, 'ASMA'], [HADIS, 'HADIS'], [TAZKIRAH, 'TAZKIRAH'], [DOA, 'DOA'], [ZK, 'ZK'], [DOA_HARI, 'DOA_HARI'], [KUIZ, 'KUIZ'], [JAWI, 'JAWI']]) salin(a, ASAL[n]);
  AW.st = {}; AW.jz = {}; AW.ucapan = []; AW.ann = Array.isArray(d.ann) ? d.ann : []; AW.tetap = d.tetap || {};
  for (const [k, v] of Object.entries(d.k || {})) {
    AW.st[k] = v; if (!v.u) continue; const u = v.u; /* u = teks yang dipinda */
    const isi = (o, p) => { for (const [a, b] of p) if (u[b] !== undefined && u[b] !== '') o[a] = u[b]; };
    if (ISI[k]) { isi(ISI[k], [['t', 'tajuk'], ['ar', 'arab'], ['ru', 'rumi'], ['ms', 'maksud'], ['src', 'sumber']]); if (u.nota) ISI[k].nota = u.nota; else delete ISI[k].nota; if (+u.ulangan > 0) ISI[k].n = +u.ulangan; if (u.audio) ISI[k].au = u.audio; }
    else if (k.startsWith('p-')) { const p = PANDUAN.find(x => 'p-' + x[0] === k), s = bacaPanduan(u.isi); if (p) { if (u.tajuk) p[1] = u.tajuk; if (s) p[3] = s; if (u.sumber) p[4] = u.sumber; } }
    else if (k.startsWith('jz-')) AW.jz[k] = { ar: u.arab, ru: u.rumi, ms: u.maksud };
    else if (k === 'asma') { const l = String(u.isi).split('\n').map(x => x.split('|').map(y => y.trim())).filter(x => x.length === 3); if (l.length === 99) salin(ASMA, l); }
    else if (k === 'jawi') { const l = String(u.isi).split('\n').map(x => x.split('|').map(y => y.trim())).filter(x => x.length === 4 && x[0]); if (l.length > 9) salin(JAWI, l); }
    else if (k.startsWith('q-')) { const z = KUIZ.find(x => x.k === k), p = pilihanK(u.isi); if (z) { if (u.tajuk) z.t = u.tajuk; if (p) z.p = p; if (u.maksud) z.x = u.maksud; if (u.sumber) z.src = u.sumber; if (u.kategori) z.r = u.kategori; } }
    else if (k.startsWith('tasbih-')) { const z = ZK[+k.slice(7) - 1]; if (z) { z[0] = u.rumi || z[0]; z[1] = u.arab || z[1]; z[2] = u.maksud || z[2]; } }
    else { const x = HADIS.concat(TAZKIRAH).find(y => y.k === k); if (x) isi(x, [['t', 'tajuk'], ['ar', 'arab'], ['ms', 'maksud'], ['src', 'sumber'], ['isi', 'isi']]); }
  }
  for (const b of d.baru || []) { /* kandungan tambahan yang telah diterbitkan */
    AW.st[b.kod] = { s: 2, o: b.penyemak, t: b.tarikh };
    const o = { k: b.kod, t: b.tajuk, ar: b.arab, ru: b.rumi, ms: b.maksud, src: b.sumber, n: +b.ulangan || 1, au: b.audio };
    if (b.jenis === 'HADIS') HADIS.push(o); else if (b.jenis === 'TAZKIRAH') TAZKIRAH.push(Object.assign(o, { isi: b.isi }));
    else if (b.jenis === 'DOA') { ISI[b.kod] = o; if (b.nota) o.nota = b.nota; const n = b.kategori || 'Lain-lain', c = DOA.find(x => x[0].toLowerCase() === n.toLowerCase()); if (c) { c[1].push(b.kod); c[2].push([b.tajuk, b.kod, 0]); } else DOA.push([n, [b.kod], [[b.tajuk, b.kod, 0]]]); DOA_HARI.push(b.kod); }
    else if (b.jenis === 'KUIZ') { const p = pilihanK(b.isi); if (p) KUIZ.push({ k: b.kod, r: b.kategori || 'Umum', t: b.tajuk, p, x: b.maksud || '', src: b.sumber || '' }); }
    else if (b.jenis === 'UCAPAN') AW.ucapan.push({ t: b.tajuk, ar: b.arab, x: b.isi, tpl: b.kategori });
  }
  for (let i = AZAN.length; i--;) if (AZAN[i].aw) AZAN.splice(i, 1);
  for (const a of d.azan || []) if (/^https:/.test(a.url)) AZAN.push({ id: a.id, n: a.nama, u: a.url, aw: 1 });
  if (AW.tetap.Zon_Lalai && !ls.get('ws:tetapan', null) && ZON.some(z => z.k === AW.tetap.Zon_Lalai) && S.zon !== AW.tetap.Zon_Lalai) { S.zon = AW.tetap.Zon_Lalai; lukis(); segar(); }
}
const lulus = k => k === 'jenazah' ? jzKod.every(lulus) : (AW.st[k] && AW.st[k].s === 2) || SEMAKAN.lulus === 'semua' || (Array.isArray(SEMAKAN.lulus) && (SEMAKAN.lulus.includes(k) || (k.startsWith('jz-') && SEMAKAN.lulus.includes('jenazah'))));
const nampak = k => AW.tetap.Sembunyi_Draf !== 'YA' || lulus(k);
function lencana(k) {
  if (!lulus(k)) return '<span class="semak">Perlu semakan</span>';
  const o = (AW.st[k === 'jenazah' ? jzKod[0] : k] || {}).o || SEMAKAN.oleh; return `<span class="sah">${o ? 'Disemak: ' + esc(o) : 'Telah disemak'}</span>`;
}
const cariK = k => ISI[k] || HADIS.find(x => x.k === k) || TAZKIRAH.find(x => x.k === k);
try { const d = ls.get('ws:awan', null); if (d) guna(d); } catch (e) { ls.del('ws:awan'); }
async function segarAwan() {
  if (!BACKEND_URL) return;
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 25000), r = await fetch(BACKEND_URL + '?api=kandungan', { signal: c.signal }), d = await r.json(); clearTimeout(t);
    if (!d || !d.v || !d.k) return; const l = ls.get('ws:awan', null); if (l && l.v === d.v) return;
    guna(d); ls.set('ws:awan', d); document.dispatchEvent(new Event('kandungan'));
  } catch (e) { /* kekal dengan kandungan tersimpan */ }
}
/* ---------- pengumuman ---------- */
function lukisUmum() {
  const h = tkh(now()), tutup = ls.get('ws:umum', []), l = AW.ann.filter(a => (!a.mula || a.mula <= h) && (!a.tamat || a.tamat >= h) && !tutup.includes(a.id));
  $('umum').innerHTML = l.map(a => `<div class="umum"><div><b>${esc(a.tajuk)}</b><p>${esc(a.isi)}</p>${/^https:/.test(a.pautan || '') ? `<a href="${esc(a.pautan)}" target="_blank" rel="noopener">Buka pautan</a>` : ''}</div><button data-u="${esc(a.id)}" aria-label="Tutup pengumuman">${ik('x')}</button></div>`).join('');
}
$('umum').onclick = e => { const b = e.target.closest('[data-u]'); if (b) { ls.set('ws:umum', ls.get('ws:umum', []).concat(b.dataset.u).slice(-50)); lukisUmum(); } };
document.addEventListener('kandungan', () => { lukisUmum(); lukisAzan(); });
lukisUmum(); segarAwan(); document.addEventListener('visibilitychange', () => { if (!document.hidden) { lukisUmum(); if (Date.now() - (segarAwan.t || 0) > 600000) { segarAwan.t = Date.now(); segarAwan(); } } });
