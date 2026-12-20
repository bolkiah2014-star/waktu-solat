'use strict';
/* ========== KIBLAT ========== */
const KAABAH = [21.4225, 39.8262], rad = x => x * Math.PI / 180, deg = x => x * 180 / Math.PI;
/* Koordinat anggaran bandar utama setiap zon; digunakan hanya jika GPS tidak dibenarkan. */
const KOOR = { JHR01: [2.45, 104.52], JHR02: [1.49, 103.74], JHR03: [2.03, 103.32], JHR04: [1.85, 102.93], KDH01: [6.12, 100.37], KDH02: [5.65, 100.49], KDH03: [6.26, 100.61], KDH04: [5.68, 100.92], KDH05: [5.37, 100.56], KDH06: [6.32, 99.85], KDH07: [5.79, 100.43], KTN01: [6.13, 102.24], KTN02: [4.88, 101.97], MLK01: [2.19, 102.25], NGS01: [2.47, 102.23], NGS02: [2.74, 102.25], NGS03: [2.73, 101.94], PHG01: [2.79, 104.17], PHG02: [3.81, 103.33], PHG03: [3.45, 102.42], PHG04: [3.79, 101.86], PHG05: [3.35, 101.78], PHG06: [4.47, 101.38], PHG07: [2.8, 103.49], PRK01: [4.2, 101.26], PRK02: [4.6, 101.08], PRK03: [5.43, 101.13], PRK04: [5.55, 101.35], PRK05: [4.02, 101.02], PRK06: [4.85, 100.74], PRK07: [4.86, 100.79], PLS01: [6.44, 100.2], PNG01: [5.41, 100.33], SBH01: [5.84, 118.12], SBH02: [5.89, 117.55], SBH03: [5.03, 118.33], SBH04: [4.24, 117.89], SBH05: [6.88, 116.85], SBH06: [6.08, 116.56], SBH07: [5.98, 116.07], SBH08: [5.34, 116.16], SBH09: [5.35, 115.75], SGR01: [3.07, 101.52], SGR02: [3.34, 101.25], SGR03: [3.04, 101.45], SWK01: [4.75, 115], SWK02: [4.4, 113.99], SWK03: [3.17, 113.03], SWK04: [2.29, 111.83], SWK05: [2.13, 111.52], SWK06: [1.41, 111.52], SWK07: [1.65, 111.03], SWK08: [1.55, 110.34], SWK09: [4.75, 115], TRG01: [5.33, 103.14], TRG02: [5.83, 102.55], TRG03: [5.07, 103.01], TRG04: [4.76, 103.42], WLY01: [3.14, 101.69], WLY02: [5.28, 115.24] };
function kira(la, lo) {
  const a = rad(la), k = rad(KAABAH[0]), d = rad(KAABAH[1] - lo);
  const b = (deg(Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(k) - Math.sin(a) * Math.cos(d))) + 360) % 360;
  const h = Math.sin((k - a) / 2) ** 2 + Math.cos(a) * Math.cos(k) * Math.sin(d / 2) ** 2;
  return { b, km: 2 * 6371 * Math.asin(Math.sqrt(h)) };
}
let kIzin = false, K = null, kLok = null, kHala = null, kPutar = 0, kJalan = false, kMasa = 0, kTepat = false;
$('kTik').innerHTML = Array.from({ length: 72 }, (_, i) => `<path d="M0 -136V-${i % 6 ? 131 : 126}" transform="rotate(${i * 5})"/>`).join('');
function lukisK() {
  const z = zonKini(), c = kLok || KOOR[z.k]; K = kira(...c);
  $('kLok').textContent = kLok ? 'Mengikut lokasi GPS anda' : `Anggaran bagi zon ${z.k}, ${$('zNama').textContent}`;
  $('kSudut').textContent = K.b.toFixed(1) + '°'; $('kJarak').textContent = Math.round(K.km).toString().replace(/\B(?=(\d{3})+$)/g, ',') + ' km';
  $('kArah').setAttribute('transform', `rotate(${K.b.toFixed(2)})`); arah();
}
function arah(condong) {
  if (kHala === null) { $('kArahan').textContent = kMasa === -1 ? 'Tiada sensor kompas. Utara berada di atas.' : ''; return; }
  const d = ((K.b - kHala) % 360 + 540) % 360 - 180, t = Math.abs(d) <= 3 && !condong;
  kPutar += ((-kHala - kPutar) % 360 + 540) % 360 - 180; /* laluan terpendek */
  $('kDial').style.transform = `rotate(${kPutar.toFixed(1)}deg)`;
  $('kompas').classList.toggle('tepat', t);
  const s = condong ? 'Letakkan telefon mendatar' : t ? 'Anda menghadap kiblat' : `Pusing ke ${d > 0 ? 'kanan' : 'kiri'} ${Math.round(Math.abs(d))}°`;
  if ($('kArahan').textContent !== s) $('kArahan').textContent = s;
  if (t && !kTepat && navigator.vibrate) navigator.vibrate(80); kTepat = t;
}
function sensor(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) h = e.webkitCompassHeading;
  else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha;
  if (h === null) return;
  const s = screen.orientation ? screen.orientation.angle : (window.orientation || 0);
  h = (h + s + 360) % 360;
  kHala = kHala === null ? h : (kHala + (((h - kHala) % 360 + 540) % 360 - 180) * .25 + 360) % 360;
  arah(Math.abs(e.beta || 0) > 40 || Math.abs(e.gamma || 0) > 40);
}
function mulaK() {
  if (kJalan) return; kJalan = true; kMasa = 0; $('kOn').hidden = true;
  window.addEventListener('deviceorientationabsolute', sensor); window.addEventListener('deviceorientation', sensor);
  semakSensor();
}
let kSem = 0;
/* Sesetengah pelayar memerlukan sentuhan pengguna sebelum memberi data kompas. */
function semakSensor() {
  clearTimeout(kSem); kSem = setTimeout(() => { if (!kJalan || kHala !== null) return; if (perluIzin && !kIzin) $('kOn').hidden = false; else { kMasa = -1; arah(); } }, kIzin ? 2500 : 1200);
}
function hentiK() { kJalan = false; kHala = null; window.removeEventListener('deviceorientationabsolute', sensor); window.removeEventListener('deviceorientation', sensor); }
const perluIzin = window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function';
$('kOn').onclick = async () => { try { if (await DeviceOrientationEvent.requestPermission() === 'granted') { kIzin = true; $('kOn').hidden = true; hentiK(); mulaK(); } else toast('Kebenaran kompas ditolak. Sudut kiblat masih boleh digunakan.', 5000); } catch (e) { toast('Kompas tidak dapat dihidupkan'); } };
$('kGps').onclick = () => {
  if (!navigator.geolocation) return toast('Telefon ini tidak menyokong lokasi');
  toast('Mencari lokasi…'); navigator.geolocation.getCurrentPosition(p => { kLok = [p.coords.latitude, p.coords.longitude]; lukisK(); toast('Lokasi dikemas kini'); }, e => toast(e.code === 1 ? 'Kebenaran lokasi ditolak. Anggaran zon digunakan.' : 'Lokasi tidak ditemui. Anggaran zon digunakan.', 5000), { timeout: 12000, maximumAge: 600000, enableHighAccuracy: true });
};

/* ========== TASBIH ========== */
const ZK = [
  ['Subhanallah', 'سُبْحَانَ اللَّهِ', 'Maha Suci Allah'],
  ['Alhamdulillah', 'الْحَمْدُ لِلَّهِ', 'Segala puji bagi Allah'],
  ['Allahu Akbar', 'اللَّهُ أَكْبَرُ', 'Allah Maha Besar'],
  ['La ilaha illallah', 'لَا إِلَهَ إِلَّا اللَّهُ', 'Tiada Tuhan yang disembah dengan sebenarnya melainkan Allah'],
  ['Astaghfirullah', 'أَسْتَغْفِرُ اللَّهَ', 'Aku memohon ampun kepada Allah'],
  ['Subhanallahi wabihamdih', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', 'Maha Suci Allah dan dengan memuji-Nya'],
  ['La hawla wala quwwata illa billah', 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'Tiada daya dan tiada kekuatan melainkan dengan Allah'],
  ['Allahumma solli ‘ala Muhammad', 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', 'Ya Allah, limpahkanlah selawat ke atas Nabi Muhammad']
];
const T = Object.assign({ z: 'siri', n: 0, sas: 33, x: 1000, getar: true, bunyi: false, sej: {} }, ls.get('ws:tasbih', {}));
const tsimpan = () => ls.set('ws:tasbih', T);
$('tZikir').innerHTML = '<option value="siri">33-33-33 selepas solat (automatik)</option>' + ZK.map((z, i) => `<option value="${i}">${z[0]}</option>`).join('');
const siri = () => T.z === 'siri', had = () => siri() ? 99 : T.sas === 'x' ? T.x : T.sas;
function lukisT(msg) {
  const h = had(), z = ZK[siri() ? Math.min(2, Math.floor(T.n / 33)) : T.z];
  $('tZikir').value = T.z; $('tRu').textContent = z[0]; $('tAr').textContent = z[1]; $('tMs').textContent = z[2];
  const n = siri() && T.n < 99 ? T.n % 33 : siri() ? 33 : T.n, s = siri() ? 33 : h;
  $('tNo').textContent = n; $('tSas').textContent = siri() ? `daripada 33, bahagian ${Math.min(3, Math.floor(T.n / 33) + 1)}/3` : `daripada ${h}`;
  $('tRing').style.strokeDasharray = `${Math.min(100, n / s * 100)} 200`;
  $('tSasar').hidden = siri(); $('tXw').hidden = siri() || T.sas !== 'x'; $('tX').value = T.x;
  $('tSasar').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === String(T.sas)));
  $('tGetar').checked = T.getar; $('tBunyi').checked = T.bunyi; $('tMsg').textContent = msg || (T.n >= h ? 'Sasaran selesai' : '');
  $('tSej').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => { const t = now() - i * 86400, a = my(t); return `<div class="line"><span>${i ? `${HARI[a.w]}, ${a.d} ${BLN[a.m - 1]}` : 'Hari ini'}</span><b>${T.sej[tkh(t)] || 0}</b></div>`; }).join('');
}
let tctx = null;
function klik(f) { if (!T.bunyi) return; try { tctx = tctx || new (window.AudioContext || window.webkitAudioContext)(); tctx.resume(); const o = tctx.createOscillator(), g = tctx.createGain(), t = tctx.currentTime; o.frequency.value = f; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(g).connect(tctx.destination); o.start(t); o.stop(t + .08); } catch (e) { } }
$('tKira').onclick = () => {
  const h = had(); if (T.n >= h) T.n = 0; /* pusingan baharu */
  T.n++; const k = tkh(now()); T.sej[k] = (T.sej[k] || 0) + 1;
  Object.keys(T.sej).sort().slice(0, -60).forEach(x => delete T.sej[x]);
  const siap = T.n >= h, tukar = siri() && T.n % 33 === 0;
  if (T.getar && navigator.vibrate) navigator.vibrate(siap ? [200, 80, 200] : tukar ? 200 : 25);
  klik(siap || tukar ? 1100 : 700); tsimpan(); lukisT();
};
$('tUndur').onclick = () => { if (!T.n) return; T.n--; const k = tkh(now()); if (T.sej[k]) T.sej[k]--; tsimpan(); lukisT(); };
$('tReset').onclick = () => { if (T.n && confirm('Mulakan kiraan semula dari 0?')) { T.n = 0; tsimpan(); lukisT(); } };
$('tZikir').onchange = e => { T.z = e.target.value === 'siri' ? 'siri' : +e.target.value; T.n = 0; tsimpan(); lukisT(); };
$('tSasar').onclick = e => { const v = e.target.dataset.v; if (!v) return; T.sas = v === 'x' ? 'x' : +v; if (T.n >= had()) T.n = 0; tsimpan(); lukisT(); };
$('tX').onchange = e => { T.x = Math.min(10000, Math.max(1, Math.round(+e.target.value) || 100)); if (T.n >= T.x) T.n = 0; tsimpan(); lukisT(); };
$('tGetar').onchange = e => { T.getar = e.target.checked; tsimpan(); }; $('tBunyi').onchange = e => { T.bunyi = e.target.checked; tsimpan(); klik(700); };

document.addEventListener('laman', e => {
  if (e.detail === 'kiblat') { mulaK(); lukisK(); } else if (kJalan) hentiK();
  if (e.detail === 'tasbih') lukisT();
});
