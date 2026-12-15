/* Data produk dan gerai. Foto produk: assets/foto/<id>.webp. Ubah harga atau nama menu di sini, lalu jalankan: node src/build.mjs */
(() => {
  const PRODUK = [
    { id: 'susu', nama: 'Kopi Susu Loop', harga: 24000, kat: 'kopi', ket: 'Espresso, susu segar, dan gula aren. Menu yang paling kami jagokan.' },
    { id: 'hujan', nama: 'Aren Hujan', harga: 26000, kat: 'kopi', ket: 'Latte panas dengan gula aren dan sejumput kayu manis.' },
    { id: 'americano', nama: 'Americano', harga: 20000, kat: 'kopi', ket: 'Dua shot espresso dan air. Bersih, pahitnya pas.' },
    { id: 'cappuccino', nama: 'Cappuccino', harga: 26000, kat: 'kopi', ket: 'Espresso dan busa susu tebal dengan taburan cokelat.' },
    { id: 'v60', nama: 'Seduh V60', harga: 30000, kat: 'kopi', ket: 'Biji pilihan bulan ini, diseduh manual sekitar empat menit.' },
    { id: 'jeruk', nama: 'Cold Brew Jeruk', harga: 28000, kat: 'kopi', ket: 'Kopi rendam dingin di atas perasan jeruk segar.' },
    { id: 'matcha', nama: 'Matcha Susu', harga: 28000, kat: 'nonkopi', ket: 'Matcha dikocok segar di atas susu dingin.' },
    { id: 'cokelat', nama: 'Cokelat Hangat', harga: 27000, kat: 'nonkopi', ket: 'Cokelat pekat untuk yang sedang tidak ingin kopi.' },
    { id: 'teh', nama: 'Teh Melati Leci', harga: 22000, kat: 'nonkopi', ket: 'Teh melati dingin dengan buah leci.' },
    { id: 'croissant', nama: 'Croissant Mentega', harga: 22000, kat: 'makan', ket: 'Dipanggang ulang tiap pagi, renyah sampai siang.' },
    { id: 'roti', nama: 'Roti Bakar Srikaya', harga: 20000, kat: 'makan', ket: 'Roti tebal, mentega, dan selai srikaya.' },
    { id: 'pisang', nama: 'Bolu Pisang', harga: 21000, kat: 'makan', ket: 'Satu potong bolu dari pisang yang matang benar.' },
    { id: 'cup', nama: 'Loop Cup', harga: 75000, kat: 'barang', ket: 'Gelas pakai ulang 350 ml. Tiap dipakai, dapat 10 poin.' },
    { id: 'biji', nama: 'Biji Kopi 200 g', harga: 85000, kat: 'barang', ket: 'Biji yang sama dengan yang kami giling di bar.' },
  ];
  const GERAI = [
    { id: 'kampus', nama: 'Loop Kampus', ket: 'Dekat gerbang kampus. Meja panjang, banyak colokan, dan paling ramai menjelang ujian.', cocok: 'Tugas kelompok, diskusi, revisi', kursi: 48, ramai: [30, 45, 60, 70, 78, 95, 88, 72, 80, 92, 85, 70, 60, 40] },
    { id: 'stasiun', nama: 'Loop Stasiun', ket: 'Gerai kecil untuk yang mengejar kereta. Pesan dari jalan, ambil tanpa antre.', cocok: 'Ambil cepat, sarapan', kursi: 16, ramai: [95, 100, 75, 45, 35, 50, 48, 38, 45, 70, 96, 88, 55, 30] },
    { id: 'taman', nama: 'Loop Taman', ket: 'Di seberang taman, ada teras dan jendela besar. Paling nyaman menjelang sore.', cocok: 'Membaca, acara komunitas', kursi: 40, ramai: [35, 48, 52, 50, 48, 60, 58, 62, 75, 88, 90, 92, 80, 55] },
  ];
  const gambar = (p, alt) => `<img src="assets/foto/${p.id}.webp" width="900" height="1020" alt="${alt ? p.nama : ''}" loading="lazy">`;
  const rp = n => (n < 0 ? '−' : '') + 'Rp' + Math.abs(Math.round(n)).toLocaleString('id-ID');
  globalThis.LOOP = { PRODUK, GERAI, gambar, rp };
})();
