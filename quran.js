'use strict';
/* ========== AL-QURAN ========== */
const QAPI = 'https://api.alquran.cloud/v1', QALT = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions', QCDN = 'https://cdn.islamic.network/quran/audio';
const ED = ['quran-uthmani', 'en.transliteration', 'ms.basmeih'], EDALT = ['ara-quranuthmanienc', 'ara-quran-la1', 'msa-abdullahmuhamma'];
const QARI = [['ar.alafasy', 'Mishary Rashid Alafasy'], ['ar.husary', 'Mahmoud Khalil al-Husary'], ['ar.minshawi', 'Muhammad Siddiq al-Minshawi'], ['ar.abdurrahmaansudais', 'Abdurrahman as-Sudais'], ['ar.mahermuaiqly', 'Maher al-Muaiqly'], ['ar.shaatree', 'Abu Bakr asy-Syatri']];
const PINTAS = [['Yasin', 36], ['Ayat Kursi', 2, 255], ['Al-Mulk', 67], ['Al-Kahfi', 18], ["Al-Waqi'ah", 56], ['As-Sajdah', 32], ['Al-Ikhlas', 112], ['Al-Falaq', 113], ['An-Nas', 114]];
const Q = Object.assign({ ar: true, ru: true, ms: true, saiz: 30, qari: 'ar.alafasy', laju: 1, ulang: 1, akhir: null, tanda: [], khatam: null, hari: [] }, ls.get('ws:quran', {}));
const qs = () => ls.set('ws:quran', Q);
const OFS = SUR.reduce((a, s, i) => { a.push(a[i] + s[1]); return a; }, [0]); /* nombor global sebelum setiap surah */
const gno = (s, a) => OFS[s - 1] + a, dariG = g => { let s = 1; while (OFS[s] < g) s++; return [s, g - OFS[s - 1]]; };
const juzG = JUZ.map(j => gno(...j)), juzBagi = g => juzG.filter(x => x <= g).length;
const nama = s => SUR[s - 1][0], ruj = (s, a) => `${esc(nama(s))}, ayat ${a}`;
const cariTeks = s => s.toLowerCase().replace(/[^a-z0-9\u00c0-\u024f]/g, '');
const ik = n => `<svg class="i"><use href="#i-${n}"/></svg>`;

/* ---------- simpanan surah ---------- */
const qdb = (mode, f) => new Promise((ok, no) => { const r = indexedDB.open('waktu-solat-quran', 1); r.onupgradeneeded = () => r.result.createObjectStore('surah', { keyPath: 's' }); r.onerror = () => no(r.error); r.onsuccess = () => { const d = r.result, t = d.transaction('surah', mode), q = f(t.objectStore('surah')); t.oncomplete = () => { d.close(); ok(q && q.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }; });
const qmem = {};
/* Sumber menggabungkan Bismillah dengan ayat 1 (kecuali Al-Fatihah dan At-Taubah); asingkan untuk paparan. */
function buangBism(s, t) {
  t = t.replace(/^\ufeff/, '').trim(); if (s === 1 || s === 9) return t;
  const p = t.split(/\s+/), k = p.slice(0, 4).join(' ').replace(/[^\u0621-\u064a\u0671 ]/g, '');
  return p.length > 4 && /^بسم [ٱا]لله [ٱا]لرحم[اـ]?ن [ٱا]لرح[يی]?م$/.test(k) ? t.replace(/^(?:\S+\s+){4}/, '') : t;
}
function susun(s, a) {
  const n = SUR[s - 1][1];
  if (a.some(x => !Array.isArray(x) || x.length !== n || x.some(t => typeof t !== 'string' || !t.trim()))) return null;
  return { s, ar: a[0].map((t, i) => i ? t.trim() : buangBism(s, t)), ru: a[1].map(t => t.replace(/<[^>]+>/g, '').trim()), ms: a[2].map(t => t.trim()) };
}
async function ambilLama(u, ms) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); } }
async function surah(s) {
  if (qmem[s]) return qmem[s];
  try { const r = await qdb('readonly', o => o.get(s)); if (r) return qmem[s] = r; } catch (e) { }
  let d = null;
  try { const j = await ambilLama(`${QAPI}/surah/${s}/editions/${ED}`, 12000); d = susun(s, ED.map(e => { const x = j.data.find(y => y.edition.identifier === e); return x && x.number === s ? x.ayahs.map(y => y.text) : null; })); } catch (e) { }
  if (!d) try { const j = await Promise.all(EDALT.map(e => ambilLama(`${QALT}/${e}/${s}.json`, 12000))); d = susun(s, j.map(x => x.chapter.map(y => y.text.replace(/\u0305/g, '')))) /* garis hiasan ayat sajdah tiada dalam fon */; } catch (e) { }
  if (d) { qmem[s] = d; qdb('readwrite', o => o.put(d)).then(kiraMuat).catch(() => { }); }
  return d;
}
let adaS = 0, sedangMuat = false;
async function kiraMuat() { try { adaS = await qdb('readonly', o => o.count()); } catch (e) { adaS = 0; } lukisMuat(); }
function lukisMuat(msg) {
  $('qMuat').innerHTML = adaS >= 114 ? '<b>Al-Quran penuh tersimpan</b><p>Semua 114 surah boleh dibaca tanpa internet. Audio masih memerlukan internet.</p>'
    : `<b>Baca tanpa internet</b><p>${msg || (adaS ? `${adaS} daripada 114 surah tersimpan. ` : '') + 'Surah yang dibuka disimpan secara automatik. Muat turun semuanya sekali, kira-kira 4 MB.'}</p>${sedangMuat ? '' : '<button class="btn wide" id="qDl">Muat turun Al-Quran penuh</button>'}`;
  if ($('qDl')) $('qDl').onclick = muatSemua;
}
async function muatSemua() {
  sedangMuat = true; lukisMuat('Memulakan muat turun…');
  let a = null;
  try { a = []; for (let i = 0; i < 3; i++) { lukisMuat(`Memuat turun ${['teks Arab', 'rumi', 'terjemahan'][i]} (${i + 1} daripada 3)…`); const j = await ambilLama(`${QAPI}/quran/${ED[i]}`, 120000); a.push(j.data.surahs.map(s => s.ayahs.map(y => y.text))); } } catch (e) { a = null; }
  const semua = a && SUR.map((_, i) => susun(i + 1, a.map(e => e[i])));
  let ok = !!semua && semua.every(Boolean);
  if (ok) try { await qdb('readwrite', o => { semua.forEach(d => o.put(d)); }); semua.forEach(d => qmem[d.s] = d); } catch (e) { ok = false; }
  sedangMuat = false; await kiraMuat();
  toast(ok ? 'Al-Quran penuh telah disimpan' : 'Muat turun tidak berjaya. Semak internet dan cuba lagi.', 5000);
}

/* ---------- senarai ---------- */
let qmod = 'surah';
const barisS = s => `<button data-s="${s}"><i class="no">${s}</i><span><b>${esc(nama(s))}</b><small>${SUR[s - 1][2] ? 'Madaniyah' : 'Makkiyah'}, ${SUR[s - 1][1]} ayat</small></span></button>`;
function lukisQ() {
  const t = Q.akhir ? `<small>Sambung bacaan</small><b>${ruj(...Q.akhir)}</b>` : '';
  for (const i of ['qSambung', 'uSambung']) { $(i).hidden = !t; $(i).innerHTML = t; }
  $('qPintas').innerHTML = PINTAS.map(p => `<button data-s="${p[1]}" data-a="${p[2] || 1}">${esc(p[0])}</button>`).join('');
  $('qSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === qmod));
  $('qList').innerHTML = qmod === 'surah' ? SUR.map((_, i) => barisS(i + 1)).join('')
    : qmod === 'juz' ? JUZ.map((j, i) => `<button data-s="${j[0]}" data-a="${j[1]}"><i class="no">${i + 1}</i><span><b>Juzuk ${i + 1}</b><small>Bermula ${ruj(...j)}</small></span></button>`).join('')
      : Q.tanda.length ? Q.tanda.map(g => { const [s, a] = dariG(g); return `<button data-s="${s}" data-a="${a}"><i class="no">${a}</i><span><b>${esc(nama(s))}</b><small>Ayat ${a}, juzuk ${juzBagi(g)}</small></span></button>`; }).join('') : `<p class="note">Belum ada penanda. Tekan ikon penanda pada mana-mana ayat untuk menyimpannya di sini.</p>`;
  lukisKhatam();
}
$('qSeg').onclick = e => { if (e.target.dataset.v) { qmod = e.target.dataset.v; lukisQ(); } };
for (const i of ['qPintas', 'qList', 'qHasil']) $(i).onclick = e => { const b = e.target.closest('[data-s]'); if (b) baca(+b.dataset.s, +(b.dataset.a || 1)); };
$('qSambung').onclick = () => baca(...Q.akhir);
$('uSambung').onclick = () => { pergi('quran'); baca(...Q.akhir); };

let cTok = 0;
$('qCari').oninput = () => {
  const c = $('qCari').value.trim(), k = cariTeks(c); cTok++;
  $('qUtama').hidden = !!c; if (!c) { $('qHasil').innerHTML = ''; return; }
  const m = c.match(/^(\d{1,3})\s*:\s*(\d{1,3})$/);
  let h = '';
  if (m && SUR[m[1] - 1] && +m[2] >= 1 && +m[2] <= SUR[m[1] - 1][1]) h = `<button data-s="${+m[1]}" data-a="${+m[2]}"><i class="no">${+m[2]}</i><span><b>${ruj(+m[1], +m[2])}</b></span></button>`;
  else h = SUR.map((s, i) => cariTeks(s[0]).includes(k) && k || String(i + 1) === c ? barisS(i + 1) : '').join('');
  $('qHasil').innerHTML = `<div class="qlist">${h}</div>` + (c.length > 2 && !m ? `<button class="btn wide" id="qTer" style="margin-top:12px">Cari “${esc(c)}” dalam terjemahan</button><div id="qTerH" class="qlist"></div>` : h ? '' : '<p class="note">Tiada surah sepadan. Taip nama surah, nombor surah, atau rujukan seperti 2:255.</p>');
  if ($('qTer')) $('qTer').onclick = () => cariTer(c);
};
$('qCari').onkeydown = e => { if (e.key === 'Enter' && $('qTer')) { $('qTer').click(); e.target.blur(); } };
async function cariTer(c) {
  const tok = ++cTok, o = $('qTerH'), L = c.toLowerCase(); o.innerHTML = '<p class="note">Mencari…</p>';
  let r = null;
  if (adaS >= 114) try { const a = await qdb('readonly', x => x.getAll()); r = []; a.sort((x, y) => x.s - y.s).forEach(d => d.ms.forEach((t, i) => { if (t.toLowerCase().includes(L)) r.push([d.s, i + 1, t]); })); } catch (e) { r = null; }
  if (!r) try { const j = await ambilLama(`${QAPI}/search/${encodeURIComponent(c)}/all/ms.basmeih`, 12000); r = j.data.matches.map(m => [m.surah.number, m.numberInSurah, m.text]); } catch (e) { if (/404/.test(e.message)) r = []; }
  if (tok !== cTok) return;
  if (!r) { o.innerHTML = '<p class="note">Carian terjemahan memerlukan internet, atau muat turun Al-Quran penuh dahulu.</p>'; return; }
  const sorot = t => { const i = t.toLowerCase().indexOf(L); if (i < 0) return esc(t.slice(0, 160)); const a = Math.max(0, i - 60); return (a ? '…' : '') + esc(t.slice(a, i)) + '<mark>' + esc(t.slice(i, i + c.length)) + '</mark>' + esc(t.slice(i + c.length, i + 100)) + (t.length > i + 100 ? '…' : ''); };
  o.innerHTML = `<p class="src">${r.length ? r.length + ' ayat ditemui' + (r.length > 60 ? ', 60 yang pertama dipaparkan' : '') : 'Tiada ayat ditemui. Cuba perkataan lain.'}</p>` + r.slice(0, 60).map(([s, a, t]) => `<button data-s="${s}" data-a="${a}"><span><b>${ruj(s, a)}</b><small>${sorot(t)}</small></span></button>`).join('');
}

/* ---------- khatam ---------- */
const tkh = t => { const a = my(t); return `${a.y}-${p2(a.m)}-${p2(a.d)}`; };
function streak() { let n = 0, t = now(); if (!Q.hari.includes(tkh(t))) t -= 86400; while (Q.hari.includes(tkh(t))) { n++; t -= 86400; } return n; }
function lukisKhatam() {
  const k = Q.khatam, o = $('khatam');
  if (!k) {
    o.innerHTML = `<b>Sasaran khatam</b><p>Pilih tempoh, kemudian tekan ikon ✓ pada ayat terakhir setiap kali selesai membaca.</p><div class="two" style="margin-top:10px"><select id="khHari" aria-label="Tempoh khatam">${[30, 60, 90, 180, 365].map(n => `<option value="${n}">${n} hari</option>`).join('')}</select><button class="btn" id="khMula" style="margin:0">Mula khatam</button></div>`;
    $('khMula').onclick = () => { Q.khatam = { mula: now(), hari: +$('khHari').value, pos: 0 }; qs(); lukisQ(); }; return;
  }
  const baki = 6236 - k.pos, lalu = Math.floor((now() + 28800) / 86400) - Math.floor((k.mula + 28800) / 86400), sisa = Math.max(1, k.hari - lalu), pc = k.pos / 62.36, st = streak();
  const [s, a] = k.pos < 6236 ? dariG(k.pos + 1) : [114, 6];
  o.innerHTML = baki ? `<div class="line" style="min-height:0"><b>Khatam ${k.hari} hari</b><b>${pc.toFixed(pc && pc < 10 ? 1 : 0)}%</b></div><div class="bar"><i style="width:${pc}%"></i></div><p>Juzuk ${juzBagi(k.pos + 1)}. Baca ${Math.ceil(baki / sisa)} ayat sehari untuk khatam dalam ${sisa} hari lagi.${st ? ` Bacaan berturut-turut: ${st} hari.` : ''}</p><div class="two"><button class="btn" id="khSambung">Baca dari ${esc(nama(s))} ${a}</button><button class="btn ghost" id="khHenti">Tamatkan</button></div>`
    : `<b>Alhamdulillah, khatam 30 juzuk</b><p>Semoga Allah menerima bacaan anda.</p><button class="btn wide" id="khHenti">Mula sasaran baharu</button>`;
  if ($('khSambung')) $('khSambung').onclick = () => baca(s, a);
  $('khHenti').onclick = () => { if (!baki || confirm('Tamatkan sasaran khatam ini? Kemajuan akan dipadam.')) { Q.khatam = null; qs(); lukisQ(); } };
}

/* ---------- pembaca ---------- */
let B = null, bTok = 0;
const bacaTerbuka = () => !$('qBaca').hidden;
async function baca(s, a = 1) {
  const tok = ++bTok; if (!bacaTerbuka()) history.pushState({ q: 1 }, '');
  $('qHome').hidden = true; $('qBaca').hidden = false; B = null;
  $('qTajuk').textContent = nama(s); $('qSub').textContent = `${SUR[s - 1][2] ? 'Madaniyah' : 'Makkiyah'}, ${SUR[s - 1][1]} ayat`;
  $('qAyat').innerHTML = '<p class="note">Memuatkan surah…</p>'; window.scrollTo(0, 0);
  const d = await surah(s); if (tok !== bTok) return;
  if (!d) { $('qAyat').innerHTML = '<div class="note"><b>Surah ini belum dapat dimuatkan.</b><br>Semak sambungan internet. Surah yang pernah dibuka boleh dibaca tanpa internet.<br><button class="btn" id="qUlangS">Cuba lagi</button></div>'; $('qUlangS').onclick = () => baca(s, a); return; }
  B = { s, d }; lukisAyat(); fokus(a, a > 1); simpanAkhir(s, a);
}
function lukisAyat() {
  const { s, d } = B;
  $('qAyat').style.setProperty('--qz', Q.saiz + 'px');
  $('qAyat').innerHTML = (s !== 1 && s !== 9 && Q.ar ? '<p class="bism" lang="ar">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ</p>' : '') + d.ar.map((t, i) => {
    const g = gno(s, i + 1);
    return `<article class="ay" id="ay${i + 1}" data-a="${i + 1}">${Q.ar ? `<p class="q" lang="ar">${esc(t)}</p>` : ''}${Q.ru ? `<p class="r">${esc(d.ru[i])}</p>` : ''}${Q.ms ? `<p class="m">${esc(d.ms[i])}</p>` : ''}<div class="act"><i class="no">${i + 1}</i><button data-x="main" aria-label="Main ayat ${i + 1}">${ik('play')}</button><button data-x="tanda" class="${Q.tanda.includes(g) ? 'on' : ''}" aria-pressed="${Q.tanda.includes(g)}" aria-label="Tanda ayat ${i + 1}">${ik('mark')}</button>${Q.khatam ? `<button data-x="khatam" aria-label="Khatam dibaca hingga ayat ${i + 1}">${ik('check')}</button>` : ''}<button data-x="kongsi" aria-label="Kongsi ayat ${i + 1}">${ik('share')}</button></div></article>`;
  }).join('') + `<div class="row2">${s > 1 ? `<button class="btn ghost" data-n="${s - 1}">${esc(nama(s - 1))}</button>` : ''}${s < 114 ? `<button class="btn" data-n="${s + 1}">Seterusnya: ${esc(nama(s + 1))}</button>` : ''}</div>`;
  sorotMain();
}
function fokus(a, skrol) { const e = $('ay' + a); if (e && skrol) e.scrollIntoView({ block: 'start' }); }
function simpanAkhir(s, a) { if (Q.akhir && Q.akhir[0] === s && Q.akhir[1] === a) return; Q.akhir = [s, a]; qs(); }
let skT = 0;
window.addEventListener('scroll', () => {
  if (!B || !bacaTerbuka() || !$('p-quran').classList.contains('on') || skT) return;
  skT = setTimeout(() => { skT = 0; if (!B || !bacaTerbuka() || !$('p-quran').classList.contains('on')) return; for (const e of $('qAyat').querySelectorAll('.ay')) if (e.getBoundingClientRect().bottom > 130) { simpanAkhir(B.s, +e.dataset.a); break; } }, 300);
}, { passive: true });
function tutupBaca() { bTok++; B = null; $('qBaca').hidden = true; $('qHome').hidden = false; $('qPanel').hidden = true; $('qSet').setAttribute('aria-expanded', 'false'); lukisQ(); window.scrollTo(0, 0); }
$('qBack').onclick = () => history.back();
window.addEventListener('popstate', () => { if (bacaTerbuka()) tutupBaca(); });
$('qAyat').onclick = async e => {
  const n = e.target.closest('[data-n]'); if (n) return baca(+n.dataset.n);
  const b = e.target.closest('[data-x]'); if (!b || !B) return;
  const a = +b.closest('.ay').dataset.a, { s, d } = B, g = gno(s, a);
  if (b.dataset.x === 'main') mainkan(s, a);
  else if (b.dataset.x === 'tanda') { const i = Q.tanda.indexOf(g); if (i < 0) Q.tanda.push(g); else Q.tanda.splice(i, 1); Q.tanda.sort((x, y) => x - y); qs(); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0); toast(i < 0 ? 'Penanda disimpan' : 'Penanda dibuang'); }
  else if (b.dataset.x === 'khatam') {
    if (g < Q.khatam.pos && !confirm('Ayat ini sebelum kemajuan semasa. Undurkan kemajuan khatam?')) return;
    Q.khatam.pos = g; const h = tkh(now()); if (!Q.hari.includes(h)) Q.hari = Q.hari.concat(h).slice(-400); qs(); toast(g === 6236 ? 'Alhamdulillah, khatam 30 juzuk' : `Kemajuan khatam: hingga ${nama(s)} ${a}`);
  } else {
    const x = `${d.ar[a - 1]}\n\n${d.ms[a - 1]}\n\n(Surah ${nama(s)}, ${s}:${a}. Terjemahan Abdullah Basmeih)`;
    if (navigator.share) { try { await navigator.share({ text: x }); return; } catch (er) { if (er.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(x); toast('Ayat disalin'); } catch (er) { window.open('https://wa.me/?text=' + encodeURIComponent(x), '_blank', 'noopener'); }
  }
};
$('qSet').onclick = () => { const h = $('qPanel').hidden; $('qPanel').hidden = !h; $('qSet').setAttribute('aria-expanded', h); if (h) window.scrollTo(0, 0); };
$('qPlay').onclick = () => { if (B) mainkan(B.s, 1); };
$('qQari').innerHTML = QARI.map(q => `<option value="${q[0]}">${q[1]}</option>`).join('');
if (!QARI.some(q => q[0] === Q.qari)) Q.qari = QARI[0][0];
$('qQari').value = Q.qari; $('qLaju').value = Q.laju; $('qUlang').value = Q.ulang; $('qSaiz').value = Q.saiz;
$('qTunjuk').querySelectorAll('input').forEach(i => { i.checked = Q[i.dataset.k]; i.onchange = () => { Q[i.dataset.k] = i.checked; if (!Q.ar && !Q.ru && !Q.ms) { Q[i.dataset.k] = i.checked = true; toast('Sekurang-kurangnya satu paparan diperlukan'); } qs(); if (B) lukisAyat(); }; });
$('qSaiz').oninput = e => { Q.saiz = +e.target.value; qs(); $('qAyat').style.setProperty('--qz', Q.saiz + 'px'); };
$('qQari').onchange = e => { Q.qari = e.target.value; qs(); if (P) mainkan(P.s, P.a); };
$('qLaju').onchange = e => { Q.laju = +e.target.value; qs(); qa.playbackRate = Q.laju; };
$('qUlang').onchange = e => { Q.ulang = +e.target.value; qs(); };

/* ---------- audio ---------- */
const qa = $('qa'), KADAR = [128, 64, 192, 48, 40, 32], kadarOk = ls.get('ws:kadar', {});
let P = null;
function mainkan(s, a) { P = { s, a, kali: 1, cuba: [kadarOk[Q.qari]].concat(KADAR).filter((x, i, l) => x && l.indexOf(x) === i) }; $('player').hidden = false; document.body.classList.add('adaPemain'); muatAudio(); sorotMain(true); }
function muatAudio() {
  const p = P; qa.src = `${QCDN}/${p.cuba[0]}/${Q.qari}/${gno(p.s, p.a)}.mp3`; qa.playbackRate = qa.defaultPlaybackRate = Q.laju;
  info(); const r = qa.play(); if (r) r.catch(() => { }); /* kegagalan dikendalikan oleh onerror */
  if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: `${nama(p.s)}, ayat ${p.a}`, artist: QARI.find(q => q[0] === Q.qari)[1], album: 'Al-Quran' });
}
qa.onplaying = () => { if (P && kadarOk[Q.qari] !== P.cuba[0]) { kadarOk[Q.qari] = P.cuba[0]; ls.set('ws:kadar', kadarOk); } info(); };
qa.onpause = () => info();
qa.onerror = () => { if (!P) return; if (navigator.onLine !== false && P.cuba.length > 1) { P.cuba.shift(); muatAudio(); } else { tutupMain(); toast('Audio tidak dapat dimainkan. Semak internet atau pilih qari lain.', 5000); } };
qa.onended = () => { if (!P) return; if (P.kali < Q.ulang) { P.kali++; qa.currentTime = 0; qa.play().catch(() => { }); info(); } else langkah(1); };
function langkah(n) { if (!P) return; const a = P.a + n; if (a < 1) return; if (a > SUR[P.s - 1][1]) { tutupMain(); toast('Bacaan surah tamat'); return; } mainkan(P.s, a); }
function info() {
  if (!P) return; const j = !qa.paused;
  $('plGo').innerHTML = ik(j ? 'pause' : 'play'); $('plGo').setAttribute('aria-label', j ? 'Jeda' : 'Main');
  $('plInfo').innerHTML = `<b>${ruj(P.s, P.a)}</b><small>${QARI.find(q => q[0] === Q.qari)[1]}${Q.ulang > 1 ? `, ulangan ${P.kali}/${Q.ulang}` : ''}</small>`;
}
function tutupMain() { P = null; qa.pause(); $('player').hidden = true; document.body.classList.remove('adaPemain'); sorotMain(); }
function sorotMain(skrol) { document.querySelectorAll('.ay.main').forEach(e => e.classList.remove('main')); if (P && B && B.s === P.s) { const e = $('ay' + P.a); if (e) { e.classList.add('main'); if (skrol) { const r = e.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 140) e.scrollIntoView({ block: 'start' }); } } } }
$('plGo').onclick = () => { if (qa.paused) qa.play().catch(() => { }); else qa.pause(); };
$('plPrev').onclick = () => langkah(-1); $('plNext').onclick = () => langkah(1); $('plX').onclick = tutupMain;
$('plInfo').onclick = async () => { if (!P) return; const { s, a } = P; pergi('quran', true); if (!B || B.s !== s) await baca(s, a); fokus(a, true); };
if ('mediaSession' in navigator) for (const [k, f] of [['play', () => qa.play()], ['pause', () => qa.pause()], ['previoustrack', () => langkah(-1)], ['nexttrack', () => langkah(1)]]) try { navigator.mediaSession.setActionHandler(k, f); } catch (e) { }
/* Azan mengutamakan bunyi: jeda bacaan. */
document.addEventListener('azan', () => { if (!qa.paused) qa.pause(); });
/* Kembali ke halaman ini: pulihkan ayat terakhir. Tekan Al-Quran sekali lagi: kembali ke senarai. */
document.addEventListener('laman', e => { if (e.detail === 'quran' || e.detail === 'utama') lukisQ(); if (e.detail === 'quran' && B && Q.akhir && Q.akhir[0] === B.s) fokus(Q.akhir[1], Q.akhir[1] > 1); });
document.querySelector('.nav').addEventListener('click', e => { const b = e.target.closest('[data-go=quran]'); if (b && bacaTerbuka() && $('p-quran').classList.contains('on')) { e.stopPropagation(); history.back(); } }, true);
lukisQ(); kiraMuat();
