<div align="center">

# ✍️ Yora Script (v2.0.4)

**Editor naskah lokal ringan (zero-dependency Node.js) bergaya Soft Matte Minimalist — Dual-Pane Split Studio dengan Document Sheet, panel Kartu Prompt (`prth.txt`), penghitung durasi Voice Over, Mode Baca 3 tema kertas, dan auto-save penuh.**

![Version](https://img.shields.io/badge/version-v2.0.4-62C4F5?style=for-the-badge&labelColor=1A1D24)
![Runtime](https://img.shields.io/badge/Node.js-18+-4ADE80?style=for-the-badge&logo=node.js&logoColor=white&labelColor=1A1D24)
![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-1A1D24?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-F59E0B?style=for-the-badge&labelColor=1A1D24)

</div>

![Yora Script Preview](preview.png)

## 🔗 Bagian dari Ekosistem Yora

Yora Script melengkapi workflow lokal konten manga bersama repo Yora lainnya:
- **[yora-script](https://github.com/yoratsuki/yora-script)** — Tulis naskah, kelola kartu prompt, hitung durasi VO, dan baca lewat Mode Baca yang nyaman di mata.
- **[yora-reader](https://github.com/yoratsuki/yora-reader)** — Baca manga lokal & kirim crop panel.
- **[yora-paint](https://github.com/yoratsuki/yora-paint)** — Edit panel & bikin thumbnail.
- **[yora-studio](https://github.com/yoratsuki/yora-studio)** — Rakit & export video Shorts (9:16) dan Long-form (16:9).

## ✨ Fitur Utama

- **Dual-Pane Split Studio (3 Panel Floating & Resizable)**:
  - Gaya **Soft Matte Minimalist** (`#121418` / `#1A1D24` / `#22262F`, aksen `#62C4F5` lembut, ikon SVG monokrom) dengan celah panel `6px`, `border-radius: 12px`, dan scrollbar tipis `6px`.
  - **Panel Kiri (`PROYEK`)**, **Panel Tengah (Editor / Mode Baca)**, dan **Panel Kanan (`Kartu Prompt` / `prth.txt`)** bisa dilipat & di-resize (tersimpan otomatis di `localStorage`; double-click gutter untuk reset lebar).
- **Lembar Dokumen Halus ("Document Sheet") di Mode Edit**:
  - Meja panel tengah `#14171E` menopang lembar dokumen `#1C2029` dengan judul dokumen aktif di bagian atas & garis pemisah tipis.
  - Pilihan lebar halaman **`Sedang`** (`760px`) | **`Luas`** (`960px`, default) | **`Penuh`** (`100%`) tersimpan di `localStorage`.
  - Teks isi soft warm off-white `#D8DEE9` (`line-height: 1.65`) + 3 font offline bawaan Windows 11: **`Sans`** (`Segoe UI Variable Text` / `Segoe UI`), **`Buku`** (`Georgia` / `Cambria` serif), dan **`Mono`** (`Cascadia Code` / `Consolas`).
- **Mode Baca Bersih (3 Tema Kertas & Tanpa Gimik)**:
  - Panel kiri & kanan otomatis sembunyi agar fokus penuh pada naskah (tanpa auto-scroll/teleprompter dan tanpa kotak/garis highlight paragraf).
  - Tipografi khusus baca: default **`22px`** (`16px–32px` via `A-`/`A+`), `line-height: 1.6`, jarak antar-paragraf lega (`margin-bottom: 1.8em`), dan switcher lebar **`Sedang`** (`760px`) | **`Luas`** (`960px`, default) | **`Lega`** (`1200px`) terpisah dari Mode Edit di `localStorage`.
  - **3 Suasana Kertas 1-klik**: **Gelap Hangat** (`#161618` / `#E5E1D8`), **Sepia Gelap / Malam** (`#1E1B18` / `#E8DCC8`), dan **Kertas Terang Lembut** (`#F4F1EA` / `#2B2926`).
  - `padding-bottom: 45vh` agar paragraf terakhir bisa di-scroll ke tengah monitor + **reading progress bar `2px`** tipis di bawah Top Bar.
- **Panel Kanan `Kartu Prompt` (`prth.txt`)**:
  - Tampil langsung berdampingan dengan editor — 1-klik **`Copy`**, inline **`Edit`** / **`Selesai`**, **`Tambah`**, **`Hapus`**, dan **`Pilih/Ganti file`**.
  - Tetap memakai format pemisah `---` / `===` agar kompatibel 100% dengan file `prth.txt` lama.
- **Multi-Tab, Auto-Save Penuh & Dukungan File Non-TXT**:
  - Auto-save untuk coretan (`data/drafts/`), catatan lokal, maupun file eksternal di lokasi aslinya (tanpa bikin duplikat), lengkap dengan pemulihan sesi (`data/session.json`) dan drag-to-reorder tab.
  - Mendukung penuh **HTML, CSS, SCSS, JS, TS, JSX/TSX, Vue, Svelte, JSON, XML, SVG, YAML, TOML, Python, PHP, SQL, SRT/VTT, dotfile (`.gitignore`, `.env`, `.editorconfig`), subfolder bertingkat, serta file UTF-8 BOM & UTF-16LE/BE** (file biner asli tetap ditolak aman).
- **Kalkulasi Durasi Voice Over (VO) & Outline `BAGIAN` Otomatis**:
  - Menghitung kata, jeda elipsis (`...` / `…`), durasi total atau khusus seleksi (`PILIHAN`), kalibrasi WPM/bobot jeda, target durasi (`Bebas`, `Shorts ≤60d`, `Kepikiran 3–8m`, `Review 8m+`), dan tombol lompat cepat `BAGIAN N`.
- **Floating Find & Replace (`Ctrl+F` / `Ctrl+H`)**:
  - Melayang di pojok kanan atas area editor tanpa menggeser layout, mendukung Case Sensitive (`Aa`), Ganti satu/Semua, serta menyorot kartu prompt yang cocok.
- **Seleksi Double-Click Rapi & Single-Window Windows**:
  - 2x klik satu kata otomatis memangkas spasi/whitespace berlebih; membuka file dari klik kanan Explorer langsung masuk sebagai tab baru di jendela Yora Script yang sama (SSE + `BroadcastChannel`).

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
| `Ctrl+Shift+S` | Simpan ke folder aktif (`Save As` / Salinan) |
| `Ctrl+N` / `Alt+N` | Buat tab naskah baru |
| `Ctrl+B` | Buka / tutup panel `PROYEK` kiri |
| `Ctrl+F` | Buka floating Cari teks (otomatis mengisi teks yang diblok) |
| `Ctrl+H` | Buka floating Cari & Ganti |
| `F9` | Ganti mode `Edit` ↔ `Mode Baca` |
| `Tab` *(Editor / Kartu Prompt)* | Sisipkan 4 spasi |
| `Esc` | Tutup Cari/Ganti, modal, atau kembali dari `Mode Baca` ke `Edit` |

## 📁 Struktur Project

```text
yora-script/
├── server.js                  # Zero-dependency HTTP & SSE server (127.0.0.1:3459)
├── public/
│   ├── index.html             # Shell UI 3-panel, SVG monokrom & Mode Baca
│   ├── style.css              # Tema Soft Matte Minimalist + Document Sheet + 3 tema baca
│   ├── app.js                 # Logic editor, Split Studio, kartu prompt, VO & shortcuts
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
| `GET` | `/api/ping` | Cek status server & versi (`2.0.4`) |
| `GET` | `/api/events` | Stream SSE untuk membuka file di jendela yang sama |
| `POST` | `/api/open-in-existing` | Kirim path file ke jendela Yora Script yang sedang aktif |
| `GET` / `POST` | `/api/config` | Baca / ubah lokasi folder catatan aktif |
| `POST` | `/api/open-folder` | Buka folder catatan aktif di Windows Explorer |
| `POST` | `/api/pick-file` | Buka dialog pilih file Windows |
| `POST` | `/api/external/open` | Buka file teks eksternal dari path asli (UTF-8 / BOM / UTF-16LE/BE) |
| `POST` | `/api/external/save` | Simpan langsung ke file eksternal yang sudah dibuka |
| `GET` | `/api/notes` | Daftar & pencarian isi file (termasuk subfolder proyek & non-TXT) |
| `GET` / `POST` / `DELETE` | `/api/note` | Baca, simpan, atau hapus file di folder aktif |
| `POST` | `/api/note/rename` | Ganti nama atau pindahkan file antar subfolder |
| `POST` | `/api/folder` | Buat folder / subfolder baru di folder aktif |
| `GET` / `POST` / `DELETE` | `/api/draft` | Kelola auto-save coretan tanpa judul |
| `GET` / `POST` | `/api/session` | Simpan & pulihkan tab terbuka serta pengaturan editor |
| `POST` | `/api/shutdown` | Matikan server lokal dengan aman |

---

## 📄 Lisensi

MIT License © 2026 Yora — lihat file [LICENSE](LICENSE).

<div align="center">

dibuat untuk workflow naskah & Voice Over lokal yang ringan dan fokus.

</div>
