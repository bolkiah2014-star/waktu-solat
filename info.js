'use strict';
/* ========== DENGAR BACAAN ==========
   1. audio yang diisi admin, 2. bacaan qari bagi ayat Al-Quran, 3. rakaman hisnmuslim.com, 4. suara Arab telefon. */
let dA = null, dB = null;
function hentiDengar() { if (dA) { dA.onended = dA.onerror = null; dA.pause(); dA = null; } try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } if (dB) { dB.classList.remove('on'); dB.setAttribute('aria-pressed', 'false'); dB = null; } }
const suaraArab = () => { try { return speechSynthesis.getVoices().find(v => /^ar/i.test(v.lang)) || null; } catch (e) { return null; } };
try { speechSynthesis.getVoices(); } catch (e) { }
const HISN = 'https://www.hisnmuslim.com/audio/ar/';
/* setiap sumber ialah senarai fail berturutan; jika satu sumber gagal, sumber seterusnya dicuba */
function sumberAudio(d, k) {
  const o = []; if (d.au && /^https:/.test(d.au)) o.push([d.au]);
  const m = d.q && String(d.src).match(/(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?/);
  if (m && SUR[m[1] - 1]) { const a = +m[2], z = +(m[3] || a), kd = [kadarOk[Q.qari]].concat(KADAR).filter((x, i, l) => x && l.indexOf(x) === i); kd.forEach(r => o.push(Array.from({ length: z - a + 1 }, (_, i) => `${QCDN}/${r}/${Q.qari}/${gno(+m[1], a + i)}.mp3`))); }
  if (RAKAMAN[k] && ASAL.ISI[k] && ASAL.ISI[k].ar === d.ar) o.push(RAKAMAN[k].map(n => HISN + n + '.mp3'));
  return o;
}
function dengar(d, b, k) {
  const sama = dB === b; hentiDengar(); if (sama) return; if (!$('qa').paused) $('qa').pause(); dB = b; b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
  const sumber = sumberAudio(d, k); let s = 0, i = 0;
  if (!sumber.length) return suaraKomputer(d, b);
  if (k === 'tandas' || k === 'azan') toast('Rakaman ini mengandungi sedikit lafaz tambahan', 4000);
  const el = dA = new Audio(), main_ = () => { el.src = sumber[s][i]; el.play().catch(e => { if (e && e.name === 'NotAllowedError') hentiDengar(); }); };
  el.onended = () => { if (++i < sumber[s].length) main_(); else hentiDengar(); };
  el.onerror = () => { if (dA !== el) return; if (++s < sumber.length) { i = 0; main_(); } else { dA = null; suaraKomputer(d, b); } };
  main_();
}
function suaraKomputer(d, b) {
  const v = suaraArab(); if (!v) { hentiDengar(); return toast(navigator.onLine === false ? 'Audio memerlukan internet' : 'Audio bacaan ini belum tersedia. Telefon ini juga tiada suara bahasa Arab.', 5000); }
  const u = new SpeechSynthesisUtterance(String(d.ar).replace(/﴿[^﴾]*﴾/g, '، ')); u.voice = v; u.lang = v.lang; u.rate = .75; u.onend = u.onerror = () => { if (dB === b) hentiDengar(); }; speechSynthesis.speak(u); toast('Suara komputer sebagai panduan. Rujuk guru untuk sebutan yang tepat.', 4500);
}
document.addEventListener('azan', hentiDengar); document.addEventListener('laman', hentiDengar);

/* ========== CUACA ========== */
const CU = { 0: 'Cerah', 1: 'Kebanyakannya cerah', 2: 'Berawan separa', 3: 'Mendung', 45: 'Berkabus', 48: 'Berkabus', 51: 'Renyai ringan', 53: 'Renyai', 55: 'Renyai lebat', 61: 'Hujan ringan', 63: 'Hujan', 65: 'Hujan lebat', 80: 'Hujan setempat', 81: 'Hujan setempat', 82: 'Hujan setempat lebat', 95: 'Ribut petir', 96: 'Ribut petir', 99: 'Ribut petir' };
const cuN = c => CU[c] || 'Tidak menentu', cuI = c => c >= 95 ? 'petir' : c >= 51 ? 'hujan' : c >= 2 ? 'awan' : 'mentari';
const cuK = () => { const c = kLok || KOOR[S.zon]; return c.map(x => x.toFixed(2)); };
let cuP = null;
async function ambilCuaca(paksa) {
  const [la, lo] = cuK(), k = la + ',' + lo, s = ls.get('ws:cuaca', null); if (!paksa && s && s.k === k && now() - s.t < 1800) return s; if (cuP) return cuP;
  return cuP = (async () => { try { const j = await ambilLama(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKuala_Lumpur&forecast_days=7`, 12000); if (!j.current || !j.daily) throw 0; const o = { k, t: now(), c: j.current, d: j.daily }; ls.set('ws:cuaca', o); return o; } catch (e) { return s && s.k === k ? Object.assign({ lama: 1 }, s) : null; } finally { cuP = null; } })();
}
async function lukisCuaca(paksa) {
  const o = $('cuIsi'); if (!o.innerHTML || paksa) o.innerHTML = '<p class="note">Memuatkan cuaca…</p>'; $('cuLok').textContent = kLok ? 'Mengikut lokasi GPS anda' : `Anggaran bagi zon ${S.zon}, ${$('zNama').textContent}`;
  const c = await ambilCuaca(paksa); if (!c) { o.innerHTML = '<p class="note">Cuaca tidak dapat dimuatkan. Semak sambungan internet.</p>'; return; }
  const n = x => Math.round(x), a = my(c.t);
  o.innerHTML = `<div class="cuk">${ik(cuI(c.c.weather_code))}<b>${n(c.c.temperature_2m)}°C</b><span>${cuN(c.c.weather_code)}</span><small>Terasa seperti ${n(c.c.apparent_temperature)}°C. Kelembapan ${n(c.c.relative_humidity_2m)}%. Angin ${n(c.c.wind_speed_10m)} km/j.</small></div>` + c.d.time.map((t, i) => { const d = t.split('-').map(Number), w = new Date(Date.UTC(d[0], d[1] - 1, d[2])).getUTCDay(), p = c.d.precipitation_probability_max[i]; return `<div class="line cuh"><span><b>${t === tkh(now()) ? 'Hari ini' : HARI[w]}</b><small>${cuN(c.d.weather_code[i])}${p === null || p === undefined ? '' : `, hujan ${p}%`}</small></span>${ik(cuI(c.d.weather_code[i]))}<b>${n(c.d.temperature_2m_min[i])}–${n(c.d.temperature_2m_max[i])}°</b></div>`; }).join('') + `<p class="src">Dikemas kini ${jam(c.t)}${c.lama ? ' (data tersimpan)' : ''}, ${a.d} ${BLN[a.m - 1]}. Sumber: Open-Meteo.com (CC BY 4.0). Ramalan sahaja; untuk amaran rasmi rujuk MET Malaysia.</p>`;
}
$('cuGps').onclick = () => { if (!navigator.geolocation) return toast('Telefon ini tidak menyokong lokasi'); navigator.geolocation.getCurrentPosition(p => { kLok = [p.coords.latitude, p.coords.longitude]; lukisCuaca(true); }, () => toast('Lokasi tidak diperoleh. Anggaran zon digunakan.'), { timeout: 12000, maximumAge: 600000 }); };
$('cuSegar').onclick = () => lukisCuaca(true);

/* ========== KHUTBAH JUMAAT ========== */
const PORTAL_KH = 'https://mis.sarawak.gov.my/';
const jumaatIni = () => { const t = now(), w = my(t).w; return tkh(t + ((5 - w + 7) % 7) * 86400); };
const tkhP = s => { const [y, m, d] = s.split('-').map(Number); return `${HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${d} ${BLN[m - 1]} ${y}`; };
const senKh = () => (ls.get('ws:khutbah', { l: [] }).l || []).filter(x => /^\d{4}-\d\d-\d\d$/.test(x.tarikh)).sort((a, b) => a.tarikh < b.tarikh ? 1 : -1);
async function segarKh(paksa) {
  if (!BACKEND_URL) return false; const s = ls.get('ws:khutbah', null), ada = s && s.l.some(x => x.tarikh === jumaatIni()); if (!paksa && s && now() - s.t < (ada ? 43200 : 3600)) return true;
  try { const j = await ambilLama(BACKEND_URL + '?api=khutbah', 45000); if (!Array.isArray(j.l)) throw 0; ls.set('ws:khutbah', { t: now(), l: j.l, r: j.ralat || '' }); lukisU5(); return true; } catch (e) { return false; }
}
const pautKh = u => /^https?:\/\//.test(u || '') ? u : PORTAL_KH;
function lukisKh(m) {
  const l = senKh(), j = jumaatIni(), x = l.find(y => y.tarikh === j), hari = my(now()).w === 5;
  $('khIni').innerHTML = `<small>${hari ? 'Khutbah hari ini' : 'Khutbah Jumaat ini'}, ${tkhP(j)}</small>` + (x ? `<b>${esc(x.tajuk || 'Khutbah Jumaat')}</b><div class="khb"><a class="btn gold" href="${esc(pautKh(x.url))}" target="_blank" rel="noopener">Buka teks rasmi</a>${x.teks ? `<button class="btn line2" data-kh="${esc(x.tarikh)}">Baca di sini</button>` : ''}</div>` : `<b>${m ? 'Menyemak portal…' : 'Belum diterima'}</b><p>${BACKEND_URL ? 'Teks biasanya diterbitkan pada hari Rabu sebelum Jumaat.' : 'Senarai automatik memerlukan panel admin. Teks terkini boleh dibuka terus di portal rasmi.'}</p><div class="khb"><a class="btn gold" href="${PORTAL_KH}" target="_blank" rel="noopener">Buka portal rasmi</a></div>`);
  const r = l.filter(y => y !== x).slice(0, 30); $('khL').innerHTML = r.length ? '<h2>Khutbah lain</h2><div class="menu">' + r.map(y => `<a href="${esc(pautKh(y.url))}" target="_blank" rel="noopener"${y.teks ? ` data-kh="${esc(y.tarikh)}"` : ''}><span><b>${esc(y.tajuk || 'Khutbah Jumaat')}</b><small>${tkhP(y.tarikh)}</small></span></a>`).join('') + '</div>' : ''; $('khT').innerHTML = '';
}
$('p-khutbah').addEventListener('click', e => { const b = e.target.closest('[data-kh]'); if (!b) return; e.preventDefault(); const x = senKh().find(y => y.tarikh === b.dataset.kh); if (!x) return; $('khT').innerHTML = `<h2>${esc(x.tajuk)}</h2><p class="sub">${tkhP(x.tarikh)}</p><div class="kht">${esc(x.teks)}</div><p class="src">Sumber: Majlis Islam Sarawak</p>`; $('khT').scrollIntoView({ block: 'start' }); });
$('khSegar').onclick = async () => { if (!BACKEND_URL) { window.open(PORTAL_KH, '_blank', 'noopener'); return; } lukisKh(true); const ok = await segarKh(true), s = ls.get('ws:khutbah', {}); lukisKh(); toast(!ok ? 'Pelayan tidak dapat dihubungi. Cuba lagi.' : s.r ? 'Portal tidak memberi respons. Senarai tersimpan dipaparkan.' : 'Senarai khutbah dikemas kini', 4500); };

document.addEventListener('laman', async e => { const p = e.detail; if (p === 'cuaca') lukisCuaca(); else if (p === 'khutbah') { const l = senKh(), perlu = BACKEND_URL && !l.some(x => x.tarikh === jumaatIni()); lukisKh(perlu); await segarKh(); if ($('p-khutbah').classList.contains('on') && !$('khT').innerHTML) lukisKh(); } });
/* ringkasan di laman Utama */
function infoUtama() { const c = ls.get('ws:cuaca', null), x = [4, 5].includes(my(now()).w) && senKh().find(y => y.tarikh === jumaatIni()), [la, lo] = cuK(), ada = c && c.k === la + ',' + lo && now() - c.t < 10800; return (x ? `<button class="u5j" data-l="khutbah"><span><b>${esc(x.tajuk || 'Khutbah Jumaat')}</b><small>Khutbah ${my(now()).w === 5 ? 'hari ini' : 'esok'}</small></span></button>` : '') + (ada ? `<button class="u5j" data-l="cuaca"><span><b>${Math.round(c.c.temperature_2m)}°C, ${cuN(c.c.weather_code)}</b><small>Cuaca di ${esc($('zNama').textContent)}</small></span>${ik(cuI(c.c.weather_code))}</button>` : ''); }
setTimeout(async () => { await ambilCuaca(); lukisU5(); segarKh(); }, 1500);

/* ========== JEJAK MASJID ========== */
const MASJID = [ /* nama, latitud, longitud, id tempat Google */
  ['Masjid Baharu Maludam', 1.66356, 111.04081, 'ChIJ7YAEMgDV-zERbWH9vNlNcJs'], ['Surau Darul Islah, Maludam', 1.65659, 111.03531, 'ChIJgfxWk8TV-zERo_Q9iVPl8xo'],
  ['Masjid Al-Amin Beladin', 1.63154, 111.20439, 'ChIJRT94duN7-TERGhOvFRpV-Yg'], ['Masjid Darul Ulum Kampung Kalok, Pusa', 1.61747, 111.29079, 'ChIJb6lcIaJw-TERasZ5X6Bn7-w']];
let mjL = [];
function masjidUtama() { const k = String(AW.tetap.Masjid_Utama_Koordinat || '').split(',').map(parseFloat), ok = k.length === 2 && Math.abs(k[0]) <= 90 && Math.abs(k[1]) <= 180, m = MASJID[0]; return { n: AW.tetap.Masjid_Utama_Nama || m[0], la: ok ? k[0] : m[1], lo: ok ? k[1] : m[2], id: ok || (AW.tetap.Masjid_Utama_Nama && AW.tetap.Masjid_Utama_Nama !== m[0]) ? '' : m[3] }; }
const jarakKm = (a, b, c, d) => { const x = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const arahG = m => `https://www.google.com/maps/dir/?api=1&destination=${m.id ? encodeURIComponent(m.n) + '&destination_place_id=' + encodeURIComponent(m.id) : m.la + ',' + m.lo}`, arahW = m => `https://waze.com/ul?ll=${m.la},${m.lo}&navigate=yes`;
const lawat = () => ls.get('ws:masjid', []);
function barisM(m, i) { const j = kLok ? jarakKm(kLok[0], kLok[1], m.la, m.lo) : null, n = lawat().filter(x => x.n === m.n).length; return `<div class="mj" data-i="${i}"><b>${esc(m.n)}</b><small>${j === null ? '' : (j < 1 ? Math.round(j * 1000) + ' m' : j.toFixed(1) + ' km') + ', jarak lurus'}${n ? `${j === null ? '' : '. '}${n} kali dilawati` : ''}</small><div class="mjb"><a class="btn" href="${arahG(m)}" target="_blank" rel="noopener">Google Maps</a><a class="btn ghost" href="${arahW(m)}" target="_blank" rel="noopener">Waze</a><button class="btn ghost" data-lw>Tandai lawatan</button></div></div>`; }
function lukisMasjid(osm) {
  const u = masjidUtama(), l = MASJID.slice(1).map(m => ({ n: m[0], la: m[1], lo: m[2], id: m[3] })); if (osm) osm.forEach(o => { if (![u].concat(l).some(x => jarakKm(x.la, x.lo, o.la, o.lo) < .12)) l.push(o); });
  const p = kLok || [u.la, u.lo]; l.sort((a, b) => jarakKm(p[0], p[1], a.la, a.lo) - jarakKm(p[0], p[1], b.la, b.lo)); const dekat = kLok ? l.filter(m => jarakKm(p[0], p[1], m.la, m.lo) <= 60) : l; mjL = [u].concat(dekat.slice(0, 30));
  $('mjU').innerHTML = barisM(u, 0); $('mjL').innerHTML = mjL.slice(1).map((m, i) => barisM(m, i + 1)).join('') || '<p class="note">Tiada masjid dalam senarai bagi lokasi ini. Gunakan butang Google Maps di bawah.</p>';
  const w = lawat(); $('mjR').innerHTML = w.length ? `<p>${new Set(w.map(x => x.n)).size} masjid dan surau, ${w.length} lawatan.</p>` + w.slice(-20).reverse().map(x => `<div class="line"><span><b>${esc(x.n)}</b><small>${tarikh(x.t)}</small></span><button class="pilih" data-bl="${+x.t}">Padam</button></div>`).join('') : '<p>Belum ada lawatan. Tekan “Tandai lawatan” selepas solat di mana-mana masjid.</p>';
}
$('p-masjid').addEventListener('click', e => {
  const b = e.target.closest('[data-lw]'), p = e.target.closest('[data-bl]');
  if (b) { const m = mjL[+b.closest('.mj').dataset.i], w = lawat(); if (w.some(x => x.n === m.n && tkh(x.t) === tkh(now()))) return toast('Lawatan hari ini sudah dicatat'); w.push({ n: m.n, t: now() }); ls.set('ws:masjid', w.slice(-1000)); lukisMasjid(mjO); toast('Lawatan dicatat'); }
  if (p && confirm('Padam catatan lawatan ini?')) { ls.set('ws:masjid', lawat().filter(x => x.t !== +p.dataset.bl)); lukisMasjid(mjO); }
});
let mjO = null;
$('mjG').onclick = () => {
  if (!navigator.geolocation) return toast('Telefon ini tidak menyokong lokasi'); $('mjS').textContent = 'Mencari lokasi anda…';
  navigator.geolocation.getCurrentPosition(async p => {
    kLok = [p.coords.latitude, p.coords.longitude]; lukisMasjid(); $('mjS').textContent = 'Mencari masjid berdekatan…';
    try {
      const q = `[out:json][timeout:20];nwr(around:20000,${kLok[0].toFixed(3)},${kLok[1].toFixed(3)})["amenity"="place_of_worship"]["religion"="muslim"];out center 60;`, c = new AbortController(), t = setTimeout(() => c.abort(), 25000);
      const r = await fetch('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), { signal: c.signal }); clearTimeout(t); if (!r.ok) throw 0; const j = await r.json();
      mjO = j.elements.map(x => ({ n: (x.tags && (x.tags['name:ms'] || x.tags.name)) || 'Masjid atau surau (tiada nama)', la: x.lat || (x.center && x.center.lat), lo: x.lon || (x.center && x.center.lon), id: '' })).filter(x => x.la && x.lo); lukisMasjid(mjO); $('mjS').textContent = `${mjO.length} lokasi ditemui dalam OpenStreetMap, 20 km di sekeliling anda.`;
    } catch (e) { $('mjS').textContent = 'Carian dalam talian tidak berjaya. Senarai tersimpan dipaparkan; cuba juga Google Maps.'; }
  }, e => { $('mjS').textContent = e.code === 1 ? 'Kebenaran lokasi ditolak. Hidupkan lokasi, atau gunakan Google Maps.' : 'Lokasi tidak ditemui. Cuba di kawasan lapang.'; }, { timeout: 15000, maximumAge: 300000, enableHighAccuracy: true });
};
document.addEventListener('laman', e => { if (e.detail === 'masjid') lukisMasjid(mjO); });

/* ========== PENGGUNA ONLINE ========== */
let onP = false;
async function kiraOnline() {
  if (!BACKEND_URL || document.hidden || onP) return; onP = true;
  try { let id = null; try { id = localStorage.getItem('wsid'); } catch (e) { } if (!/^[a-z0-9]{10}$/.test(id || '')) { id = Array.from(crypto.getRandomValues(new Uint8Array(10)), x => (x % 36).toString(36)).join(''); try { localStorage.setItem('wsid', id); } catch (e) { } }
    const j = await ambilLama(BACKEND_URL + '?api=online&id=' + id, 20000); if (!(j.n > 0)) throw 0; $('onN').textContent = j.n; $('online').hidden = false; } catch (e) { $('online').hidden = true; } finally { onP = false; }
}
setTimeout(kiraOnline, 2500); setInterval(kiraOnline, 75000); document.addEventListener('visibilitychange', () => { if (!document.hidden) kiraOnline(); });
