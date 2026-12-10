# CDID Rim Showcase: Product Requirements Document (PRD)

Versi 0.3 · Draft untuk review · Dec 9, 2026 · @Fawas Sabil

## Perubahan dari v0.2

v0.3 menutup gap dari review v0.2 dan mencatat keputusan yang sudah diambil owner.

- Menambah bagian Design References: REA hanya untuk pola UI/UX dari bmwoemwheelstyles.com, bukan konten.
- Menegaskan Asset ID bersifat publik; teks disembunyikan murni keputusan UI.
- Menambah asumsi awal: belasan rim, diinput manual oleh owner.
- Color dan Surface Finish tetap dua atribut terpisah, berupa tabel terkelola.
- Atribut spesifikasi boleh bernilai Unknown atau kosong.
- Detail page tetap tidak ada; URL /rims/slug berfungsi sebagai deep link.
- Menambah keputusan sementara untuk pagination dan urutan default.
- Menambah bagian keamanan, SEO, aksesibilitas, analytics, kepemilikan aset, dan disclaimer.
- Mencatat arsitektur Supabase + Cloudflare R2 dan strategi backup.

## 1. Product Overview

CDID Rim Showcase adalah katalog publik yang dikelola owner untuk menampilkan koleksi rim kustom Roblox Car Driving Indonesia (CDID), dengan tombol untuk menyalin Roblox Asset ID.

**Ringkasan.** Pengunjung menjelajah rim secara visual, melihat spesifikasi singkat, lalu menyalin Asset ID tanpa membuat akun. Produk ini katalog visual dan referensi aset, bukan marketplace, database komunitas, atau situs editorial.

**Latar belakang.** Pemain CDID sering melihat rim menarik di dalam game dan ingin memakai rim yang sama, tetapi informasinya tersebar. Produk ini menyediakan satu tempat terorganisir untuk koleksi owner.

**Visi.** Menjadi referensi visual yang praktis untuk rim CDID: temukan rim, dapatkan Asset ID, dengan hambatan sekecil mungkin.

**Tujuan MVP**

- Menampilkan koleksi owner dalam satu katalog publik yang rapi.
- Memudahkan penelusuran visual, pencarian, dan filter.
- Menampilkan spesifikasi penting langsung di kartu katalog.
- Menyalin Asset ID lewat satu tombol.
- Memungkinkan owner mengelola koleksi sendiri lewat dashboard admin.

**Asumsi**

- Koleksi awal berjumlah belasan rim; owner menginput semuanya secara manual.
- Target jangkauan sekitar 100 pengunjung di awal, tumbuh menuju 1.000. Ini target audiens, bukan target performa atau batas trafik.
- Biaya operasional diusahakan nol atau mendekati nol.

## 2. Target Users

MVP hanya punya dua peran: pengunjung publik tanpa akun, dan satu administrator (owner).

**Visitor.** Mengakses katalog tanpa registrasi atau login.

- Menjelajah rim berstatus Published.
- Menemukan rim tanpa harus tahu nama brand atau modelnya.
- Mencari rim atau brand tertentu.
- Menyaring koleksi lewat spesifikasi dan tag.
- Melihat gambar dan spesifikasi ringkas.
- Menyalin Asset ID dengan mudah.

**Administrator / Owner.** Satu-satunya admin pada MVP.

- Masuk ke area admin.
- Melihat koleksi beserta status publikasinya.
- Menambah, mengubah, dan menghapus rim.
- Mengunggah dan mengganti gambar rim.
- Mengelola data brand, tag, color, dan surface finish.
- Mengatur status Draft atau Published.

Tidak ada akun pengunjung maupun akun kontributor komunitas pada MVP.

## 3. Product Scope

MVP berfokus pada satu halaman katalog publik dan satu dashboard admin untuk owner.

**In scope (MVP)**

- Katalog rim publik, search, filter, dan kartu katalog informatif.
- Aksi Copy Asset ID.
- Autentikasi admin khusus owner.
- CRUD rim, brand, tag, color, dan surface finish.
- Upload gambar beserta optimasinya.
- Status Draft dan Published.

**Out of scope (MVP)**

- Registrasi atau login pengunjung.
- Kiriman rim dari komunitas, moderasi, dan alur kontribusi.
- Marketplace, penjualan, atau transaksi.
- Komentar dan rating.
- Import atau sinkronisasi otomatis dari Roblox Creator Store.
- Favorit pengunjung (dipertimbangkan di rilis berikutnya).
- Halaman detail rim.

**Batas produk.** Katalog awal bersumber dari koleksi owner sendiri dan tidak bergantung pada kiriman komunitas atau import katalog eksternal. Fitur komunitas dipertimbangkan nanti jika minat pengunjung terbukti.

**Keputusan halaman detail.** Tidak ada halaman detail pada MVP karena kartu sudah memuat semua informasi. URL /rims/slug tetap disediakan sebagai deep link yang membuka katalog dengan kartu rim tersebut tersorot, sehingga mudah dibagikan. Jika halaman detail dibutuhkan kelak, slug sudah siap.

## 4. Core Product Features

**4.1 Katalog publik.** Halaman utama dan satu-satunya halaman publik.

- Hanya menampilkan rim berstatus Published.
- Bisa dijelajahi tanpa login; gambar rim jadi elemen visual utama.
- Tetap menampilkan rim walau data Brand atau Tags kosong.
- Urutan default: terbaru dulu (Created At, menurun). Pengurutan oleh pengunjung bisa ditambah belakangan.
- Semua rim tampil di satu halaman dengan lazy load gambar. Pagination atau load more ditambahkan jika jumlah rim melewati kira-kira 50.

**4.2 Search.** Membantu pengunjung menemukan rim tertentu.

- Field yang dicari: Wheel Name dan Brand. Color dan Surface Finish dipertimbangkan jika berguna.
- Hasil hanya mencakup rim Published.
- Perilaku pencocokan (parsial, huruf besar/kecil, banyak kata) ditetapkan di SRS.

**4.3 Filter.** Opsional; katalog penuh harus tetap bisa dijelajahi tanpa filter.

- Dimensi filter: Brand, Color, Surface Finish, Lugs Pattern, Rim Construction, Rim Profile, Build Tags, Style Tags.
- Usulan awal: pilihan ganda (OR) di dalam satu grup, AND antar grup, plus tombol Clear All. Dikonfirmasi di SRS.

**4.4 Kartu katalog.** Cukup informatif agar pengunjung bisa mengenali rim dan menyalin Asset ID tanpa membuka halaman lain.

- Isi: gambar (thumbnail), Wheel Name, Color, Surface Finish, Lugs Pattern, Rim Construction, Rim Profile, tags jika ada, tombol Copy Asset ID.
- Brand tampil jika tersedia. Atribut yang kosong (Unknown) tidak ditampilkan.

**4.5 Copy Asset ID.** Fitur inti.

- Tombol di setiap kartu menyalin Asset ID rim ke clipboard.
- Teks Asset ID tidak ditampilkan di antarmuka. Ini keputusan UI semata, bukan proteksi: Asset ID memang publik dan terbaca dari respons data katalog. Tidak ada upaya menyembunyikannya di level data.
- Antarmuka memberi umpan balik saat penyalinan berhasil maupun gagal.

**4.6 Autentikasi admin.** Lihat bagian 8 untuk detail keamanan.

- Owner bisa login dan logout; pengunjung tidak bisa mengakses fungsi admin.
- Menyembunyikan URL admin saja tidak dianggap cukup. Otorisasi ditegakkan oleh aplikasi dan kebijakan akses data.

**4.7 Manajemen rim.** Owner bisa membuat, melihat, mengubah, dan menghapus rim; mengganti gambar; mengubah nama, spesifikasi, Asset ID, brand, tag, dan status.

- Untuk menyembunyikan rim sementara, gunakan status Draft.
- Delete bersifat permanen (termasuk file gambarnya) dan meminta konfirmasi.

**4.8 Manajemen brand.** Brand opsional. Rim tanpa brand atau dengan brand kustom/tidak dikenal tetap bisa dipublikasikan.

**4.9 Manajemen tag.** Tag opsional dan multi-value; satu rim bisa punya banyak tag, satu tag bisa dipakai banyak rim. Tag terbagi dua grup: Build / Application dan Style.

**4.10 Manajemen Color dan Surface Finish.** Keduanya dikelola owner sebagai tabel nilai (seperti brand dan tag), sehingga nilai baru bisa ditambah dari admin tanpa mengubah kode. Rinciannya ada di bagian 5.

**4.11 Manajemen gambar.** Owner mengunggah satu gambar sumber per rim; sistem menyimpan versi pratinjau penuh dan membuat thumbnail sendiri. Alurnya ada di bagian 7 dan 11.

## 5. Rim Data dan Klasifikasi

Berbeda dari v0.2, hanya empat atribut yang benar-benar wajib; atribut spesifikasi boleh Unknown (kosong) agar input awal tidak terhambat.

| Atribut | Wajib | Jenis | Catatan |
| --- | --- | --- | --- |
| Wheel Name | Ya | Teks | Dasar slug URL |
| Image | Ya | File | Satu gambar sumber per rim |
| Roblox Asset ID | Ya | Teks/angka | Publik; tidak ditampilkan sebagai teks |
| Publication Status | Ya | Draft / Published |  |
| Color | Tidak (boleh Unknown) | Satu nilai dari tabel Color | Warna dominan |
| Surface Finish | Tidak (boleh Unknown) | Satu nilai dari tabel Finish | Terpisah dari Color |
| Lugs Pattern | Tidak (boleh Unknown) | Pilihan tetap | 4 Lugs, 5 Lugs, 6 Lugs, Centerlocks |
| Rim Construction | Tidak (boleh Unknown) | Pilihan tetap | Monoblock, 2-piece, 3-piece |
| Rim Profile | Tidak (boleh Unknown) | Pilihan tetap | Flat / No Dish, Dish, Deep Dish |
| Brand | Tidak | Satu nilai dari tabel Brand | Boleh kosong atau kustom |
| Build Tags, Style Tags | Tidak | Multi-value | Boleh dari kedua grup |
| Internal ID | Otomatis | UUID | Bukan identitas publik |
| Created At | Otomatis | Timestamp | Dasar urutan default |

Tidak ada field Description pada MVP; fokus produk ada pada visual, spesifikasi, dan Asset ID.

**Color dan Surface Finish.** Dua atribut terpisah, masing-masing satu nilai dan dikelola sebagai tabel terkelola. Berbeda dengan tag, keduanya single-value dan bagian dari spesifikasi inti.

- Color = warna utama rim. Nilai awal: Silver, Black, White, Bronze, Gold, Blue, Red, Gunmetal, Other.
- Surface Finish = tampilan permukaan. Nilai awal: Chrome, Polished, Matte, Glossy, Brushed, Satin, Anodized, Other.
- Rim multi-warna sementara memakai Other; dievaluasi setelah koleksi lengkap.
- Contoh kombinasi: Silver + Polished, Bronze + Matte, Black + Glossy, Gold + Chrome.
- Definisi tiap nilai, terutama Chrome vs Polished, ditulis di panduan input admin agar klasifikasi konsisten.

**Rim Profile.** Klasifikasi visual sederhana: Flat / No Dish (wajah relatif rata), Dish (cekungan terlihat), Deep Dish (cekungan dalam dengan lip luar menonjol). Istilah rinci seperti Step Lip atau Reverse Lip tidak diperlukan.

**Tags.** Kandidat Build / Application: Track, Street, Offroad, Rally, Motorsport. Kandidat Style: OEM, Stance, VIP. Daftar bisa diperluas setelah koleksi ditinjau. Track dan Motorsport berpotensi tumpang tindih, jadi pemakaiannya dijelaskan di panduan input admin.

**Status.** Draft atau Published. Hanya Published yang muncul di katalog publik.

## 6. UX, Navigasi, dan Design References

Pengalaman publik berpusat pada satu halaman katalog, dan referensi desain diambil hanya dari pola UI/UX situs lain, tidak dari kontennya.

**6.1 Alur publik**

1. Buka website, langsung masuk ke katalog.
2. Cari atau saring (opsional).
3. Jelajahi kartu rim.
4. Tekan Copy Asset ID.
5. Terima konfirmasi penyalinan (atau pesan gagal).

**6.2 Navigasi admin.** Login, Dashboard, Rim Management (tambah, daftar, ubah, hapus), Brand Management, Tag Management, Color dan Finish Management, serta pengaturan status publikasi.

**6.3 URL.** Setiap rim punya slug URL-friendly dari Wheel Name, misalnya /rims/bbs-rs. Slug berfungsi sebagai deep link ke katalog dengan kartu tersebut tersorot; tidak ada halaman detail terpisah. UUID tetap identitas internal dan tidak dipakai sebagai URL publik. Strategi slug unik untuk nama ganda dan perubahan nama masih terbuka (bagian 12).

**6.4 Design References (REA UI/UX)**

Tim melakukan reverse engineering UI/UX dari bmwoemwheelstyles.com sebagai referensi pola desain. Yang diacu hanya pola; identitas visual dan konten dibuat sendiri.

| Boleh diacu | Dibuat sendiri |
| --- | --- |
| Pola interaksi dan alur jelajah | Warna, tipografi, ikon, logo |
| Struktur filter dan hierarki informasi | Teks, copywriting, dan label |
| Susunan kartu dan cara menampilkan spesifikasi | Gambar dan seluruh aset visual |
| Tata letak umum (grid, urutan elemen) | Kode HTML/CSS (ditulis dari nol) |

Aturan tambahan:

- Tidak ada gambar, teks, atau aset dari situs referensi di produk ini, termasuk sebagai placeholder sementara.
- Setiap pola yang dipakai dicatat di daftar di bawah beserta perbedaan yang disengaja dari referensi.
- Perbedaan yang sudah pasti: tombol Copy Asset ID di tiap kartu, dan tidak ada halaman detail.

Daftar pola yang diacu (diisi owner setelah meninjau situs referensi; kandidat di bawah belum diverifikasi):

- [ ] Struktur filter (posisi dan pengelompokan)
- [ ] Susunan grid dan kartu
- [ ] Cara menampilkan spesifikasi di kartu
- [ ] Pola UX lain yang akan diambil

## 7. Gambar dan Performa

Gambar owner saat ini rata-rata sekitar 300 KB, sebagian mendekati 1 MB. Katalog harus tetap terasa responsif, terutama di mobile.

**Persyaratan gambar**

- Admin mengunggah satu gambar per rim; tidak ada upload terpisah untuk thumbnail dan versi penuh.
- Sistem membuat thumbnail untuk kartu dan menyimpan versi pratinjau penuh.
- Kartu memakai thumbnail; gambar beresolusi penuh tidak dimuat tanpa perlu.
- Gambar di luar layar tidak dimuat di awal (lazy load).
- Kualitas hasil optimasi harus cukup untuk mengenali desain rim.
- Format dan dimensi ditetapkan di SRS.

**Pagination dan urutan.** Dengan koleksi awal belasan rim, semua rim tampil di satu halaman. Pemicu perubahan: tambahkan pagination atau load more jika koleksi melewati kira-kira 50 rim. Urutan default terbaru dulu.

**Performa.** Katalog harus tetap responsif seiring bertambahnya rim, gambar, dan pengunjung. Target 100 sampai 1.000 pengunjung adalah target jangkauan, bukan benchmark performa. Angka performa terukur dan kondisi pengujiannya ditetapkan di SRS dan rencana pengujian.

## 8. Keamanan, SEO, Aksesibilitas, dan Analytics

**Keamanan admin**

- Hanya satu akun admin (owner); pendaftaran publik dinonaktifkan di Supabase Auth.
- Row Level Security (RLS) aktif di semua tabel: pengunjung hanya boleh membaca rim Published; tulis, ubah, dan hapus hanya untuk owner.
- Otorisasi ditegakkan di sisi server dan di kebijakan database, bukan dengan menyembunyikan URL admin.
- Rate limit pada login admin dan pada endpoint publik yang mengembalikan data rim.
- Kunci layanan (service role, kredensial R2) hanya disimpan di environment server dan tidak pernah sampai ke browser.

**SEO dasar**

- Judul halaman, meta description, dan Open Graph/preview yang jelas.
- Sitemap dan robots.txt.
- Alt text pada setiap gambar rim (memakai Wheel Name).
- Slug URL yang bersih (bagian 6.3).

**Aksesibilitas**

- Seluruh aksi utama (filter, search, Copy Asset ID) bisa dipakai dengan keyboard.
- Kontras warna cukup dan fokus terlihat jelas.
- Umpan balik salin diumumkan ke pembaca layar (bukan hanya perubahan warna).

**Analytics.** Dibutuhkan analytics sederhana yang ramah privasi (misalnya Vercel Analytics atau Plausible; dipilih saat deploy) agar target 100 sampai 1.000 pengunjung bisa diukur. Metrik minimal: kunjungan unik, jumlah klik Copy Asset ID, dan filter yang paling sering dipakai.

## 9. Kepemilikan Aset, Legal, dan Disclaimer

**Kepemilikan.** Semua aset rim yang diunggah ke situs ini berasal dari akun Roblox milik owner. Pada MVP tidak ada rencana mengunggah atau menampilkan aset milik orang lain.

**Disclaimer.** Situs menampilkan pernyataan jelas (misalnya di footer) bahwa ini proyek penggemar tidak resmi dan tidak berafiliasi dengan Roblox Corporation maupun pengembang Car Driving Indonesia. Nama CDID dan Roblox dipakai hanya untuk menjelaskan konteks. Usulan teks: "Situs penggemar tidak resmi. Tidak berafiliasi dengan Roblox atau Car Driving Indonesia."

**Referensi desain.** Pola UI/UX dari situs lain diperlakukan sesuai bagian 6.4: tidak ada penyalinan konten, kode, atau aset.

**Ketentuan layanan.** Sebelum deploy, owner memeriksa ketentuan Roblox terkait penggunaan nama dan aset, serta ketentuan penggunaan komersial/non-komersial pada layanan hosting yang dipilih.

## 10. Success Criteria dan Non-Functional

MVP dianggap berhasil jika owner bisa mengelola koleksi sendiri dan pengunjung bisa menemukan rim lalu menyalin Asset ID tanpa hambatan.

**Kriteria keberhasilan**

- Owner bisa membuat, melihat, mengubah, dan menghapus rim lewat dashboard admin.
- Owner bisa mengunggah dan mengelola gambar, serta mengelola brand, tag, color, dan finish.
- Owner bisa mempublikasikan dan menyembunyikan (Draft) rim.
- Pengunjung bisa menjelajah, mencari, dan menyaring semua rim Published.
- Spesifikasi relevan tampil langsung di kartu.
- Pengunjung bisa menyalin Asset ID tanpa melihat atau mengetik ID secara manual.
- Katalog tetap nyaman dipakai seiring bertambahnya koleksi.
- Target jangkauan awal sekitar 100 pengunjung, dengan aspirasi jangka panjang 1.000.

**Harapan non-fungsional**

- Performa: penjelajahan dan pemuatan gambar terasa responsif.
- Usability: menemukan rim dan menyalin Asset ID dengan hambatan minimal.
- Keamanan: hanya owner yang bisa mengubah data (bagian 8).
- Responsif: nyaman di desktop dan mobile.
- Maintainability: perubahan katalog rutin tanpa menyunting kode.
- Skalabilitas: koleksi, gambar, dan pengunjung bisa bertambah tanpa mengubah konsep inti.

Angka terukur (misalnya batas waktu muat halaman) ditetapkan di SRS.

## 11. Technical Direction

Stack utama sudah dipilih; penyimpanan gambar dipisah ke Cloudflare R2, sedangkan detail implementasinya masih provisional dan dimatangkan di desain sistem.

| Lapisan | Pilihan | Catatan |
| --- | --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS |  |
| Database dan Auth | Supabase PostgreSQL dan Supabase Auth | RLS aktif |
| Penyimpanan gambar | Cloudflare R2 | Keputusan: dipisah dari Supabase |
| Hosting | Vercel | Cek ketentuan penggunaan non-komersial |
| Version control | GitHub |  |

**Alasan memisahkan R2.** Menjaga storage gambar tidak memakan kuota Supabase dan memberi ruang lebih besar saat koleksi tumbuh. Konsekuensinya ada dua layanan yang harus dikonfigurasi (kredensial, CORS). Dengan belasan gambar sekitar 300 KB, total ukuran masih jauh di bawah batas gratis Supabase Storage, jadi Supabase Storage tetap fallback yang valid jika R2 terasa terlalu berat.

**Alur gambar (arah arsitektur)**

1. Admin mengunggah satu gambar lewat dashboard Next.js.
2. Server (route Next.js) memproses gambar menjadi dua ukuran: thumbnail dan pratinjau penuh (misalnya dengan library sharp).
3. Kedua file diunggah ke Cloudflare R2.
4. Database Supabase hanya menyimpan key atau URL gambar, bukan filenya.
5. Katalog memuat thumbnail dari R2; versi penuh hanya dimuat saat dibutuhkan.

**Biaya.** Target biaya nol atau mendekati nol. Sebelum deploy, owner memeriksa batas free tier terbaru dan ketentuan penggunaan Supabase, Cloudflare R2, dan Vercel, lalu meninjaunya lagi seiring pertumbuhan. Termasuk memeriksa apakah proyek free tier dijeda saat lama tidak aktif.

**Backup dan pemulihan**

- Ekspor data Supabase (CSV atau dump) sekitar sebulan sekali dan setelah perubahan besar.
- File gambar sumber asli tetap disimpan owner di perangkat sendiri.
- Delete di admin bersifat permanen dengan konfirmasi; untuk menyembunyikan rim, gunakan Draft.

## 12. Open Decisions, Future, dan Rilis

Sebagian besar keputusan v0.2 sudah ditutup; sisanya dibahas saat requirements dan desain sistem.

**Keputusan terbuka**

1. Nilai akhir Color dan Surface Finish, serta definisi Chrome vs Polished. Rim multi-warna dievaluasi setelah koleksi lengkap.
2. Daftar akhir tag Build dan Style, termasuk pemisahan Track vs Motorsport.
3. Slug unik untuk Wheel Name ganda, dan apakah URL lama dialihkan saat nama berubah.
4. Perilaku pencocokan search dan atribut mana yang dicari.
5. Logika kombinasi filter (usulan di 4.3), jumlah per opsi, dan Clear All.
6. Pemrosesan gambar: format, dimensi, dan metode pembuatan thumbnail.
7. Pemilihan akhir R2 vs Supabase Storage setelah memeriksa batas free tier.
8. Teks umpan balik Copy Asset ID (berhasil dan gagal).
9. Tata letak katalog: ukuran kartu, kolom responsif, rasio gambar, dan tampilan banyak tag.
10. Pilihan alat analytics.
11. Domain (ditunda sampai mendekati deploy).

**Pertimbangan masa depan (di luar MVP).** Favorit pengunjung, akun pengunjung, kiriman komunitas beserta persetujuan dan moderasi, dan fitur penemuan tambahan. Dipertimbangkan hanya jika perilaku dan minat pengguna nyata membenarkan kompleksitasnya.

**Pendekatan rilis.** Rilis pertama fokus pada alur inti:

- Owner mengelola data rim, mengunggah gambar, dan mempublikasikan.
- Pengunjung menjelajah, mencari, dan menyaring rim Published.
- Pengunjung menyalin Asset ID langsung dari kartu.
- Owner meminta masukan dari teman terhadap batch pertama sebelum rilis publik.

Fitur komunitas, akun, dan personalisasi tidak boleh menunda rilis awal.
