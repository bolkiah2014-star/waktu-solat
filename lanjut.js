'use strict';
/* ========== PENJEJAK SOLAT DAN PUASA ========== */
const JJ = Object.assign({ s: {}, q: {}, p: {}, g: { perlu: 0, siap: 0 } }, ls.get('ws:jejak', {}));
const jsimpan = () => ls.set('ws:jejak', JJ);
const JST = { T: 'Tunai', J: 'Berjemaah', Q: 'Qada', U: 'Uzur' };
let jHari = 0; /* 0 = hari ini, 1 = semalam ... */
const penuhHari = d => F5.every(k => ['T', 'J', 'U'].includes((JJ.s[d] || {})[k]));
function jStreak() { let n = 0, t = now(); if (!penuhHari(tkh(t))) t -= 86400; while (penuhHari(tkh(t))) { n++; t -= 86400; } return n; }
function jStat(h) { const o = { T: 0, J: 0, Q: 0, U: 0 }; let catat = 0; for (let i = 0; i < h; i++) { const d = JJ.s[tkh(now() - i * 86400)]; if (!d) continue; F5.forEach(k => { if (d[k]) { o[d[k]]++; catat++; } }); } const wajib = catat - o.U; return Object.assign(o, { catat, pc: wajib ? Math.round((o.T + o.J) / wajib * 100) : 0 }); }
function lukisJejak() {
  const t = now() - jHari * 86400, d = tkh(t), r = JJ.s[d] || {}, h = hariPada(now());
  $('jjTarikh').textContent = jHari ? tarikh(t) : 'Hari ini, ' + tarikh(t); $('jjNext').disabled = !jHari; $('jjPrev').disabled = jHari >= 60;
  $('jjSolat').innerHTML = F5.map(k => { const belum = !jHari && h && h[k] > now(); return `<div class="jj"><b>${label(k, t)}</b>${belum ? `<span class="sub">Masuk ${jam(h[k])}</span>` : `<div class="jp" role="group" aria-label="${NAMA[k]}">${Object.keys(JST).map(x => `<button data-k="${k}" data-x="${x}" class="${r[k] === x ? 'on' : ''}" aria-pressed="${r[k] === x}">${JST[x]}</button>`).join('')}</div>`}</div>`; }).join('');
  const a = jStat(7), b = jStat(30);
  $('jjStat').innerHTML = `<dl class="kdl tiga"><div><dt>Berturut-turut</dt><dd>${jStreak()} hari</dd></div><div><dt>7 hari</dt><dd>${a.catat ? a.pc + '%' : '–'}</dd></div><div><dt>30 hari</dt><dd>${b.catat ? b.pc + '%' : '–'}</dd></div></dl><p>${b.catat ? `Dalam 30 hari: ${b.T} tunai, ${b.J} berjemaah, ${b.Q} qada.` : 'Tandakan solat di atas untuk melihat statistik.'} Peratus ialah solat dalam waktu daripada solat yang dicatat, tidak termasuk uzur.</p>`;
  $('jjQada').innerHTML = F5.map(k => `<div class="line"><b>${NAMA[k]}</b><span class="kira"><button data-q="${k}" data-n="-1" aria-label="Kurangkan qada ${NAMA[k]}"${JJ.q[k] ? '' : ' disabled'}>−</button><b>${JJ.q[k] || 0}</b><button data-q="${k}" data-n="1" aria-label="Tambah qada ${NAMA[k]}">+</button></span></div>`).join('');
  const hj = hariPada(t), hm = hj ? hj.hijri.split('-').map(Number) : null, haram = hm && ((hm[1] === 10 && hm[2] === 1) || (hm[1] === 12 && hm[2] >= 10 && hm[2] <= 13));
  $('jjPuasa').innerHTML = `<div class="line"><span><b>Saya berpuasa pada hari ini</b><small>${haram ? 'Haram berpuasa pada hari ini' : hm ? hijri(hj.hijri) : ''}</small></span><input type="checkbox" class="sw" id="jjP"${JJ.p[d] ? ' checked' : ''}${haram ? ' disabled' : ''} aria-label="Berpuasa"></div><p class="sub">${Object.keys(JJ.p).length} hari puasa dicatat.</p><h3>Puasa ganti</h3><div class="two"><label class="f"><span>Perlu diganti</span><input type="number" id="jjPerlu" min="0" max="999" inputmode="numeric" value="${JJ.g.perlu}"></label><label class="f"><span>Sudah diganti</span><input type="number" id="jjSiap" min="0" max="999" inputmode="numeric" value="${JJ.g.siap}"></label></div><b>Baki: ${Math.max(0, JJ.g.perlu - JJ.g.siap)} hari</b>`;
  $('jjP').onchange = e => { if (e.target.checked) JJ.p[d] = 1; else delete JJ.p[d]; jsimpan(); lukisJejak(); };
  for (const [i, k] of [['jjPerlu', 'perlu'], ['jjSiap', 'siap']]) $(i).onchange = e => { JJ.g[k] = Math.max(0, Math.min(999, Math.round(+e.target.value) || 0)); jsimpan(); lukisJejak(); };
}
$('jjPrev').onclick = () => { jHari++; lukisJejak(); }; $('jjNext').onclick = () => { if (jHari) jHari--; lukisJejak(); };
$('jjSolat').onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const d = tkh(now() - jHari * 86400), r = JJ.s[d] = JJ.s[d] || {}; if (r[b.dataset.k] === b.dataset.x) delete r[b.dataset.k]; else r[b.dataset.k] = b.dataset.x; if (!Object.keys(r).length) delete JJ.s[d]; Object.keys(JJ.s).sort().slice(0, -400).forEach(k => delete JJ.s[k]); jsimpan(); lukisJejak(); };
$('jjQada').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; JJ.q[b.dataset.q] = Math.max(0, Math.min(9999, (JJ.q[b.dataset.q] || 0) + +b.dataset.n)); jsimpan(); lukisJejak(); };

/* ========== KALENDAR HIJRI ========== */
const PENTING = { '1-1': 'Maal Hijrah', '1-9': 'Puasa Tasu‘a', '1-10': 'Hari Asyura', '3-12': 'Maulidur Rasul', '7-27': 'Israk dan Mikraj', '8-15': 'Nisfu Syaaban', '9-1': 'Awal Ramadan', '9-17': 'Nuzul Al-Quran', '10-1': 'Hari Raya Aidilfitri', '12-9': 'Hari Arafah', '12-10': 'Hari Raya Aidiladha' };
const pentingH = h => { const a = h.split('-').map(Number); return PENTING[a[1] + '-' + a[2]]; };
let KH = null, khT = 0;
async function lukisHijri() {
  const t = now(), a = my(t), tok = ++khT; if (!KH) KH = [a.y, a.m]; $('hjNama').textContent = `${BLN[KH[1] - 1]} ${KH[0]}`;
  let b = dapat(...KH); if (!b) { $('hjGrid').innerHTML = '<p class="note">Memuatkan…</p>'; $('hjHijri').textContent = ''; b = await muat(...KH); if (tok !== khT) return; }
  if (!b) { $('hjGrid').innerHTML = '<p class="note">Kalendar bulan ini belum tersedia. Semak internet, atau JAKIM mungkin belum mengeluarkan jadualnya.</p>'; $('hjAcara').innerHTML = ''; return; }
  const bl = [...new Set(b.d.map(x => { const z = x.hijri.split('-').map(Number); return `${HJR[z[1] - 1]} ${z[0]}H`; }))]; $('hjHijri').textContent = bl.join(' – ');
  $('hjGrid').innerHTML = '<div class="hj">' + HARI.map(h => `<b>${h.slice(0, 3)}</b>`).join('') + '<i></i>'.repeat(my(b.d[0].fajr).w) + b.d.map(x => { const z = x.hijri.split('-').map(Number), ini = tkh(x.fajr) === tkh(t), p = pentingH(x.hijri); return `<span class="${ini ? 'ini ' : ''}${p ? 'pt' : ''}"${p ? ` title="${p}"` : ''}>${x.day}<small>${z[2]}</small></span>`; }).join('') + '</div>';
  const l = b.d.filter(x => pentingH(x.hijri)); $('hjAcara').innerHTML = l.length ? l.map(acara).join('') : '<p class="sub">Tiada hari kebesaran dalam bulan ini.</p>';
}
const acara = x => `<div class="line ac"><span><b>${pentingH(x.hijri)}</b><small>${hijri(x.hijri)}</small></span><span>${tarikh(x.fajr)}</span></div>`;
$('hjPrev').onclick = () => { KH = tambahBulan(...KH, -1); lukisHijri(); }; $('hjNext').onclick = () => { KH = tambahBulan(...KH, 1); lukisHijri(); };
$('hjTahun').onclick = async () => {
  const a = my(now()), o = []; $('hjTahun').disabled = true; let gagalB = 0;
  for (let i = 0; i < 12; i++) { $('hjSenarai').innerHTML = `<p class="note">Memuatkan bulan ${i + 1} daripada 12…</p>`; const b = await muat(...tambahBulan(a.y, a.m, i)); if (b) o.push(...b.d.filter(x => pentingH(x.hijri) && tkh(x.fajr) >= tkh(now()))); else gagalB++; }
  $('hjTahun').disabled = false; $('hjSenarai').innerHTML = o.map(acara).join('') + (gagalB ? `<p class="sub">${gagalB} bulan belum tersedia.</p>` : '');
};

/* ========== RAMADAN ========== */
let RM = null;
function ramadanKini() { const h = hariPada(now()); return h && +h.hijri.split('-')[1] === 9 ? h : null; }
async function cariRamadan() { const a = my(now()); for (let i = 0; i < 13; i++) { const b = await muat(...tambahBulan(a.y, a.m, i)); if (!b) continue; const x = b.d.find(z => { const j = z.hijri.split('-').map(Number); return j[1] === 9 && j[2] === 1; }); if (x && tkh(x.fajr) > tkh(now())) return x; } return null; }
function kiraan(s) { return `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`; }
function bukaR(t) { const h = ramadanKini(); if (!h) return null; const im = h.imsak || h.fajr - 600; if (t < im) return ['Imsak', im]; if (t < h.fajr) return ['Subuh', h.fajr]; if (t < h.maghrib) return ['Berbuka puasa', h.maghrib]; const e = hariPada(t + 86400); return e && +e.hijri.split('-')[1] === 9 ? ['Imsak esok', e.imsak || e.fajr - 600] : null; }
function detikRamadan() { const t = now(), q = bukaR(t); for (const i of ['rmKira', 'uRam']) { const e = $(i); if (e) { e.hidden = !q; if (q) { e.querySelector('small').textContent = q[0] + ' dalam'; e.querySelector('b').textContent = kiraan(q[1] - t); } } } }
async function lukisRamadan() {
  const h = ramadanKini(), t = now(); detikRamadan();
  if (h) { const n = +h.hijri.split('-')[2]; $('rmInfo').innerHTML = `<p class="besarT">Ramadan hari ke-${n}</p><dl class="kdl"><div><dt>Imsak</dt><dd>${jam(h.imsak || h.fajr - 600)}</dd></div><div><dt>Berbuka</dt><dd>${jam(h.maghrib)}</dd></div></dl>`; jadualR(h); }
  else {
    $('rmInfo').innerHTML = '<p class="note">Mencari tarikh Ramadan…</p>'; $('rmJadual').innerHTML = ''; RM = RM || await cariRamadan(); if (!$('p-ramadan').classList.contains('on')) return;
    if (RM) { const d = Math.round((Date.UTC(...(z => [z.y, z.m - 1, z.d])(my(RM.fajr))) - Date.UTC(...(z => [z.y, z.m - 1, z.d])(my(t)))) / 864e5); $('rmInfo').innerHTML = `<p class="besarT">${d} hari lagi</p><p style="text-align:center">1 Ramadan dijangka pada ${tarikh(RM.fajr)}, tertakluk kepada pengumuman rasmi.</p>`; jadualR(RM); }
    else $('rmInfo').innerHTML = '<p class="note">Tarikh Ramadan belum tersedia dalam jadual JAKIM. Semak sambungan internet.</p>';
  }
  $('rmDoa').innerHTML = ['niatpuasa', 'buka2', 'buka', 'qadar'].filter(k => ISI[k] && nampak(k)).map(k => kad(k)).join('');
}
async function jadualR(h) {
  const a = my(h.fajr), o = []; for (let i = -1; i < 3; i++) { const b = await muat(...tambahBulan(a.y, a.m, i)); if (b) o.push(...b.d); }
  const th = h.hijri.split('-')[0], l = o.filter(x => { const z = x.hijri.split('-'); return z[0] === th && +z[1] === 9; });
  $('rmJadual').innerHTML = l.length ? '<table><thead><tr><th>Ramadan</th><th>Tarikh</th><th>Imsak</th><th>Subuh</th><th>Berbuka</th></tr></thead><tbody>' + l.map(x => { const d = my(x.fajr), ini = tkh(x.fajr) === tkh(now()); return `<tr class="${ini ? 'hari' : ''}"><td>${+x.hijri.split('-')[2]}</td><td>${HARI[d.w].slice(0, 3)} ${d.d}/${d.m}</td><td>${jam(x.imsak || x.fajr - 600, true)}</td><td>${jam(x.fajr, true)}</td><td>${jam(x.maghrib, true)}</td></tr>`; }).join('') + '</tbody></table>' : '';
}

/* ========== ZAKAT ========== */
const ZKT = { Zakat_Nisab_RM: 46294.89, Zakat_Fitrah_RM: 7.5, Zakat_Uruf_Emas_Gram: 775, Zakat_Tarikh_Kadar: 'September 2026 (nisab), 1447H (fitrah)', Zakat_Sumber: 'Tabung Baitulmal Sarawak' };
const zk = k => { const v = AW.tetap[k]; return typeof ZKT[k] === 'number' ? (parseFloat(String(v || '').replace(/,/g, '')) > 0 ? parseFloat(String(v).replace(/,/g, '')) : ZKT[k]) : v || ZKT[k]; };
const rm = n => 'RM' + (Math.round(n * 100) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
let zJ = 'simpanan';
const ZM = {
  simpanan: ['Simpanan', [['a', 'Baki terendah dalam setahun (RM)'], ['b', 'Faedah atau riba untuk ditolak (RM)']], (v, n) => { const x = Math.max(0, v.a - v.b); return [x, x >= n, `${rm(v.a)} ditolak ${rm(v.b)}`]; }, 'Simpanan perlu cukup haul, iaitu setahun Hijrah.'],
  pendapatan: ['Pendapatan', [['a', 'Pendapatan kasar setahun (RM)'], ['b', 'Keperluan asas setahun untuk ditolak (RM)']], (v, n) => { const x = Math.max(0, v.a - v.b); return [x, x >= n, `${rm(v.a)} ditolak ${rm(v.b)}`]; }, 'Biarkan tolakan kosong untuk kaedah pendapatan kasar. Keperluan asas ialah makanan, pakaian, kediaman, pendidikan, kesihatan dan pengangkutan.'],
  simpan: ['Emas disimpan', [['a', 'Berat emas (gram)'], ['h', 'Harga emas segram (RM)']], v => [v.a * v.h, v.a >= 85, `${v.a} gram × ${rm(v.h)}; nisab 85 gram`], 'Untuk emas yang tidak dipakai dan telah disimpan setahun Hijrah.'],
  pakai: ['Emas dipakai', [['a', 'Berat emas (gram)'], ['h', 'Harga emas segram (RM)']], v => { const u = zk('Zakat_Uruf_Emas_Gram'), x = Math.max(0, v.a - u); return [x * v.h, x > 0, `${x} gram melebihi uruf ${u} gram`]; }, 'Hanya berat yang melebihi uruf dikira. Uruf Sarawak perlu disahkan dengan Tabung Baitulmal Sarawak kerana laman rasminya menyebut dua angka, 775 gram dan 90 gram.'],
  fitrah: ['Fitrah', [['a', 'Bilangan orang yang ditanggung']], null, 'Dibayar dalam bulan Ramadan sehingga sebelum solat Aidilfitri.']
};
function lukisZakat() {
  const z = ZM[zJ], n = zk('Zakat_Nisab_RM'); $('zkJ').innerHTML = Object.entries(ZM).map(([k, x]) => `<button data-v="${k}" class="${k === zJ ? 'on' : ''}" aria-pressed="${k === zJ}">${x[0]}</button>`).join('');
  $('zkB').innerHTML = z[1].map(([k, l]) => `<label class="f"><span>${l}</span><input type="number" min="0" step="any" inputmode="decimal" data-z="${k}" value="${k === 'h' ? (n / 85).toFixed(2) : ''}"></label>`).join('') + (zJ === 'simpanan' || zJ === 'pendapatan' ? `<label class="f"><span>Nisab semasa (RM)</span><input type="number" min="0" step="any" inputmode="decimal" data-z="n" value="${n}"></label>` : '') + `<p class="sub">${z[3]}</p>`;
  $('zkSrc').textContent = `Kadar: ${zk('Zakat_Sumber')}, ${zk('Zakat_Tarikh_Kadar')}. Nisab berubah mengikut harga emas. Kalkulator ini memberi anggaran sahaja; sahkan dengan pejabat zakat sebelum membayar.`; kiraZakat();
}
function kiraZakat() {
  const v = { a: 0, b: 0, h: 0, n: 0 }; $('zkB').querySelectorAll('[data-z]').forEach(i => v[i.dataset.z] = Math.max(0, parseFloat(i.value) || 0)); const o = $('zkH');
  if (!v.a) { o.innerHTML = '<p>Isi ruangan di atas untuk melihat anggaran.</p>'; return; }
  if (zJ === 'fitrah') { const f = zk('Zakat_Fitrah_RM'), b = Math.round(v.a); o.innerHTML = `<small>Jumlah zakat fitrah</small><b>${rm(b * f)}</b><p>${b} orang × ${rm(f)}</p>`; return; }
  const [x, cukup, cara] = ZM[zJ][2](v, v.n); o.innerHTML = cukup ? `<small>Anggaran zakat setahun</small><b>${rm(x * .025)}</b><p>2.5% daripada ${rm(x)} (${cara}).${zJ === 'simpanan' || zJ === 'pendapatan' ? ` Kira-kira ${rm(x * .025 / 12)} sebulan.` : ''}</p>` : `<small>Anggaran zakat</small><b>Belum cukup nisab</b><p>${zJ === 'pakai' ? 'Berat emas belum melebihi uruf' : zJ === 'simpan' ? 'Berat emas belum mencapai 85 gram' : `${rm(x)} kurang daripada nisab ${rm(v.n)}`}. Sedekah sunat sentiasa digalakkan.</p>`;
}
$('zkJ').onclick = e => { if (e.target.dataset.v) { zJ = e.target.dataset.v; lukisZakat(); } }; $('zkB').oninput = kiraZakat;

/* ========== KUIZ ========== */
const kocok = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let KZ = null; const kzT = () => ls.get('ws:kuiz', {});
function lukisKuiz() {
  const o = $('kzIsi');
  if (!KZ) {
    const t = kzT(), r = [...new Set(KUIZ.filter(q => nampak(q.k)).map(q => q.r))];
    o.innerHTML = r.length ? '<p>Pilih kategori. Setiap pusingan mempunyai sehingga 10 soalan rawak.</p>' + r.map(x => `<button class="kzk" data-r="${esc(x)}"><b>${esc(x)}</b><small>${KUIZ.filter(q => q.r === x && nampak(q.k)).length} soalan${t[x] ? `. Skor terbaik: ${t[x]}%` : ''}</small></button>`).join('') : '<p class="note">Soalan sedang disemak dan belum diterbitkan.</p>'; return;
  }
  if (KZ.i >= KZ.l.length) {
    const pc = Math.round(KZ.b / KZ.l.length * 100), t = kzT(), baru = pc > (t[KZ.r] || 0); if (baru) { t[KZ.r] = pc; ls.set('ws:kuiz', t); }
    o.innerHTML = `<div class="tamat"><h2>${KZ.b} daripada ${KZ.l.length} betul</h2><p>${pc >= 80 ? 'Cemerlang! Teruskan usaha.' : pc >= 50 ? 'Bagus. Cuba lagi untuk skor lebih tinggi.' : 'Jangan putus asa. Baca penerangan dan cuba lagi.'}${baru ? ' Ini skor terbaik anda.' : ''}</p><button class="btn" data-r="${esc(KZ.r)}">Main lagi</button> <button class="btn ghost" data-r="">Kategori lain</button></div>`; return;
  }
  const q = KZ.l[KZ.i], s = KZ.j !== null;
  o.innerHTML = `<div class="bar"><i style="width:${KZ.i / KZ.l.length * 100}%"></i></div><div class="gl"><span>Soalan ${KZ.i + 1} daripada ${KZ.l.length}</span><span>${KZ.b} betul</span></div><h2>${esc(q.t)}</h2><div class="kzp">${q.c.map(x => `<button data-p="${esc(x)}"${s ? ' disabled' : ''} class="${s ? (x === q.p[0] ? 'ya' : x === KZ.j ? 'tak' : '') : ''}">${esc(x)}${s && x === q.p[0] ? ' ✓' : s && x === KZ.j ? ' ✗' : ''}</button>`).join('')}</div>${s ? `<div class="note" role="status"><b>${KZ.j === q.p[0] ? 'Betul!' : 'Belum tepat.'}</b> ${esc(q.x)}<br><small>${esc(q.src)}</small> ${lencana(q.k)}</div><button class="btn wide" id="kzN">${KZ.i + 1 < KZ.l.length ? 'Soalan seterusnya' : 'Lihat markah'}</button>` : ''}`;
  if (s) { $('kzN').onclick = () => { KZ.i++; KZ.j = null; lukisKuiz(); window.scrollTo(0, 0); }; $('kzN').focus({ preventScroll: true }); }
}
$('kzIsi').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.r !== undefined) { const r = b.dataset.r; KZ = r ? { r, i: 0, b: 0, j: null, l: kocok(KUIZ.filter(q => q.r === r && nampak(q.k))).slice(0, 10).map(q => Object.assign({ c: kocok(q.p) }, q)) } : null; lukisKuiz(); } else if (b.dataset.p !== undefined && KZ && KZ.j === null) { KZ.j = b.dataset.p; if (KZ.j === KZ.l[KZ.i].p[0]) KZ.b++; lukisKuiz(); } };

/* ========== SUDUT KANAK-KANAK ========== */
const HAFAZ = [1, 112, 113, 114, 108, 103, 110, 111, 109, 105, 106, 107, 97]; let jwI = 0;
function lukisKanak() {
  const j = JAWI[jwI]; $('jwBesar').innerHTML = `<p lang="ms-Arab" dir="rtl">${esc(j[0])}</p><b>${esc(j[1])}</b><span><i lang="ms-Arab" dir="rtl">${esc(j[2])}</i> ${esc(j[3])}</span>`;
  $('jwGrid').innerHTML = JAWI.map((x, i) => `<button data-i="${i}" class="${i === jwI ? 'on' : ''}" aria-label="${esc(x[1])}" lang="ms-Arab">${esc(x[0])}</button>`).join('');
  const h = ls.get('ws:hafaz', []); $('hfL').innerHTML = HAFAZ.map(s => `<div class="line"><button data-s="${s}" class="hf"><b>${esc(nama(s))}</b><small>${SUR[s - 1][1]} ayat</small></button><label class="hfc"><input type="checkbox" data-hf="${s}"${h.includes(s) ? ' checked' : ''}>Sudah hafal</label></div>`).join('');
  $('hfN').textContent = `${h.length} daripada ${HAFAZ.length} surah dihafal. Tekan nama surah untuk membaca dan mendengar. Dalam tetapan bacaan, pilih “Ulang setiap ayat” untuk menghafal.`; $('jwB').innerHTML = lencana('jawi');
}
$('jwGrid').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { jwI = +b.dataset.i; lukisKanak(); } };
$('hfL').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { pergi('quran'); baca(+b.dataset.s); } };
$('hfL').onchange = e => { const s = +e.target.dataset.hf, h = ls.get('ws:hafaz', []).filter(x => x !== s); if (e.target.checked) h.push(s); ls.set('ws:hafaz', h); lukisKanak(); };

/* ========== PAPARAN SURAU / TV ========== */
const TV = Object.assign({ nama: '', iq: { fajr: 15, dhuhr: 10, asr: 10, maghrib: 7, isha: 10 }, solat: 10, slaid: 15, mesej: '', jenis: { ann: true, hadis: true, doa: true, tazkirah: true } }, ls.get('ws:tv', {}));
let tvOn = false, tvS = [], tvI = 0, tvT = 0, tvDoa = 0;
function lukisTvSet() {
  $('tvNama').value = TV.nama || AW.tetap.Nama_Organisasi || ''; $('tvMesej').value = TV.mesej; $('tvSolat').value = TV.solat; $('tvSlaid').value = TV.slaid;
  $('tvIq').innerHTML = F5.map(k => `<label class="f"><span>Iqamah ${NAMA[k]} (minit)</span><input type="number" min="0" max="60" inputmode="numeric" data-k="${k}" value="${TV.iq[k]}"></label>`).join('');
  $('tvJ').innerHTML = [['ann', 'Pengumuman'], ['hadis', 'Hadis'], ['doa', 'Doa'], ['tazkirah', 'Tazkirah']].map(([k, n]) => `<label><input type="checkbox" data-j="${k}"${TV.jenis[k] ? ' checked' : ''}>${n}</label>`).join('');
}
function tvAmbil() {
  const had_ = (v, a, b, d) => { const n = Math.round(parseFloat(v)); return isNaN(n) ? d : Math.max(a, Math.min(b, n)); };
  TV.nama = $('tvNama').value.trim(); TV.mesej = $('tvMesej').value; TV.solat = had_($('tvSolat').value, 1, 60, 10); TV.slaid = had_($('tvSlaid').value, 5, 120, 15);
  $('tvIq').querySelectorAll('input').forEach(i => TV.iq[i.dataset.k] = had_(i.value, 0, 60, 10)); $('tvJ').querySelectorAll('input').forEach(i => TV.jenis[i.dataset.j] = i.checked); ls.set('ws:tv', TV);
}
$('p-tvset').addEventListener('change', tvAmbil);
function susunSlaid() {
  const h = tkh(now()), s = TV.mesej.split('\n').map(x => x.trim()).filter(Boolean).map(x => ({ t: '', x })), hr = Math.floor((now() + 28800) / 86400), putar = a => a.slice(hr % (a.length || 1)).concat(a.slice(0, hr % (a.length || 1))), l = [];
  if (TV.jenis.ann) AW.ann.filter(a => (!a.mula || a.mula <= h) && (!a.tamat || a.tamat >= h)).forEach(a => s.push({ t: a.tajuk, x: a.isi }));
  for (const [k, a] of [['hadis', HADIS], ['doa', DOA_HARI.map(z => Object.assign({ k: z }, ISI[z]))], ['tazkirah', TAZKIRAH]]) if (TV.jenis[k]) l.push(putar(a.filter(z => z.t && nampak(z.k))).map(z => ({ t: z.t, a: k === 'tazkirah' ? '' : z.ar, q: z.q, x: k === 'tazkirah' ? z.isi : z.ms, s: z.src })));
  for (let i = 0; i < 12; i++) l.forEach(z => { if (z[i]) s.push(z[i]); });
  tvS = s;
}
function slaid() { const s = tvS[tvI % (tvS.length || 1)], n = s ? (s.x || '').length + (s.a || '').length : 0; $('tvSl').className = 'tvsl' + (n > 420 ? ' kecil' : n > 220 ? ' sederhana' : ''); $('tvSl').innerHTML = s ? `${s.t ? `<h2>${esc(s.t)}</h2>` : ''}${s.a ? `<p class="ar${s.q ? ' aq' : ''}" lang="ar" dir="rtl">${esc(s.a)}</p>` : ''}<p>${esc(s.x)}</p>${s.s ? `<small>${esc(s.s)}</small>` : ''}` : ''; }
function tvFasa(t) {
  const h = hariPada(t); if (!h) return null; let k = null; for (const x of F5) if (h[x] <= t) k = x;
  if (k) { const m = h[k], jum = k === 'dhuhr' && my(t).w === 5, iq = jum ? 0 : TV.iq[k] * 60, ak = m + iq + (jum ? 45 : TV.solat) * 60; if (t < m + iq) return { f: 'iqamah', k, b: m + iq - t }; if (t < ak) return { f: 'solat', k, jum }; }
  return { f: 'biasa' };
}
function detikTv() {
  if (!tvOn) return; const t = now(), a = my(t), q = keadaan(t), f = tvFasa(t), z = zonKini();
  if (A && !$('azanSkrin').hidden) { if (!$('aDoa').hidden) tvDoa = tvDoa || t; if ((tvDoa && t - tvDoa > 45) || t - A.t > 420) { $('aHenti').click(); tvDoa = 0; } } else tvDoa = 0;
  $('tvJam').textContent = S.fmt === '24' ? `${p2(a.h)}:${p2(a.i)}` : `${a.h % 12 || 12}:${p2(a.i)}`; $('tvSaat').textContent = p2(a.s); $('tvTajuk').textContent = TV.nama || AW.tetap.Nama_Organisasi || 'Waktu Solat';
  $('tvTarikh').textContent = tarikh(t) + (q ? ', ' + hijri(q.h.hijri) : '') + '. Zon ' + z.k; $('tv').dataset.f = f ? f.f : 'biasa';
  if (!q) { $('tvKira').textContent = 'Jadual belum dimuatkan'; $('tvW').innerHTML = ''; return; }
  $('tvKira').innerHTML = f.f === 'iqamah' ? `Iqamah ${label(f.k, t)} <b>${p2(Math.floor(f.b / 60))}:${p2(f.b % 60)}</b>` : q.next ? `${label(q.next.k, q.next.t)} dalam <b>${kiraan(q.next.t - t)}</b>` : '';
  $('tvGelap').innerHTML = f.f === 'solat' ? `<p>${f.jum ? 'Khutbah dan solat Jumaat' : 'Solat ' + label(f.k, t)}</p><span>Luruskan dan rapatkan saf. Sila senyapkan telefon.</span>` : '';
  const w = W.filter(([k]) => k !== 'imsak' && k !== 'dhuha').map(([k]) => `<div class="${q.next && q.next.k === k && !(k === 'fajr' && t > q.h.isha) ? 'nx' : ''}"><span>${label(k, q.h[k])}</span><b>${jam(q.h[k], true)}</b></div>`).join(''); if ($('tvW').innerHTML !== w) $('tvW').innerHTML = w;
  if (t >= tvT) { if (tvT) tvI++; if (tvI % Math.max(1, tvS.length) === 0) susunSlaid(); tvT = t + TV.slaid; slaid(); }
}
let tvWl = false;
$('tvMula').onclick = async () => { tvAmbil(); tvOn = true; tvI = tvT = 0; tvWl = S.wl; S.wl = true; skrin(); $('tv').hidden = false; document.body.style.overflow = 'hidden'; history.pushState({ tv: 1 }, ''); detikTv(); try { if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); } catch (e) { } };
function tutupTv() { if (!tvOn) return; tvOn = false; S.wl = tvWl; skrin(); $('tv').hidden = true; document.body.style.overflow = ''; try { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); } catch (e) { } }
$('tvX').onclick = () => history.back(); window.addEventListener('popstate', tutupTv);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && tvOn && $('azanSkrin').hidden) history.back(); });

/* ========== CARIAN, MASJID DAN SANDARAN ========== */
const LAMAN = [['jejak', 'Penjejak solat dan puasa'], ['ramadan', 'Mod Ramadan imsak berbuka'], ['hijri', 'Kalendar Hijri hari kebesaran'], ['zakat', 'Kalkulator zakat'], ['kuiz', 'Kuiz Islam'], ['kanak', 'Sudut kanak-kanak jawi hafazan'], ['tvset', 'Paparan surau dan TV'], ['poster', 'Penjana poster'], ['jadual', 'Jadual waktu solat'], ['azan', 'Azan dan peringatan'], ['zon', 'Zon dan tetapan'], ['umum', 'Pengumuman peringatan'], ['khutbah', 'Khutbah Jumaat Majlis Islam Sarawak'], ['cuaca', 'Cuaca hujan'], ['masjid', 'Jejak Masjid surau berdekatan Maludam'], ['hijri', 'Kalendar Islam takwim'], ['kiblat', 'Arah kiblat'], ['tasbih', 'Tasbih digital']];
$('gC').oninput = () => {
  const c = $('gC').value.trim().toLowerCase(), k = cariTeks(c), o = $('gH'); $('gM').hidden = !!c; if (c.length < 2) { o.innerHTML = c ? '<p class="sub">Taip sekurang-kurangnya 2 huruf.</p>' : ''; return; }
  const b = (d, n, r) => `<button ${d}><span><b>${esc(n)}</b><small>${esc(r)}</small></span></button>`, sub = s => s.toLowerCase().includes(c);
  const h = LAMAN.filter(x => sub(x[1])).map(x => b(`data-l="${x[0]}"`, x[1], 'Halaman')).concat(k ? SUR.map((s, i) => cariTeks(s[0]).includes(k) ? b(`data-sr="${i + 1}"`, s[0], `Surah ${i + 1}`) : '').filter(Boolean) : [], PANDUAN.filter(p => nampak('p-' + p[0]) && sub(p[1] + ' ' + p[2])).map(p => b(`data-pd="p:${p[0]}"`, p[1], 'Panduan ibadah')), typeof ARBAIN === 'undefined' ? [] : (sub('hadis 40 imam nawawi arbain') ? [b('data-pd="arbain"', 'Hadis 40 Imam Nawawi', 'Koleksi hadis')] : []).concat(ARBAIN.filter(x => sub(x.t + ' ' + x.ms)).slice(0, 8).map(x => b(`data-pd="arbain:${x.n}"`, x.t, 'Hadis 40 Imam Nawawi, no. ' + x.n))), sub('solat jenazah') && nampak('jenazah') ? [b('data-pd="jenazah"', 'Solat jenazah', 'Panduan ibadah')] : [], ASMA.filter(a => (k && cariTeks(a[1]).includes(k)) || sub(a[2])).slice(0, 8).map(a => b('data-pd="asma"', a[1], a[2])));
  const i = Object.keys(ISI).concat(HADIS.map(x => x.k), TAZKIRAH.map(x => x.k)).filter(x => { const d = cariK(x); return nampak(x) && sub(`${d.t} ${d.ms} ${d.isi || ''} ${d.ru || ''} ${DOA.flatMap(z => z[2].filter(r => r[1] === x).map(r => r[0])).join(' ')}`); });
  o.innerHTML = (h.length ? `<div class="menu">${h.join('')}</div>` : '') + i.slice(0, 15).map(x => kad(x)).join('') + (i.length > 15 ? `<p class="sub">${i.length - 15} lagi. Taip perkataan yang lebih khusus.</p>` : '') || '<p class="note">Tiada hasil. Cuba perkataan lain.</p>';
};
$('gM').addEventListener('click', e => { const b = e.target.closest('[data-pd]'); if (b) bukaIsi(b.dataset.pd); });
$('gH').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) pergi(b.dataset.l); else if (b.dataset.sr) { pergi('quran'); baca(+b.dataset.sr); } else if (b.dataset.pd) bukaIsi(b.dataset.pd); };
const SANDAR = /^ws:(tetapan|quran|tasbih|ibadah|jejak|poster|logo|kuiz|tv|hafaz|umum|masjid)$/;
$('sdE').onclick = () => { const d = {}; ls.keys().filter(k => SANDAR.test(k)).forEach(k => d[k] = ls.get(k, null)); const f = new Blob([JSON.stringify({ app: 'waktu-solat', versi: 1, tarikh: tkh(now()), data: d })], { type: 'application/json' }); f.name = `sandaran-waktu-solat-${tkh(now())}.json`; muatTurun(f); toast('Fail sandaran disimpan'); };
$('sdI').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const j = JSON.parse(await f.text()); if (j.app !== 'waktu-solat' || !j.data) throw 0; const k = Object.keys(j.data).filter(x => SANDAR.test(x) && j.data[x] !== null && (typeof j.data[x] === 'object' || x === 'ws:logo')); if (!k.length) throw 0;
    if (!confirm(`Pulihkan data bertarikh ${j.tarikh || 'tidak diketahui'}? Data semasa dalam telefon ini akan diganti.`)) return;
    k.forEach(x => ls.set(x, j.data[x])); location.reload();
  } catch (x) { toast('Fail ini bukan sandaran Waktu Solat yang sah', 5000); }
};

/* ========== LAMAN UTAMA DAN LALUAN ========== */
function lukisU5() {
  const h = hariPada(now()), r = ramadanKini(), d = JJ.s[tkh(now())] || {}, n = F5.filter(k => d[k]).length, el = h ? F5.filter(k => h[k] <= now()).length : 0;
  $('u5').innerHTML = (r ? `<button class="lanjut ram" id="uRam" data-l="ramadan"><small></small><b></b></button>` : '') + `<button class="u5j" data-l="jejak"><span><b>Solat hari ini</b><small>${n ? `${n} daripada 5 dicatat` : el ? 'Belum dicatat. Tekan untuk menandakan' : 'Penjejak solat'}</small></span><span class="titik" aria-hidden="true">${F5.map(k => `<i class="${d[k] ? 'on' : ''}"></i>`).join('')}</span></button>` + (typeof infoUtama === 'function' ? infoUtama() : ''); detikRamadan();
}
$('u5').onclick = e => { const b = e.target.closest('[data-l]'); if (b) pergi(b.dataset.l); };
let u5T = '';
setInterval(() => { detikTv(); detikRamadan(); const q = keadaan(now()), s = tkh(now()) + (q && q.next ? q.next.k : '') + (ramadanKini() ? 'R' : ''); if (s !== u5T) { u5T = s; lukisU5(); } }, 1000);
document.addEventListener('laman', e => {
  const p = e.detail; if (p === 'utama') lukisU5(); else if (p === 'jejak') { jHari = 0; lukisJejak(); } else if (p === 'hijri') { KH = null; lukisHijri(); } else if (p === 'ramadan') lukisRamadan(); else if (p === 'zakat') lukisZakat(); else if (p === 'kuiz') { KZ = null; lukisKuiz(); } else if (p === 'kanak') lukisKanak(); else if (p === 'tvset') lukisTvSet();
});
document.addEventListener('kandungan', () => { if (tvOn) susunSlaid(); if ($('p-zakat').classList.contains('on')) lukisZakat(); });
setTimeout(lukisU5, 0);
