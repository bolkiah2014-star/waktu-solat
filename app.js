'use strict';
/* BACKEND_URL berada dalam tetapan.js */
const API = 'https://api.waktusolat.app';
const HAD_MASA = 8000;

const ZON = `JHR01|Johor|Pulau Aur dan Pulau Pemanggil
JHR02|Johor|Johor Bahru, Kota Tinggi, Mersing, Kulai
JHR03|Johor|Kluang, Pontian
JHR04|Johor|Batu Pahat, Muar, Segamat, Gemas Johor, Tangkak
KDH01|Kedah|Kota Setar, Kubang Pasu, Pokok Sena
KDH02|Kedah|Kuala Muda, Yan, Pendang
KDH03|Kedah|Padang Terap, Sik
KDH04|Kedah|Baling
KDH05|Kedah|Bandar Baharu, Kulim
KDH06|Kedah|Langkawi
KDH07|Kedah|Puncak Gunung Jerai
KTN01|Kelantan|Bachok, Kota Bharu, Machang, Pasir Mas, Pasir Puteh, Tanah Merah, Tumpat, Kuala Krai, Mukim Chiku
KTN02|Kelantan|Gua Musang (Daerah Galas dan Bertam), Jeli, Jajahan Kecil Lojing
MLK01|Melaka|Seluruh negeri Melaka
NGS01|Negeri Sembilan|Tampin, Jempol
NGS02|Negeri Sembilan|Jelebu, Kuala Pilah, Rembau
NGS03|Negeri Sembilan|Port Dickson, Seremban
PHG01|Pahang|Pulau Tioman
PHG02|Pahang|Kuantan, Pekan, Muadzam Shah
PHG03|Pahang|Jerantut, Temerloh, Maran, Bera, Chenor, Jengka
PHG04|Pahang|Bentong, Lipis, Raub
PHG05|Pahang|Genting Sempah, Janda Baik, Bukit Tinggi
PHG06|Pahang|Cameron Highlands, Genting Highlands, Bukit Fraser
PHG07|Pahang|Rompin (Mukim Rompin, Endau, Pontian)
PRK01|Perak|Tapah, Slim River, Tanjung Malim
PRK02|Perak|Kuala Kangsar, Sg. Siput, Ipoh, Batu Gajah, Kampar
PRK03|Perak|Lenggong, Pengkalan Hulu, Grik
PRK04|Perak|Temengor, Belum
PRK05|Perak|Kg Gajah, Teluk Intan, Bagan Datuk, Seri Iskandar, Beruas, Parit, Lumut, Sitiawan, Pulau Pangkor
PRK06|Perak|Selama, Taiping, Bagan Serai, Parit Buntar
PRK07|Perak|Bukit Larut
PLS01|Perlis|Seluruh negeri Perlis
PNG01|Pulau Pinang|Seluruh negeri Pulau Pinang
SBH01|Sabah|Sandakan (Timur), Bukit Garam, Semawang, Temanggong, Tambisan, Bandar Sandakan, Sukau
SBH02|Sabah|Beluran, Telupid, Pinangah, Terusan, Kuamut, Sandakan (Barat)
SBH03|Sabah|Lahad Datu, Silabukan, Kunak, Sahabat, Semporna, Tungku, Tawau (Timur)
SBH04|Sabah|Bandar Tawau, Balong, Merotai, Kalabakan, Tawau (Barat)
SBH05|Sabah|Kudat, Kota Marudu, Pitas, Pulau Banggi
SBH06|Sabah|Gunung Kinabalu
SBH07|Sabah|Kota Kinabalu, Ranau, Kota Belud, Tuaran, Penampang, Papar, Putatan
SBH08|Sabah|Pensiangan, Keningau, Tambunan, Nabawan
SBH09|Sabah|Beaufort, Kuala Penyu, Sipitang, Tenom, Long Pasia, Membakut, Weston
SGR01|Selangor|Gombak, Petaling, Sepang, Hulu Langat, Hulu Selangor, Shah Alam
SGR02|Selangor|Kuala Selangor, Sabak Bernam
SGR03|Selangor|Klang, Kuala Langat
SWK01|Sarawak|Limbang, Lawas, Sundar, Trusan
SWK02|Sarawak|Miri, Niah, Bekenu, Sibuti, Marudi
SWK03|Sarawak|Pandan, Belaga, Suai, Tatau, Sebauh, Bintulu
SWK04|Sarawak|Sibu, Mukah, Dalat, Song, Igan, Oya, Balingian, Kanowit, Kapit
SWK05|Sarawak|Sarikei, Matu, Julau, Rajang, Daro, Bintangor, Belawai
SWK06|Sarawak|Lubok Antu, Sri Aman, Roban, Debak, Kabong, Lingga, Engkelili, Betong, Spaoh, Pusa, Saratok
SWK07|Sarawak|Maludam (Meludam), Serian, Simunjan, Samarahan, Sebuyau
SWK08|Sarawak|Kuching, Bau, Lundu, Sematan
SWK09|Sarawak|Zon Khas (Kampung Patarikan)
TRG01|Terengganu|Kuala Terengganu, Marang, Kuala Nerus
TRG02|Terengganu|Besut, Setiu
TRG03|Terengganu|Hulu Terengganu
TRG04|Terengganu|Dungun, Kemaman
WLY01|Wilayah Persekutuan|Kuala Lumpur, Putrajaya
WLY02|Wilayah Persekutuan|Labuan`.split('\n').map(s => { const [k, n, d] = s.split('|'); return { k, n, d }; });

const AZAN = [
  { id: 'nafees', n: 'Azan Ahmad al-Nafees', u: 'https://cdn.aladhan.com/audio/adhans/a1.mp3' },
  { id: 'ozcan', n: 'Azan Turki, Hafiz Mustafa Özcan', u: 'https://cdn.aladhan.com/audio/adhans/a2.mp3' },
  { id: 'alafasy', n: 'Azan Mishary Rashid Alafasy', u: 'https://cdn.aladhan.com/audio/adhans/a9.mp3' },
  { id: 'zahrani', n: 'Azan Mansour al-Zahrani', u: 'https://cdn.aladhan.com/audio/adhans/a11-mansour-al-zahrani.mp3' }
];
const W = [['imsak', 'Imsak'], ['fajr', 'Subuh'], ['syuruk', 'Syuruk'], ['dhuha', 'Dhuha'], ['dhuhr', 'Zohor'], ['asr', 'Asar'], ['maghrib', 'Maghrib'], ['isha', 'Isyak']];
const F5 = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const NAMA = Object.fromEntries(W);
const BLN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const HJR = ['Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijah'];

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const p2 = n => String(n).padStart(2, '0');
const now = () => Math.floor(Date.now() / 1000);
/* Semua paparan guna UTC+8, tidak bergantung pada zon masa telefon. */
const my = t => { const d = new Date((t + 28800) * 1000); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay(), h: d.getUTCHours(), i: d.getUTCMinutes(), s: d.getUTCSeconds() }; };
const tarikh = t => { const a = my(t); return `${HARI[a.w]}, ${a.d} ${BLN[a.m - 1]} ${a.y}`; };
const hijri = h => { const a = h.split('-').map(Number); return `${a[2]} ${HJR[a[1] - 1]} ${a[0]}H`; };
function jam(t, pendek) {
  const a = my(t);
  if (S.fmt === '24') return p2(a.h) + ':' + p2(a.i);
  const x = (a.h % 12 || 12) + ':' + p2(a.i);
  return pendek ? x : x + (a.h < 12 ? ' pagi' : a.h < 14 ? ' tgh' : a.h < 19 ? ' ptg' : ' mlm');
}

/* ---------- simpanan ---------- */
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* penuh atau disekat */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } },
  keys() { try { return Object.keys(localStorage); } catch (e) { return []; } }
};
const lalai = { zon: 'SWK07', fmt: '12', tema: 'auto', azan: false, wl: false, w: {} };
const S = Object.assign({}, lalai, ls.get('ws:tetapan', {}));
if (!ZON.some(z => z.k === S.zon)) S.zon = 'SWK07';
F5.forEach(k => S.w[k] = Object.assign({ on: true, bunyi: 'nafees', vol: 90, awal: 0, iqamah: 0 }, S.w[k]));
const simpan = () => ls.set('ws:tetapan', S);
const zonKini = () => ZON.find(z => z.k === S.zon);

/* ---------- data waktu solat ---------- */
const mem = {};
const kunci = (z, y, m) => `ws:d:${z}:${y}-${p2(m)}`;
function dapat(y, m, z = S.zon) { const k = kunci(z, y, m); return mem[k] || (mem[k] = ls.get(k, null)); }
const tambahBulan = (y, m, n) => { const x = y * 12 + m - 1 + n; return [Math.floor(x / 12), x % 12 + 1]; };

/* Tolak data yang tidak lengkap, salah bulan atau tidak tersusun. */
function sah(j, z, y, m) {
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  if (!j || j.zone !== z || !Array.isArray(j.prayers) || j.prayers.length !== n) return null;
  const out = j.prayers.map(p => { const o = { day: +p.day, hijri: String(p.hijri) }; W.forEach(([k]) => o[k] = p[k] ? +p[k] : 0); return o; });
  const ok = out.every((p, i) => {
    const a = my(p.fajr);
    return p.day === i + 1 && a.y === y && a.m === m && a.d === p.day && /^\d{4}-\d\d?-\d\d?$/.test(p.hijri)
      && p.fajr < p.syuruk && p.syuruk < p.dhuhr && p.dhuhr < p.asr && p.asr < p.maghrib && p.maghrib < p.isha && p.isha - p.fajr < 86400;
  });
  return ok ? out : null;
}
async function ambil(url) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), HAD_MASA);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
const proses = {};
function muat(y, m, z = S.zon, paksa) {
  const k = kunci(z, y, m), ada = dapat(y, m, z);
  if (ada && !paksa && now() - ada.ts < 3 * 86400) return Promise.resolve(ada);
  if (proses[k]) return proses[k];
  const url = [`${API}/v2/solat/${z}?year=${y}&month=${m}`];
  if (BACKEND_URL) url.push(`${BACKEND_URL}?zone=${z}&year=${y}&month=${m}`);
  return proses[k] = (async () => {
    for (const u of url) {
      try { const d = sah(await ambil(u), z, y, m); if (d) { mem[k] = { ts: now(), d }; ls.set(k, mem[k]); return mem[k]; } } catch (e) { /* cuba sumber seterusnya */ }
    }
    return ada;
  })().finally(() => delete proses[k]);
}
function hariPada(t) { const a = my(t), b = dapat(a.y, a.m); return b ? b.d[a.d - 1] : null; }
let gagal = false;
async function segar(paksa) {
  const z = S.zon, a = my(now()), b = tambahBulan(a.y, a.m, 1);
  const r = await muat(a.y, a.m, z, paksa);
  if (z !== S.zon) return;
  gagal = !r; lukis();
  await muat(b[0], b[1], z, paksa);
  if (a.d === 1) { const c = tambahBulan(a.y, a.m, -1); await muat(c[0], c[1], z); }
  /* buang bulan lama */
  const had = a.y * 12 + a.m - 2;
  ls.keys().filter(k => k.startsWith('ws:d:')).forEach(k => { const [y, m] = k.slice(-7).split('-').map(Number); if (y * 12 + m < had) ls.del(k); });
  if (z === S.zon) lukis();
}

/* ---------- kedudukan semasa ---------- */
function keadaan(t) {
  const h = hariPada(t); if (!h) return null;
  const esok = hariPada(t + 86400);
  let kini = null, next = null;
  if (t < h.fajr) kini = { k: 'isha', smlm: true };
  else if (t < h.syuruk) kini = { k: 'fajr' };
  else if (t >= h.isha) kini = { k: 'isha' };
  else if (t >= h.maghrib) kini = { k: 'maghrib' };
  else if (t >= h.asr) kini = { k: 'asr' };
  else if (t >= h.dhuhr) kini = { k: 'dhuhr' };
  for (const k of F5) if (h[k] > t) { next = { k, t: h[k] }; break; }
  if (!next && esok) next = { k: 'fajr', t: esok.fajr };
  return { h, kini, next };
}
const label = (k, t) => k === 'dhuhr' && my(t).w === 5 ? 'Jumaat' : NAMA[k];

/* ---------- laman utama ---------- */
let tanda = '';
function detik() {
  const t = now(), a = my(t);
  $('jam').textContent = S.fmt === '24' ? `${p2(a.h)}:${p2(a.i)}` : jam(t);
  const q = keadaan(t);
  if (q && q.next) {
    const r = q.next.t - t;
    $('cdLabel').textContent = q.next.k === 'fajr' && t > q.h.isha ? 'Waktu seterusnya, esok' : 'Waktu seterusnya';
    $('cdNama').textContent = label(q.next.k, q.next.t);
    $('cdMasa').textContent = `${p2(Math.floor(r / 3600))}:${p2(Math.floor(r / 60) % 60)}:${p2(r % 60)}`;
  } else {
    $('cdLabel').textContent = q ? 'Data esok belum dimuat turun' : gagal ? 'Waktu solat belum dapat dimuatkan' : 'Memuatkan waktu solat…';
    $('cdNama').textContent = ' '; $('cdMasa').textContent = '--:--:--';
  }
  const s = `${S.zon}|${a.d}|${q && q.kini ? q.kini.k : ''}|${q && q.next ? q.next.k : ''}|${q && t >= q.h.syuruk}`;
  if (s !== tanda) { const hariBaru = tanda && tanda.split('|')[1] !== String(a.d); tanda = s; lukisHari(q, t); if (hariBaru) segar(); }
  langit(q, t); semakAzan(t);
}
function langit(q, t) {
  let s = 'malam', f = .5;
  if (q) {
    const h = q.h;
    if (t < h.fajr || t >= h.isha) s = 'malam'; else if (t < h.syuruk + 900) s = 'subuh'; else if (t < h.asr) s = 'siang'; else if (t < h.maghrib - 900) s = 'petang'; else s = 'maghrib';
    if (t >= h.syuruk && t <= h.maghrib) f = (t - h.syuruk) / (h.maghrib - h.syuruk);
    else { const m = h.maghrib - h.syuruk; f = t > h.maghrib ? (t - h.maghrib) / (86400 - m) : (t + 86400 - h.maghrib) / (86400 - m); }
  }
  if (document.body.dataset.sky !== s) document.body.dataset.sky = s;
  const g = v => [(1 - v) * (1 - v) * 20 + 2 * v * (1 - v) * 200 + v * v * 380, (1 - v) * (1 - v) * 140 - 140 * v * (1 - v) + v * v * 140];
  const [x, y] = g(f); $('orb').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  const siang = q && t >= q.h.syuruk && t <= q.h.maghrib;
  $('ticks').innerHTML = siang ? ['dhuhr', 'asr'].map(k => { const [a, b] = g((q.h[k] - q.h.syuruk) / (q.h.maghrib - q.h.syuruk)); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3"/>`; }).join('') : '';
}
function lukisHari(q, t) {
  const z = zonKini();
  $('zNama').textContent = z.d.split(',')[0].replace(/ \(Meludam\)/, '');
  $('zKod').textContent = `${z.k}, ${z.n}${typeof labelGps === 'function' ? labelGps() : ''}`;
  $('tMasihi').textContent = tarikh(t);
  $('tHijri').textContent = q ? hijri(q.h.hijri) : '';
  $('kongsi').hidden = !q;
  if (!q) {
    $('senarai').innerHTML = ''; $('cdSemasa').textContent = ' '; $('sumber').textContent = '';
    $('notis').innerHTML = gagal ? `<div class="note"><b>Waktu solat tidak dapat dimuatkan.</b><br>Semak sambungan internet, kemudian cuba lagi. Selepas berjaya sekali, jadual tersimpan untuk kegunaan tanpa internet.<br><button class="btn" id="ulang">Cuba lagi</button></div>` : '';
    if (gagal) $('ulang').onclick = () => { gagal = false; tanda = ''; detik(); segar(true); };
    return;
  }
  $('notis').innerHTML = '';
  $('cdSemasa').textContent = q.kini ? `Sekarang waktu ${label(q.kini.k, t)}` : 'Waktu Subuh telah tamat';
  $('senarai').innerHTML = W.filter(([k]) => q.h[k]).map(([k]) => {
    const f = F5.includes(k), n = q.kini && !q.kini.smlm && q.kini.k === k, hidup = f && S.azan && S.w[k].on;
    const b = f ? `<button data-azan="${k}" aria-pressed="${hidup}" aria-label="Azan ${NAMA[k]} ${hidup ? 'hidup' : 'mati'}"><svg class="i"><use href="#i-${hidup ? 'bell' : 'off'}"/></svg></button>` : '<span class="gap"></span>';
    return `<li class="${n ? 'now' : f ? '' : 'minor'}"><span class="n">${label(k, q.h[k])}${n ? '<small>Waktu semasa</small>' : ''}</span><span class="t">${jam(q.h[k])}</span>${b}</li>`;
  }).join('');
  const a = my(t), b = dapat(a.y, a.m), k = my(b.ts);
  $('sumber').textContent = `Sumber: JAKIM (e-Solat) melalui api.waktusolat.app. Dikemas kini ${k.d} ${BLN[k.m - 1]} ${k.y}.`;
}
function lukis() { tanda = ''; detik(); if ($('p-jadual').classList.contains('on')) lukisJadual(); }

$('senarai').onclick = e => {
  const b = e.target.closest('[data-azan]'); if (!b) return;
  const k = b.dataset.azan;
  if (!S.azan) { aktifAzan(); S.w[k].on = true; } else S.w[k].on = !S.w[k].on;
  simpan(); lukis(); lukisAzan();
  toast(`Azan ${NAMA[k]} ${S.w[k].on ? 'dihidupkan' : 'dimatikan'}`);
};
$('kongsi').onclick = async () => {
  const q = keadaan(now()); if (!q) return;
  const z = zonKini();
  const x = `*WAKTU SOLAT*\n${tarikh(now())}\n${hijri(q.h.hijri)}\nZon ${z.k}: ${z.d}\n\n` + W.filter(([k]) => q.h[k]).map(([k]) => `${label(k, q.h[k])}: ${jam(q.h[k])}`).join('\n') + '\n\nSumber: JAKIM (e-Solat)';
  if (navigator.share) { try { await navigator.share({ text: x }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  window.open('https://wa.me/?text=' + encodeURIComponent(x), '_blank', 'noopener');
};

/* ---------- jadual ---------- */
let J = null, mod = 'bulan', jTok = 0;
async function lukisJadual() {
  const t = now(), a = my(t), z = zonKini(), tok = ++jTok; if (!J) J = [a.y, a.m];
  $('jZon').textContent = `${z.k}, ${z.n}: ${z.d}`;
  document.querySelectorAll('[data-mod]').forEach(b => b.classList.toggle('on', b.dataset.mod === mod));
  $('mnav').hidden = mod === 'minggu';
  $('mNama').textContent = `${BLN[J[1] - 1]} ${J[0]}`;
  let hari;
  if (mod === 'minggu') hari = [0, 1, 2, 3, 4, 5, 6].map(i => hariPada(t + i * 86400)).filter(Boolean);
  else {
    let b = dapat(...J);
    if (!b) { $('jadual').innerHTML = '<p class="note">Memuatkan jadual…</p>'; b = await muat(...J); if (tok !== jTok) return; }
    hari = b ? b.d : [];
  }
  if (!hari.length) { $('jadual').innerHTML = `<p class="note">Jadual ${BLN[J[1] - 1]} ${J[0]} belum tersedia. Semak sambungan internet, atau JAKIM mungkin belum mengeluarkan jadual bulan ini.</p>`; return; }
  const kol = W.filter(([k]) => k !== 'imsak' && k !== 'dhuha');
  $('jadual').innerHTML = '<table><thead><tr><th>Tarikh</th>' + kol.map(([, n]) => `<th>${n}</th>`).join('') + '</tr></thead><tbody>' + hari.map(h => {
    const d = my(h.fajr), ini = d.d === a.d && d.m === a.m && d.y === a.y;
    return `<tr class="${ini ? 'hari' : ''}"><td>${d.d}/${d.m}<small>${HARI[d.w].slice(0, 3)}</small></td>` + kol.map(([k]) => `<td>${jam(h[k], true)}</td>`).join('') + '</tr>';
  }).join('') + '</tbody></table>';
}
document.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => { mod = b.dataset.mod; lukisJadual(); });
$('mPrev').onclick = () => { J = tambahBulan(...J, -1); lukisJadual(); };
$('mNext').onclick = () => { J = tambahBulan(...J, 1); lukisJadual(); };
$('cetak').onclick = () => window.print();
$('ics').onclick = () => {
  const t = now(), u = x => new Date(x * 1000).toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Waktu Solat//MS', 'CALSCALE:GREGORIAN'];
  let n = 0;
  for (let i = 0; i < 30; i++) {
    const h = hariPada(t + i * 86400); if (!h) continue;
    for (const k of F5) if (h[k] > t) { n++; L.push('BEGIN:VEVENT', `UID:${S.zon}-${h[k]}-${k}@waktusolat`, 'DTSTAMP:' + u(t), 'DTSTART:' + u(h[k]), 'DTEND:' + u(h[k] + 600), `SUMMARY:Waktu ${label(k, h[k])}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:Telah masuk waktu ${label(k, h[k])}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT'); }
  }
  if (!n) return toast('Jadual belum dimuatkan');
  L.push('END:VCALENDAR');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\r\n') + '\r\n'], { type: 'text/calendar' })); a.download = `waktu-solat-${S.zon}.ics`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  toast(`${n} peringatan disediakan. Buka fail untuk menambahnya.`);
};

/* ---------- bunyi ---------- */
const au = $('au'); let ctx = null, sedia = false, failUrl = null, nadaAktif = [];
const SENYAP = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
function buka() { /* mesti dipanggil dalam sentuhan pengguna */
  if (sedia) return; sedia = true;
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { }
  if (au.paused && $('azanSkrin').hidden) { au.src = SENYAP; const p = au.play(); if (p) p.catch(() => { }); }
  lukisAzan();
}
document.addEventListener('pointerup', () => { if (S.azan) buka(); });
function nada(vol, kali) {
  if (!ctx) return 0; ctx.resume();
  let n = 0; const t0 = ctx.currentTime + .05;
  for (let r = 0; r < kali; r++) [523.25, 659.25, 783.99].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + r * 2.6 + i * .42;
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5 * vol / 100, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + 1.7);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.8); nadaAktif.push(o); n = t + 1.8 - ctx.currentTime;
  });
  return n;
}
function diam() { au.onended = au.onerror = null; au.pause(); nadaAktif.forEach(o => { try { o.stop(); } catch (e) { } }); nadaAktif = []; clearTimeout(diam.t); if (navigator.vibrate) navigator.vibrate(0); }

/* IndexedDB untuk azan yang dimuat naik */
const idb = (mode, f) => new Promise((ok, no) => { const r = indexedDB.open('waktu-solat', 1); r.onupgradeneeded = () => r.result.createObjectStore('azan', { keyPath: 'id' }); r.onerror = () => no(r.error); r.onsuccess = () => { const d = r.result, t = d.transaction('azan', mode), q = f(t.objectStore('azan')); t.oncomplete = () => { d.close(); ok(q.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }; });
let fail = [];
async function muatFail() { try { fail = (await idb('readonly', s => s.getAll())).map(x => ({ id: x.id, n: x.n })); } catch (e) { fail = []; } lukisAzan(); }
$('fail').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  if (f.type && !f.type.startsWith('audio/')) return toast('Pilih fail audio sahaja');
  if (f.size > 15e6) return toast('Fail melebihi 15 MB. Pilih fail yang lebih kecil.');
  try { const data = await f.arrayBuffer(); await idb('readwrite', s => s.put({ id: 'f' + Date.now(), n: f.name, type: f.type || 'audio/mpeg', data })); await muatFail(); toast('Azan disimpan. Pilih azan ini pada waktu yang dikehendaki.'); }
  catch (err) { toast('Azan tidak dapat disimpan. Ruang storan mungkin penuh.'); }
};
$('failList').onclick = async e => {
  const b = e.target.closest('[data-del]'); if (!b || !confirm('Padam rakaman azan ini?')) return;
  await idb('readwrite', s => s.delete(b.dataset.del));
  F5.forEach(k => { if (S.w[k].bunyi === b.dataset.del) S.w[k].bunyi = 'nafees'; }); simpan(); muatFail();
};

let A = null;
async function bunyiAzan() {
  const a = A, w = a.w; $('aMain').hidden = true;
  const tamat = () => { if (A === a) siapAzan(); };
  const guna = msg => { if (A !== a) return; const n = nada(w.vol, 3); if (n) { $('aStatus').textContent = msg || 'Nada peringatan'; diam.t = setTimeout(tamat, n * 1000); } else perluKetuk(); };
  const perluKetuk = () => { $('aStatus').textContent = 'Pelayar menyekat bunyi. Ketuk untuk memainkan azan.'; $('aMain').hidden = false; };
  if (navigator.vibrate) navigator.vibrate([600, 300, 600, 300, 600]);
  if (w.bunyi === 'getar') { $('aStatus').textContent = navigator.vibrate ? 'Getaran sahaja' : 'Telefon ini tidak menyokong getaran'; diam.t = setTimeout(tamat, 4000); return; }
  if (w.bunyi === 'nada') return guna();
  let src, m = AZAN.find(x => x.id === w.bunyi);
  if (m) src = m.u; else { try { const r = await idb('readonly', s => s.get(w.bunyi)); if (r) { if (failUrl) URL.revokeObjectURL(failUrl); src = failUrl = URL.createObjectURL(new Blob([r.data], { type: r.type })); } } catch (e) { } }
  if (A !== a) return; if (!src) return guna('Rakaman tiada. Nada ringkas dimainkan.');
  let gantian = false; const ganti = () => { if (A !== a || gantian) return; gantian = true; au.onerror = null; au.pause(); guna('Azan tidak dapat dimuatkan. Nada ringkas dimainkan.'); };
  au.src = src; au.volume = w.vol / 100; au.onended = tamat; au.onerror = ganti;
  $('aStatus').textContent = 'Memuatkan azan…'; diam.t = setTimeout(ganti, 12000);
  try { await au.play(); if (A !== a || gantian) return; clearTimeout(diam.t); $('aStatus').textContent = m ? m.n : 'Azan saya'; }
  catch (e) { if (A !== a || gantian) return; clearTimeout(diam.t); if (e.name === 'NotAllowedError') { gantian = true; perluKetuk(); } else ganti(); }
}
function bukaAzan(k, t, uji) {
  diam(); document.dispatchEvent(new Event('azan')); A = { k, t, w: S.w[k], uji };
  $('aKecil').textContent = uji ? 'Ujian azan' : 'Telah masuk waktu'; $('aNama').textContent = label(k, t); $('aMasa').textContent = uji ? zonKini().k : `${jam(t)}, ${zonKini().n}`;
  $('aStatus').textContent = ''; $('aDoa').hidden = true; $('aSenyap').hidden = false; $('aHenti').textContent = 'Henti'; $('azanSkrin').hidden = false; $('aHenti').focus();
  bunyiAzan();
}
function siapAzan() { diam(); $('aStatus').textContent = ''; $('aDoa').hidden = false; $('aSenyap').hidden = true; $('aMain').hidden = true; $('aHenti').textContent = 'Tutup'; }
$('aMain').onclick = () => { buka(); if (A) bunyiAzan(); };
$('aSenyap').onclick = siapAzan;
$('aHenti').onclick = () => { diam(); A = null; $('azanSkrin').hidden = true; };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('azanSkrin').hidden) $('aHenti').click(); });

async function beritahu(tajuk, isi) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const o = { body: isi, icon: 'icon-192.png', tag: 'waktu-solat', renotify: true };
  try { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.showNotification(tajuk, o); else new Notification(tajuk, o); } catch (e) { }
}

/* ---------- pencetus azan ---------- */
const TETINGKAP = 180; /* saat: azan masih dimainkan jika telefon lewat sedar */
const sudah = ls.get('ws:sudah', {});
function sekali(id, t) { if (sudah[id]) return false; Object.keys(sudah).forEach(k => { if (sudah[k] < t - 172800) delete sudah[k]; }); sudah[id] = t; ls.set('ws:sudah', sudah); return true; }
function semakAzan(t) {
  if (!S.azan) return; const h = hariPada(t); if (!h) return;
  for (const k of F5) {
    const w = S.w[k], m = h[k], n = label(k, m); if (!w.on) continue;
    const kena = x => t >= x && t - x < TETINGKAP;
    if (kena(m) && sekali('a' + m, t)) { bukaAzan(k, m); if (document.hidden) beritahu(`Telah masuk waktu ${n}`, `${jam(m)}, ${S.zon}`); }
    if (w.awal && kena(m - w.awal * 60) && sekali('p' + m, t)) ingat(`${w.awal} minit lagi masuk waktu ${n}`, w.vol);
    if (w.iqamah && kena(m + w.iqamah * 60) && sekali('i' + m, t)) ingat(`Masa iqamah ${n}`, w.vol);
  }
}
function ingat(s, vol) { toast(s, 8000); if (!A) nada(vol, 1); if (document.hidden) beritahu(s, zonKini().d); }

/* ---------- tetapan azan ---------- */
function aktifAzan() {
  S.azan = true; simpan(); buka();
  if ('Notification' in window && Notification.permission === 'default') { try { const p = Notification.requestPermission(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
}
function pilihan(v) {
  const o = (id, n) => `<option value="${esc(id)}"${id === v ? ' selected' : ''}>${esc(n)}</option>`;
  return '<optgroup label="Rakaman dalam talian">' + AZAN.map(x => o(x.id, x.n)).join('') + '</optgroup>' + (fail.length ? '<optgroup label="Azan saya">' + fail.map(x => o(x.id, x.n)).join('') + '</optgroup>' : '') + '<optgroup label="Tanpa azan">' + o('nada', 'Nada ringkas') + o('getar', 'Getaran sahaja') + '</optgroup>';
}
const namaBunyi = v => v === 'nada' ? 'Nada ringkas' : v === 'getar' ? 'Getaran sahaja' : (AZAN.concat(fail).find(x => x.id === v) || { n: 'Nada ringkas' }).n;
function lukisAzan() {
  $('azanMaster').innerHTML = S.azan
    ? `<div class="line"><span><b>Azan aktif</b><small>${sedia ? 'Bunyi sedia dimainkan' : 'Ketuk skrin sekali untuk membenarkan bunyi'}</small></span><input type="checkbox" class="sw" id="azOff" checked aria-label="Azan aktif"></div>`
    : `<b>Azan belum diaktifkan</b><span>Tekan sekali supaya telefon membenarkan azan berbunyi apabila masuk waktu.</span><button class="btn" id="azOn">Aktifkan azan</button>`;
  if (S.azan) $('azOff').onchange = () => { S.azan = false; simpan(); lukisAzan(); lukis(); }; else $('azOn').onclick = () => { aktifAzan(); lukisAzan(); lukis(); toast('Azan diaktifkan'); };
  const buka_ = [...document.querySelectorAll('#azanList details[open]')].map(d => d.dataset.k);
  const mn = (a, v, kosong) => a.map(n => `<option value="${n}"${n === v ? ' selected' : ''}>${n ? n + ' minit' : kosong}</option>`).join('');
  $('azanList').innerHTML = F5.map(k => {
    const w = S.w[k];
    return `<details class="card" data-k="${k}"${buka_.includes(k) ? ' open' : ''}><summary><span><b>${NAMA[k]}</b><small>${w.on ? esc(namaBunyi(w.bunyi)) : 'Dimatikan'}</small></span></summary>
<label class="line"><b>Bunyikan pada waktu ${NAMA[k]}</b><input type="checkbox" class="sw" data-f="on"${w.on ? ' checked' : ''}></label>
<label class="f"><span>Pilihan azan</span><select data-f="bunyi">${pilihan(w.bunyi)}</select></label>
<label class="f"><span>Kelantangan</span><input type="range" min="10" max="100" step="10" value="${w.vol}" data-f="vol"></label>
<div class="two"><label class="f"><span>Ingatkan awal</span><select data-f="awal">${mn([0, 5, 10, 15, 30], w.awal, 'Tiada')}</select></label><label class="f"><span>Iqamah selepas</span><select data-f="iqamah">${mn([0, 5, 10, 15, 20], w.iqamah, 'Tiada')}</select></label></div>
<button class="btn ghost" data-uji>Uji azan</button></details>`;
  }).join('');
  $('failList').innerHTML = fail.map(x => `<li><span>${esc(x.n)}</span><button data-del="${x.id}">Padam</button></li>`).join('');
}
$('azanList').onchange = e => {
  const f = e.target.dataset.f; if (!f) return; const w = S.w[e.target.closest('details').dataset.k];
  w[f] = f === 'on' ? e.target.checked : f === 'bunyi' ? e.target.value : +e.target.value; simpan();
  const k = e.target.closest('details').dataset.k; e.target.closest('details').querySelector('summary small').textContent = w.on ? namaBunyi(w.bunyi) : 'Dimatikan'; lukisHari(keadaan(now()), now());
};
$('azanList').onclick = e => { const b = e.target.closest('[data-uji]'); if (!b) return; buka(); bukaAzan(b.closest('details').dataset.k, now(), true); };

let kunciSkrin = null;
async function skrin() {
  $('wl').checked = S.wl;
  if (!('wakeLock' in navigator)) { $('wl').disabled = true; $('wlInfo').textContent = 'Tidak disokong oleh pelayar ini'; return; }
  try { if (S.wl && !document.hidden && (!kunciSkrin || kunciSkrin.released)) kunciSkrin = await navigator.wakeLock.request('screen'); else if (!S.wl && kunciSkrin) { await kunciSkrin.release(); kunciSkrin = null; } }
  catch (e) { $('wlInfo').textContent = 'Telefon menolak permintaan ini. Semak mod jimat bateri.'; }
}
$('wl').onchange = e => { S.wl = e.target.checked; simpan(); skrin(); };

/* ---------- zon ---------- */
function tukarZon(k) { S.zon = k; simpan(); gagal = false; J = null; lukisZon(); lukis(); segar(); toast('Zon ditukar kepada ' + k); }
function lukisZon() {
  const c = $('cari').value.trim().toLowerCase(), r = ZON.filter(z => !c || `${z.k} ${z.n} ${z.d}`.toLowerCase().includes(c));
  let n = ''; $('zonList').innerHTML = r.map(z => (z.n !== n ? `<h3>${n = z.n}</h3>` : '') + `<button data-z="${z.k}" class="${z.k === S.zon ? 'on' : ''}"${z.k === S.zon ? ' aria-current="true"' : ''}><b>${z.k}</b><span>${z.d}</span></button>`).join('') || '<p class="note">Tiada daerah sepadan. Cuba nama daerah yang berhampiran.</p>';
}
$('cari').oninput = lukisZon;
$('zonList').onclick = e => { const b = e.target.closest('[data-z]'); if (b) tukarZon(b.dataset.z); };
$('gps').onclick = () => {
  const o = $('gpsOut'), m = s => o.innerHTML = `<p class="note">${s}</p>`;
  if (!navigator.geolocation) return m('Telefon ini tidak menyokong lokasi. Pilih zon daripada senarai.');
  m('Mencari lokasi…');
  navigator.geolocation.getCurrentPosition(async p => {
    try {
      const la = p.coords.latitude.toFixed(2), lo = p.coords.longitude.toFixed(2), r = await ambil(`${API}/zones/${la}/${lo}`), z = ZON.find(x => x.k === r.zone);
      if (!z) throw 0;
      /* Sempadan GPS meletakkan Maludam dalam SWK06, tetapi senarai JAKIM meletakkannya dalam SWK07. */
      const dekat = z.k === 'SWK06' && Math.hypot(la - 1.65, lo - 111.03) < .2;
      const b = x => `<button class="btn" data-z="${x.k}">Guna ${x.k}</button> `;
      m(`Lokasi anda: <b>${z.k}</b>, ${esc(r.district || z.d)}.${dekat ? ' Jika anda di Maludam, JAKIM menyenaraikannya dalam <b>SWK07</b>.' : ''}<br>${dekat ? b(ZON.find(x => x.k === 'SWK07')) : ''}${b(z)}`);
    } catch (e) { m('Zon tidak dapat dikesan bagi lokasi ini. Pilih zon daripada senarai.'); }
  }, e => m(e.code === 1 ? 'Kebenaran lokasi ditolak. Pilih zon daripada senarai di bawah.' : 'Lokasi tidak ditemui. Hidupkan GPS atau pilih zon daripada senarai.'), { timeout: 12000, maximumAge: 600000 });
};
$('gpsOut').onclick = e => { const b = e.target.closest('[data-z]'); if (b) { tukarZon(b.dataset.z); $('gpsOut').innerHTML = ''; } };

/* ---------- paparan umum ---------- */
const gelap = matchMedia('(prefers-color-scheme:dark)');
function paparan() {
  document.documentElement.dataset.tema = S.tema === 'auto' ? (gelap.matches ? 'dark' : 'light') : S.tema;
  for (const k of ['fmt', 'tema']) $(k).querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.v === S[k]); b.setAttribute('aria-pressed', b.dataset.v === S[k]); });
}
for (const k of ['fmt', 'tema']) $(k).onclick = e => { if (e.target.dataset.v) { S[k] = e.target.dataset.v; simpan(); paparan(); lukis(); } };
if (gelap.addEventListener) gelap.addEventListener('change', paparan);
function pergi(p) {
  document.querySelectorAll('.page').forEach(x => x.classList.toggle('on', x.id === 'p-' + p));
  const n = ['jadual', 'azan', 'zon', 'poster', 'jejak', 'ramadan', 'hijri', 'zakat', 'kuiz', 'kanak', 'tvset', 'cuaca', 'khutbah', 'masjid', 'umum'].includes(p) ? 'lagi' : ['isi', 'tasbih'].includes(p) ? 'ibadah' : p;
  document.querySelectorAll('.nav button').forEach(b => { b.classList.toggle('on', b.dataset.go === n); if (b.dataset.go === n) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (p === 'jadual') { J = null; lukisJadual(); } if (p === 'zon') lukisZon(); window.scrollTo(0, 0);
  document.dispatchEvent(new CustomEvent('laman', { detail: p }));
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => pergi(b.dataset.go));
function toast(s, ms = 3200) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms); }
let pasang = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pasang = e; $('pasang').hidden = false; });
window.addEventListener('appinstalled', () => $('pasang').hidden = true);
const iOS = /iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone; if (iOS) $('pasang').hidden = false;
$('pasang').onclick = async () => { if (pasang) { pasang.prompt(); await pasang.userChoice; pasang = null; $('pasang').hidden = true; } else toast('Dalam Safari: tekan Kongsi, kemudian “Add to Home Screen”.', 7000); };

document.addEventListener('visibilitychange', () => { if (!document.hidden) { detik(); skrin(); segar(); } });
window.addEventListener('online', () => segar());
paparan(); lukisAzan(); muatFail(); skrin(); detik(); setInterval(detik, 1000); segar();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  /* Muat semula sekali apabila versi baharu dipasang, kecuali semasa azan atau bacaan. */
  const lama = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (lama && !A && $('qa').paused) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
