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
/* senarai suara dimuatkan secara tak segerak pada Chrome; tunggu sebentar sebelum membuat keputusan */
function tungguSuara() { return new Promise(r => { try { if (speechSynthesis.getVoices().length) return r(); const t = setTimeout(r, 1500); speechSynthesis.addEventListener('voiceschanged', () => { clearTimeout(t); r(); }, { once: true }); } catch (e) { r(); } }); }
const pelantar = () => /android/i.test(navigator.userAgent) ? 'a' : /iphone|ipad|ipod|macintosh/i.test(navigator.userAgent) && 'ontouchend' in document ? 'i' : 'k';
async function suaraKomputer(d, b) {
  if (!('speechSynthesis' in window)) { hentiDengar(); return panduanSuara(); }
  await tungguSuara(); if (dB !== b) return;
  const v = suaraArab(), u = new SpeechSynthesisUtterance(String(d.ar).replace(/﴿[^﴾]*﴾/g, '، ')); let mula = false;
  if (v) u.voice = v; u.lang = v ? v.lang : 'ar-SA'; u.rate = .75;
  u.onstart = () => { mula = true; toast('Suara komputer sebagai panduan. Rujuk guru untuk sebutan yang tepat.', 4500); };
  u.onend = () => { if (dB === b) hentiDengar(); };
  u.onerror = e => { if (dB === b) hentiDengar(); if (!mula && e.error !== 'interrupted' && e.error !== 'canceled') panduanSuara(); };
  try { speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { hentiDengar(); return panduanSuara(); }
  /* tiada suara Arab dan bacaan tidak bermula: telefon perlu memuat turun suara Arab */
  setTimeout(() => { if (!mula && dB === b) { hentiDengar(); panduanSuara(); } }, v ? 6000 : 3500);
}
function panduanSuara() {
  const p = pelantar(), L = {
    a: ['Buka <b>Tetapan</b> telefon, kemudian cari <b>Output teks ke pertuturan</b> (Text-to-speech output).', 'Pilih enjin <b>Google</b> (Perkhidmatan Pertuturan Google), tekan ikon tetapan di sebelahnya.', 'Tekan <b>Pasang data suara</b> (Install voice data), pilih <b>Arab</b> (العربية), tekan ikon muat turun.', 'Tunggu sehingga selesai, kemudian tekan Cuba lagi.'],
    i: ['Buka <b>Settings > Accessibility > Spoken Content > Voices</b>.', 'Pilih <b>Arabic</b>, kemudian muat turun suara <b>Maged</b> atau <b>Majed</b>.', 'Tunggu sehingga selesai, kemudian tekan Cuba lagi.'],
    k: ['Windows: <b>Settings > Time & language > Speech > Add voices</b>, pilih <b>Arabic</b>.', 'Mac: <b>System Settings > Accessibility > Spoken Content > System voice > Manage voices</b>, pilih <b>Arabic</b>.', 'Tutup dan buka semula pelayar, kemudian tekan Cuba lagi.']
  }[p];
  $('svL').innerHTML = L.map(x => `<li>${x}</li>`).join(''); $('svPlay').hidden = p !== 'a'; $('sv').hidden = false; $('svX').focus();
}
$('svX').onclick = () => { $('sv').hidden = true; };
$('sv').onclick = e => { if (e.target === $('sv')) $('sv').hidden = true; };
$('svU').onclick = async () => { $('sv').hidden = true; await tungguSuara(); const v = suaraArab(); toast(v ? 'Suara bahasa Arab ditemui: ' + v.name + '. Tekan butang Dengar semula.' : 'Suara bahasa Arab belum ditemui. Mulakan semula telefon jika sudah dimuat turun.', 5000); };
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

/* ========== KEKAL AKTIF DI LATAR BELAKANG ==========
   Bunyi hampir senyap dimainkan berulang selagi azan aktif. Pelayar Android tidak membekukan
   halaman yang sedang memainkan audio, jadi pemasa azan terus berjalan apabila aplikasi disembunyikan. */
const jaga = new Audio(); jaga.loop = true; jaga.setAttribute('playsinline', ''); let jagaOn = false;
(() => { const n = 8000, b = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 16000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, i % 2 ? 1 : -1, true); jaga.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); })();
function solatSeterusnya() { const t = now(); for (let d = 0; d < 2; d++) { const h = hariPada(t + d * 86400); if (!h) continue; for (const k of F5) if (h[k] > t && S.w[k].on) return [label(k, h[k]), h[k]]; } return null; }
function metaJaga() {
  if (!jagaOn || !('mediaSession' in navigator) || !window.MediaMetadata || !$('qa').paused) return; const s = solatSeterusnya();
  try { navigator.mediaSession.metadata = new MediaMetadata({ title: 'Waktu Solat aktif', artist: s ? `Azan seterusnya: ${s[0]} ${jam(s[1])}` : 'Menunggu waktu solat', album: S.zon, artwork: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] }); } catch (e) { }
}
function mulaJaga() { if (!S.azan || jagaOn) return; const p = jaga.play(); if (p) p.then(() => { jagaOn = true; metaJaga(); }).catch(() => { }); }
function hentiJaga() { jaga.pause(); jagaOn = false; }
document.addEventListener('pointerup', () => { mulaJaga(); setTimeout(mulaJaga, 0); });
document.addEventListener('click', () => setTimeout(mulaJaga, 0));
document.addEventListener('visibilitychange', () => { if (document.hidden && S.azan && jagaOn && jaga.paused) jaga.play().catch(() => { }); });
setInterval(() => { if (!S.azan && jagaOn) hentiJaga(); else if (jagaOn && jaga.paused && $('azanSkrin').hidden) jaga.play().catch(() => { }); metaJaga(); }, 30000);
jaga.addEventListener('pause', () => { if (jagaOn && !document.hidden) setTimeout(() => { if (jagaOn && jaga.paused) jaga.play().catch(() => { jagaOn = false; }); }, 1500); });

/* ========== BUTANG KEMBALI: di Utama, aplikasi tidak ditutup ==========
   Chrome melangkau entri sejarah yang dibuat tanpa sentuhan pengguna, jadi penghadang
   dibina semula setiap kali skrin disentuh. Tiga lapis penghadang menahan tiga kali tekan Kembali. */
if (!history.state || !(history.state.root || history.state.jaga)) history.replaceState({ root: 1 }, '');
let dalam = history.state.jaga || 0;
function binaPenghadang() {
  const s = history.state; if (!s || !(s.root || s.jaga) || (s.jaga || 0) !== dalam) return;
  while (dalam < 3) { dalam++; history.pushState({ jaga: dalam }, ''); }
}
['pointerdown', 'keydown'].forEach(n => document.addEventListener(n, () => setTimeout(binaPenghadang, 0), true));
window.addEventListener('popstate', e => {
  const s = e.state; if (!s || !(s.root || s.jaga)) return; const k = s.jaga || 0;
  if (k >= dalam) { dalam = k; return; }
  dalam = k;
  if (!$('p-utama').classList.contains('on')) { pergi('utama'); return; }
  mulaJaga();
  toast(S.azan ? 'Aplikasi kekal aktif supaya azan berkumandang tepat pada waktunya. Tekan butang Utama (Home) telefon untuk meminimumkan aplikasi.' : 'Aplikasi kekal dibuka. Tekan butang Utama (Home) telefon untuk meminimumkannya.', 4500);
});
/* ========== PERINGATAN SUARA 5 MINIT SEBELUM BERBUKA (bulan Ramadan sahaja) ========== */
const BUKA_TEKS = 'Masa untuk berbuka puasa tinggal 5 minit lagi.';
function semakBerbuka() {
  if (!ls.get('ws:bk', true)) return; const t = now(), h = ramadanKini(); if (!h || !h.maghrib) return;
  const x = h.maghrib - 300; if (t >= x && t - x < 120 && sekali('bk' + h.maghrib, t)) umumBerbuka(2);
}
async function umumBerbuka(kali) {
  toast(BUKA_TEKS, 10000); if (document.hidden) beritahu(BUKA_TEKS, `Maghrib ${jam(ramadanKini() ? ramadanKini().maghrib : now() + 300)}`);
  if (!('speechSynthesis' in window)) { nada(S.w.maghrib.vol, 2); return; }
  await tungguSuara(); let v = null; try { const l = speechSynthesis.getVoices(); v = l.find(z => /^ms/i.test(z.lang)) || l.find(z => /^id/i.test(z.lang)); } catch (e) { }
  let n = 0, mula = false; const sebut = () => { const u = new SpeechSynthesisUtterance(BUKA_TEKS); if (v) u.voice = v; u.lang = v ? v.lang : 'ms-MY'; u.rate = .9; u.volume = 1;
    u.onstart = () => { mula = true; }; u.onend = () => { if (++n < kali) setTimeout(sebut, 1500); }; u.onerror = () => { if (!mula) nada(S.w.maghrib.vol, 2); }; speechSynthesis.speak(u); };
  nada(S.w.maghrib.vol, 1); setTimeout(() => { try { speechSynthesis.cancel(); } catch (e) { } sebut(); }, 1200);
  setTimeout(() => { if (!mula) nada(S.w.maghrib.vol, 2); }, 7000);
}
setInterval(semakBerbuka, 5000); document.addEventListener('visibilitychange', semakBerbuka);
$('bkOn').checked = ls.get('ws:bk', true); $('bkOn').onchange = () => ls.set('ws:bk', $('bkOn').checked);
$('bkUji').onclick = () => { buka(); umumBerbuka(1); };

/* ========== LOKASI SEMASA MENGIKUT GPS ==========
   Zon waktu solat, kiblat, cuaca dan masjid berdekatan mengikut GPS telefon atau komputer.
   Pilih zon sendiri menghentikan mod automatik. */
const AUTO = () => ls.get('ws:autolok', true);
let lokP = false;
const zonTerdekat = (la, lo) => Object.keys(KOOR).filter(k => ZON.some(z => z.k === k)).sort((a, b) => jarakKm(la, lo, ...KOOR[a]) - jarakKm(la, lo, ...KOOR[b]))[0];
async function zonDariGps(la, lo) {
  let k = null, d = '';
  try { const r = await ambilLama(`${API}/zones/${la.toFixed(3)}/${lo.toFixed(3)}`, 10000); if (ZON.some(z => z.k === r.zone)) { k = r.zone; d = r.district || ''; } } catch (e) { }
  if (!k) { k = zonTerdekat(la, lo); d = ''; }
  /* Sempadan GPS meletakkan Maludam dalam SWK06, tetapi senarai JAKIM meletakkannya dalam SWK07. */
  if (k === 'SWK06' && jarakKm(la, lo, 1.65, 111.03) < 22) k = 'SWK07';
  return { k, d };
}
function tulisLok() {
  const l = ls.get('ws:lok', null), a = AUTO(); if (!$('lokSt')) return;
  $('lokAuto').checked = a;
  $('lokSt').textContent = !a ? 'Mati. Zon dipilih sendiri daripada senarai.' : l ? `Lokasi GPS dikemas kini ${jam(l.t)}, ${tarikh(l.t)}${l.j ? `, ketepatan ±${l.j < 1000 ? Math.round(l.j) + ' m' : (l.j / 1000).toFixed(1) + ' km'}` : ''}.` : 'Menunggu lokasi GPS…';
}
function labelGps() { const l = ls.get('ws:lok', null); return AUTO() && l && l.k === S.zon && now() - l.t < 21600 ? ' · ikut GPS' : ''; }
async function kemasLok(manual) {
  if (lokP || (!manual && !AUTO())) return; if (!navigator.geolocation) { if (manual) toast('Peranti ini tidak menyokong lokasi'); return; }
  try { if (!manual && navigator.permissions) { const p = await navigator.permissions.query({ name: 'geolocation' }); if (p.state === 'denied') { $('lokSt') && ($('lokSt').textContent = 'Kebenaran lokasi ditolak. Benarkan lokasi untuk laman ini dalam tetapan pelayar.'); return; } } } catch (e) { }
  lokP = true;
  navigator.geolocation.getCurrentPosition(async p => {
    try {
      const la = p.coords.latitude, lo = p.coords.longitude; kLok = [la, lo];
      const lama = ls.get('ws:lok', null), sama = lama && lama.k && jarakKm(la, lo, lama.la, lama.lo) < 1;
      const z = sama ? { k: lama.k, d: lama.d } : await zonDariGps(la, lo);
      ls.set('ws:lok', { la, lo, j: p.coords.accuracy, t: now(), k: z.k, d: z.d });
      if (AUTO() && z.k !== S.zon) { tukarZon(z.k); toast(`Lokasi semasa: zon ${z.k}${z.d ? ', ' + z.d : ''}`, 5000); }
      tulisLok(); document.dispatchEvent(new CustomEvent('lokasi'));
      if (manual) toast('Lokasi dikemas kini');
    } finally { lokP = false; }
  }, e => { lokP = false; if (manual || $('p-zon').classList.contains('on')) $('lokSt').textContent = e.code === 1 ? 'Kebenaran lokasi ditolak. Benarkan lokasi untuk laman ini dalam tetapan pelayar atau telefon.' : 'Lokasi tidak ditemui. Hidupkan GPS atau Perkhidmatan Lokasi.'; }, { timeout: 20000, maximumAge: 300000, enableHighAccuracy: false });
}
(() => { const l = ls.get('ws:lok', null); if (l && AUTO() && now() - l.t < 86400) kLok = [l.la, l.lo]; })();
$('lokAuto').onchange = () => { ls.set('ws:autolok', $('lokAuto').checked); tulisLok(); if ($('lokAuto').checked) kemasLok(true); };
$('lokSegar').onclick = () => kemasLok(true);
for (const id of ['zonList', 'gpsOut']) $(id).addEventListener('click', e => { if (e.target.closest('[data-z]') && AUTO()) { ls.set('ws:autolok', false); tulisLok(); toast('Lokasi automatik dimatikan kerana zon dipilih sendiri'); } }, true);
document.addEventListener('lokasi', () => { if ($('p-kiblat') && $('p-kiblat').classList.contains('on')) lukisK(); });
document.addEventListener('laman', e => { if (e.detail === 'zon') tulisLok(); });
document.addEventListener('visibilitychange', () => { const l = ls.get('ws:lok', null); if (!document.hidden && (!l || now() - l.t > 900)) kemasLok(); });
setInterval(() => kemasLok(), 1800000); setTimeout(() => { tulisLok(); kemasLok(); }, 800);
document.addEventListener('lokasi', async () => { await ambilCuaca(); lukisU5(); if ($('p-cuaca').classList.contains('on')) lukisCuaca(); });
