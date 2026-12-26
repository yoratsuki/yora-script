<div align="center">

# ✍️ Yora Script (v1.8.2)

**Editor naskah lokal ringan (zero-dependency Node.js) ala Windows 11 Notepad dengan penghitung durasi Voice Over, mode teleprompter, tab khusus Prompt, dan auto-save penuh — dibuat dengan tema navy (`#0B132B`) & cyan (`#38BDF8`).**

![Version](https://img.shields.io/badge/version-v1.8.2-38BDF8?style=for-the-badge)
![Runtime](https://img.shields.io/badge/Node.js-18+-10b981?style=for-the-badge&logo=node.js&logoColor=white)
![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-0B132B?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-f59e0b?style=for-the-badge)

</div>

![Yora Script Preview](preview.png)

## 🔗 Bagian dari Ekosistem Yora

Yora Script melengkapi workflow lokal konten manga bersama repo Yora lainnya:
- **[yora-script](https://github.com/yoratsuki/yora-script)** — Tulis naskah, kelola koleksi prompt, hitung durasi VO, dan baca lewat teleprompter.
- **[yora-reader](https://github.com/yoratsuki/yora-reader)** — Baca manga lokal & kirim crop panel.
- **[yora-paint](https://github.com/yoratsuki/yora-paint)** — Edit panel & bikin thumbnail.
- **[yora-studio](https://github.com/yoratsuki/yora-studio)** — Rakit & export video Shorts (9:16) dan Long-form (16:9).

## ✨ Fitur Utama

- **Multi-Tab Editor & Auto-Save Penuh**:
  - Tampilan tab ala Windows 11 Notepad lengkap dengan drag-and-drop untuk mengurutkan ulang tab.
  - Coretan tanpa judul otomatis tersimpan ke `data/drafts/` dan dipulihkan lagi saat aplikasi dibuka ulang (`data/session.json`).
  - File yang dibuka dari folder aktif maupun file eksternal lewat **"Buka File..."** / klik kanan Explorer langsung di-save ke file aslinya tanpa bikin duplikat.
- **Tab Khusus Prompt (`prth.txt`)**:
  - Terpisah di sisi kiri tab bar, otomatis memecah blok prompt berdasarkan pemisah `---` atau `===`.
  - Setiap prompt tampil sebagai kartu yang bisa langsung diedit, disalin (`Copy`), ditambah, atau dihapus — otomatis tersinkron ke `prth.txt`.
- **Kalkulasi Durasi Voice Over (VO) Real-Time**:
  - Menghitung jumlah kata, jeda titik tiga (`...` / `…`), dan estimasi durasi total (atau khusus **teks yang sedang diblok** / `PILIHAN`).
  - Popover kalibrasi untuk mengatur kecepatan baca (**WPM**), bobot jeda `...` (detik), dan jeda ganti baris (detik).
- **Target Durasi & Outline `BAGIAN` Otomatis**:
  - Pilihan target per tab: **Bebas**, **Shorts ≤60d** (bar indikator *Aman / Mepet / Lewat*), **Kepikiran 3–8m**, dan **Review 8m+**.
  - Baris berawalan `BAGIAN 1`, `BAGIAN 2`, dst. otomatis berubah jadi tombol navigasi cepat lengkap dengan estimasi durasi tiap bagian.
- **Mode Baca / Teleprompter (`F9`)**:
  - Tampilan teks besar ramah rekaman dengan sorotan baris aktif (`↑` / `↓` atau klik baris).
  - Auto-scroll halus (`Spasi` play/pause) dengan slider kecepatan dan ukuran huruf.
- **Template Cepat**:
  - Metadata YouTube, Naskah Shorts (Ngenalin Cerita), Naskah Kepikiran Cerita, Naskah Review Bercerita, dan Kartu Bank Ide Manga.
- **Find & Replace (`Ctrl+F` / `Ctrl+H`)**:
  - Mendukung highlight langsung di Mode Tulis maupun kartu di Mode Prompt, opsi Case Sensitive (`Aa`), ganti satu per satu, atau ganti semua.
- **Sidebar & Pengelolaan File**:
  - Otomatis mendeteksi folder Desktop (atau folder `notes/` lokal), serta bisa diganti ke folder lain kapan saja.
  - Pencarian judul dan isi file, filter folder, tambah folder, rename/pindah folder, hapus file, buka folder di Explorer, serta dukungan banyak ekstensi teks/kode (`.txt`, `.md`, `.js`, `.html`, `.css`, `.json`, `.srt`, `.vtt`, dll. hingga 5 MB; file biner otomatis ditolak).
- **Seleksi Double-Click Rapi**:
  - 2x klik satu kata otomatis memangkas spasi/whitespace di awal & akhir seleksi sehingga hanya teksnya yang terblok (tidak ikut spasi belakang di Chromium Windows).
- **Single-Window & Integrasi Windows**:
  - Membuka file lewat klik kanan Explorer langsung masuk sebagai tab baru di jendela Yora Script yang sama (via SSE + `BroadcastChannel`).
  - Drag-and-drop file teks dari Explorer membuka file sebagai tab coretan sementara agar tidak mengotori folder utama.

## 🚀 Kebutuhan & Cara Menjalankan

### Kebutuhan
- **[Node.js 18+](https://nodejs.org/)** — zero NPM dependencies (tidak perlu `npm install`).
- **Google Chrome / Microsoft Edge** (direkomendasikan agar launcher `YoraScript.exe` bisa membuka mode jendela app terpisah).

### Clone Repo
```bash
git clone https://github.com/yoratsuki/yora-script.git
cd yora-script
```

### Jalankan di Windows
- **Mode Aplikasi (Direkomendasikan):** Klik dua kali **`YoraScript.exe`** — menjalankan `server.js` tanpa jendela CMD dan membuka jendela app terpisah memakai `chrome-profile/` lokal.
  - Untuk mem-build ulang `YoraScript.exe` dari source (`YoraScriptLauncher.cs`), jalankan **`Buat YoraScript EXE.bat`** (memakai compiler `csc.exe` bawaan .NET Windows).
- **Mode Batch / Terminal:** Klik dua kali **`start.bat`**, atau jalankan:
  ```bash
  node server.js
  ```
  Lalu buka **`http://localhost:3459`** di browser.
- **Integrasi Klik Kanan Explorer (Opsional):**
  - Jalankan **`Pasang Klik Kanan.vbs`** untuk menambahkan menu **"Edit di Yora Script"**.
  - Jalankan **`Hapus Klik Kanan.vbs`** untuk menghapus menu tersebut.
- Saat selesai, klik tombol **Power (`⏻`)** di kanan atas untuk menyimpan dan mematikan server dengan rapi.

## ⌨️ Shortcut Keyboard

| Shortcut | Fungsi |
| :--- | :--- |
| `Ctrl+S` | Simpan file / coretan aktif |
| `Ctrl+Shift+S` | Simpan ke folder aktif (`Save As`) |
| `Ctrl+N` / `Alt+N` | Buat tab coretan baru |
| `Ctrl+B` | Buka / tutup sidebar |
| `Ctrl+F` | Cari teks (otomatis mengisi teks yang diblok) |
| `Ctrl+H` | Cari & Ganti |
| `F9` | Ganti Mode Tulis / Mode Baca (Teleprompter) |
| `Spasi` *(Mode Baca)* | Play / Pause auto-scroll |
| `↑` / `↓` *(Mode Baca)* | Geser baris aktif |
| `Tab` *(Editor)* | Sisipkan 4 spasi |
| `Esc` | Tutup Cari/Ganti, modal, atau keluar Mode Baca |

## 📁 Struktur Project

```text
yora-script/
├── server.js                  # Zero-dependency HTTP & SSE server (127.0.0.1:3459)
├── public/
│   ├── index.html             # Shell UI (tab bar, sidebar, toolbar, mode Tulis/Baca/Prompt)
│   ├── style.css              # Tema navy (#0B132B) & cyan (#38BDF8)
│   ├── app.js                 # Logic editor, auto-save, kalkulasi VO, prompt cards & shortcuts
│   └── favicon.ico            # Ikon browser
├── YoraScriptLauncher.cs      # Source C# launcher Windows (single-window app mode)
├── YoraScript.exe             # Binary launcher hasil compile
├── Buat YoraScript EXE.bat    # Rebuild YoraScript.exe dengan csc.exe bawaan Windows
├── Buat Shortcut Desktop.vbs  # Helper pembuat shortcut Desktop dengan ikon resmi
├── Pasang Klik Kanan.vbs      # Tambah menu klik kanan "Edit di Yora Script"
├── Hapus Klik Kanan.vbs       # Hapus menu klik kanan "Edit di Yora Script"
├── start.bat                  # Launcher CMD sederhana
├── yora-script.ico            # Ikon resmi aplikasi
├── preview.png                # Screenshot preview README (data contoh)
├── LICENSE                    # Lisensi MIT
├── data/                      # (Di-ignore) config.json, session.json & drafts/ lokal
├── notes/                     # (Di-ignore) Folder cadangan catatan lokal
└── chrome-profile/            # (Di-ignore) Profil Chrome/Edge khusus mode app
```

> Semua data pribadi (`config.json`, `data/`, `notes/`, `scripts/`, `chrome-profile/`, `backups/`, `exports/`, serta file media besar) diblokir oleh `.gitignore` sehingga tidak ikut ter-commit ke git.

### Endpoint API Lokal

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/api/ping` | Cek status server |
| `GET` | `/api/events` | Stream SSE untuk membuka file di jendela yang sama |
| `POST` | `/api/open-in-existing` | Kirim path file ke jendela Yora Script yang sedang aktif |
| `GET` / `POST` | `/api/config` | Baca / ubah lokasi folder catatan aktif |
| `POST` | `/api/open-folder` | Buka folder catatan aktif di Windows Explorer |
| `POST` | `/api/pick-file` | Buka dialog pilih file Windows |
| `POST` | `/api/external/open` | Buka file teks eksternal dari path asli |
| `POST` | `/api/external/save` | Simpan langsung ke file eksternal yang sudah dibuka |
| `GET` | `/api/notes` | Daftar & pencarian isi file di folder aktif (`?q=...`) |
| `GET` / `POST` / `DELETE` | `/api/note` | Baca, simpan, atau hapus file di folder aktif |
| `POST` | `/api/note/rename` | Ganti nama atau pindahkan file antar folder |
| `POST` | `/api/folder` | Buat subfolder baru di folder aktif |
| `GET` / `POST` / `DELETE` | `/api/draft` | Kelola auto-save coretan tanpa judul |
| `GET` / `POST` | `/api/session` | Simpan & pulihkan tab terbuka serta pengaturan editor |
| `POST` | `/api/shutdown` | Matikan server lokal dengan aman |

---

## 📄 Lisensi

MIT License © 2026 Yora — lihat file [LICENSE](LICENSE).

<div align="center">

dibuat untuk workflow naskah & Voice Over lokal yang ringan dan fokus.

</div>
