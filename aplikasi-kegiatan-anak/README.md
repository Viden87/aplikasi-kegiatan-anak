# 🌟 Bintang Kecil — Checklist Kegiatan Anak

Aplikasi web (PWA) untuk mencatat daftar kegiatan harian anak dengan tampilan **ceria, penuh warna, dan menyenangkan**. Setiap kegiatan punya **kotak centang**, **poin**, dan ada **rekap total poin mingguan**.

Aplikasi ini bisa dipasang di layar utama Android dan berjalan seperti aplikasi biasa (fullscreen, tanpa address bar, bisa offline setelah dibuka pertama kali).

---

## ✨ Fitur

- ✅ **Checklist kegiatan harian** yang dikelompokkan otomatis menjadi **Pagi, Siang, Sore, Malam**.
- ⭐ **Poin untuk setiap kegiatan** — bisa diatur saat menambah/mengubah kegiatan (tombol − / +, atau pilihan cepat 5, 10, 15, 20, 25, 50; bebas 1–999).
- 🏆 **Poin Minggu Ini** — kartu rekap yang menjumlahkan poin dari **Senin sampai Minggu**, lengkap dengan grafik batang poin harian dan penanda hari ini.
- 💜 **Kartu kemajuan** — persentase lingkaran, jumlah kegiatan selesai, poin hari ini, dan 🔥 streak hari beruntun.
- 🎉 **Perayaan** — konfeti, suara ceria, getaran, dan pesan spesial saat semua kegiatan selesai.
- ➕ **Tambah, ubah, hapus kegiatan** — nama, ikon emoji, waktu, dan poin.
- ⚙️ **Pengaturan** — nama anak, suara ceria on/off, dan reset centang hari ini.
- 📅 **Otomatis ganti hari** — centang hari sebelumnya tetap tersimpan untuk rekap mingguan.
- 📱 **PWA** — bisa diinstal di Android, ikon sendiri, dan bekerja offline.
- 💾 Data tersimpan otomatis di perangkat (localStorage), tanpa perlu akun atau internet.

### Poin bawaan (total 100 poin/hari)

| Kegiatan | Poin |
|---|---:|
| Bangun pagi | 5 |
| Rapikan tempat tidur | 5 |
| Mandi pagi | 5 |
| Sikat gigi | 5 |
| Sarapan sehat | 5 |
| Berangkat sekolah | 10 |
| Makan siang | 5 |
| Tidur siang | 5 |
| Kerjakan PR / belajar | 20 |
| Bermain di luar | 5 |
| Bantu orang tua | 10 |
| Makan malam | 5 |
| Baca buku | 10 |
| Sikat gigi & tidur | 5 |

Semua daftar dan poin bisa diubah sesuka hati dari aplikasi.

---

## 📲 Cara memasang di Android

PWA perlu dibuka lewat alamat **https** (atau http localhost) agar bisa diinstal. Pilih salah satu cara gratis berikut:

### Cara 1 — Netlify Drop (paling mudah, tanpa akun teknis)

1. Buka <https://app.netlify.com/drop> di komputer.
2. Seret (drag & drop) **folder `aplikasi-kegiatan-anak`** ke halaman tersebut.
3. Netlify memberi alamat seperti `https://nama-acak.netlify.app` (HTTPS otomatis).
4. Buka alamat itu di **Chrome Android**.
5. Ketuk menu **⋮ → "Instal aplikasi"** (atau **"Tambahkan ke Layar utama"**).
6. Selesai! Ikon ⭐ **Bintang Kecil** muncul di layar utama dan aplikasi bisa dibuka seperti aplikasi biasa — bahkan tanpa internet.

### Cara 2 — GitHub Pages

1. Buat repositori baru di GitHub, unggah seluruh isi folder `aplikasi-kegiatan-anak`.
2. Masuk **Settings → Pages**, pilih branch `main` dan folder `/ (root)`, simpan.
3. Buka alamat `https://username.github.io/nama-repo/` di Chrome Android → **⋮ → "Instal aplikasi"**.

### Cara 3 — Coba dulu tanpa hosting

- Buka `index.html` langsung di browser komputer/HP (mis. lewat aplikasi File Manager). Semua fitur dan penyimpanan data berjalan, hanya saja tombol "Instal aplikasi" dan mode offline PWA baru aktif jika dibuka lewat http/https.

> **Tips:** Data tersimpan di browser yang dipakai. Gunakan Chrome yang sama saat membuka aplikasi. Jika data browser dihapus (Clear browsing data), data kegiatan juga terhapus.

---

## 📁 Struktur file

```
aplikasi-kegiatan-anak/
├── index.html            # Halaman utama aplikasi
├── styles.css            # Tampilan ceria & responsif
├── app.js                # Logika: checklist, poin, rekap mingguan, konfeti, suara
├── manifest.webmanifest  # Identitas PWA (nama, ikon, warna)
├── sw.js                 # Service worker untuk mode offline
├── icons/
│   ├── icon.svg          # Ikon vektor
│   ├── icon-192.png      # Ikon 192×192
│   └── icon-512.png      # Ikon 512×512 (juga maskable)
└── README.md
```

Tidak ada proses build — cukup file statis.

---

## 🛠️ Kustomisasi

- **Daftar & poin kegiatan awal:** ubah `DEFAULTS` di bagian atas `app.js`.
- **Emoji yang tersedia di pemilih ikon:** ubah `EMOJIS` di `app.js`.
- **Warna & gaya:** ubah variabel warna di `:root` pada `styles.css`.
- **Nama aplikasi:** `index.html` (`<title>`, `.brand h1`), `manifest.webmanifest` (`name`, `short_name`).
- **Font:** aplikasi mencoba memuat **Fredoka** dari Google Fonts; jika offline/terblokir, otomatis memakai font sistem.

### Cara kerja poin mingguan

- Setiap kegiatan yang dicentang memberikan poin sesuai nilai kegiatan saat ini.
- Poin harian = jumlah poin kegiatan yang selesai pada tanggal tersebut.
- **Poin Minggu Ini** = jumlah poin Senin–Minggu pada minggu berjalan (mulai ulang otomatis setiap hari Senin).
- Riwayat 60 hari terakhir disimpan untuk perhitungan streak dan rekap.

---

## 🧪 Catatan teknis

- Mematuhi preferensi *reduced motion*: jika animasi dikurangi di perangkat, konfeti tidak ditampilkan.
- Data disimpan dengan kunci `bintang-kecil-v1` di `localStorage`.
- Suara memakai Web Audio API (tanpa file audio).
- Konfeti memakai `<canvas>`.
- Service worker melakukan cache-first untuk aset lokal sehingga aplikasi tetap tampil walau offline.
