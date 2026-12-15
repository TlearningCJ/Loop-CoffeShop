/* Navigasi, keranjang, pesanan, dan poin. Semua data tersimpan di browser pengunjung (localStorage). */
(() => {
  const { PRODUK, GERAI, gambar, rp } = LOOP;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const KUNCI = 'loop-coffee-v1';
  const awal = () => ({ item: [], pesanan: [], poin: 0, total: 0, riwayat: [], voucher: 0, gerai: 'kampus', cara: 'ambil', acara: [] });
  let d = awal();
  try { d = { ...d, ...JSON.parse(localStorage.getItem(KUNCI)) }; } catch {}
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch {} segarkan(); };
  const produk = id => PRODUK.find(p => p.id === id);
  const minum = p => p.kat === 'kopi' || p.kat === 'nonkopi';
  const LEVEL = [{ n: 'Teman', m: 0, k: 1 }, { n: 'Akrab', m: 500, k: 1.25 }, { n: 'Keluarga', m: 1500, k: 1.5 }];
  const level = () => LEVEL.filter(l => d.total >= l.m).pop();

  /* navigasi */
  const nav = $('.nav'), buka = $('.buka-nav');
  buka?.addEventListener('click', () => buka.setAttribute('aria-expanded', nav.classList.toggle('buka')));
  document.addEventListener('click', e => { const x = $('.nav details[open]'); if (x && !x.contains(e.target)) x.open = false; });
  document.addEventListener('keydown', e => { const x = $('.nav details[open]'); if (e.key === 'Escape' && x) { x.open = false; $('summary', x).focus(); } });

  let tk;
  const kabar = t => { const k = $('#kabar'); k.textContent = t; k.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => k.classList.remove('ada'), 2600); };

  /* dialog pilihan produk */
  const opsi = $('#opsi'), laci = $('#laci');
  const radio = (nama, judul, isi) => `<fieldset><legend>${judul}</legend><div class="radio">${isi.map((o, i) => `<label><input type="radio" name="${nama}" value="${o}" ${i ? '' : 'checked'}><span>${o}</span></label>`).join('')}</div></fieldset>`;
  function bukaOpsi(id) {
    const p = produk(id);
    opsi.innerHTML = `<form class="opsi-isi" method="dialog"><div class="opsi-g">${gambar(p)}</div><div class="opsi-f">
      <div><h2 id="opsi-j" style="font-size:2rem">${p.nama}</h2><p style="margin-top:8px">${p.ket}</p></div>
      ${minum(p) ? radio('ukuran', 'Ukuran', ['Reguler', 'Besar']) + radio('gula', 'Gula', ['Normal', 'Sedikit', 'Tanpa gula']) + '<label class="cek"><input type="checkbox" name="cup">Pakai gelas sendiri atau Loop Cup (+10 poin)</label>' : ''}
      <div class="aksi" style="margin:0"><button class="btn" value="ok"></button><button class="btn2" value="batal" formnovalidate>Batal</button></div></div></form>`;
    const f = $('form', opsi), hrg = () => p.harga + (f.ukuran?.value === 'Besar' ? 5000 : 0);
    const label = () => $('.btn', f).textContent = `Tambah, ${rp(hrg())}`;
    label(); f.addEventListener('change', label);
    f.addEventListener('submit', e => {
      if (e.submitter?.value !== 'ok') return;
      const cup = !!f.cup?.checked, ket = minum(p) ? [f.ukuran.value, `gula ${f.gula.value.toLowerCase()}`.replace('gula tanpa gula', 'tanpa gula'), cup && 'gelas sendiri'].filter(Boolean).join(', ') : '';
      const sama = d.item.find(i => i.id === id && i.ket === ket);
      sama ? sama.n++ : d.item.push({ id, ket, cup, h: hrg(), n: 1 });
      simpan(); kabar(`${p.nama} masuk keranjang`);
    });
    opsi.showModal();
  }
  for (const x of [opsi, laci]) x?.addEventListener('click', e => { if (e.target === x) x.close(); });

  /* keranjang */
  const hitung = () => {
    const sub = d.item.reduce((a, i) => a + i.h * i.n, 0), pot = Math.min(d.voucher, sub), antar = d.cara === 'antar' && sub ? 10000 : 0;
    const poin = Math.floor((sub - pot) / 1000 * level().k) + d.item.reduce((a, i) => a + (i.cup ? 10 * i.n : 0), 0);
    return { sub, pot, antar, tot: sub - pot + antar, poin };
  };
  let lihat = null;
  function isiLaci() {
    if (!laci) return;
    const h = hitung(), ps = lihat && d.pesanan.find(p => p.no === lihat);
    const kep = j => `<div class="laci-k"><h2 id="laci-j" style="font-size:1.7rem">${j}</h2><button class="btn2" data-tutup>Tutup</button></div>`;
    if (ps) {
      const s = tahap(ps), T = ['Pesanan diterima', 'Sedang dibuat barista', ps.cara === 'antar' ? 'Siap diantar' : 'Siap diambil'];
      laci.innerHTML = `<div class="laci">${kep('Pesanan ' + ps.no)}<div class="laci-i" aria-live="polite"><p>${GERAI.find(g => g.id === ps.gerai).nama}, total ${rp(ps.tot)}. Kamu mendapat ${ps.poin} poin.</p><ol class="status">${T.map((t, i) => `<li class="${i <= s ? 'ok' : ''}">${t}</li>`).join('')}</ol><p class="catatan">Ini simulasi untuk tugas kuliah. Tidak ada pembayaran atau kopi sungguhan, dan statusnya sengaja dipercepat.</p></div><div class="laci-b"><a class="btn" href="member.html">Lihat poin</a></div></div>`;
      return;
    }
    if (!d.item.length) {
      laci.innerHTML = `<div class="laci">${kep('Keranjang')}<div class="laci-i"><p>Keranjangmu masih kosong. Mulai dari Kopi Susu Loop kalau bingung.</p><div class="aksi"><a class="btn" href="menu.html">Pilih menu</a></div>${d.pesanan.length ? `<h3 style="margin:32px 0 8px">Pesanan terakhir</h3>${d.pesanan.slice(0, 3).map(p => `<button class="btn2" data-lihat="${p.no}">${p.no}, ${rp(p.tot)}</button><br>`).join('')}` : ''}</div><div></div></div>`;
      return;
    }
    laci.innerHTML = `<div class="laci">${kep('Keranjang')}<ul class="laci-i">${d.item.map((i, n) => `<li class="item">${gambar(produk(i.id))}<div><b>${produk(i.id).nama}</b><small>${i.ket}</small><span>${rp(i.h * i.n)}</span></div><div class="jml"><button data-ubah="${n},-1" aria-label="Kurangi ${produk(i.id).nama}">−</button><span>${i.n}</span><button data-ubah="${n},1" aria-label="Tambah ${produk(i.id).nama}">+</button></div></li>`).join('')}</ul>
      <div class="laci-b"><label><span class="samar">Gerai</span><select data-gerai>${GERAI.map(g => `<option value="${g.id}" ${g.id === d.gerai ? 'selected' : ''}>${g.nama}</option>`).join('')}</select></label>
      <fieldset><legend class="samar">Cara menerima</legend><div class="radio">${[['ambil', 'Ambil sendiri'], ['antar', 'Diantar']].map(([v, t]) => `<label><input type="radio" name="cara" value="${v}" ${d.cara === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
      <dl><dt>Subtotal</dt><dd>${rp(h.sub)}</dd>${h.pot ? `<dt>Potongan poin</dt><dd>${rp(-h.pot)}</dd>` : ''}${h.antar ? `<dt>Ongkos antar</dt><dd>${rp(h.antar)}</dd>` : ''}<dt>Poin didapat</dt><dd>${h.poin}</dd><dt class="tot">Total</dt><dd class="tot">${rp(h.tot)}</dd></dl>
      <button class="btn" data-pesan>Buat pesanan</button></div></div>`;
  }
  const tahap = p => { const s = (Date.now() - p.t) / 1000; return s < 12 ? 0 : s < 35 ? 1 : 2; };
  laci?.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('tutup' in b.dataset) laci.close();
    if (b.dataset.ubah) { const [i, n] = b.dataset.ubah.split(',').map(Number); d.item[i].n += n; if (d.item[i].n < 1) d.item.splice(i, 1); const s = `[data-ubah="${b.dataset.ubah}"]`; simpan(); ($(s, laci) || $('[data-tutup]', laci)).focus(); }
    if (b.dataset.lihat) { lihat = b.dataset.lihat; isiLaci(); $('[data-tutup]', laci).focus(); }
    if ('pesan' in b.dataset) {
      const h = hitung(), no = 'L' + String(Date.now()).slice(-4);
      d.pesanan.unshift({ no, t: Date.now(), gerai: d.gerai, cara: d.cara, tot: h.tot, poin: h.poin, isi: d.item.map(i => `${i.n} ${produk(i.id).nama}`) });
      d.pesanan.length = Math.min(d.pesanan.length, 20);
      d.poin += h.poin; d.total += h.poin; d.voucher = 0; d.item = [];
      d.riwayat.unshift({ t: Date.now(), k: `Pesanan ${no}`, n: h.poin });
      lihat = no; simpan(); $('[data-tutup]', laci).focus();
    }
  });
  laci?.addEventListener('change', e => { if ('gerai' in e.target.dataset) { d.gerai = e.target.value; simpan(); } if (e.target.name === 'cara') { d.cara = e.target.value; simpan(); $(`[name=cara][value=${d.cara}]`, laci).focus(); } });
  laci?.addEventListener('close', () => { lihat = null; isiLaci(); });

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tambah],[data-keranjang],[data-acara],[data-pilih-gerai],[data-tukar],[data-reset]'); if (!t) return;
    if (t.dataset.tambah) bukaOpsi(t.dataset.tambah);
    if ('keranjang' in t.dataset) { isiLaci(); laci.showModal(); }
    if (t.dataset.acara) { const a = t.dataset.acara, i = d.acara.indexOf(a); i < 0 ? d.acara.push(a) : d.acara.splice(i, 1); simpan(); kabar(i < 0 ? `Kamu ikut ${a}` : `Batal ikut ${a}`); }
    if (t.dataset.pilihGerai) { d.gerai = t.dataset.pilihGerai; simpan(); kabar('Gerai dipilih untuk pesananmu'); }
    if (t.dataset.tukar) { const [p, v] = t.dataset.tukar.split(',').map(Number); if (d.poin >= p && !d.voucher) { d.poin -= p; d.voucher = v; d.riwayat.unshift({ t: Date.now(), k: `Tukar potongan ${rp(v)}`, n: -p }); simpan(); kabar('Potongan dipakai otomatis di pesanan berikutnya'); } }
    if ('reset' in t.dataset) { d = awal(); simpan(); kabar('Data demo dikosongkan'); }
  });

  /* tampilan yang ikut berubah */
  function segarkan() {
    const n = d.item.reduce((a, i) => a + i.n, 0);
    $$('[data-jumlah]').forEach(x => x.textContent = n);
    if (laci) isiLaci();
    $$('[data-acara]').forEach(b => { const y = d.acara.includes(b.dataset.acara); b.setAttribute('aria-pressed', y); b.textContent = y ? 'Sudah ikut' : 'Ikut'; });
    $$('[data-pilih-gerai]').forEach(b => { const y = b.dataset.pilihGerai === d.gerai; b.setAttribute('aria-pressed', y); b.textContent = y ? 'Gerai pilihanmu' : 'Pilih gerai ini'; });
    if ($('#member')) {
      const l = level(), nx = LEVEL[LEVEL.indexOf(l) + 1];
      $('#m-poin').textContent = d.poin.toLocaleString('id-ID'); $('#m-level').textContent = l.n;
      $('#m-ket').textContent = nx ? `${nx.m - d.total} poin lagi menuju ${nx.n}` : 'Kamu sudah di level tertinggi';
      $('#m-meter').style.setProperty('--v', nx ? (d.total - l.m) / (nx.m - l.m) : 1);
      $$('[data-tukar]').forEach(b => b.disabled = !!d.voucher || d.poin < +b.dataset.tukar.split(',')[0]);
      $('#m-voucher').textContent = d.voucher ? `Potongan ${rp(d.voucher)} siap dipakai di pesanan berikutnya.` : 'Potongan yang ditukar langsung berlaku di pesanan berikutnya.';
      $('#m-riwayat').innerHTML = d.riwayat.slice(0, 8).map(r => `<li><span>${r.k}</span><b class="harga">${r.n > 0 ? '+' : '−'}${Math.abs(r.n)}</b></li>`).join('') || '<li>Belum ada riwayat. Buat satu pesanan untuk melihat poin pertamamu.</li>';
    }
    papan();
  }
  /* papan pesanan di halaman operasi: pesanan pengunjung + contoh */
  const contoh = [['L2041', '2 Kopi Susu Loop', 0], ['L2040', '1 Seduh V60, 1 Croissant Mentega', 1], ['L2039', '1 Matcha Susu', 1], ['L2038', '3 Americano', 2]];
  function papan() {
    const p = $('#papan'); if (!p) return;
    const k = [[], [], []];
    d.pesanan.slice(0, 5).forEach(x => k[tahap(x)].push([x.no, x.isi.join(', '), 1]));
    contoh.forEach(x => k[x[2]].push([x[0], x[1], 0]));
    $$('ul', p).forEach((u, i) => u.innerHTML = k[i].map(x => `<li><b>${x[0]}</b>${x[1]}${x[2] ? ' (pesananmu)' : ''}</li>`).join('') || '<li>Kosong</li>');
  }
  let lalu = '';
  setInterval(() => { const s = d.pesanan.slice(0, 5).map(tahap).join(); if (s !== lalu) { lalu = s; papan(); if (lihat) isiLaci(); } }, 1000);

  /* saring menu */
  $$('[data-saring]').forEach(b => b.addEventListener('click', () => {
    $$('[data-saring]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('[data-kat]').forEach(x => x.hidden = b.dataset.saring !== 'semua' && x.dataset.kat !== b.dataset.saring);
  }));
  /* pemilih jam */
  const jam = $('.jam');
  if (jam) {
    const tab = $$('[role=tab]', jam), pilih = (i, f) => { tab.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; }); $$('[role=tabpanel]', jam).forEach((x, n) => x.hidden = n !== i); if (f) tab[i].focus(); };
    tab.forEach((t, i) => { t.onclick = () => pilih(i); t.onkeydown = e => { const g = { ArrowRight: 1, ArrowLeft: 3 }[e.key]; if (g) pilih((i + g) % 4, true); }; });
    const h = new Date().getHours(); pilih(h < 11 ? 0 : h < 15 ? 1 : h < 19 ? 2 : 3);
  }
  /* buka atau tutup */
  const jamKini = new Date().getHours();
  $$('[data-buka]').forEach(x => x.textContent = jamKini >= 7 && jamKini < 21 ? 'Buka sekarang, sampai 21.00' : 'Tutup, buka lagi 07.00');
  $$('.ramai').forEach(x => x.children[jamKini - 7]?.classList.add('kini'));
  /* kalkulator gelas */
  const gl = $('#gelas'); if (gl) { const f = () => { $('#gelas-o').textContent = `${gl.value} kali`; $('#gelas-h').textContent = gl.value * 52; }; gl.oninput = f; f(); }
  segarkan();
})();
