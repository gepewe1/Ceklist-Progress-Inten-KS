# Progress Tracker SNBT — TO 1–7 (Diisi Guru Mapel)

Aplikasi web untuk **guru mapel** mengecek progress siswa di **7 Try Out (TO 1–7)**, untuk 2 mapel (pilih lewat tab Mapel):

### 1. TPS SNBT — 4 subtes
  - **PU** — Penalaran Umum
  - **PPU** — Pengetahuan & Pemahaman Umum
  - **PBM** — Pemahaman Bacaan & Menulis
  - **PK** — Pengetahuan Kuantitatif

### 2. Literasi Bahasa Indonesia — dibagi 3 kelompok bacaan
  - **Saintek:** Bio (Biologi), Fis (Fisika), Kim (Kimia)
  - **Soshum:** Sej (Sejarah), Geo (Geografi), Sos (Sosiologi), Eko (Ekonomi)
  - **Sastra**
- Per subtes, guru mencentang: **Kerja** (sudah mengerjakan) dan **Kaji** (sudah kaji ulang / bahas soal), plus mengisi **Skor** (0–1000)
- Ada kolom **Catatan Guru** per siswa per TO, dan identitas guru pengisi (nama guru, mapel, kelas yang diampu, tanggal update)

## Cara membaca status
- **Belum** — belum ada satu pun langkah dikerjakan
- **⏳ Proses** — sebagian subtes sudah kerja / kaji
- **✅ Selesai** — keempat subtes sudah Kerja + Kaji (progres 100%)

## Menu Admin (PIN)
Menu **Export CSV / Export JSON / Import JSON / Cetak-PDF / Reset** tidak tampil untuk pengunjung biasa — hanya muncul setelah admin menekan **🔒 Menu Admin** dan memasukkan PIN.

- Pertama kali di perangkat admin: admin membuat PIN-nya sendiri (tidak ada PIN bawaan di kode)
- PIN disimpan sebagai hash SHA-256 di perangkat itu saja; ada tombol **Ganti PIN** dan **Kunci Menu**
- Menu terkunci lagi saat tab ditutup
- Catatan: situs statis tanpa login server, jadi PIN ini pengaman tampilan di perangkat, bukan keamanan tingkat server. Data tiap perangkat memang terpisah (localStorage masing-masing), jadi Export/Reset di perangkat siswa tidak menyentuh data di perangkat guru.

## Fitur
- Rekap Semua TO: kartu TO 1–7 berisi jumlah & % siswa selesai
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
