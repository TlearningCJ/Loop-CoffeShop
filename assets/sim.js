/* Simulator untuk halaman materi. Angka dasar: satu gerai, satu bulan. */
(() => {
  const { rp } = LOOP, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const D = { harga: 24000, q: 4500, vc: 10000, tetap: 52e6, modal: 250e6, susut: 4.2e6 };
  const jt = n => (n < 0 ? '−' : '') + 'Rp' + Math.abs(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  const des = (n, k = 1) => n.toLocaleString('id-ID', { maximumFractionDigits: k }).replace('-', '−');
  const isi = (el, o) => { for (const k in o) { const x = $(`[data-o="${k}"]`, el); x.textContent = o[k]; x.classList.toggle('rugi', String(o[k]).startsWith('−')); } };
  /* hubungkan slider: data-f menentukan format */
  const F = { rp, pct: v => des(+v, 2) + '%', org: v => des(+v, 2), cup: v => des(+v, 0) + ' cangkir', bln: v => v + ' tahun', kg: v => des(+v, 0) + ' kg', hari: v => v + ' hari', jt: v => jt(+v) };
  const sim = (id, fn) => {
    const el = $('#' + id); if (!el) return;
    const r = $$('input[type=range]', el);
    const go = () => { const v = {}; r.forEach(x => { v[x.name] = +x.value; $(`output[for="${x.id}"]`, el).textContent = F[x.dataset.f](x.value); }); fn(el, v); };
    r.forEach(x => x.addEventListener('input', go)); el.hitung = go; go();
  };
  const bingkai = (xl, yl, xt, yt, X, Y) => `<g>${yt.map(t => `<line class="grid" x1="64" x2="620" y1="${Y(t[0])}" y2="${Y(t[0])}"/><text x="56" y="${Y(t[0]) + 4}" text-anchor="end">${t[1]}</text>`).join('')}${xt.map(t => `<text x="${X(t[0])}" y="322" text-anchor="middle">${t[1]}</text>`).join('')}<path class="sumbu" d="M64 24 V302 H620"/><text x="64" y="14">${yl}</text><text x="620" y="344" text-anchor="end">${xl}</text></g>`;

  /* permintaan dan penawaran: Qd = a − 3,1875P, Qs = c + 1,875P (ribu cangkir, P dalam ribu rupiah) */
  const pasar = $('#pasar');
  if (pasar) {
    const K = {
      awal: [0, 0, 'Keadaan awal. Pasar seimbang di Rp24 ribu per cangkir.'],
      tren: [15, 0, 'Permintaan naik. Harga dan jumlah sama-sama naik. Loop menambah jam sibuk sebelum menaikkan harga.'],
      panen: [0, -12, 'Panen gagal menaikkan harga biji. Penawaran berkurang, harga naik, jumlah turun. Loop mengunci kontrak biji per kuartal.'],
      saingan: [0, 12, 'Kedai baru buka di sekitar. Penawaran bertambah dan harga pasar tertekan. Loop menjaga pelanggan lewat poin dan suasana, bukan perang harga.'],
      ujian: [-12, 0, 'Libur kampus. Permintaan turun, harga dan jumlah ikut turun. Loop memangkas stok dan menggeser jadwal barista.'],
    };
    const g = k => {
      const [dD, dS, t] = K[k], X = q => 64 + q / 90 * 556, Y = p => 302 - p / 42 * 278;
      const qd = (p, s = dD) => 121.5 + s - 3.1875 * p, qs = (p, s = dS) => s + 1.875 * p, p = (121.5 + dD - dS) / 5.0625, q = qs(p);
      const grs = (f, s, c) => { const a = [12, 37].map(x => [X(Math.max(0, Math.min(90, f(x, s)))), x, f(x, s)]); return `<line class="${c}" x1="${X(f(12, s))}" y1="${Y(12)}" x2="${X(f(37, s))}" y2="${Y(37)}"/>`; };
      const pd = (s) => `<line class="${s === dD ? 'd' : 'lama'}" x1="${X(88)}" y1="${Y((121.5 + s - 88) / 3.1875)}" x2="${X(6)}" y2="${Y((121.5 + s - 6) / 3.1875)}"/>`;
      $('svg', pasar).innerHTML = bingkai('Jumlah (ribu cangkir per bulan)', 'Harga (ribu rupiah)', [0, 15, 30, 45, 60, 75].map(v => [v, v]), [10, 20, 30, 40].map(v => [v, v]), X, Y)
        + (dD ? pd(0) : '') + (dS ? grs(qs, 0, 'lama') : '') + pd(dD) + grs(qs, dS, 's1') + `<circle class="titik" cx="${X(q)}" cy="${Y(p)}" r="7"/><text x="${X(9)}" y="${Y((121.5 + dD - 9) / 3.1875) + 34}">Permintaan</text><text x="${X(qs(37))}" y="${Y(37) - 12}" text-anchor="middle">Penawaran</text>`;
      isi(pasar, { p: rp(p * 1000), q: des(q) + ' ribu' }); $('.saran', pasar).textContent = t;
      $$('[data-k]', pasar).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    };
    $$('[data-k]', pasar).forEach(b => b.onclick = () => g(b.dataset.k)); g('awal');
  }

  sim('elastis', (el, v) => {
    const q = p => D.q * Math.pow(p / D.harga, -v.e), laba = p => q(p) * (p - v.vc) - D.tetap;
    const Q = q(v.p), X = p => 64 + (p - 14000) / 28000 * 556, ps = Array.from({ length: 57 }, (_, i) => 14000 + i * 500), ls = ps.map(laba), hi = Math.max(20e6, ...ls), lo = Math.min(-20e6, ...ls), Y = l => 302 - (l - lo) / (hi - lo) * 270;
    $('svg', el).innerHTML = bingkai('Harga jual (ribu rupiah)', 'Laba gerai (juta rupiah)', [15, 20, 25, 30, 35, 40].map(x => [x * 1000, x]), [lo, 0, hi].map(x => [x, des(x / 1e6, 0)]), X, Y)
      + `<line class="lama" x1="64" x2="620" y1="${Y(0)}" y2="${Y(0)}"/><polyline class="d" points="${ps.map((p, i) => X(p) + ',' + Y(ls[i])).join(' ')}"/><circle class="titik" cx="${X(v.p)}" cy="${Y(laba(v.p))}" r="8"/>`;
    isi(el, { q: des(Q, 0), o: jt(Q * v.p), l: jt(laba(v.p)), dq: des((Q / D.q - 1) * 100) + '%' });
    const opt = v.e > 1 ? v.vc * v.e / (v.e - 1) : null;
    $('.saran', el).textContent = v.e > 1 ? `Permintaan elastis: menaikkan harga 1% mengurangi penjualan sekitar ${des(v.e)}%, jadi omzet turun. Harga dengan laba tertinggi menurut model ini sekitar ${rp(Math.round(opt / 500) * 500)}.` : v.e === 1 ? 'Elastisitas uniter: omzet tetap sama di harga berapa pun.' : `Permintaan inelastis: menaikkan harga 1% hanya mengurangi penjualan ${des(v.e)}%, jadi omzet naik. Kondisi ini jarang terjadi pada kopi karena penggantinya banyak.`;
  });

  sim('cba', (el, v) => {
    const r = v.d / 100, th = [1, 2, 3, 4, 5].slice(0, v.n), pv = x => th.reduce((a, t) => a + x / Math.pow(1 + r, t), 0);
    const m = v.c * 30 * 12 * (D.harga - D.vc), b = v.b * 12, B = pv(m), C = v.i + pv(b), npv = B - C, bulan = v.i / ((m - b) / 12);
    isi(el, { b: jt(B), c: jt(C), npv: jt(npv), bcr: des(B / C, 2), pb: m > b ? des(bulan) + ' bulan' : 'Tidak kembali' });
    $('.saran', el).textContent = npv > 0 ? `Layak. Manfaat bersih positif dan setiap Rp1 biaya menghasilkan manfaat Rp${des(B / C, 2)}.` : 'Belum layak. Biayanya lebih besar dari manfaat. Tambah penjualan harian atau tunda investasinya.';
  });

  sim('makro', (el, v) => {
    const vc = D.vc * (1 + (v.i - 3) / 100 + .35 * (v.k / 18400 - 1)), q = D.q * (1 + v.s / 100 - .008 * (v.i - 3)), t = D.tetap * (1 + .6 * (v.i - 3) / 100) + 100e6 * (v.b - 6) / 1200;
    const l = q * (D.harga - vc) - t, d = l - 11e6;
    isi(el, { vc: rp(vc), q: des(q, 0), l: jt(l), d: (d >= 5e4 ? '+' : '') + jt(Math.abs(d) < 5e4 ? 0 : d) });
    const a = [];
    if (v.i > 5) a.push('Harga bahan naik cepat: kunci kontrak pemasok, dorong menu bermargin tinggi, naikkan harga bertahap.');
    if (v.k > 19500) a.push('Rupiah melemah: perbanyak bahan lokal dan tunda impor mesin.');
    if (v.b > 7) a.push('Kredit mahal: tunda gerai baru dan pakai laba ditahan.');
    if (v.s < -5) a.push('Ekonomi lesu: buat paket hemat dan kuatkan poin, jaga kas tiga bulan.');
    if (v.s > 5 && v.b <= 7) a.push('Ekonomi ekspansi: tambah jam buka dan siapkan gerai berikutnya.');
    $('.saran', el).textContent = a.join(' ') || 'Kondisi dekat dengan keadaan sekarang. Jalankan rencana normal dan pantau tiap bulan.';
  });

  const ben = $('#bentuk');
  if (ben) {
    const S = { 'Perseorangan': [1, 1, 5, 5, 1], 'Firma': [1, 2, 4, 3, 2], 'CV': [2, 3, 4, 3, 2], 'PT': [5, 5, 3, 4, 5], 'BUMN/BUMD': [5, 5, 1, 1, 5], 'Koperasi': [4, 3, 2, 2, 4] };
    sim('bentuk', (el, v) => {
      const w = [v.w0, v.w1, v.w2, v.w3, v.w4], t = w.reduce((a, b) => a + b, 0) || 1, r = Object.entries(S).map(([n, s]) => [n, s.reduce((a, x, i) => a + x * w[i], 0) / t]).sort((a, b) => b[1] - a[1]);
      $('.batang', el).innerHTML = r.map(([n, s]) => `<li class="${s === r[0][1] && s ? 'juara' : ''}"><span>${n}</span><i style="--v:${s / 5}"></i><span>${des(s, 1)}</span></li>`).join('');
    });
  }

  sim('eoq', (el, v) => {
    const th = v.d * 365 , q = Math.sqrt(2 * th * v.s / 20000), rop = v.d * v.l + 6;
    isi(el, { q: des(q, 0) + ' kg', f: des(th / q, 0) + ' kali', r: des(rop) + ' kg', h: des(q / v.d, 0) + ' hari' });
    $('.saran', el).textContent = `Pesan ${des(q, 0)} kg setiap kali stok tinggal ${des(rop, 0)} kg. Titik pesan ulang sudah memuat cadangan 6 kg.`;
  });

  sim('bep', (el, v) => {
    const m = v.p - v.v, b = m > 0 ? v.t / m : Infinity, l = v.q * 30 * m - v.t, mx = 9000, X = q => 64 + q / mx * 556, my = Math.max(mx * v.p, v.t + mx * v.v), Y = r => 302 - r / my * 270;
    $('svg', el).innerHTML = bingkai('Cangkir per bulan', 'Juta rupiah', [0, 3000, 6000, 9000].map(x => [x, des(x, 0)]), [0, .5, 1].map(x => [x * my, des(x * my / 1e6, 0)]), X, Y)
      + `<line class="s1" x1="${X(0)}" y1="${Y(0)}" x2="${X(mx)}" y2="${Y(mx * v.p)}"/><line class="d" x1="${X(0)}" y1="${Y(v.t)}" x2="${X(mx)}" y2="${Y(v.t + mx * v.v)}"/><text x="${X(mx * .78)}" y="${Y(mx * .78 * v.p) - 12}" text-anchor="end">Pendapatan</text><text x="${X(mx) - 4}" y="${Y(v.t + mx * v.v) + 34}" text-anchor="end">Total biaya</text>` + (b < mx ? `<circle class="titik" cx="${X(b)}" cy="${Y(b * v.p)}" r="8"/>` : '');
    const kas = l + D.susut;
    isi(el, { b: isFinite(b) ? des(Math.ceil(b), 0) : 'Tidak ada', bh: isFinite(b) ? des(Math.ceil(b / 30), 0) : 'Tidak ada', l: jt(l), pb: kas > 0 ? des(D.modal / kas, 0) + ' bulan' : 'Tidak kembali' });
  });

  $$('.dilema [data-j]').forEach(b => b.onclick = () => { const w = b.closest('.dilema > div'); $$('[data-j]', w).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.jawab', w).textContent = b.dataset.j; });
})();
