# Website Profil UMKM - Seduh Nusantara
Website statis multi-halaman untuk Seduh Nusantara, UMKM kopi lokal fiktif di Kajen, Kabupaten Pekalongan. Pengunjung dapat mengenal usaha, melihat produk dan katalog dengan filter kategori dan stok, melihat galeri, dan mengirim pesan lewat form kontak.

- Live URL       : https://Hana-now.github.io/website-umkm/
- Repository     : https://github.com/Hana-now/website-umkm
- Commit hash    :

## Target Pengguna dan Tujuan
Pengunjung yang ingin tahu menu kopi, harga, jam buka, dan lokasi kedai, lalu menghubungi pihak kedai. Website membantu mereka menemukan produk yang sesuai lewat filter kategori dan status stok tanpa harus bertanya langsung.

## Halaman
| File          | Isi 
| `index.html`  | Beranda: hero, produk unggulan, jam buka dan lokasi
| `tentang.html`| Profil UMKM dan nilai-nilai usaha
| `produk.html` | Produk pilihan, katalog dari JSON dengan filter, daftar harga, FAQ accordion
| `galeri.html` | Galeri foto dengan caption dan audio suasana kedai
| `kontak.html` | Form kontak dengan validasi, preview, preferensi lokal, newsletter

## Fitur
- HTML semantik: landmark, skip link, heading berurutan, `alt`, `figcaption`, tabel dengan `caption`, form dengan `label`.
- CSS custom dengan design token (custom property), Grid dan Flexbox, pendekatan mobile-first, diuji di lebar mobile, tablet, dan desktop.
- Menu hamburger dengan `aria-expanded` (`js/script.js`).
- Katalog produk dimuat dengan Fetch + async/await dari `data/products.json`, dengan state loading, success, empty, dan error (`js/catalog-api.js`).
- Filter kategori dan filter status stok yang dapat dipakai bersamaan, plus empty state.
- Form kontak dengan Constraint Validation API, pesan error aksesibel, fokus ke field invalid pertama, dan preview data valid (`js/form.js`).
- Preferensi non-sensitif (paket, topik, channel) disimpan di `localStorage` sebagai JSON dengan penanganan data rusak. Nama, email, WhatsApp, dan pesan tidak disimpan.
- Newsletter: hanya pilihan minat yang disimpan, email tidak (`js/newsletter.js`).
- Bootstrap 5 dipakai selektif hanya di halaman Produk (grid, card, badge, tombol, accordion) dan diselaraskan dengan custom CSS lewat design token.

## Struktur Folder
website-umkm/
├── index.html
├── tentang.html
├── produk.html
├── galeri.html
├── kontak.html
├── css/
│   └── style.css
├── js/
│   ├── script.js         # menu hamburger dan tombol promo
│   ├── catalog-api.js    # fetch JSON, render kartu, filter
│   ├── form.js           # validasi form dan localStorage
│   ├── newsletter.js     # validasi newsletter dan minat
│   └── app.js            # versi awal P09-P11 (data di dalam kode)
├── data/
│   └── products.json
├── assets/
│   ├── images/
│   └── audio/
└── README.md

## Cara Menjalankan
Katalog memakai `fetch()`, jadi `produk.html` tidak berjalan jika dibuka langsung lewat `file://`. Gunakan server statis:
1. Buka folder di VS Code, pasang ekstensi Live Server, lalu klik Go Live, atau
2. Jalankan `python -m http.server 8000` di folder proyek, lalu buka `http://localhost:8000`.

## Catatan Quality Assurance

Sudah dicek:
- HTML: lolos `html-validate`; satu `h1` per halaman, heading berurutan, semua gambar ber-`alt`, semua tautan dan fragment valid.
- Perbaikan P15: menambah `meta description` dan favicon di semua halaman, mengecilkan gambar dari sekitar 10 MB menjadi sekitar 1,7 MB, dan merapikan markup kecil.
- Responsive: tidak ada overflow horizontal pada lebar 390 px di kelima halaman.
- Interaksi: menu hamburger, filter kategori dan stok, empty state, validasi form (fokus pindah ke field pertama yang salah), preview, localStorage, dan newsletter berfungsi.
- Lighthouse awal (Live Server, Mobile): Performance 72, Accessibility 100, Best Practices 100, SEO 100.

setelah live URL aktif:
- Console:
- Network: 
- Application/localStorage:
- Keyboard test dan responsive (mobile, tablet, desktop): ISI
- Lighthouse (live URL, Mobile): Performance Accessibility , Best Practices 
- Tiga isu prioritas dan satu perbaikan:

## Keterbatasan
- Form kontak dan newsletter adalah simulasi: tidak ada pengiriman ke server atau email.
- Data produk statis dari `products.json`; tidak ada database atau backend.
- Bootstrap, ikon, dan font dimuat dari CDN sehingga membutuhkan koneksi internet.
- Stok dan harga bersifat contoh. Produk Pilihan dan tabel harga di `produk.html` ditulis manual di HTML, sedangkan katalog diambil dari JSON, sehingga harga dan diskon bisa berbeda.
- Preferensi newsletter tidak punya tombol hapus; data hanya bisa ditimpa atau dihapus manual lewat DevTools.
- `app.js` adalah sisa versi awal dan tidak berjalan di halaman final.

## Sumber Aset dan Inspirasi
- Gambar produk, galeri, logo, dan audio:
- Font: Google Fonts (Young Serif, Figtree), lisensi SIL OFL
- Ikon dan komponen: Bootstrap 5.3 dan Bootstrap Icons (MIT)
- Inspirasi tata letak dan motif warna: ISI (referensi desain atau contoh Bootstrap yang dilihat)
- Materi dan contoh kode: arahan dosen pada praktikum P01-P15