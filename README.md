# SISTEM SKPI — POLITEKNIK PGRI BANTEN
**Sistem Informasi Pengelolaan & Penerbitan Surat Keterangan Pendamping Ijazah (SKPI)**  
*Sesuai PRD Revisi v1.2, Master Prompt Teknis, dan Format Resmi 3 Halaman Dokumen Politeknik PGRI Banten*

---

## 1. Fitur Utama Sistem

1. **Dua Aktor Saja (Tanpa Role Tambahan):**
   - **Mahasiswa:** Registrasi mandiri via landing page (otomatis aktif tanpa approval), login via NIM/Email, melengkapi profil, mengisi form wizard 9 langkah, menyimpan draft, mengunggah bukti pendukung, menyetujui pernyataan kebenaran data, submit, dan langsung melihat/mencetak dokumen PDF resmi.
   - **Admin:** Login via Username/Email, dashboard analitik & ringkasan, manajemen akun mahasiswa (aktif/nonaktif, reset password), manajemen pengajuan & arsip SKPI, ekspor data (Excel & CSV), manajemen 6 program studi, kurikulum & Capaian Pembelajaran (CP), konfigurasi institusi, dan audit trail aktivitas.
2. **Penerbitan PDF Langsung & Otomatis:**
   - Tidak ada proses approval/verifikasi admin sebagai syarat cetak/unduh PDF.
   - Begitu pengajuan dikirim, sistem langsung membuat nomor referensi resmi (contoh: `118/SK/AK/PPB/2026`) dan menerbitkan dokumen siap cetak.
3. **Mendukung 6 Program Studi Politeknik PGRI Banten:**
   - D3 Teknik Mesin (dengan Capaian Pembelajaran resmi sesuai lampiran PDF)
   - D3 Teknik Elektronika
   - D3 Manajemen Informatika
   - S1 Terapan / D4 Bisnis Digital
   - S1 Terapan / D4 MSDM (Manajemen Sumber Daya Manusia)
   - S1 Terapan / D4 Bisnis dan Manajemen Ritel
4. **Format Dokumen Resmi 3 Halaman (A4 Portrait):**
   - **Halaman 1:** Kop surat resmi, judul dokumen, nomor referensi, narasi pengantar, **Bagian 1 (Identitas Diri Pemegang SKPI)**, dan **Bagian 2 (Identitas Penyelenggara Program)**.
   - **Halaman 2:** **Bagian 3 (Informasi Kualifikasi & Hasil yang Dicapai)** memuat 3.1 Capaian Pembelajaran (Kemampuan Bidang Kerja & Penguasaan Pengetahuan), 3.2.1 Prestasi/Penghargaan, dan 3.2.2 Keikutsertaan Organisasi.
   - **Halaman 3:** 3.2.3 Sertifikat Keahlian, 3.2.4 Kerja Praktik/Magang, 3.2.5 Proyek Akhir, dan area Pengesahan Tanda Tangan & Cap Ketua Program Studi.

---

## 2. Kredensial Akun Bawaan (Default Seed Data)

### A. Akun Administrator
- **URL Login:** `/login` (Pilih tab **Administrator**)
- **Username:** `admin` (atau email: `admin@politeknikpgribanten.ac.id`)
- **Password:** `AdminPassword123!`
- **Akses:** Portal Admin (`/admin/dashboard`)

### B. Akun Mahasiswa Contoh (Sesuai Lampiran PDF)
- **Nama:** Dymas Maulana
- **NIM:** `1621210068`
- **Program Studi:** D3 Teknik Mesin
- **Password:** `Mahasiswa123!`
- **Pengajuan SKPI:** Sudah terkirim dengan nomor `118/SK/AK/PPB/2020` (siap dicetak langsung)

### C. Registrasi Mahasiswa Baru
- Mahasiswa baru dapat langsung mendaftar melalui tombol **Daftar Mahasiswa** pada Landing Page (`/register`).
- Akun langsung aktif otomatis tanpa menunggu verifikasi atau persetujuan pihak kampus.

---

## 3. Cara Menjalankan Aplikasi

### Kebutuhan Sistem:
- Node.js versi 18+ atau 20+
- Package Manager: `npm` atau `pnpm`

### Langkah-langkah:

1. **Masuk ke direktori project:**
   ```bash
   cd d:\PROJECT\SKPI
   ```

2. **Generate Prisma Client & Migrasi Database (Jika Diperlukan):**
   ```bash
   npx prisma generate
   npx prisma db push
   node prisma/seed.js
   ```

3. **Menjalankan Server Development:**
   ```bash
   npm run dev
   # atau
   pnpm dev
   ```
   Aplikasi akan berjalan pada: `http://localhost:3000`

4. **Menjalankan Mode Produksi:**
   ```bash
   npm run build
   npm run start
   ```

5. **Menjalankan Pengujian Otomatis (Test Suite):**
   ```bash
   node tests/test-flow.js
   ```

---

## 4. Struktur Direktori Utama

```
d:\PROJECT\SKPI\
├── prisma\
│   ├── schema.prisma          # Skema database relasional lengkap
│   └── seed.js                # Seeding 6 prodi, CP resmi TM, akun admin & mahasiswa
├── src\
│   ├── app\
│   │   ├── page.tsx           # Landing page publik responsif
│   │   ├── login\page.tsx     # Unified login (Mahasiswa & Admin)
│   │   ├── register\page.tsx  # Pendaftaran mahasiswa mandiri
│   │   ├── dashboard\         # Portal Mahasiswa (Overview, Wizard SKPI, Profil)
│   │   │   ├── page.tsx
│   │   │   ├── skpi\page.tsx  # Wizard 9 langkah + simpan draft + direct print
│   │   │   └── profile\page.tsx
│   │   ├── admin\             # Portal Admin
│   │   │   ├── dashboard\     # Ringkasan KPI & statistik
│   │   │   ├── students\      # Manajemen akun mahasiswa
│   │   │   ├── submissions\   # Arsip pengajuan & cetak ulang
│   │   │   ├── study-programs\# Master 6 program studi
│   │   │   ├── learning-outcomes\ # Master Capaian Pembelajaran (CP)
│   │   │   ├── institution\   # Konfigurasi institusi & SK pendirian
│   │   │   └── audit-logs\    # Catatan audit aktivitas sistem
│   │   ├── skpi-doc\[id]\     # Halaman dokumen A4 resmi 3 halaman siap cetak
│   │   └── api\               # REST API Handlers (Auth, Submission, Upload, Admin)
│   ├── components\            # Komponen UI bersama
│   └── lib\                   # Utilitas (Prisma, Auth JWT/Bcrypt, Penomoran Dokumen)
├── uploads\                   # Direktori penyimpanan berkas bukti privat
└── tests\
    └── test-flow.js           # Automated test suite komprehensif
```

---

## 5. Ringkasan Pengujian

Seluruh alur telah diuji melalui automated test suite (`tests/test-flow.js`) dengan hasil:
- [x] Master data Politeknik PGRI Banten & 6 Program Studi valid
- [x] Capaian Pembelajaran D3 Teknik Mesin tepat 9 butir kerja & 7 butir pengetahuan sesuai PDF
- [x] Autentikasi Admin & Proteksi Role berfungsi
- [x] Registrasi Mahasiswa Baru aktif otomatis tanpa approval
- [x] Login Mahasiswa via NIM / Email berfungsi
- [x] Pengisian & Penyimpanan Draft SKPI tersimpan relasional
- [x] Submit SKPI menerbitkan nomor dokumen & PDF siap cetak instan
- [x] Arsip Admin memuat pengajuan & mendukung ekspor Excel/CSV
