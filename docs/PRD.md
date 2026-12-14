# CDID Rim Showcase: Product Requirements Document (PRD)

Versi 0.4 · Draft untuk review · Dec 14, 2026 · @Fawas Sabil

## Perubahan dari v0.3

v0.4 mengubah cara gambar rim didapat dan mencatat keputusan penyimpanan yang sudah diambil di SRS.

- Sumber gambar rim berubah: owner mengisi Roblox Asset ID, server mengambil thumbnail dari Roblox, lalu menyimpan salinan yang sudah diproses. Upload file manual tetap ada sebagai cadangan.
- Penyimpanan gambar memakai Supabase Storage untuk MVP. Cloudflare R2 menjadi opsi migrasi nanti (sesuai keputusan I1 di SRS).
- Keputusan terbuka nomor 6 (pemrosesan gambar) dan nomor 7 (R2 vs Supabase Storage) ditutup.
- Menambah syarat keamanan untuk unduhan gambar dari sumber eksternal dan catatan ketentuan Roblox.
- Pengambilan nama aset otomatis ditunda (butuh API key dan belum diuji).
- Fitur kiriman user tetap di luar MVP; arah bertahapnya dicatat di bagian 12.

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
- Memungkinkan owner mengelola koleksi sendiri lewat dashboard admin, termasuk menambah rim cukup dengan memasukkan Asset ID.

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
- Mengambil gambar rim dari Roblox lewat Asset ID, mengambil ulang, atau mengunggah gambar manual sebagai cadangan.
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
- Pengambilan gambar dari Roblox lewat Asset ID (dengan upload manual sebagai cadangan), beserta optimasinya.
- Status Draft dan Published.

**Out of scope (MVP)**

- Registrasi atau login pengunjung.
- Kiriman rim dari komunitas, moderasi, dan alur kontribusi (arah bertahapnya di bagian 12).
- Marketplace, penjualan, atau transaksi.
- Komentar dan rating.
- Sinkronisasi otomatis atau berkala dengan Roblox. Pengambilan gambar hanya terjadi saat owner memintanya.
- Pengambilan nama aset otomatis dari Roblox.
- Favorit pengunjung (dipertimbangkan di rilis berikutnya).
- Halaman detail rim.

**Batas produk.** Katalog awal bersumber dari koleksi owner sendiri. Roblox dipakai hanya sebagai sumber thumbnail untuk aset milik owner. Fitur komunitas dipertimbangkan nanti jika minat pengunjung terbukti.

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

**4.7 Manajemen rim.** Owner bisa membuat, melihat, mengubah, dan menghapus rim; mengambil atau mengganti gambar; mengubah nama, spesifikasi, Asset ID, brand, tag, dan status.

- Untuk menyembunyikan rim sementara, gunakan status Draft.
- Delete bersifat permanen (termasuk file gambarnya) dan meminta konfirmasi.
- Nama rim diketik owner. Sistem tidak mengambil nama dari Roblox pada MVP.

**4.8 Manajemen brand.** Brand opsional. Rim tanpa brand atau dengan brand kustom/tidak dikenal tetap bisa dipublikasikan.

**4.9 Manajemen tag.** Tag opsional dan multi-value; satu rim bisa punya banyak tag, satu tag bisa dipakai banyak rim. Tag terbagi dua grup: Build / Application dan Style.

**4.10 Manajemen Color dan Surface Finish.** Keduanya dikelola owner sebagai tabel nilai (seperti brand dan tag), sehingga nilai baru bisa ditambah dari admin tanpa mengubah kode. Rinciannya ada di bagian 5.

**4.11 Manajemen gambar.** Owner memasukkan Roblox Asset ID, lalu sistem mengambil thumbnail dari Roblox, memprosesnya menjadi versi pratinjau penuh dan thumbnail, dan menyimpan salinannya sendiri. Owner melihat pratinjau sebelum menyimpan dan bisa mengambil ulang gambar kapan saja. Upload file manual tetap tersedia sebagai cadangan; jika dua-duanya ada, file manual yang dipakai. Alurnya ada di bagian 7 dan 11.

## 5. Rim Data dan Klasifikasi

Hanya empat atribut yang benar-benar wajib; atribut spesifikasi boleh Unknown (kosong) agar input awal tidak terhambat.

| Atribut | Wajib | Jenis | Catatan |
| --- | --- | --- | --- |
| Wheel Name | Ya | Teks | Dasar slug URL; diketik owner |
| Image | Ya | File hasil proses | Diambil dari thumbnail Roblox lewat Asset ID, atau upload manual sebagai cadangan |
| Roblox Asset ID | Ya | Teks/angka | Publik; tidak ditampilkan sebagai teks; juga dipakai untuk mengambil gambar |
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

**Status.** Draft atau Published. Hanya Published yang muncul di katalog publik. Rim tidak bisa dipublikasikan tanpa gambar.

## 6. UX, Navigasi, dan Design References

Pengalaman publik berpusat pada satu halaman katalog, dan referensi desain diambil hanya dari pola UI/UX situs lain, tidak dari kontennya.

**6.1 Alur publik**

1. Buka website, langsung masuk ke katalog.
2. Cari atau saring (opsional).
3. Jelajahi kartu rim.
4. Tekan Copy Asset ID.
5. Terima konfirmasi penyalinan (atau pesan gagal).

**6.2 Navigasi admin.** Login, Dashboard, Rim Management (tambah, daftar, ubah, hapus, ambil gambar dari Roblox), Brand Management, Tag Management, Color dan Finish Management, serta pengaturan status publikasi.

**6.3 URL.** Setiap rim punya slug URL-friendly dari Wheel Name, misalnya /rims/bbs-rs. Slug berfungsi sebagai deep link ke katalog dengan kartu tersebut tersorot; tidak ada halaman detail terpisah. UUID tetap identitas internal dan tidak dipakai sebagai URL publik. Slug unik dibuat dengan akhiran -2, -3 saat nama kembar, dan tidak berubah saat nama diedit (keputusan D1 di SRS).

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
- Setiap pola yang dipakai dicatat di `docs/design-references.md` beserta perbedaan yang disengaja dari referensi.
- Perbedaan yang sudah pasti: tombol Copy Asset ID di tiap kartu, dan tidak ada halaman detail.

## 7. Gambar dan Performa

Katalog harus tetap terasa responsif, terutama di mobile. Gambar rim berasal dari thumbnail Roblox yang diambil owner lewat Asset ID, lalu disimpan sebagai salinan sendiri.

**Persyaratan gambar**

- Owner memasukkan Asset ID dan menekan tombol ambil dari Roblox; pratinjau tampil sebelum disimpan.
- Hanya thumbnail berstatus selesai yang dipakai. Thumbnail yang diblokir, sedang ditinjau, belum siap, atau berstatus tidak dikenal ditolak dengan pesan yang jelas, dan tidak pernah disimpan sebagai gambar rim.
- Upload manual tersedia sebagai cadangan jika pengambilan dari Roblox gagal atau gambarnya kurang cocok.
- Sistem membuat thumbnail untuk kartu dan menyimpan versi pratinjau penuh; tidak ada upload terpisah untuk keduanya.
- Kartu memakai thumbnail; gambar beresolusi penuh tidak dimuat tanpa perlu.
- Katalog memuat gambar dari penyimpanan sendiri, bukan langsung dari Roblox.
- Gambar di luar layar tidak dimuat di awal (lazy load).
- Kualitas hasil optimasi harus cukup untuk mengenali desain rim.
- Format dan dimensi ditetapkan di SRS (saat ini WebP; pratinjau penuh maksimal 1200 px dan thumbnail maksimal 400 px sisi terpanjang).

**Pagination dan urutan.** Dengan koleksi awal belasan rim, semua rim tampil di satu halaman. Pemicu perubahan: tambahkan pagination atau load more jika koleksi melewati kira-kira 50 rim. Urutan default terbaru dulu.

**Performa.** Katalog harus tetap responsif seiring bertambahnya rim, gambar, dan pengunjung. Target 100 sampai 1.000 pengunjung adalah target jangkauan, bukan benchmark performa. Angka performa terukur dan kondisi pengujiannya ditetapkan di SRS dan rencana pengujian.

## 8. Keamanan, SEO, Aksesibilitas, dan Analytics

**Keamanan admin**

- Hanya satu akun admin (owner); pendaftaran publik dinonaktifkan di Supabase Auth.
- Row Level Security (RLS) aktif di semua tabel: pengunjung hanya boleh membaca rim Published; tulis, ubah, dan hapus hanya untuk owner.
- Otorisasi ditegakkan di sisi server dan di kebijakan database, bukan dengan menyembunyikan URL admin.
- Rate limit pada login admin dan pada endpoint publik yang mengembalikan data rim.
- Kunci layanan (service role dan sejenisnya) hanya disimpan di environment server dan tidak pernah sampai ke browser.

**Keamanan pengambilan gambar dari Roblox**

- Browser hanya mengirim Asset ID; server membangun sendiri alamat permintaan ke Roblox dan tidak pernah menerima URL dari browser.
- Gambar hanya diunduh dari host yang terdaftar secara persis, tanpa mengikuti redirect, dengan batas waktu dan batas ukuran, dan tipe file diperiksa dari isi file, bukan dari header atau ekstensi.
- Hasil unduhan selalu diproses ulang menjadi WebP sebelum disimpan.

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

**Kepemilikan.** Semua aset rim yang ditampilkan di situs ini berasal dari akun Roblox milik owner, dan thumbnail diambil dari aset tersebut. Pada MVP tidak ada rencana menampilkan aset milik orang lain.

**Disclaimer.** Situs menampilkan pernyataan jelas (misalnya di footer) bahwa ini proyek penggemar tidak resmi dan tidak berafiliasi dengan Roblox Corporation maupun pengembang Car Driving Indonesia. Nama CDID dan Roblox dipakai hanya untuk menjelaskan konteks. Teks yang dipakai: "Unofficial fan site. Not affiliated with Roblox or Car Driving Indonesia."

**Referensi desain.** Pola UI/UX dari situs lain diperlakukan sesuai bagian 6.4: tidak ada penyalinan konten, kode, atau aset.

**Ketentuan layanan.** Sebelum deploy, owner memeriksa ketentuan Roblox terkait penggunaan nama, aset, endpoint thumbnail, dan penayangan ulang thumbnail, serta ketentuan penggunaan komersial/non-komersial pada layanan hosting yang dipilih.

## 10. Success Criteria dan Non-Functional

MVP dianggap berhasil jika owner bisa mengelola koleksi sendiri dan pengunjung bisa menemukan rim lalu menyalin Asset ID tanpa hambatan.

**Kriteria keberhasilan**

- Owner bisa membuat, melihat, mengubah, dan menghapus rim lewat dashboard admin.
- Owner bisa menambahkan gambar rim cukup dengan memasukkan Asset ID (atau upload manual), serta mengelola brand, tag, color, dan finish.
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

Stack utama sudah dipilih. Penyimpanan gambar memakai Supabase Storage untuk MVP; Cloudflare R2 menjadi opsi migrasi nanti.

| Lapisan | Pilihan | Catatan |
| --- | --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS |  |
| Database dan Auth | Supabase PostgreSQL dan Supabase Auth | RLS aktif |
| Penyimpanan gambar | Supabase Storage (MVP); Cloudflare R2 opsi nanti | Berubah dari v0.3. Semua panggilan storage lewat satu modul agar migrasi nanti hanya mengganti modul itu |
| Sumber gambar | Thumbnail Roblox lewat Asset ID | Endpoint publik Roblox tanpa API key; stabilitas tidak dijamin, jadi hasil selalu disalin |
| Hosting | Vercel | Cek ketentuan penggunaan non-komersial |
| Version control | GitHub |  |

**Alasan memakai Supabase Storage.** Dengan belasan gambar berukuran kecil, total ukuran masih jauh di bawah batas gratis, dan memakai satu layanan lebih sederhana daripada dua (kredensial dan CORS tambahan). R2 tetap valid jika koleksi atau trafik tumbuh jauh.

**Alur gambar**

1. Owner memasukkan Roblox Asset ID di dashboard dan menekan tombol ambil dari Roblox.
2. Server (server action) memanggil endpoint thumbnail publik Roblox dan hanya melanjutkan jika statusnya selesai.
3. Server mengunduh gambar dengan pembatasan keamanan (bagian 8).
4. Server memproses gambar menjadi dua ukuran (thumbnail dan pratinjau penuh, misalnya dengan sharp) dalam format WebP.
5. Kedua file diunggah ke Supabase Storage.
6. Database hanya menyimpan key gambar, bukan filenya.
7. Katalog memuat thumbnail dari Supabase Storage; versi penuh hanya dimuat saat dibutuhkan.

Upload manual memakai langkah 4 sampai 7 dengan file dari owner.

**Ketergantungan pada Roblox.** Katalog publik tidak memanggil Roblox saat dibuka. Jika endpoint Roblox berubah atau tidak tersedia, hanya fitur pengambilan gambar yang terpengaruh; gambar yang sudah tersimpan tetap tampil, dan owner bisa memakai upload manual. Kode integrasi Roblox dipisah dalam satu modul sendiri.

**Biaya.** Target biaya nol atau mendekati nol. Sebelum deploy, owner memeriksa batas free tier terbaru dan ketentuan penggunaan Supabase dan Vercel, lalu meninjaunya lagi seiring pertumbuhan. Termasuk memeriksa apakah proyek free tier dijeda saat lama tidak aktif.

**Backup dan pemulihan**

- Ekspor data Supabase (CSV atau dump) sekitar sebulan sekali dan setelah perubahan besar.
- Gambar dari Roblox bisa diambil ulang lewat Asset ID; file yang diunggah manual tetap disimpan owner di perangkat sendiri.
- Delete di admin bersifat permanen dengan konfirmasi; untuk menyembunyikan rim, gunakan Draft.

## 12. Open Decisions, Future, dan Rilis

Sebagian besar keputusan sudah ditutup; sisanya dibahas saat requirements dan desain sistem.

**Keputusan terbuka**

1. Nilai akhir Color dan Surface Finish, serta definisi Chrome vs Polished. Rim multi-warna dievaluasi setelah koleksi lengkap.
2. Daftar akhir tag Build dan Style, termasuk pemisahan Track vs Motorsport.
3. Slug: sudah diputuskan (D1). Yang masih terbuka hanya apakah URL lama dialihkan saat slug diubah manual.
4. Perilaku pencocokan search dan atribut mana yang dicari: sudah diputuskan di SRS (Stage 6).
5. Logika kombinasi filter: sudah diputuskan di SRS (Stage 6).
6. Ditutup di v0.4: pemrosesan gambar memakai WebP, pratinjau penuh maksimal 1200 px, thumbnail maksimal 400 px, dibuat dengan sharp.
7. Ditutup di v0.4: Supabase Storage untuk MVP, R2 opsi nanti.
8. Teks umpan balik Copy Asset ID (berhasil dan gagal): sudah diputuskan di SRS (Stage 6).
9. Tata letak katalog: sudah diputuskan di `docs/design-direction.md`.
10. Pilihan alat analytics.
11. Domain (ditunda sampai mendekati deploy).
12. Baru: pengambilan nama aset otomatis dari Roblox. Butuh API key Roblox dan belum diuji apakah bisa membaca aset milik sendiri maupun aset lain.
13. Baru: daftar lengkap nilai status thumbnail Roblox. Sejauh ini terlihat Completed dan Blocked; nilai lain diperlakukan sebagai tidak dikenal dan ditolak.

**Pertimbangan masa depan (di luar MVP).** Favorit pengunjung, akun pengunjung, kiriman komunitas beserta persetujuan dan moderasi, dan fitur penemuan tambahan. Dipertimbangkan hanya jika perilaku dan minat pengguna nyata membenarkan kompleksitasnya.

Arah bertahap untuk kiriman user, dicatat agar keputusan sekarang tidak menutup jalannya:

- Masalah utamanya kepemilikan: Asset ID itu publik, sehingga sistem tidak bisa membedakan aset milik pengirim dari aset orang lain tanpa verifikasi.
- Tahap 1: pengirim wajib menyatakan aset itu miliknya atau ia punya izin, semua kiriman berstatus menunggu, dan owner meninjau sebelum publish (disertai tombol lapor dan proses takedown).
- Tahap 2: login lewat Roblox (OAuth) untuk membuktikan identitas akun Roblox pengirim. Kelayakan teknis untuk verifikasi kepemilikan perlu diteliti dulu.
- Tahap 3: pencocokan creator aset dengan akun pengirim jika API mendukungnya. Creator bukan satu-satunya kriteria karena aset bisa dimiliki group.
- Dampak data: kolom pemilik rim (`owner_id`), status baru seperti menunggu tinjauan, dan kebijakan RLS baru. Semua rim yang ada sekarang milik owner, jadi pengisian awalnya mudah.
- Yang disiapkan sekarang: kode integrasi Roblox tidak memeriksa hak akses di dalamnya, sehingga bisa dipakai ulang oleh alur lain. Otorisasi tetap ada di server action yang memanggilnya.

**Pendekatan rilis.** Rilis pertama fokus pada alur inti:

- Owner mengelola data rim, mengambil gambar lewat Asset ID, dan mempublikasikan.
- Pengunjung menjelajah, mencari, dan menyaring rim Published.
- Pengunjung menyalin Asset ID langsung dari kartu.
- Owner meminta masukan dari teman terhadap batch pertama sebelum rilis publik.

Fitur komunitas, akun, dan personalisasi tidak boleh menunda rilis awal.
