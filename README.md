# Progress Tracker SNBT — TO 4–12 (Diisi Guru Mapel)

Aplikasi web untuk **guru mapel** mengecek progress siswa di **9 Try Out (TO 4–12)**, untuk 2 mapel (pilih lewat tab Mapel):

### 1. TPS SNBT — 5 bagian
  - **PU** — Penalaran Umum
  - **PPU/PBM** — Pengetahuan & Pemahaman Umum + Pemahaman Bacaan & Menulis (digabung jadi satu)
  - **PK** — Pengetahuan Kuantitatif
  - **PM** — Penalaran Matematika
  - **LBE** — Literasi Bahasa Inggris

### 2. Literasi Bahasa Indonesia — dibagi 3 kelompok bacaan
  - **Saintek:** Bio (Biologi), Fis (Fisika), Kim (Kimia)
  - **Soshum:** Sej (Sejarah), Geo (Geografi), Sos (Sosiologi), Eko (Ekonomi)
  - **Sastra**
- Per bagian (subtes / kelompok bacaan), guru memberi **satu ceklis**: sudah melakukan progress atau belum. 
- Ada kolom **Catatan Guru** per siswa per TO, dan identitas guru pengisi (nama guru, mapel, kelas yang diampu, tanggal update)

## Cara membaca status
- **Belum** — belum ada satu pun langkah dikerjakan
- **⏳ Proses** — sebagian bagian sudah diceklis
- **✅ Selesai** — semua bagian di TO itu sudah diceklis (progres 100%)

## Menu Admin (akun per guru)
Menu **Export CSV / Export JSON / Import JSON / Cetak-PDF / Reset** tidak tampil untuk pengunjung biasa — hanya muncul setelah guru login lewat **🔒 Menu Admin**.

- Hanya guru dalam daftar yang bisa membuat akun: **YG, BL, OD, ID, ER, SN, DD, FZ, IN, JM, SI, AK, BQ, SK, Stefen, Nita** (16 guru; sistem membatasi maks. **18 akun**, 2 slot tersisa untuk nama tambahan)
- Cara daftar/login: pilih kode/nama guru → bila belum terdaftar, buat PIN pribadi; bila sudah, masukkan PIN itu
- PIN **4–6 karakter** (kolom isian otomatis berhenti di 6)
- **Reset PIN:** di modal login guru yang sudah terdaftar ada tombol “Reset PIN guru … (daftar ulang)” — tap 2× untuk menghapus akun guru itu di perangkat ini lalu daftar ulang dengan PIN baru. Reset hanya menghapus akun/PIN di perangkat itu, **data progress siswa tidak ikut terhapus**. PIN tersimpan hanya di perangkat guru masing-masing, jadi reset tidak bisa dilakukan dari server / perangkat lain.
- PIN disimpan sebagai hash SHA-256 per guru di perangkat itu saja; ada tombol **Ganti PIN** dan **Kunci Menu**; menu terkunci lagi saat tab ditutup
- Guru yang login otomatis tercatat sebagai Guru Pengisi
- PIN lama versi 1-PIN-bersama tidak berlaku lagi — guru mendaftar ulang dengan kode namanya
- Catatan: situs statis tanpa login server, jadi ini pengaman tampilan di perangkat, bukan keamanan tingkat server. Data tiap perangkat memang terpisah (localStorage masing-masing), jadi Export/Reset di perangkat siswa tidak menyentuh data di perangkat guru.

## Fitur
- Rekap Semua TO: kartu TO 4–12 berisi jumlah & % siswa selesai
- Matriks Siswa × TO: progres % tiap siswa di semua TO + total
- Tambah siswa satu-satu atau massal (tempel daftar nama, 1 baris = 1 siswa, format `Nama;Kelas`)
- Cari siswa & filter status (Belum / Proses / Selesai)
- Daftar siswa sama untuk semua TO — ganti tab TO untuk mengisi TO lain
- Tersimpan otomatis di browser guru (localStorage)
- **Export CSV** (untuk rekap di Excel/Sheets), **Export/Import JSON** (backup), **Cetak / Simpan PDF**
- Reset semua data

## Cara pakai
Buka `index.html` di browser. Selesai — tanpa server, tanpa akun.

## Taruh di GitHub + online gratis (GitHub Pages)
1. Buat repo baru di github.com (Public), misalnya `snbt-progress-tracker`
2. Upload file: `index.html`, `style.css`, `script.js`, `README.md` → Commit
3. **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**
4. Live di `https://<username>.github.io/snbt-progress-tracker/`

## Struktur
```
snbt-progress-tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Privasi
Data hanya tersimpan di browser guru yang mengisi. Tidak dikirim ke mana pun. Gunakan Export CSV/JSON untuk backup berkala.
