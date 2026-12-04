# Panduan Menghubungkan ke Google Sheets (Mode LIVE)

Setelah langkah ini selesai:
- Semua guru mengisi di web yang sama, data masuk ke **1 Google Sheet bersama**
- Semua guru & siswa bisa **melihat live** (otomatis refresh 30 detik / tombol Refresh Live)
- Yang bisa **mengisi/mengubah hanya guru yang login** (pilih kode guru + PIN, seperti sebelumnya)
- Siswa = mode lihat saja, semua tombol edit terkunci

## Langkah Yuga (sekali saja, ±10 menit)

### 1. Buat Google Sheet baru
1. Buka https://sheets.google.com → **Blank spreadsheet**
2. Beri nama, misalnya: `Progress SNBT Inten KS`
3. Biarkan kosong — tab data akan dibuat otomatis oleh script

### 2. Pasang script backend
1. Di Sheet itu: menu **Extensions → Apps Script**
2. Hapus semua isi editor, lalu **tempel seluruh isi file `apps-script/Code.gs`** dari repo ini
3. Klik ikon **Save** (disket)
4. (Opsional tapi disarankan) Jalankan fungsi `setup` sekali: pilih `setup` di dropdown fungsi → **Run** → setujui izin akses Sheet

### 3. Deploy sebagai Web App
1. Klik **Deploy → New deployment**
2. Jenis: **Web app**
3. Isi:
   - **Execute as: Me**
   - **Who has access: Anyone**  ← penting, supaya siswa bisa melihat tanpa login Google
4. Klik **Deploy** → setujui izin (Advanced → Go to project → Allow, bila muncul peringatan)
5. **Salin URL Web App** yang muncul (bentuknya `https://script.google.com/macros/s/AKfyc.../exec`)

### 4. Kirim URL itu ke Muse di chat
Muse akan memasukkan URL-nya ke kode (`APPS_SCRIPT_URL` di `script.js`), push ke GitHub, dan memverifikasi mode live-nya jalan.

> Setiap kali file `Code.gs` diubah di kemudian hari, harus **Deploy → Manage deployments → Edit → Version: New version** supaya perubahan aktif. URL tetap sama.

## Cara kerja setelah live
- Guru: buka web → **🔒 Menu Admin** → pilih kode guru → PIN → semua kolom terbuka untuk diisi; setiap centang/skor/catatan otomatis tersimpan ke Sheet (status “☁ Tersimpan ke Sheets” di kanan atas)
- Guru lain & siswa: buka web yang sama → langsung melihat data terbaru (mode lihat saja)
- Nama siswa ditambah oleh guru mana pun akan muncul di semua perangkat (maksimal ±30 detik)
- Di Sheet, data tersimpan di 3 tab: `Siswa`, `Progress`, `Catatan` — bisa sekaligus dipakai untuk rekap manual

## Catatan keamanan (jujur)
- Login guru (kode + PIN) adalah pengaman di tampilan web; URL Apps Script ada di kode publik repo. Untuk pemakaian internal sekolah ini umumnya cukup, tapi jangan simpan data sensitif (nilai resmi, data pribadi lengkap) di sistem ini.
- Jangan bagikan link Google Sheet-nya untuk diedit publik; yang dibagikan cukup link web-nya.
