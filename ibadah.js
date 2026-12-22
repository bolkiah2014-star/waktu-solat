'use strict';
/* ========== IBADAH: wirid, zikir, doa, Asmaul Husna, panduan ========== */
const Y = Object.assign({ suka: [], besar: 1, j: 'L', g: 0, im: 0 }, ls.get('ws:ibadah', {}));
const SZ = [[.88, 'Kecil'], [1, 'Sederhana'], [1.3, 'Besar']]; if (!SZ.some(x => x[0] === Y.besar)) Y.besar = 1;
const ysimpan = () => ls.set('ws:ibadah', Y);
const pecah = x => { const [k, n] = x.split(':'); return { k, n: n ? +n : ISI[k].n }; };

async function kongsiTeks(x) {
  if (navigator.share) { try { await navigator.share({ text: x }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(x); toast('Teks disalin'); } catch (e) { window.open('https://wa.me/?text=' + encodeURIComponent(x), '_blank', 'noopener'); }
}
async function salinTeks(x) { try { await navigator.clipboard.writeText(x); toast('Teks disalin'); } catch (e) { const t = document.createElement('textarea'); t.value = x; document.body.append(t); t.select(); try { document.execCommand('copy'); toast('Teks disalin'); } catch (z) { toast('Teks tidak dapat disalin'); } t.remove(); } }
const teksB = d => `${d.isi ? `<p class="ms tz-isi">${esc(d.isi)}</p>` : ''}${d.ar ? `<p class="ar${d.q || d.isi ? ' aq' : ''}" lang="ar" dir="rtl">${esc(d.ar)}</p>` : ''}${d.ru ? `<p class="ru">${esc(d.ru)}</p>` : ''}<p class="ms">${esc(d.ms)}</p>${d.nota ? `<p class="nota">${esc(d.nota)}</p>` : ''}`;
const butangMain = (k, t) => `<button class="bmain" data-y="dengar" data-k="${k}" aria-pressed="false" aria-label="Dengar bacaan">${ik('main')}${ik('henti')}${t || ''}</button>`;
function kad(k, n, umum) {
  const d = cariK(k), u = n || d.n || 1, s = Y.suka.includes(k);
  return `<article class="kad" data-k="${k}"><header><h3>${esc(d.t)}</h3>${u > 1 ? `<b class="ul">${u} kali</b>` : ''}${d.ar ? butangMain(k, 'Dengar') : ''}</header>${teksB(d)}<footer><small>${esc(d.src)}</small>${umum ? '<span class="sah">Doa umum</span>' : ''}${lencana(k)}<span class="act"><button data-y="salin" aria-label="Salin teks">${ik('salin')}</button><button data-y="suka" class="${s ? 'on' : ''}" aria-pressed="${s}" aria-label="Kegemaran">${ik('star')}</button><button data-y="poster" aria-label="Jadikan poster">${ik('img')}</button><button data-y="kongsi" aria-label="Kongsi">${ik('share')}</button></span></footer></article>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-y]'); if (!b) return;
  const k = b.closest('[data-k]').dataset.k, d = cariK(k);
  if (b.dataset.y === 'suka') { const i = Y.suka.indexOf(k); if (i < 0) Y.suka.push(k); else Y.suka.splice(i, 1); ysimpan(); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0); toast(i < 0 ? 'Disimpan dalam kegemaran' : 'Dibuang daripada kegemaran'); }
  else if (b.dataset.y === 'poster') posterDari(d);
  else if (b.dataset.y === 'dengar') { e.preventDefault(); dengar(d, b, k); }
  else (b.dataset.y === 'salin' ? salinTeks : kongsiTeks)([`*${d.t}*`, d.isi, d.ar, d.ru, d.ms, `(${d.src})`].filter(Boolean).join('\n\n'));
});

/* ---------- menu ---------- */
const baris = (v, i, t, r) => `<button data-v="${v}">${ik(i)}<span><b>${t}</b><small>${r}</small></span></button>`;
function wiridKini() { const q = keadaan(now()), k = q && q.kini ? q.kini.k : ''; return k === 'fajr' ? 'subuh' : k === 'maghrib' ? 'maghrib' : 'ringkas'; }
function lukisIbadah() {
  $('ibMenu').innerHTML = baris('baca:wirid', 'bead', 'Wirid selepas solat', 'Langkah demi langkah dengan pembilang') + baris('baca:zikir', 'sun', 'Zikir pagi, petang dan tidur', 'Serta selawat dan istighfar')
    + baris('doa', 'hand', 'Koleksi doa', `${DOA.reduce((a, d) => a + d[2].length, 0)} tajuk dalam ${DOA.length} kategori`) + baris('harian', 'book', 'Hadis dan tazkirah', `${HADIS.filter(x => nampak(x.k)).length} hadis dan ${TAZKIRAH.filter(x => nampak(x.k)).length} tazkirah`) + baris('arbain', 'book', 'Hadis 40 Imam Nawawi', 'Hadis, maksud, huraian, pengajaran dan penghayatan') + (nampak('jenazah') ? baris('jenazah', 'janazah', 'Solat jenazah', 'Bacaan bertukar mengikut jenazah') : '') + baris('panduan', 'book', 'Panduan ibadah', 'Wuduk, solat, jamak, solat sunat dan lain-lain')
    + '<button data-go="tasbih">' + ik('bead') + '<span><b>Tasbih digital</b><small>Pembilang zikir bebas</small></span></button>' + baris('asma', 'star', 'Asmaul Husna', '99 nama Allah dan maksudnya');
  $('ibMenu').querySelector('[data-go]').onclick = () => pergi('tasbih');
  $('ibStatus').textContent = Object.keys(ISI).every(lulus) && SEMAKAN.lulus === 'semua' ? `Kandungan disemak oleh ${SEMAKAN.oleh || 'penyemak yang dilantik'}${SEMAKAN.tarikh ? `, ${SEMAKAN.tarikh}` : ''}.` : Object.keys(ISI).every(lulus) ? 'Kandungan telah disemak oleh penyemak yang dinamakan pada setiap bacaan.' : 'Kandungan bertanda “Perlu semakan” ialah draf. Rujuk ustaz atau ustazah sebelum beramal dengannya.';
}

/* ---------- laluan ---------- */
let V = '';
function bukaIsi(v) { if (!$('p-isi').classList.contains('on')) { history.pushState({ isi: v }, ''); pergi('isi'); } else if (v.split(':')[0] !== V.split(':')[0] || (v.includes(':') !== V.includes(':') && !v.startsWith('harian')) || /^(doa|p)/.test(v)) history.pushState({ isi: v }, ''); else history.replaceState({ isi: v }, ''); lukisIsi(v); }
document.addEventListener('click', e => { const b = e.target.closest('[data-v^="doa"],[data-v^="baca:"],[data-v="jenazah"],[data-v^="jenazah:"],[data-v="panduan"],[data-v^="p:"],[data-v="asma"],[data-v^="harian"],[data-v^="arbain"]'); if (b && b.closest('#ibMenu,#isi')) bukaIsi(b.dataset.v); });
window.addEventListener('popstate', e => { if (!$('p-isi').classList.contains('on')) return; if (e.state && e.state.isi) lukisIsi(e.state.isi); else pergi('ibadah'); });
$('iBack').onclick = () => history.back();
$('iBesar').onclick = () => { const i = (SZ.findIndex(x => x[0] === Y.besar) + 1) % 3; Y.besar = SZ[i][0]; ysimpan(); saiz(); toast('Saiz tulisan: ' + SZ[i][1]); };
const saiz = () => document.documentElement.style.setProperty('--bs', Y.besar);
function lukisIsi(v) {
  V = v; const [a, b] = v.split(':'), o = $('isi'); saiz(); window.scrollTo(0, 0);
  const t = { doa: 'Koleksi doa', baca: b && /zikir|pagi|petang|tidur|selawat/.test(b) ? 'Zikir harian' : 'Wirid selepas solat', asma: 'Asmaul Husna', harian: 'Hadis dan tazkirah', arbain: 'Hadis 40 Imam Nawawi', panduan: 'Panduan ibadah', jenazah: 'Solat jenazah' };
  $('iTajuk').textContent = t[a] || '';
  if (a === 'doa') lukisDoa(o, b);
  else if (a === 'baca') lukisBaca(o, b === 'wirid' ? wiridKini() : b === 'zikir' ? (my(now()).h < 12 ? 'pagi' : my(now()).h < 21 ? 'petang' : 'tidur') : b);
  else if (a === 'asma') lukisAsma(o);
  else if (a === 'arbain') lukisArbain(o, b);
  else if (a === 'harian') { const m = b || 'hadis'; o.innerHTML = `<div class="seg"><button data-v="harian:hadis" class="${m === 'hadis' ? 'on' : ''}">Hadis</button><button data-v="harian:tazkirah" class="${m === 'hadis' ? '' : 'on'}">Tazkirah</button></div>` + (m === 'hadis' ? HADIS : TAZKIRAH).filter(x => nampak(x.k)).map(x => kad(x.k)).join(''); }
  else if (a === 'panduan') o.innerHTML = `<div class="menu">${PANDUAN.filter(p => nampak('p-' + p[0])).map(p => baris('p:' + p[0], 'book', p[1], p[2])).join('')}${baris('jenazah', 'janazah', 'Solat jenazah', 'Bacaan bertukar mengikut jenazah')}</div>`;
  else if (a === 'p') { const p = PANDUAN.find(x => x[0] === b); $('iTajuk').textContent = p[1]; o.innerHTML = `<p class="sub">${lencana('p-' + p[0])}</p>` + p[3].map(([h, l]) => `<h2>${esc(h)}</h2>` + senaraiP(l, /^(Cara|Rukun|Tiga belas)/.test(h) ? 'ol' : 'ul')).join('') + (b === 'urus' ? '<button class="btn wide" data-v="jenazah">Buka panduan solat jenazah</button>' : '') + `<p class="src">Rujukan: ${esc(p[4])}. Disusun mengikut Mazhab Syafi‘i.</p>`; }
  else if (a === 'jenazah') lukisJ(o, b);
}
function senaraiP(l, g) { let h = '', buka_ = false; for (const x of l) { if (typeof x === 'string') { if (!buka_) { h += `<${g} class="pl">`; buka_ = true; } h += `<li>${esc(x)}</li>`; } else { if (buka_) { h += `</${g}>`; buka_ = false; } if (nampak(x.i)) h += kad(x.i); } } return h + (buka_ ? `</${g}>` : ''); }

/* ---------- doa ---------- */
function lukisDoa(o, b) {
  if (b === undefined) {
    o.innerHTML = `<input type="search" id="dCari" placeholder="Cari doa, cth. ilmu, hujan" aria-label="Cari doa"><div id="dH"></div><div id="dK" class="qlist"><button data-v="doa:suka"><i class="no">${ik('star')}</i><span><b>Kegemaran</b><small>${Y.suka.length} bacaan</small></span></button>${DOA.map((d, i) => `<button data-v="doa:${i}"><i class="no">${d[2].length}</i><span><b>${esc(d[0])}</b><small>${esc(d[2].slice(0, 2).map(r => r[0]).join(', '))}</small></span></button>`).join('')}</div>`;
    const semua = [...new Set(DOA.flatMap(d => d[1]))].filter(nampak);
    $('dCari').oninput = e => { const c = e.target.value.trim().toLowerCase(); $('dK').hidden = !!c; $('dH').innerHTML = !c ? '' : semua.filter(k => `${ISI[k].t} ${ISI[k].ms} ${ISI[k].ru} ${DOA.filter(d => d[1].includes(k)).map(d => d[0] + d[2].filter(r => r[1] === k).map(r => r[0]))}`.toLowerCase().includes(c)).map(k => kad(k)).join('') || '<p class="note">Tiada doa sepadan. Cuba perkataan lain.</p>'; };
    return;
  }
  if (b !== 'suka') {
    $('iTajuk').textContent = DOA[b][0]; let n = 0;
    o.innerHTML = DOA[b][2].filter(r => r[1][0] === '@' || (ISI[r[1]] && nampak(r[1]))).map(r => r[1][0] === '@' ? `<button class="dr" data-v="${r[1].slice(1)}"><i class="no">${++n}</i><b>${esc(r[0])}</b><small>Buka</small></button>` : `<details class="dr"><summary><i class="no">${++n}</i><b>${esc(r[0])}</b>${r[2] ? '<small>Doa umum</small>' : ''}${butangMain(r[1])}</summary>${r[2] ? '<p class="nota">Tiada lafaz khusus daripada hadis bagi keadaan ini. Bacaan di bawah ialah doa umum yang sesuai diamalkan.</p>' : ''}${kad(r[1], 0, r[2])}</details>`).join('') || '<p class="note">Kandungan sedang disemak dan belum diterbitkan.</p>'; return;
  }
  const l = (b === 'suka' ? Y.suka.filter(k => cariK(k)) : DOA[b][1]).filter(nampak); $('iTajuk').textContent = b === 'suka' ? 'Kegemaran' : DOA[b][0];
  o.innerHTML = l.map(k => kad(k)).join('') || '<p class="note">Belum ada kegemaran. Tekan ikon bintang pada mana-mana doa atau zikir.</p>';
}

/* ---------- bacaan berpandu ---------- */
let G = null;
function lukisBaca(o, m) {
  const kum = ['ringkas', 'maghrib', 'subuh'].includes(m) ? ['ringkas', 'maghrib', 'subuh'] : ['pagi', 'petang', 'tidur', 'selawat'], nm = { ringkas: 'Zohor, Asar, Isyak', maghrib: 'Maghrib', subuh: 'Subuh', pagi: 'Pagi', petang: 'Petang', tidur: 'Tidur', selawat: 'Selawat' };
  if (!G || G.m !== m) G = { m, i: 0, n: 0, penuh: false };
  const l = TERTIB[m][1].map(pecah).filter(x => nampak(x.k));
  const kepala = `<div class="seg">${kum.map(x => `<button data-v="baca:${x}" class="${x === m ? 'on' : ''}">${nm[x]}</button>`).join('')}</div>`;
  const kaki = kum[0] === 'ringkas' ? '<p class="src">Susunan merujuk buku “Zikir dan Wirid Selepas Solat”, Jabatan Mufti Negeri Pahang.</p>' : '';
  if (!l.length) { o.innerHTML = kepala + '<p class="note">Bacaan ini sedang disemak dan belum diterbitkan.</p>'; return; }
  if (G.penuh) { o.innerHTML = kepala + `<button class="btn wide ghost" id="gMod">Baca langkah demi langkah</button>` + l.map(x => kad(x.k, x.n)).join('') + kaki; }
  else if (G.i >= l.length && l.length) { o.innerHTML = kepala + `<div class="tamat"><h2>Selesai</h2><p>Semoga Allah menerima amalan anda.</p><button class="btn" id="gUlang">Mula semula</button></div>` + kaki; $('gUlang').onclick = () => { G.i = G.n = 0; lukisBaca(o, m); }; return; }
  else {
    const x = l[G.i], d = ISI[x.k];
    o.innerHTML = kepala + `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${l.length}" aria-valuenow="${G.i}"><i style="width:${G.i / l.length * 100}%"></i></div><div class="gl"><span>Bacaan ${G.i + 1} daripada ${l.length}</span><button id="gMod">Lihat semua</button></div><section class="guru"><h2>${esc(d.t)}</h2>${teksB(d)}<p class="src">${esc(d.src)} ${lencana(x.k)}</p></section>${kaki}<div class="gbar"><button id="gP" aria-label="Bacaan sebelum"${G.i ? '' : ' disabled'}>${ik('back')}</button><button id="gK" class="btn gold"><b id="gN">${G.n}</b> / ${x.n}<small>${x.n > 1 ? 'Tekan setiap kali membaca' : 'Tekan selepas membaca'}</small></button><button id="gS" class="pusing" aria-label="Langkau ke bacaan berikut">${ik('back')}</button></div>`;
    const lari = n => { G.i += n; G.n = 0; lukisBaca(o, m); window.scrollTo(0, 0); };
    $('gP').onclick = () => lari(-1); $('gS').onclick = () => lari(1);
    $('gK').onclick = () => { if (G.n >= x.n) return; G.n++; $('gN').textContent = G.n; const siap = G.n === x.n; if (navigator.vibrate) navigator.vibrate(siap ? 120 : 20); if (siap) { const g = G, i = G.i; setTimeout(() => { if (G === g && G.i === i && V.startsWith('baca') && $('p-isi').classList.contains('on')) lari(1); }, 350); } };
  }
  $('gMod').onclick = () => { G.penuh = !G.penuh; lukisBaca(o, m); window.scrollTo(0, 0); };
}

/* ---------- Asmaul Husna ---------- */
function lukisAsma(o) {
  o.innerHTML = `<p class="sub">${lencana('asma')}</p><div id="asmaP" class="card asmaP"></div><input type="search" id="aCari" placeholder="Cari nama atau maksud" aria-label="Cari nama atau maksud"><ol class="asma" id="aL"></ol><p class="src">Surah Al-A‘raf, 7:180. Senarai mengikut susunan yang masyhur berdasarkan riwayat at-Tirmizi no. 3507.</p>`;
  const f = () => { const c = cariTeks($('aCari').value); $('aL').innerHTML = ASMA.map((a, i) => cariTeks(a[1] + a[2]).includes(c) ? `<li><i class="no">${i + 1}</i><b class="ar" lang="ar" dir="rtl">${a[0]}</b><span><b>${esc(a[1])}</b><small>${esc(a[2])}</small></span></li>` : '').join('') || '<li>Tiada nama sepadan.</li>'; };
  $('aCari').oninput = f; f(); if (typeof lukisLagu === 'function') muatLagu().then(lukisLagu);
}

/* ---------- solat jenazah ---------- */
function jBacaan(j, ghaib, imam) {
  const P = j === 'P' || j === 'KP', K = j[0] === 'K', h = P ? { u: 'هَا', i: 'هَا' } : { u: 'هُ', i: 'هِ' }, r = (a, b) => P ? b : a;
  const s = ghaib
    ? { L: ['الْمَيِّتِ الْغَائِبِ', 'lal-mayyitil-ghā’ibi', 'jenazah lelaki yang ghaib'], P: ['الْمَيِّتَةِ الْغَائِبَةِ', 'lal-mayyitatil-ghā’ibati', 'jenazah perempuan yang ghaib'], KL: ['الطِّفْلِ الْغَائِبِ', 'lat-tiflil-ghā’ibi', 'jenazah kanak-kanak lelaki yang ghaib'], KP: ['الطِّفْلَةِ الْغَائِبَةِ', 'lat-tiflatil-ghā’ibati', 'jenazah kanak-kanak perempuan yang ghaib'] }[j]
    : { L: ['هَذَا الْمَيِّتِ', 'lā hāzal-mayyiti', 'jenazah lelaki ini'], P: ['هَذِهِ الْمَيِّتَةِ', 'lā hāzihil-mayyitati', 'jenazah perempuan ini'], KL: ['هَذَا الطِّفْلِ', 'lā hāzat-tifli', 'jenazah kanak-kanak lelaki ini'], KP: ['هَذِهِ الطِّفْلَةِ', 'lā hāzihit-tiflati', 'jenazah kanak-kanak perempuan ini'] }[j];
  const niat = { ar: `أُصَلِّي عَلَى ${s[0]} أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ كِفَايَةٍ ${imam ? 'إِمَامًا' : 'مَأْمُومًا'} لِلَّهِ تَعَالَى`, ru: `Usallī ‘a${s[1]} arba‘a takbīrātin fardha kifāyatin ${imam ? 'imāman' : 'ma’mūman'} lillāhi ta‘ālā.`, ms: `Sahaja aku solat ke atas ${s[2]} empat takbir fardu kifayah, menjadi ${imam ? 'imam' : 'makmum'}, kerana Allah Taala.` };
  const doa3 = K ? {
    ar: P ? 'اللَّهُمَّ اجْعَلْهَا فَرَطًا وَذُخْرًا لِوَالِدَيْهَا، وَشَفِيعَةً مُجَابَةً، اللَّهُمَّ ثَقِّلْ بِهَا مَوَازِينَهُمَا، وَأَعْظِمْ بِهَا أُجُورَهُمَا' : 'اللَّهُمَّ اجْعَلْهُ فَرَطًا وَذُخْرًا لِوَالِدَيْهِ، وَشَفِيعًا مُجَابًا، اللَّهُمَّ ثَقِّلْ بِهِ مَوَازِينَهُمَا، وَأَعْظِمْ بِهِ أُجُورَهُمَا',
    ru: P ? 'Allāhummaj‘alhā faratan wa zukhran liwālidaihā, wa syafī‘atan mujābah. Allāhumma thaqqil bihā mawāzīnahumā, wa a‘zim bihā ujūrahumā.' : 'Allāhummaj‘alhu faratan wa zukhran liwālidaih, wa syafī‘an mujābā. Allāhumma thaqqil bihī mawāzīnahumā, wa a‘zim bihī ujūrahumā.',
    ms: 'Ya Allah, jadikanlah dia pendahulu dan simpanan pahala bagi ibu bapanya, serta pemberi syafaat yang diperkenankan. Ya Allah, beratkanlah timbangan ibu bapanya dengannya dan besarkanlah ganjaran mereka.', src: 'Hisnul Muslim, doa solat jenazah kanak-kanak'
  } : {
    ar: `اللَّهُمَّ اغْفِرْ لَ${h.u} وَارْحَمْ${h.u}، وَعَافِ${h.i}، وَاعْفُ عَنْ${h.u}، وَأَكْرِمْ نُزُلَ${h.u}، وَوَسِّعْ مُدْخَلَ${h.u}، وَاغْسِلْ${h.u} بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّ${h.i} مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ، وَأَبْدِلْ${h.u} دَارًا خَيْرًا مِنْ دَارِ${h.i}، وَأَهْلًا خَيْرًا مِنْ أَهْلِ${h.i}، وَزَوْجًا خَيْرًا مِنْ زَوْجِ${h.i}، وَأَدْخِلْ${h.u} الْجَنَّةَ، وَأَعِذْ${h.u} مِنْ عَذَابِ الْقَبْرِ وَعَذَابِ النَّارِ`,
    ru: r('Allāhummaghfir lahu warhamhu, wa ‘āfihi wa‘fu ‘anhu, wa akrim nuzulahu, wa wassi‘ mudkhalahu, waghsilhu bil-mā’i wath-thalji wal-barad, wa naqqihi minal-khatāyā kamā naqqaitath-thaubal-abyadha minad-danas, wa abdilhu dāran khairam min dārih, wa ahlan khairam min ahlih, wa zaujan khairam min zaujih, wa adkhilhul-jannah, wa a‘izhu min ‘azābil-qabri wa ‘azābin-nār.', 'Allāhummaghfir lahā warhamhā, wa ‘āfihā wa‘fu ‘anhā, wa akrim nuzulahā, wa wassi‘ mudkhalahā, waghsilhā bil-mā’i wath-thalji wal-barad, wa naqqihā minal-khatāyā kamā naqqaitath-thaubal-abyadha minad-danas, wa abdilhā dāran khairam min dārihā, wa ahlan khairam min ahlihā, wa zaujan khairam min zaujihā, wa adkhilhal-jannah, wa a‘izhā min ‘azābil-qabri wa ‘azābin-nār.'),
    ms: 'Ya Allah, ampunilah dia, rahmatilah dia, sejahterakanlah dia dan maafkanlah dia. Muliakanlah tempatnya, luaskanlah kuburnya, dan bersihkanlah dia dengan air, salji dan air batu. Sucikanlah dia daripada kesalahan sebagaimana Engkau menyucikan kain putih daripada kotoran. Gantikanlah untuknya rumah, keluarga dan pasangan yang lebih baik. Masukkanlah dia ke dalam syurga dan lindungilah dia daripada azab kubur dan azab neraka.', src: 'Muslim no. 963',
    nota: `Jika tidak hafal, memadai dengan bacaan ringkas: ${r('Allāhummaghfir lahu warhamhu wa ‘āfihi wa‘fu ‘anhu', 'Allāhummaghfir lahā warhamhā wa ‘āfihā wa‘fu ‘anhā')}.`
  };
  const doa4 = { ar: `اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَ${h.u}، وَلَا تَفْتِنَّا بَعْدَ${h.u}، وَاغْفِرْ لَنَا وَلَ${h.u}`, ru: r('Allāhumma lā tahrimnā ajrahu, wa lā taftinnā ba‘dahu, waghfir lanā wa lahu.', 'Allāhumma lā tahrimnā ajrahā, wa lā taftinnā ba‘dahā, waghfir lanā wa lahā.'), ms: 'Ya Allah, jangan Engkau halang kami daripada pahalanya, jangan Engkau uji kami sepeninggalannya, dan ampunilah kami serta dia.', src: 'Berdasarkan Abu Dawud no. 3201' };
  for (const [x, k] of [[niat, `jz-${j}-niat-${ghaib ? 1 : 0}${imam ? 1 : 0}`], [doa3, `jz-${j}-takbir3`], [doa4, `jz-${j}-takbir4`]]) if (AW.jz[k]) for (const f of ['ar', 'ru', 'ms']) if (AW.jz[k][f]) x[f] = AW.jz[k][f];
  const pos = ghaib ? 'Jenazah tiada di hadapan. Berdiri menghadap kiblat seperti solat biasa.' : P ? 'Imam berdiri setentang dengan pinggang jenazah perempuan.' : 'Imam berdiri setentang dengan kepala jenazah lelaki.';
  return [
    { t: 'Persediaan', p: ['Berwuduk, menutup aurat dan menghadap kiblat.', pos, 'Solat dilakukan berdiri, tanpa rukuk dan sujud.'], g: !ghaib, src: 'al-Bukhari no. 1332; Abu Dawud no. 3194' },
    { t: 'Takbir pertama', p: ['Niat bersama takbiratul ihram: Allāhu akbar.'], b: [niat], l: 'Kemudian baca Al-Fatihah.', k: 'fatihah' },
    { t: 'Takbir kedua', p: ['Ucap Allāhu akbar, kemudian baca selawat.'], k: 'selawat' },
    { t: 'Takbir ketiga', p: ['Ucap Allāhu akbar, kemudian baca doa untuk jenazah.'], b: [doa3] },
    { t: 'Takbir keempat', p: ['Ucap Allāhu akbar, kemudian baca doa ini.'], b: [doa4] },
    { t: 'Salam', p: ['Beri salam ke kanan, kemudian ke kiri.', 'Selepas solat, ikut doa yang dibaca oleh imam.'], b: [{ ar: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ', ru: 'As-salāmu ‘alaikum wa rahmatullāh.', ms: 'Salam sejahtera ke atas kamu dan rahmat Allah.' }] }
  ];
}
const jPetak = f => `<svg class="jz" viewBox="0 0 320 170" role="img" aria-label="Kedudukan imam setentang dengan ${f ? 'pinggang' : 'kepala'} jenazah"><text x="160" y="16">Arah kiblat ↑</text><rect x="60" y="34" width="200" height="34" rx="17" class="j1"/><circle cx="243" cy="51" r="13" class="j2"/><path d="M${f ? 160 : 243} 74V92" class="j4"/><circle cx="${f ? 160 : 243}" cy="106" r="11" class="j3"/><text x="${f ? 184 : 224}" y="111" style="text-anchor:${f ? 'start' : 'end'}">Imam</text>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${70 + i * 30}" cy="140" r="8" class="j5"/>`).join('')}<text x="160" y="166">Makmum</text></svg>`;
function langkahJ(x, f) { return `<section class="guru"><h2>${x.t}</h2><ul class="pl">${x.p.map(y => `<li>${y}</li>`).join('')}</ul>${x.g ? jPetak(f) : ''}${(x.b || []).map(b => teksB(b) + (b.src ? `<p class="src">${b.src}</p>` : '')).join('')}${x.l ? `<p class="pilih">${x.l}</p>` : ''}${x.k ? teksB(ISI[x.k]) + `<p class="src">${esc(ISI[x.k].src)}</p>` : ''}${x.src ? `<p class="src">${x.src}</p>` : ''}</section>`; }
function lukisJ(o, b) {
  const L = jBacaan(Y.j, Y.g, Y.im), f = Y.j === 'P' || Y.j === 'KP', n = b === undefined ? -1 : Math.min(L.length - 1, +b);
  if (n >= 0) {
    $('iTajuk').textContent = { L: 'Jenazah lelaki', P: 'Jenazah perempuan', KL: 'Kanak-kanak lelaki', KP: 'Kanak-kanak perempuan' }[Y.j] + (Y.g ? ' (ghaib)' : '');
    o.innerHTML = `<div class="bar"><i style="width:${(n + 1) / L.length * 100}%"></i></div><div class="besar">${langkahJ(L[n], f)}</div>${lencana('jenazah')}<div class="gbar"><button class="btn ghost" ${n ? `data-v="jenazah:${n - 1}"` : 'disabled'}>Sebelum</button><button class="btn gold" ${n < L.length - 1 ? `data-v="jenazah:${n + 1}"` : 'id="jTamat"'}>${n < L.length - 1 ? 'Seterusnya' : 'Selesai'}</button></div>`;
    if ($('jTamat')) $('jTamat').onclick = () => history.back(); return;
  }
  const seg = (id, a, v) => `<div class="seg" data-j="${id}">${a.map(([k, t]) => `<button data-x="${k}" class="${String(v) === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  o.innerHTML = `<p class="sub">${lencana('jenazah')}</p><h2>Siapa jenazah?</h2><div class="dua" data-j="j">${[['L', 'Lelaki'], ['P', 'Perempuan'], ['KL', 'Kanak-kanak lelaki'], ['KP', 'Kanak-kanak perempuan']].map(([k, t]) => `<button data-x="${k}" class="${Y.j === k ? 'on' : ''}" aria-pressed="${Y.j === k}">${t}</button>`).join('')}</div>${seg('g', [['0', 'Jenazah di hadapan'], ['1', 'Solat ghaib']], Y.g)}${seg('im', [['0', 'Saya makmum'], ['1', 'Saya imam']], Y.im)}<button class="btn wide" data-v="jenazah:0">Mula langkah demi langkah</button><h2>Rukun solat jenazah</h2><ol class="pl">${['Niat.', 'Berdiri bagi yang mampu.', 'Empat kali takbir.', 'Membaca Al-Fatihah.', 'Selawat ke atas Nabi.', 'Doa untuk jenazah.', 'Salam.'].map(x => `<li>${x}</li>`).join('')}</ol><h2>Syarat</h2><ul class="pl"><li>Syarat sah solat biasa: suci, menutup aurat dan menghadap kiblat.</li><li>Jenazah seorang Muslim yang telah dimandikan.</li><li>Jenazah berada di hadapan orang yang solat, kecuali solat ghaib.</li></ul><h2>Semua bacaan</h2>${L.map(x => langkahJ(x, f)).join('')}<p class="src">Susunan langkah merujuk Panduan Ringkas Solat Jenazah, Hospital Tengku Ampuan Rahimah Klang.</p>`;
  o.querySelectorAll('[data-j] button').forEach(z => z.onclick = () => { const k = z.parentElement.dataset.j; Y[k] = k === 'j' ? z.dataset.x : +z.dataset.x; ysimpan(); const y = scrollY; lukisJ(o); window.scrollTo(0, y); });
}

/* ---------- doa, hadis dan tazkirah hari ini ---------- */
let dh = '', hm = 'doa';
function pilihHari(m) { const l = (m === 'doa' ? DOA_HARI : (m === 'hadis' ? HADIS : TAZKIRAH).map(x => x.k)).filter(k => cariK(k) && nampak(k)); return l.length ? l[Math.floor((now() + 28800) / 86400) % l.length] : null; }
function lukisDoaHari() {
  const k = pilihHari(hm), t = hm + k; if (t === dh) return; dh = t;
  $('doaHari').innerHTML = `<h2>${{ doa: 'Doa', hadis: 'Hadis', tazkirah: 'Tazkirah' }[hm]} hari ini</h2><div class="seg" id="hSeg">${[['doa', 'Doa'], ['hadis', 'Hadis'], ['tazkirah', 'Tazkirah']].map(([a, b]) => `<button data-h="${a}" class="${a === hm ? 'on' : ''}">${b}</button>`).join('')}</div>${k ? kad(k) : '<p class="note">Belum ada kandungan yang diterbitkan.</p>'}`;
  $('hSeg').onclick = e => { if (e.target.dataset.h) { hm = e.target.dataset.h; lukisDoaHari(); } };
}
document.addEventListener('laman', e => { if (e.detail === 'ibadah') lukisIbadah(); if (e.detail === 'utama') { dh = ''; lukisDoaHari(); } });
document.addEventListener('kandungan', () => { dh = ''; lukisDoaHari(); if ($('p-ibadah').classList.contains('on')) lukisIbadah(); });
saiz(); lukisDoaHari(); setInterval(lukisDoaHari, 60000);
