<div align="center">

# 📦 SITTA UT

### Sistem Informasi Terpadu Tata Kelola Bahan Ajar
**Universitas Terbuka**

![Vue.js](https://img.shields.io/badge/Vue.js-2.x-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)

<br>

Aplikasi web untuk mengelola inventaris bahan ajar, tracking delivery order (DO),  
dan monitoring stok bahan ajar di seluruh Unit Program Belajar Jarak Jauh (UPBJJ).

</div>

---

## 📑 Daftar Isi

- [Fitur Utama](#-fitur-utama)
- [Arsitektur Sistem](#-arsitektur-sistem)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Struktur Folder](#-struktur-folder)
- [Prasyarat](#-prasyarat)
- [Instalasi & Menjalankan](#-instalasi--menjalankan)
- [Panduan Penggunaan](#-panduan-penggunaan)
- [API Endpoint](#-api-endpoint)
- [Skema Data](#-skema-data)
- [Screenshot](#-screenshot)
- [Kontributor](#-kontributor)

---

## ✨ Fitur Utama

### 📊 Dashboard
- Ringkasan sistem dan navigasi cepat ke seluruh modul
- Informasi tanggal real-time
- Status sistem aktif

### 📦 Manajemen Inventaris Stok
| Fitur | Keterangan |
|-------|------------|
| **Tabel Data Lengkap** | Menampilkan kode, judul, kategori, UPBJJ, lokasi rak, harga, stok/safety, catatan, dan status |
| **Tambah Bahan Ajar** | Form modal untuk menambah data bahan ajar baru |
| **Edit Data** | Edit semua field data bahan ajar via modal |
| **Hapus Data** | Hapus data dengan konfirmasi dialog |
| **Detail Lengkap** | Modal detail menampilkan semua informasi termasuk harga satuan, total nilai stok, dan catatan |
| **Filter UPBJJ** | Filter berdasarkan wilayah UPBJJ (Jakarta, Surabaya, Makassar, dll.) |
| **Filter Kategori** | Filter berdasarkan kategori matakuliah (MK Wajib, MK Pilihan, Praktikum, Problem-Based) |
| **Pencarian** | Cari berdasarkan judul atau kode bahan ajar |
| **Sorting** | Urutkan berdasarkan Judul (A-Z / Z-A), Stok (Terendah / Tertinggi), Harga (Terendah / Tertinggi) |
| **Indikator Status** | Badge otomatis: Aman (hijau), Menipis (kuning), Kosong (merah) |
| **Re-order Alert** | Notifikasi jumlah item yang perlu re-order |
| **Estimasi Nilai Stok** | Total estimasi nilai stok berdasarkan harga × quantity |

### 🚚 Tracking Delivery Order
| Fitur | Keterangan |
|-------|------------|
| **Input DO** | Form input Delivery Order dengan nomor DO otomatis |
| **Pilih Paket** | Pilih paket bahan ajar beserta detail isi dan harga |
| **Pilih Ekspedisi** | Reguler (3-5 hari) atau Ekspres (1-2 hari) |
| **Timeline Perjalanan** | Riwayat perjalanan paket dengan timeline visual |
| **Data Tracking** | Daftar semua DO dengan status, ekspedisi, dan total tagihan |

### 💾 Persistensi Data
- Semua data tersimpan **permanen** di file `dataBahanAjar.js` (bukan hanya di cache browser)
- Setiap operasi CRUD otomatis menyimpan ke file via REST API
- Data tidak hilang saat refresh atau restart browser

---

## 🏗 Arsitektur Sistem

```
┌──────────────────────────────────────────────────────────────┐
│                        BROWSER                                │
│  ┌────────────┐  ┌────────────────┐  ┌───────────────────┐   │
│  │ index.html │  │   stok.html    │  │  tracking.html    │   │
│  │ Dashboard  │  │  Inventaris    │  │  Tracking DO      │   │
│  └────────────┘  └───────┬────────┘  └────────┬──────────┘   │
│                          │                     │              │
│                  ┌───────┴─────────────────────┴───────┐      │
│                  │          dataBahanAjar.js            │      │
│                  │     (Vue.js 2 Instance + Data)       │      │
│                  └───────┬─────────────────────┬───────┘      │
│                          │                     │              │
│                  ┌───────┴───────┐     ┌───────┴───────┐      │
│                  │  stok-app.js  │     │tracking-app.js│      │
│                  │   (Mixin)     │     │   (Mixin)     │      │
│                  └───────┬───────┘     └───────┬───────┘      │
│                          │                     │              │
│                          ▼                     ▼              │
│                  ┌─────────────────────────────────────┐      │
│                  │     POST /api/save (fetch API)      │      │
│                  └──────────────────┬──────────────────┘      │
└─────────────────────────────────────┼────────────────────────┘
                                      │ HTTP
┌─────────────────────────────────────┼────────────────────────┐
│                     NODE.JS SERVER  │                         │
│                  ┌──────────────────┴──────────────────┐      │
│                  │          server.js                   │      │
│                  │     Express.js (port 5500)           │      │
│                  │  ┌────────────┐ ┌────────────────┐  │      │
│                  │  │   Static   │ │  POST /api/save│  │      │
│                  │  │   Files    │ │  (Write File)  │  │      │
│                  │  └────────────┘ └───────┬────────┘  │      │
│                  └─────────────────────────┼──────────┘       │
│                                            │ fs.writeFile     │
│                                   ┌────────┴────────┐         │
│                                   │ dataBahanAjar.js│         │
│                                   │   (Database)    │         │
│                                   └─────────────────┘         │
└──────────────────────────────────────────────────────────────┘
```

### Alur Data

1. **Mixin Pattern** — Setiap halaman memiliki mixin sendiri (`StokAppMixin` / `TrackingAppMixin`) yang didefinisikan **sebelum** `dataBahanAjar.js` dimuat
2. **Single Vue Instance** — `dataBahanAjar.js` membuat instance Vue dengan data dan mixin gabungan
3. **Reactivity** — Vue.js 2 reactivity system mengelola state dan UI secara otomatis
4. **Persist on Mutation** — Setiap operasi CRUD memanggil `persistData()` yang mengirim `POST /api/save`
5. **File Write** — Server Express menerima data JSON dan menulis ulang `dataBahanAjar.js`

---

## 🛠 Teknologi yang Digunakan

| Teknologi | Versi | Fungsi |
|-----------|-------|--------|
| **Vue.js** | 2.x (CDN) | Framework reaktif untuk UI |
| **Node.js** | 18+ | Runtime server |
| **Express.js** | 5.x | Web server & REST API |
| **CORS** | 2.8.x | Cross-Origin Resource Sharing |
| **Lucide Icons** | Latest (CDN) | Ikon SVG modern |
| **Google Fonts (Inter)** | Latest | Tipografi modern |
| **Vanilla CSS** | — | Styling kustom dengan CSS variables |

### CDN Dependencies (Tidak perlu install)
- `https://cdn.jsdelivr.net/npm/vue@2` — Vue.js 2
- `https://unpkg.com/lucide@latest` — Lucide Icons
- `https://fonts.googleapis.com/css2?family=Inter` — Font Inter

---

## 📂 Struktur Folder

```
STSI/
├── 📄 server.js              # Express.js server (static files + API)
├── 📄 dataBahanAjar.js        # Database file (Vue instance + semua data)
├── 📄 package.json            # NPM dependencies & scripts
├── 📄 .gitignore              # Git ignore rules
├── 📄 README.md               # Dokumentasi (file ini)
│
├── 📄 index.html              # Halaman Dashboard
├── 📄 stok.html               # Halaman Manajemen Inventaris Stok
├── 📄 tracking.html           # Halaman Tracking Delivery Order
│
├── 📁 css/
│   └── 📄 style.css           # Stylesheet global (design system)
│
├── 📁 js/
│   ├── 📄 stok-app.js         # Vue mixin untuk halaman Inventaris
│   └── 📄 tracking-app.js     # Vue mixin untuk halaman Tracking
│
└── 📁 node_modules/           # Dependencies (auto-generated, git-ignored)
```

### Penjelasan File

| File | Deskripsi |
|------|-----------|
| `server.js` | Server Express yang melayani file statis dan menyediakan endpoint `POST /api/save` untuk menyimpan data ke file |
| `dataBahanAjar.js` | Berfungsi sebagai "database" — berisi instance Vue.js dengan seluruh data (stok, tracking, paket, daftar UPBJJ, kategori) |
| `index.html` | Halaman utama dashboard dengan kartu navigasi ke modul Stok dan Tracking |
| `stok.html` | Halaman CRUD inventaris bahan ajar dengan tabel, filter, sort, search, dan modal detail/edit/add |
| `tracking.html` | Halaman input Delivery Order dan daftar tracking dengan timeline perjalanan |
| `css/style.css` | Design system global: CSS variables, layout sidebar, kartu glassmorphism, tabel, badge, animasi |
| `js/stok-app.js` | Vue mixin berisi computed properties (filter, sort), methods CRUD, dan `persistData()` |
| `js/tracking-app.js` | Vue mixin berisi form handling, auto-generate nomor DO, dan `persistData()` |

---

## 📋 Prasyarat

Pastikan sudah terinstal di komputer Anda:

- **Node.js** versi 18 atau lebih baru — [Download](https://nodejs.org/)
- **npm** (sudah termasuk dalam instalasi Node.js)
- **Git** (opsional, untuk clone repository)

Verifikasi instalasi:
```bash
node --version    # Minimal v18.x.x
npm --version     # Minimal v9.x.x
```

---

## 🚀 Instalasi & Menjalankan

### 1. Clone Repository

```bash
git clone https://github.com/MuhammadDias/SITTA-UT.git
cd SITTA-UT
```

### 2. Install Dependencies

```bash
npm install
```

Perintah ini akan menginstal `express` dan `cors` dari `package.json`.

### 3. Jalankan Server

```bash
npm start
```

Atau:
```bash
node server.js
```

### 4. Buka di Browser

```
http://localhost:5500
```

> **Catatan:** Jangan gunakan Live Server (extension VS Code) karena data tidak akan tersimpan permanen. Gunakan `node server.js` agar fitur penyimpanan ke file berfungsi.

### Opsional: Expose ke Internet (Tunneling)

Jika ingin mengakses dari luar jaringan lokal menggunakan Cloudflare Tunnel:

```bash
cloudflared tunnel --url http://localhost:5500
```

---

## 📖 Panduan Penggunaan

### Dashboard (`index.html`)
1. Buka `http://localhost:5500`
2. Klik **"Buka Inventaris"** untuk masuk ke manajemen stok
3. Klik **"Lacak Pengiriman"** untuk masuk ke tracking DO

### Manajemen Inventaris (`stok.html`)

#### Menambah Bahan Ajar
1. Klik tombol **"Tambah Bahan Ajar"** (pojok kanan atas)
2. Isi form: Kode, Judul, Kategori, UPBJJ, Lokasi Rak, Harga, Stok, Safety Stock
3. Klik **"Tambah Data"**
4. Data tersimpan otomatis ke file

#### Mengedit Data
1. Klik ikon ✏️ (pensil) pada baris yang ingin diedit
2. Ubah field yang diinginkan
3. Klik **"Simpan Perubahan"**

#### Menghapus Data
1. Klik ikon 🗑️ (trash) pada baris yang ingin dihapus
2. Konfirmasi penghapusan

#### Melihat Detail
1. Klik ikon 👁️ (mata) pada baris yang ingin dilihat
2. Modal detail menampilkan semua informasi termasuk harga dan total nilai stok

#### Filter & Sort
- Gunakan dropdown **"Filter Wilayah"** untuk filter berdasarkan UPBJJ
- Gunakan dropdown **"Kategori Matakuliah"** untuk filter berdasarkan kategori
- Gunakan dropdown **"Urutkan Berdasarkan"** untuk sorting
- Gunakan field **"Cari Bahan Ajar"** untuk pencarian
- Klik **"Reset"** untuk menghapus semua filter

### Tracking DO (`tracking.html`)

#### Membuat Delivery Order Baru
1. Nomor DO terisi otomatis (auto-increment)
2. Isi **NIM** dan **Nama Mahasiswa**
3. Pilih **Paket Bahan Ajar** (detail isi dan harga akan muncul)
4. Pilih **Layanan Ekspedisi** (Reguler atau Ekspres)
5. Klik **"Konfirmasi & Simpan DO"**
6. Data DO tersimpan dan muncul di daftar tracking

---

## 🔌 API Endpoint

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/` | Menyajikan `index.html` (Dashboard) |
| `GET` | `/stok.html` | Halaman Manajemen Inventaris |
| `GET` | `/tracking.html` | Halaman Tracking DO |
| `POST` | `/api/save` | Menyimpan seluruh data ke `dataBahanAjar.js` |

### POST `/api/save`

**Request Body (JSON):**
```json
{
  "stok": [...],
  "tracking": {...},
  "paket": [...],
  "upbjjList": [...],
  "kategoriList": [...],
  "pengirimanList": [...]
}
```

**Response Success:**
```json
{
  "success": true,
  "message": "Data berhasil disimpan ke file."
}
```

**Response Error:**
```json
{
  "error": "Gagal menyimpan data."
}
```

---

## 📊 Skema Data

### Objek Stok (Bahan Ajar)
```javascript
{
  kode: "EKMA4116",           // Kode unik bahan ajar
  judul: "Pengantar Manajemen", // Judul bahan ajar
  kategori: "MK Wajib",       // Kategori: MK Wajib | MK Pilihan | Praktikum | Problem-Based
  upbjj: "Jakarta",           // Wilayah UPBJJ
  lokasiRak: "R1-A3",         // Lokasi penyimpanan di rak
  harga: 65000,               // Harga satuan (Rupiah)
  qty: 28,                    // Jumlah stok tersedia
  safety: 20,                 // Batas minimum safety stock
  catatanHTML: "<em>Edisi 2024</em>" // Catatan (mendukung HTML)
}
```

### Objek Tracking (Delivery Order)
```javascript
{
  "DO2025-0001": {
    nim: "123456789",          // NIM Mahasiswa
    nama: "Rina Wulandari",   // Nama Mahasiswa
    status: "Dalam Perjalanan", // Status pengiriman
    ekspedisi: "JNE",         // Nama ekspedisi
    tanggalKirim: "2025-08-25", // Tanggal kirim
    paket: "PAKET-UT-001",    // Kode paket yang dikirim
    total: 120000,             // Total harga (Rupiah)
    perjalanan: [              // Riwayat perjalanan
      {
        waktu: "2025-08-25 10:12:20",
        keterangan: "Penerimaan di Loket: TANGSEL"
      }
    ]
  }
}
```

### Objek Paket
```javascript
{
  kode: "PAKET-UT-001",       // Kode unik paket
  nama: "PAKET IPS Dasar",    // Nama paket
  isi: ["EKMA4116", "EKMA4115"], // Daftar kode bahan ajar
  harga: 120000               // Harga paket (Rupiah)
}
```

---

## 🖼 Screenshot

> Jalankan aplikasi dan akses `http://localhost:5500` untuk melihat tampilan.

| Halaman | URL |
|---------|-----|
| Dashboard | `http://localhost:5500/` |
| Inventaris Stok | `http://localhost:5500/stok.html` |
| Tracking DO | `http://localhost:5500/tracking.html` |

---

## 👥 Kontributor

| Nama | Peran |
|------|-------|
| **Muhammad Dias** | Developer |

---

## 📝 Lisensi

Project ini menggunakan lisensi [ISC](https://opensource.org/licenses/ISC).

---

<div align="center">

**SITTA UT** — Sistem Informasi Terpadu Tata Kelola Bahan Ajar  
Universitas Terbuka © 2025

</div>
