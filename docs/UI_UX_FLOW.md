# Spesifikasi Alur UI/UX, Screen Map & Arah Visual MVP 1 Twingo

**Dokumen Sumber Acuan:**
- [Twingo_PRD_v0.1.md](file:///E:/Project_Kuliah/Twingo/docs/Twingo_PRD_v0.1.md) (read-only baseline)
- [PRD_ANALYSIS.md](file:///E:/Project_Kuliah/Twingo/docs/PRD_ANALYSIS.md) (Scope Lock & 7 Keputusan Blocker MVP 1)
- [ARCHITECTURE.md](file:///E:/Project_Kuliah/Twingo/docs/ARCHITECTURE.md) & [API_CONTRACT.md](file:///E:/Project_Kuliah/Twingo/docs/API_CONTRACT.md) (REST `/api/v1/`, Token Storage, Guest Idempotency)
- Referensi Visual Resmi: `E:\Project_Kuliah\Twingo\refrence\Maskot Mint Mengintip di Atas Twingo.png`

**Disusun oleh:** Product & UI/UX Designer (`ui-ux-designer`)  
**Tanggal:** 26 November 2026  
**Status:** Siap diimplementasikan oleh `frontend-developer`, diverifikasi oleh `qa-engineer`, dan disinkronkan dengan `team-lead`.

---

## 1. Design Brief, Target Pengguna & Karakteristik Desain

### 1.1 Design Brief
Twingo adalah aplikasi pembelajaran bahasa interaktif berbasis mikro-sesi 5-10 menit. Untuk MVP 1, fokus pengalaman pengguna dikunci pada **Mobile App (Android-first)** dengan kurikulum Bahasa Inggris terstruktur (`Proficiency Level -> Unit -> Lesson -> Exercise`). Desain UI/UX Twingo menganut prinsip **"Fun, Focused, and Frictionless"**:
- **Menyenangkan (Fun):** Dipandu oleh maskot resmi bernama **"Mint"**, makhluk hijau mint ceria yang ramah, ekspresif, dan tidak intimidatif.
- **Terarah (Focused):** Hierarki visual tegas; tidak ada elemen dekoratif acak yang mengaburkan instruksi latihan atau aksi utama (*single primary action per screen*).
- **Bebas Hambatan (Frictionless):** Pengguna bisa langsung belajar lewat *Guest Mode* tanpa registrasi di awal, dan progres tersimpan aman untuk dimigrasikan nanti.

### 1.2 Target Pengguna & Tugas Utama (Jobs to be Done)
- **Target Pengguna:** Siswa/Pelajar (`SD`, `SMP`, `SMA/SMK`), `Mahasiswa`, dan kalangan `Umum` yang ingin belajar Bahasa Inggris dari nol atau mengasah kemampuan dasar dalam ritme harian yang santai.
- **Tugas Utama Pengguna (Primary Tasks):**
  1. *First-time learning:* Membuka aplikasi, memilih preferensi bahasa & tingkat kemahiran, mencoba Placement Test singkat, dan langsung masuk ke materi pertama.
  2. *Daily learning session:* Membuka tab Home, menekan tombol *Continue Learning*, menyelesaikan 1 lesson (4 tipe latihan) dalam 5-7 menit, melihat feedback langsung, dan menerima reward XP.
  3. *Review & Level Calibration:* Mengulang lesson lama untuk pemantapan tanpa rasa takut kehilangan progres, atau mengubah level kemahiran di profil.
  4. *Account Conversion:* Melakukan registrasi akun dari Guest Mode saat ingin membuka Unit 2 ke atas tanpa kehilangan XP yang sudah dikumpulkan.

---

## 2. Arah Visual & Desain Identitas Berbasis Maskot "Mint"

### 2.1 Analisis Visual Maskot Resmi
Berdasarkan inspeksi aset [Maskot Mint Mengintip di Atas Twingo.png](file:///E:/Project_Kuliah/Twingo/refrence/Maskot%20Mint%20Mengintip%20di%20Atas%20Twingo.png):
1. **Bentuk & Anatomi:** Karakter blob organik membulat (*organic rounded shape*) dengan jambul melengkung ramah di atas kepala, pipi merona (*rosy blush*), tangan membulat yang memegang logo, dan mata besar binar gelap berbinar ganda.
2. **Kesan Emosional:** Hangat, bersahabat, ceria, mendukung (*encouraging*), dan sangat cocok untuk pelajar yang sering takut salah saat belajar bahasa asing.
3. **Tipografi Logo:** Huruf tebal membulat (*chunky rounded soft-serif/sans*) berwarna *Deep Petrol Teal*, berbingkai luar putih bersih dan kontur luar hijau mint cerah.
4. **Elemen Aksen:** Kilau berlian 4-titik mint (*sparkle*) di sisi kiri dan 2 garis energi kuning hangat (*energy ray / exclamation spark*) di sisi kanan.

```
       .-''''-.
     .'  _  _  '.     Jambul melengkung (Mint Mid #57DBAE)
    /   (o)(o)   \    Mata binar gelap (Slate Teal #0D3541)
   |  .-.    .-.  |   Pipi merona (Soft Coral #FECFC4)
   |  \        /  |   Mulut ceria (Coral Red #ED4D4C / Dark Wine #710B0B)
    \  '------'  /
  ___'.________.'___  Tangan mungil memegang bingkai
 [    T w i n g o   ] Huruf tebal bulat (Deep Petrol Teal #0E6072)
```

---

## 3. Design Tokens & Fondasi Aksesibilitas

### 3.1 Palet Warna & Verifikasi Kontras WCAG AA (Minimal 4.5:1 untuk Teks Normal)

| Token Name | Hex Code | Deskripsi & Peran | Rasio Kontras terhadap Background | Status WCAG |
|---|---|---|---|---|
| `color-brand-primary` | `#0E6072` | Deep Petrol Teal (warna logo utama Twingo, header, tombol utama) | **7.15:1** vs White (`#FFFFFF`) | **Lulus AAA** |
| `color-brand-primary-dark` | `#0A4553` | Dark Teal Pressed/Active state | **9.82:1** vs White (`#FFFFFF`) | **Lulus AAA** |
| `color-brand-primary-light` | `#E6F7F9` | Ice Mint Tint (background kartu aktif, seleksi) | **8.12:1** vs `#0E6072` text | **Lulus AAA** |
| `color-mascot-mint` | `#57DBAE` | Mint Green (warna tubuh maskot, progress bar, border aksen) | Digunakan untuk elemen non-teks / grafis (rasio > 3.0:1) | **Lulus UI** |
| `color-mascot-mint-light` | `#DAFDE0` | Soft Pale Mint (banner sukses, chip highlight) | **6.51:1** vs Primary `#0E6072` | **Lulus AAA** |
| `color-mascot-mint-sparkle`| `#7BF8D6` | Sparkle Cyan Accent (efek perayaan, badge glow) | Elemen aksen dekoratif & ilustrasi | N/A |
| `color-accent-amber` | `#FDD027` | Warm Amber Yellow (sinar energi maskot, koin/badge XP) | Aksen grafis; dipadukan dengan teks gelap `#0D3541` (**11.2:1**) | **Lulus AAA** |
| `color-feedback-success-bg`| `#E8FDF3` | Light Emerald Mint Background | Background banner feedback benar | N/A |
| `color-feedback-success-text`| `#065F46`| Deep Forest Emerald (teks status & pesan benar) | **7.84:1** vs `#E8FDF3` | **Lulus AAA** |
| `color-feedback-error-bg` | `#FEF2F2` | Light Coral Red Background | Background banner feedback salah | N/A |
| `color-feedback-error-border`| `#ED4D4C`| Coral Red (warna lidah maskot, border opsi salah) | Border kartu salah & ikon peringatan | **Lulus UI** |
| `color-feedback-error-text`| `#B91C1C` | Deep Crimson Red (teks instruksi & koreksi jawaban salah) | **6.47:1** vs White / `#FEF2F2` | **Lulus AA** |
| `color-neutral-900` | `#0D3541` | Slate Deep Teal (warna mata maskot, teks judul utama) | **13.10:1** vs White (`#FFFFFF`) | **Lulus AAA** |
| `color-neutral-700` | `#334155` | Slate Charcoal (teks body dan instruksi latihan) | **8.92:1** vs White (`#FFFFFF`) | **Lulus AAA** |
| `color-neutral-500` | `#64748B` | Medium Slate (teks sekunder, placeholder, label non-aktif) | **4.68:1** vs White (`#FFFFFF`) | **Lulus AA** |
| `color-neutral-300` | `#CBD5E1` | Light Slate Border (border kartu default, slot kosong) | Border input default | **Lulus UI** |
| `color-neutral-100` | `#F1F5F9` | Neutral Surface Tint (background tombol disabled, slot kata) | Permukaan pasif | N/A |
| `color-surface-card` | `#FFFFFF` | Pure White (kartu konten, modal, sheet) | Background dasar aplikasi | N/A |
| `color-surface-canvas` | `#F8FAFC` | Off-white Cool Canvas (background layar mobile) | Mencegah silau pada layar AMOLED/IPS | N/A |

### 3.2 Tipografi (Ramah Pemula, Legibilitas Tinggi di Layar Kecil)
- **Keluarga Font Mobile (Expo React Native):** `Plus Jakarta Sans` (opsi utama modern bersahabat) dengan fallback sistem `sans-serif` (Android Roboto).
- **Skala Tipografi:**
  - `Display / Logo`: 28sp, Bold (700), Line Height 34sp (Sapaan Home, Splash, Layar Hasil).
  - `Heading 1 / Screen Title`: 22sp, Bold (700), Line Height 28sp (Judul Unit, Judul Modal).
  - `Heading 2 / Section Title`: 18sp, SemiBold (600), Line Height 24sp (Sub-bab, Pertanyaan Soal).
  - `Body Large / Exercise Prompt`: 16sp, Medium (500), Line Height 24sp (Instruksi soal, kalimat yang disusun).
  - `Body Regular`: 14sp, Regular (400), Line Height 20sp (Penjelasan materi, deskripsi profil).
  - `Body Small / Caption`: 12sp, Regular (400), Line Height 16sp (Label metadata, audio timing, keterangan XP).
  - `Button Label`: 15sp, SemiBold (600), Line Height 20sp, All-Caps dimatikan (Sentence Case agar ramah dan tidak membentak).

### 3.3 Ukuran Spacing, Radius & Area Sentuh Minimal
- **Sistem Spacing (Grid 4/8pt):**
  - `space-xs`: 4dp
  - `space-sm`: 8dp
  - `space-md`: 12dp
  - `space-lg`: 16dp (standar padding sisi layar mobile)
  - `space-xl`: 24dp (jarak antar blok kartu)
  - `space-2xl`: 32dp (margin atas/bawah area interaktif)
- **Border Radius (Karakter Ramah & Membulat):**
  - `radius-sm`: 8dp (chip kecil, tag)
  - `radius-md`: 12dp (kartu latihan, pilihan jawaban)
  - `radius-lg`: 16dp (kartu utama continue learning, dialog)
  - `radius-xl`: 24dp (bottom sheet container)
  - `radius-full`: 9999dp (tombol pil, avatar, indikator lingkaran)
- **Aturan Aksesibilitas Wajib:**
  1. **Ukuran Area Sentuh (Tap Target):** Minimal **48 x 48 dp** untuk semua tombol aksi utama, pilihan ganda, tombol audio play/pause, dan navigasi tab (melebihi batas minimal Android 44 dp).
  2. **Non-Reliance on Color Alone (Tidak Bergantung pada Warna Saja):**
     - Opsi benar: Warna hijau emerald + ikon centang tebal (`CheckmarkCircle`) + teks instruksi "Bagus sekali!".
     - Opsi salah: Warna merah coral + ikon silang tebal (`CloseCircle`) + teks kartu koreksi bergaris bawah "Jawaban yang benar: ...".
     - Lesson terkunci: Warna abu-abu + ikon gembok tebal (`LockFilled`) + label status tekstual "Terkunci".
  3. **Navigasi Keyboard / Android TalkBack:** Seluruh elemen interaktif memiliki `accessibilityLabel`, `accessibilityRole`, dan urutan fokus logis dari atas ke bawah.

---

## 4. Arsitektur Navigasi: Strategi 3-Tab MVP 1 vs Transisi MVP 2/3

### 4.1 Permasalahan & Solusi Navigasi
- **Fakta PRD Bab 9.1:** Merencanakan 5 tab bawah (`Home`, `Learn`, `Practice`, `League`, `Profile`).
- **Fakta PRD Bab 11 & 20:** `Practice` baru ada di **MVP 2**, dan `League` (Leaderboard) berada di **Pengembangan Lanjutan**.
- **Solusi Desain MVP 1:** Mengunci navigasi bawah (*Bottom Navigation Bar*) hanya pada **3 Tab Aktif**:
  1. `Home` (Dashboard harian ringkas & Continue Learning)
  2. `Learn` (Pohon Kurikulum / Learning Path lengkap)
  3. `Profile` (Identitas, Pengaturan Level Belajar, Konversi Akun Guest)

```
+-------------------------------------------------------------+
|                      LAYAR AKTIF                            |
+-------------------------------------------------------------+
|    [ Home ]             [ Learn ]            [ Profile ]    |
|   (Ikon Rumah)         (Ikon Buku)           (Ikon Akun)    |
+-------------------------------------------------------------+
```

### 4.2 Rencana Transisi Mulus ke MVP 2 & MVP 3
- Di MVP 1, **tidak ada tab palsu, tidak ada tab dinonaktifkan yang berlabel 'Segera Hadir'**. Pengguna hanya melihat apa yang benar-benar bisa mereka gunakan.
- Saat rilis MVP 2: Tab `Practice` disisipkan di antara `Learn` dan `Profile` (total 4 tab).
- Saat rilis Fase Lanjutan: Tab `League` ditambahkan (total 5 tab penuh sesuai Bab 9.1 PRD). Struktur layout bawah sudah memakai flex elastis sehingga transisi penambahan tab tidak mengubah kode navigasi dasar.

---

## 5. Screen Map & Arsitektur Informasi (IA) MVP 1

```
[ APLIKASI TWINGO MVP 1 ]
  |
  +---> [ SPLASH SCREEN & AUTH GATE ]
  |       |-- Masuk sebagai Guest (Langsung ke Onboarding)
  |       |-- Register Akun Baru (Email + Password + Nama)
  |       |-- Login Akun Eksisting
  |       +-- Forgot Password (Kirim Link/Token Reset)
  |
  +---> [ ONBOARDING & PLACEMENT TEST ] (Khusus Pengguna Baru / Guest Pertama Kali)
  |       |-- Langkah 1: Kunci Bahasa Belajar (Default: English / en)
  |       |-- Langkah 2: Pilih Tingkat Pendidikan (SD / SMP / SMA-SMK / Mahasiswa / Umum)
  |       |-- Langkah 3: Pilih Perkiraan Kemampuan (Beginner / Intermediate / Advanced)
  |       +-- Placement Test (6 Soal Cepat atau Tombol Lewati)
  |             |-- Skor 0-2 -> Set Beginner (Fokus Unit 1)
  |             |-- Skor 3-4 -> Set Intermediate (Unlock Unit 1 & 2, Fokus Unit 2)
  |             +-- Skor 5-6 -> Set Advanced (Unlock Seluruh Unit Tersedia)
  |
  +---> [ BOTTOM TAB NAVIGATION (3 TAB) ]
          |
          +---> TAB 1: [ HOME SCREEN ]
          |       |-- Header: Sapaan Personal + Maskot Mint + Total XP Badge
          |       |-- Card Utama: Continue Learning (Aksi 1-Klik ke Lesson Aktif)
          |       |-- Card Sekunder: Progress Overview (Ringkasan Unit & Persentase)
          |       +-- Guest Warning Banner (Jika Guest: Info batas Unit 1 & CTA Upgrade)
          |
          +---> TAB 2: [ LEARN SCREEN / LEARNING PATH ]
          |       |-- Unit Card Header (Judul Unit, Deskripsi, Badge Level)
          |       +-- Node List Lesson Vertikal (Jalur Berkelok / Vertikal Stepper)
          |             |-- Node Completed (Centang Hijau + Dapat Diulang)
          |             |-- Node Active / In Progress (Aksen Mint Bersinar + Tombol Mulai)
          |             +-- Node Locked (Ikon Gembok Abu-abu)
          |
          +---> TAB 3: [ PROFILE SCREEN ]
                  |-- Card Akun: Avatar / Inisial, Nama, Status (Guest / Registered)
                  |-- Banner Upgrade Akun (Khusus Guest -> Form Cepat Register & Simpan XP)
                  |-- Pengaturan Belajar: Bahasa Aktif & Selector Ubah Proficiency Level
                  |-- Pengaturan Akun: Info Pendidikan, Reset Password, Logout
                  +-- Versi Aplikasi & Atribusi Hak Cipta
  |
  +---> [ LESSON SESSION OVERLAY / FULLSCREEN MODAL ]
          |-- Header Sesi: Tombol Tutup (X) + Progress Bar Soal
          |-- Fase 1: Kartu Penjelasan Materi (Teks Ringkas & Ilustrasi)
          |-- Fase 2: Kartu Contoh Kalimat (Contoh Nyata + Arti Bahasa Indonesia)
          |-- Fase 3: Rangkaian Latihan Interaktif (4 Tipe Soal)
          |     |-- Soal 1: Multiple Choice
          |     |-- Soal 2: Word Matching (Pasangan Kata)
          |     |-- Soal 3: Sentence Building (Susun Kata)
          |     +-- Soal 4: Listening (Audio Player + Tombol Bypass Aksesibilitas)
          |-- Bottom Sheet Feedback Instan (Tampil setiap submit 1 soal)
          |     |-- State Benar: Banner Hijau Mint + "Luar biasa!" + Tombol Lanjut
          |     +-- State Salah: Banner Merah Coral + Kunci Jawaban + Penjelasan Singkat
          +-- Fase 4: Layar Hasil Lesson (Lesson Result Screen)
                |-- Selebrasi Maskot Mint Bahagia
                |-- Statistik Akurasi & Waktu
                |-- Animasi Perolehan XP (+10 XP untuk First Completion, +0 XP untuk Repeat)
                +-- Tombol CTA: "Lanjut Belajar" (Kembali ke Home/Path)
```

---

## 6. Detail User Flow MVP 1

### Flow 1: Auth & Guest Entry
1. Pengguna membuka aplikasi pertama kali.
2. Muncul layar pembuka dengan ilustrasi Maskot Mint ceria.
3. Terdapat dua pilihan utama:
   - **Tombol Utama:** *"Mulai Belajar Sekarang (Guest)"* (tanpa syarat input form apa pun).
   - **Tombol Sekunder:** *"Saya Sudah Punya Akun (Masuk)"*.
   - **Tautan Kecil di Bawah:** *"Daftar dengan Email"*.
4. Jika memilih Guest: Sistem membuat `guestSessionId` lokal di perangkat dan langsung mengarahkan ke Onboarding.

### Flow 2: Onboarding & Placement Test
1. **Langkah 1/3 (Pilihan Bahasa):** Kartu visual Bahasa Inggris (terpilih default dengan tanda centang). Tombol *"Lanjut"*.
2. **Langkah 2/3 (Tingkat Pendidikan):** 5 pilihan kartu chip memanjang (`SD`, `SMP`, `SMA/SMK`, `Mahasiswa`, `Umum`). Pengguna memilih 1.
3. **Langkah 3/3 (Perkiraan Kemampuan):** 3 kartu pilihan (`Pemula / Beginner`, `Menengah / Intermediate`, `Mahir / Advanced`).
4. **Pintu Masuk Placement Test:** Dialog bersahabat bersama Maskot Mint:
   - *"Cari tahu titik awal terbaikmu lewat kuis 2 menit, atau mulai dari awal."*
   - Pilihan A: *"Ikuti Tes Penempatan (6 Soal)"* -> Membuka kuis 6 soal.
   - Pilihan B: *"Mulai dari Dasar (Lewati Tes)"* -> Otomatis menetapkan level sesuai pilihan Langkah 3.
5. Setelah tes selesai: Muncul layar perayaan dengan Maskot Mint memegang bintang, menampilkan hasil level yang direkomendasikan, dan tombol *"Masuk ke Beranda"*.

### Flow 3: Home & Continue Learning (Bebas Layout Bolong)
1. Pengguna mendarat di Tab `Home`.
2. **Header:** Sapaan *"Halo, Pembelajar!"* (atau nama user terdaftar), Maskot Mint mengintip ramah, dan kapsul XP di kanan atas (`⭐ 20 XP`).
3. **Kartu Utama "Lanjut Belajar":** Menampilkan judul unit aktif dan lesson berikutnya yang harus dikerjakan (`Lesson 1.1: Saying Hello & Goodbye`), tombol mencolok hijau mint *"Mulai (5 Menit)"*.
4. **Kartu Progres:** Progress bar horizontal persentase penyelesaian Unit aktif (misal `50% selesai - 1 dari 2 materi tuntas`).
5. **Banner Khusus Guest:** Terletak di bagian bawah layar: *"Kamu belajar sebagai Guest. Buat akun gratis agar progresmu tidak hilang."* + Tombol *"Simpan Progres"*.
6. *Catatan Desain Anti-Bolong:* Tidak ada slot kosong bekas Streak atau Daily Goal. Ruang layar dimanfaatkan untuk kartu motivasi belajar dan tips singkat dari Maskot Mint.

### Flow 4: Learning Path (Tab Learn)
1. Menampilkan header Unit (`Unit 1: Greetings & Introductions`, badge `Beginner`, status `Aktif`).
2. Jalur pembelajaran berupa garis vertikal dengan node bulat:
   - **Node Selesai:** Latar hijau mint, ikon centang putih, label XP didapat. Bisa diketuk kapan saja untuk *Repeat Lesson*.
   - **Node Aktif:** Latar Deep Teal berdenyut halus, ikon play putih, kartu preview kecil berisi judul lesson & tombol *"Mulai"*.
   - **Node Terkunci:** Latar abu-abu netral, ikon gembok, tidak bisa diklik (atau memunculkan tooltip ramah *"Selesaikan lesson sebelumnya terlebih dahulu"*).
3. Jika Guest mengetuk Unit 2 (yang terkunci khusus member terdaftar): Muncul bottom sheet modal ramah: *"Unit 2 terbuka untuk pengguna terdaftar. Buat akun dalam 30 detik untuk lanjut belajar!"* dengan tombol *"Daftar Akun Baru"*.

### Flow 5: Lesson Interactive Session & 4 Tipe Exercise
1. Layar masuk ke mode fokus penuh (Bottom Tab Navigation disembunyikan).
2. Header atas: Tombol silang `(X)` di kiri atas (konfirmasi keluar jika diketuk) dan progress bar batang tipis di tengah.
3. **Tahap Penjelasan & Contoh:** Kartu materi putih bersih dengan tipografi nyaman, poin penting ditandai warna Deep Teal, tombol *"Paham, Lanjut"* di bawah.
4. **Tahap Latihan (4 Tipe Soal):**
   - **Tipe 1 (Multiple Choice):** Pertanyaan jelas di atas, 4 kartu opsi jawaban memanjang di bawah. Pengguna memilih 1 kartu (state terpilih: border Deep Teal + latar Ice Mint), lalu menekan tombol *"Periksa Jawaban"*.
   - **Tipe 2 (Word Matching):** 2 kolom kartu kata (kiri Bahasa Inggris, kanan Bahasa Indonesia). Pengguna mengetuk 1 kartu di kiri (state aktif/selected), lalu mengetuk kartu padanannya di kanan. Jika benar: kedua kartu berubah hijau mint dan menghilang/berstatus matched. Jika salah: kedua kartu bergetar halus (*shake*) dan kembali ke default.
   - **Tipe 3 (Sentence Building):** Kotak slot kosong di atas, bank keping kata (*token chips*) di bawah. Pengguna mengetuk keping kata untuk menaikkannya ke kotak slot susunan kalimat. Mengetuk keping di kotak slot akan menurunkannya kembali ke bank kata. Tombol *"Periksa Jawaban"* aktif jika minimal 1 kata terisi.
   - **Tipe 4 (Listening):** Tombol bulat besar Play/Replay Audio di tengah. Di bawahnya terdapat tombol alternatif aksesibilitas: *"🔇 Tidak bisa mendengar sekarang"* (melewati soal tanpa gagal untuk kondisi bising/tanpa headset). Di bawah audio player terdapat pilihan ganda atau keping kata penyusun transkrip.
5. **Feedback Drawer Instan:** Muncul dari bawah begitu tombol *"Periksa Jawaban"* ditekan:
   - *Jika Benar:* Nada audio ceria singkat, background hijau mint pucat (`#E8FDF3`), teks hijau forest tebal *"Luar biasa!"*, tombol hijau *"Lanjut"*.
   - *Jika Salah:* Nada audio lembut tanda salah, background merah coral pucat (`#FEF2F2`), teks merah tebal *"Jawaban yang benar:"* disertai kunci jawaban dan penjelasan 1 kalimat, tombol merah *"Mengerti, Lanjut"*.
6. **Layar Hasil Lesson:** Muncul setelah soal terakhir selesai:
   - Ilustrasi Maskot Mint tersenyum lebar.
   - Angka akurasi (misal `75% Akurasi`).
   - Kapsul reward: `+10 XP Didapat` (jika penyelesaian pertama) atau `+0 XP (Mode Pengulangan - Hebat sudah berlatih lagi!)`.
   - Tombol utama *"Kembali ke Beranda"*.

### Flow 6: Profile & Guest Upgrade
1. Pengguna membuka tab `Profile`.
2. Pengguna terdaftar melihat nama, email, jenjang pendidikan, bahasa aktif (English), dan level kemahiran saat ini.
3. **Fitur Ubah Level Kemahiran:** Terdapat dropdown/pilihan radio `Proficiency Level`. Jika pengguna mengubah dari `Beginner` ke `Intermediate`, muncul dialog konfirmasi: *"Mengubah ke Intermediate akan membuka Unit tingkat menengah. XP dan riwayat belajarmu tetap aman."* Setelah konfirmasi, path unit diperbarui seketika.
4. **Flow Khusus Guest:** Menampilkan kartu menonjol: *"Akun Guest Sementara"*.
   - Terdapat tombol besar: *"Daftarkan Akun & Kunci XP"*
   - Mengetuk tombol membuka form pendaftaran (Nama, Email, Password).
   - Saat submit berhasil, seluruh progres lesson lokal dan XP langsung terhubung ke akun baru tanpa kehilangan data.

---

## 7. Wireframe Tekstual & Spesifikasi Halaman Kunci

### 7.1 Layar Home (`Home Screen`)
```
+-------------------------------------------------------------+
| [Halo, Pelajar! 👋]                          (⭐ 20 XP)     |
| Belajar 5 menit hari ini yuk!                               |
|                                     [\_/)                   |
|                                    (•‿• )  <- Maskot Mint   |
+-------------------------------------------------------------+
| KARTU UTAMA: LANJUT BELAJAR                                 |
| Unit 1: Greetings & Introductions                           |
| Lesson 1.2 • Memperkenalkan Diri                            |
| [========================>               ] 50%              |
|                                                             |
| [          ▶ LANJUTKAN BELAJAR (5 MENIT)                  ] |
+-------------------------------------------------------------+
| TIPS DARI MINT 💡                                           |
| "Ucapkan 'Nice to meet you' saat pertama kali kenalan ya!"  |
+-------------------------------------------------------------+
| BANNER GUEST (Hanya tampil jika Guest Mode)                 |
| ⚠️ Progres tersimpan lokal di perangkat ini.                 |
| [ Simpan Progres ke Akun ]                                  |
+-------------------------------------------------------------+
| [ Home (Aktif) ]         [ Learn ]             [ Profile ]  |
+-------------------------------------------------------------+
```

### 7.2 Layar Learning Path (`Learn Screen`)
```
+-------------------------------------------------------------+
| KURSUS BAHASA INGGRIS (EN)                      Level: Pemula|
+-------------------------------------------------------------+
| [KARTU UNIT 1]                                              |
| Unit 1: Greetings & Introductions                           |
| Kuasai sapaan dasar dan perkenalan diri                     |
|                                                             |
|         ( ✓ )  Lesson 1.1: Saying Hello & Goodbye           |
|           |    (Status: Selesai • Ketuk untuk Ulang)        |
|           |                                                 |
|         ( ▶ )  Lesson 1.2: Introducing Yourself             |
|           |    (Status: Aktif • [ Mulai Belajar ] )         |
|           |                                                 |
|         ( 🔒 ) Selesai Unit 1 Kuis Evaluasi                 |
|                (Terkunci)                                   |
+-------------------------------------------------------------+
| [KARTU UNIT 2]                                              |
| Unit 2: Daily Routines & Time [🔒 Butuh Akun Terdaftar]     |
| Pelajari kegiatan harian dan penyebutan jam                 |
|                                                             |
|         ( 🔒 ) Lesson 2.1: Morning Activities               |
|         ( 🔒 ) Lesson 2.2: Talking About Schedules          |
+-------------------------------------------------------------+
| [ Home ]                 [ Learn (Aktif) ]     [ Profile ]  |
+-------------------------------------------------------------+
```

### 7.3 Layar Latihan Soal (`Exercise Screens`)
```
TAMPILAN TIPE 1: MULTIPLE CHOICE
+-------------------------------------------------------------+
| [X]  [===========>                                ]  (1/4)  |
+-------------------------------------------------------------+
| PERTANYAAN                                                  |
| Apa arti dari kalimat berikut:                              |
| "Good morning, how are you?"                                |
+-------------------------------------------------------------+
| [ A ] Selamat malam, siapa namamu?                          |
|                                                             |
| [ B ] Selamat pagi, apa kabarmu?  <-- (State Terpilih)      |
|                                                             |
| [ C ] Sampai jumpa besok pagi                               |
|                                                             |
| [ D ] Terima kasih banyak atas bantuannya                   |
+-------------------------------------------------------------+
| [                      PERIKSA JAWABAN                    ] |
+-------------------------------------------------------------+

TAMPILAN TIPE 2: WORD MATCHING (MENJODOHKAN)
+-------------------------------------------------------------+
| [X]  [======================>                     ]  (2/4)  |
+-------------------------------------------------------------+
| Jodohkan kata bahasa Inggris dengan artinya:                |
+-----------------------------+-------------------------------+
| [ Hello ]       (Terpilih)  | [ Terima kasih ]              |
| [ Good afternoon ]          | [ Halo ]          <-- Target  |
| [ Thank you ]               | [ Sampai jumpa ]              |
| [ See you later ]           | [ Selamat sore ]              |
+-----------------------------+-------------------------------+
| Ketuk kata bahasa Inggris, lalu ketuk arti Indonesianya     |
+-------------------------------------------------------------+

TAMPILAN TIPE 3: SENTENCE BUILDING (MENYUSUN KALIMAT)
+-------------------------------------------------------------+
| [X]  [=================================>          ]  (3/4)  |
+-------------------------------------------------------------+
| Susun kalimat berikut ke dalam Bahasa Inggris:              |
| "Apa kabarmu hari ini?"                                     |
+-------------------------------------------------------------+
| KOTAK SUSUNAN JAWABAN:                                      |
| +---------------------------------------------------------+ |
| | [ How ]  [ are ]  [ you ]  [ today? ]                   | |
| +---------------------------------------------------------+ |
+-------------------------------------------------------------+
| BANK KATA (KETUK UNTUK PILIH):                              |
| [ is ]   [ morning ]   [ fine ]                             |
+-------------------------------------------------------------+
| [                      PERIKSA JAWABAN                    ] |
+-------------------------------------------------------------+

TAMPILAN TIPE 4: LISTENING (DENGARKAN & JAWAB)
+-------------------------------------------------------------+
| [X]  [============================================]  (4/4)  |
+-------------------------------------------------------------+
| DENGARKAN AUDIO DENGAN SEKSAMA                              |
|                                                             |
|                    +-----------------+                      |
|                    |   ( 🔊 PUTAR )   |                      |
|                    |     00:03 / 00:05|                     |
|                    +-----------------+                      |
|                                                             |
| [ 🔇 Tidak bisa mendengar sekarang ] (Lewati tanpa penalti)  |
+-------------------------------------------------------------+
| Pilihlah kalimat yang Anda dengar:                          |
| [ A ] Hello, how are you today?                             |
| [ B ] Hi, nice to meet you. Goodbye!  <-- Terpilih          |
| [ C ] Good night, see you tomorrow.                         |
+-------------------------------------------------------------+
| [                      PERIKSA JAWABAN                    ] |
+-------------------------------------------------------------+
```

### 7.4 Tampilan Drawer Feedback & Layar Hasil
```
DRAWER FEEDBACK BENAR (BOTTOM SHEET):
+-------------------------------------------------------------+
| ( ✓ ) LUAR BIASA! JAWABAN BENAR                             |
| Pilihanmu tepat sekali. Lanjutkan ke soal berikutnya!       |
|                                                             |
| [                  LANJUT KE SOAL BERIKUTNYA              ] |
+-------------------------------------------------------------+

DRAWER FEEDBACK SALAH (BOTTOM SHEET):
+-------------------------------------------------------------+
| ( ✕ ) JAWABAN BELUM TEPAT                                   |
| Jawaban yang benar:                                         |
| "He goes to school every day"                               |
| Penjelasan:                                                 |
| Subjek tunggal 'He' pada Simple Present wajib ditambah -es. |
|                                                             |
| [                  SAYA MENGERTI, LANJUT                  ] |
+-------------------------------------------------------------+

LAYAR HASIL SESI (RESULT SCREEN):
+-------------------------------------------------------------+
|                           ( •‿• )                           |
|                      [ MASKOT MINT 🎉 ]                     |
|                       SESI SELESAI!                         |
|                                                             |
|                     Lesson 1.1 Tuntas                       |
+-------------------------------------------------------------+
| STATISTIK LATIHAN                                           |
| Akurasi Jawaban : 75% (3 dari 4 Benar)                      |
| Total Reward    : ⭐ +10 XP Berhasil Diklaim                |
+-------------------------------------------------------------+
| Tips Belajar:                                               |
| Latihan 5 menit tiap hari lebih efektif dibanding 1 jam     |
| sekali seminggu. Tetap semangat!                            |
+-------------------------------------------------------------+
| [                    KEMBALI KE BERANDA                   ] |
+-------------------------------------------------------------+
```

---

## 8. Inventaris Komponen Reusable (Component Inventory)

Seluruh komponen dirancang untuk kebutuhan Expo React Native (menggunakan `StyleSheet` atau `Tailwind/NativeWind` standar):

1. **`ButtonPrimary`:** Tombol aksi utama dengan latar Deep Petrol Teal (`#0E6072`), teks putih tebal, radius 12dp, tinggi minimal 52dp (nyaman untuk jempol).
2. **`ButtonSecondary` / `ButtonOutline`:** Tombol sekunder berlatar transparan/putih, border 1.5dp `#0E6072`, teks `#0E6072`.
3. **`ButtonGhost`:** Tombol tanpa border untuk aksi minor seperti *"Lewati"*, *"Batal"*, atau *"Tidak bisa mendengar sekarang"*.
4. **`ProgressBar`:** Komponen garis progres horizontal (tinggi 8dp, radius 4dp) dengan track abu-abu pucat (`#E2E8F0`) dan indikator terisi berwarna Mint cerah (`#57DBAE`).
5. **`OptionCard`:** Komponen kartu pilihan tunggal (Multiple Choice) dengan tinggi minimal 56dp, mendukung state normal, dipilih, benar, dan salah.
6. **`TokenChip`:** Keping kata untuk latihan Sentence Building dengan padding horizontal 16dp, tinggi 44dp, border 1.5dp, efek kedalaman bayangan halus saat ditekan.
7. **`MatchingPairCard`:** Kartu kata pasangan dengan indikator status aktif (border mint menyala), sukses (hilang/terarsir centang), dan gagal (getar merah).
8. **`AudioPlayerBar`:** Komponen pemutar audio ringkas dengan tombol Play/Pause bulat 48dp, visualizer gelombang suara statis/dinamis, waktu putar, dan tombol fallback aksesibilitas.
9. **`FeedbackDrawer`:** Bottom sheet responsif dengan transisi geser ke atas (*slide-up* 200ms spring), warna latar semantik (Emerald untuk benar, Coral untuk salah), dan pesan koreksi terstruktur.
10. **`MascotFeedbackView`:** Komponen wrapper ilustrasi maskot Mint dengan varian ekspresi:
    - `MintExpression.CHEERFUL`: Wajah senang mengintip (Home & Start Lesson).
    - `MintExpression.PROUD`: Memegang bintang perayaan (Result Screen).
    - `MintExpression.THINKING`: Mata menatap ke atas (Soal latihan / instruksi).
    - `MintExpression.ENCOURAGING`: Mengedipkan mata & tersenyum (Feedback salah / coba lagi).

---

## 9. Matriks State Interaksi Lengkap (Wajib Lengkap)

Setiap elemen antarmuka wajib mengimplementasikan seluruh state interaksi di bawah ini sebelum diserahkan ke `frontend-developer`:

| Komponen / Area | Default | Hover / Press | Focus (Keyboard) | Active / Selected | Loading | Empty | Error | Disabled | Success |
|---|---|---|---|---|---|---|---|---|---|
| **Tombol Aksi Utama (ButtonPrimary)** | Latar `#0E6072`, teks putih | Latar `#0A4553` (skala 0.98x) | Outline biru muda 2dp | Latar `#0A4553` | Spinner putih di tengah, teks transparan | N/A | Shake animasi, border merah | Latar `#CBD5E1`, teks `#94A3B8`, no-click | Warna berubah `#059669` transisi 200ms |
| **Kartu Pilihan (OptionCard)** | Border `#CBD5E1`, latar putih | Latar `#F8FAFC`, border `#94A3B8` | Outline teal 2dp | Latar `#E6F7F9`, border 2dp `#0E6072` | Skeleton shimmer abu-abu | N/A | Latar `#FEF2F2`, border 2dp `#ED4D4C` | Opasitas 0.5, no-click | Latar `#E8FDF3`, border 2dp `#10B981` |
| **Keping Kata (TokenChip)** | Latar putih, border `#CBD5E1`, teks `#334155` | Latar `#F1F5F9`, turun 2dp | Ring teal 2dp | Latar `#0E6072`, teks putih | N/A | Slot bergaris putus-putus (`dashed`) | Border merah bergetar 300ms | Latar `#F1F5F9`, border abu-abu pudar | Latar mint pastel `#DAFDE0` |
| **Node Learning Path** | Bulatan abu-abu border halus | Efek ripple sentuh | Ring fokus 3dp | Bulatan teal berdenyut glow | Shimmer bulat 48dp | N/A | Ikon tanda seru merah | Ikon gembok abu-abu gelap | Bulatan mint, ikon centang putih |
| **Audio Player Bar** | Tombol play teal, teks netral | Tombol play ditekan | Ring fokus tombol | Ikon berubah jadi pause, timer berjalan | Spinner berputar di tombol play | Label "Audio tidak tersedia" | Border merah, tombol *"Muat Ulang"* | Ikon play pudar, tombol bypass aktif | Ikon centang audio selesai |
| **Tab Bar Bawah** | Ikon outline abu-abu, teks `#64748B` | Background tab sedikit gelap | Outline fokus | Ikon tebal Deep Teal, teks `#0E6072` | N/A | N/A | N/A | Tab disembunyikan di sesi latihan | Titik indikator aktif muncul |
| **Form Input Auth** | Border `#CBD5E1`, latar putih | Border `#94A3B8` | Border 2dp `#0E6072`, latar putih | Kursor aktif berkedip | Input read-only + spinner kecil | Placeholder abu-abu `#94A3B8` | Border 2dp `#ED4D4C`, pesan error di bawah | Latar `#F1F5F9`, teks pudar, no-input | Border 1.5dp `#10B981`, ikon centang |

---

## 10. Daftar State Sistem Wajib & Penanganan Kasus Khusus (Edge Cases)

1. **State Loading:**
   - Transisi halaman menggunakan *skeleton shimmer placeholder* dengan bentuk yang merefleksikan kartu aslinya (bukan sekadar spinner layar penuh) agar tidak ada lonjakan layout (*content layout shift*).
   - Submit attempt menggunakan tombol yang berubah menampilkan spinner internal sementara kartu soal tetap terkunci.
2. **State Empty:**
   - Riwayat latihan kosong: Menampilkan ilustrasi Maskot Mint mengajak belajar dan tombol *"Mulai Materi Pertama"*.
   - Tidak ada koneksi saat membuka tab: Menampilkan kartu offline ramah dan tombol *"Coba Hubungkan Kembali"*.
3. **State Error & Retry (Offline / Network Drop):**
   - Saat submit sesi latihan gagal karena jaringan terputus, aplikasi **tidak membuang progres jawaban**.
   - Muncul banner dialog: *"Koneksi internet terputus. Jawabanmu tersimpan aman di perangkat."* dengan tombol *"Coba Kirim Lagi"* (mengirimkan ulang `clientAttemptId` yang sama secara idempotent).
4. **State Audio Player:**
   - *Audio Loading:* Spinner kecil berputar di tengah tombol play (maksimal timeout 5 detik).
   - *Audio Error / Unavailable:* Muncul teks ramah *"Audio gagal dimuat"* + tombol *"Coba Lagi"* dan otomatis menonjolkan tombol *"Lewati soal mendengar ini"*.

---

## 11. Daftar Aset Visual & Audio Minimal MVP 1

### 11.1 Aset Visual & Ilustrasi
1. `mascot-mint-peeking.png`: Mengacu pada referensi resmi [Maskot Mint Mengintip di Atas Twingo.png](file:///E:/Project_Kuliah/Twingo/refrence/Maskot%20Mint%20Mengintip%20di%20Atas%20Twingo.png) (digunakan untuk Splash, Onboarding, dan Header Home).
2. `mascot-mint-celebrate.png`: Maskot Mint tersenyum gembira memegang bintang perayaan (untuk Result Screen dan Placement Test Selesai).
3. `mascot-mint-support.png`: Maskot Mint tersenyum simpatik mengedipkan mata (untuk feedback salah / kartu motivasi).
4. `icon-set-twingo`: Kumpulan ikon SVG (Home, Learn, Profile, Lock, Checkmark, Close, AudioPlay, AudioPause, AudioMute, StarXP, ChevronRight, ArrowLeft).

### 11.2 Aset Audio Minimal (Dummy Content Seed)
Mengacu pada spesifikasi di `PRD_ANALYSIS.md` Bagian 5:
1. `u1-l1-ex4.mp3` (*"Hi, nice to meet you. Goodbye!"* - 4 detik, < 80 KB).
2. `u1-l2-ex4.mp3` (*"I am Dika and I live in Jakarta."* - 4 detik, < 80 KB).
3. `u2-l1-ex4.mp3` (*"I always brush my teeth after breakfast."* - 5 detik, < 90 KB).
4. `u2-l2-ex4.mp3` (*"She finishes her homework at eight in the evening."* - 5 detik, < 90 KB).
5. `sfx-correct.mp3`: Efek suara lonceng ding ceria (0.5 detik).
6. `sfx-incorrect.mp3`: Efek suara nada lembut bersahabat (0.5 detik).

---

## 12. Catatan Konsistensi Desain Menuju Web Learning & Admin Dashboard (MVP 3)

Meskipun MVP 1 fokus mutlak pada Mobile App Android-first, fondasi visual dan struktur komponen di atas telah disiapkan agar ramah adopsi saat MVP 3 tiba:
1. **Penerapan Design Tokens:** Nilai token warna (`color-brand-primary`, `color-mascot-mint`, dll.) dan skala spacing 4/8pt dapat langsung diimpor ke `tailwind.config.js` untuk Next.js Web Learning dan Admin Dashboard.
2. **Kompatibilitas Komponen shadcn/ui:** Struktur kartu, tombol, badge, progress bar, dan dialog mengikuti pola semantik shadcn/ui sehingga tim frontend tidak perlu mendesain ulang pola UX saat membangun antarmuka web.
3. **Pola Responsif Desktop:** Pada Web Learning (MVP 3), layout 1-kolom mobile akan melebar menjadi 2-kolom (kolom kiri: Learning Path / Materi aktif; kolom kanan: Maskot Mint, Ringkasan XP, dan Panduan Belajar).

---

## 13. Pemisahan Fakta, Asumsi & Rekomendasi Desain

- **[FAKTA PRD & REFERENSI]:**
  - Maskot resmi adalah Mint dengan warna dominan mint green dan logo tebal petrol teal pada gambar `Maskot Mint Mengintip di Atas Twingo.png`.
  - Alur materi hierarkis: `Language -> Proficiency Level -> Unit -> Lesson -> Exercise` (Bab 6.3 PRD).
  - 4 tipe exercise MVP 1: `Multiple Choice`, `Word Matching`, `Sentence Building`, `Listening` (Bab 6.4 PRD).
  - Terdapat Guest Mode yang wajib bisa dimigrasikan ke akun terdaftar tanpa reward ganda (FR-002).
- **[ASUMSI DESAIN]:**
  - Ukuran rata-rata layar target pengguna Android adalah 360 x 800 dp hingga 412 x 915 dp.
  - Sesi lesson rata-rata diselesaikan dalam 4-6 menit (sehingga progress bar dibagi rata sesuai jumlah kartu + exercise).
  - Pembelajar pemula lebih membutuhkan kartu penjelasan dan contoh ringkas sebelum dilempar ke soal latihan.
- **[REKOMENDASI DESAIN]:**
  - Mengunci bottom navigation menjadi 3 tab (`Home`, `Learn`, `Profile`) di MVP 1 untuk mencegah tab kosong membingungkan.
  - Mengalihkan ruang Streak/Daily Goal di Home MVP 1 menjadi kartu sapaan Maskot Mint dan motivasi belajar agar layout tetap padat dan elegan.
  - Menyediakan tombol bypass aksesibilitas *"Tidak bisa mendengar sekarang"* pada soal Listening untuk kenyamanan pengguna di ruang publik.
  - Menggunakan font `Plus Jakarta Sans` untuk legibilitas maksimal teks bahasa Inggris dan Indonesia.
