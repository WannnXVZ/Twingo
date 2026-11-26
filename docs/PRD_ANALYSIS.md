# Analisis PRD Twingo v0.1 & Usulan Scope Lock MVP 1

**Dokumen Sumber:** [Twingo_PRD_v0.1.md](file:///E:/Project_Kuliah/Twingo/docs/Twingo_PRD_v0.1.md) (read-only)  
**Disusun oleh:** Product Analyst (`product-analyst`)  
**Tanggal:** 26 November 2026  
**Status:** Siap direview oleh `team-lead`, `software-architect`, `database-engineer`, `ui-ux-designer`, dan **menunggu konfirmasi user** pada item bertanda `[BUTUH KONFIRMASI USER]`.

> **Keterangan Label Kepastian:**
> - `[FAKTA PRD]`: Tertulis eksplisit di `Twingo_PRD_v0.1.md`.
> - `[ASUMSI]`: Asumsi kerja aman yang diambil analis karena PRD belum menjelaskan detail operasionalnya.
> - `[REKOMENDASI]`: Usulan solusi teknis/produk paling sederhana agar MVP 1 bisa langsung dibangun tanpa macet.
> - `[BUTUH KONFIRMASI USER]`: Keputusan bisnis/produk yang wajib disetujui pemilik proyek sebelum coding dimulai.

---

## 1. Ringkasan Produk & Evaluasi Kesiapan PRD v0.1

### 1.1 Elemen Product Brief (Baseline PRD)
- **Masalah (Problem):** `[ASUMSI]` Pembelajar sering berhenti di tengah jalan karena materi terasa terlalu panjang, tidak sesuai level awal mereka, atau terlalu menghukum saat berbuat salah. Pengguna butuh sesi mikro 5-10 menit dengan struktur jelas (`Language -> Proficiency Level -> Unit -> Lesson -> Exercise`), feedback instan, dan progres tersimpan. `[FAKTA PRD: Bab 2.2, 2.3, 6.3, 6.4]`
- **Target Pengguna:** `[FAKTA PRD: Bab 3]` Semua kalangan dengan pilihan tingkat pendidikan (`SD`, `SMP`, `SMA/SMK`, `Mahasiswa`, `Umum`) dan tingkat kemampuan terpisah (`Beginner`, `Intermediate`, `Advanced`).
- **Tujuan Produk (Goals):** `[FAKTA PRD: Bab 2.2]` Sesi belajar 5-10 menit, Learning Path terstruktur (dimulai dari Bahasa Inggris), latihan di luar Learning Path (tahap lanjutan), progres tersinkronisasi lintas platform, dan pengelolaan konten lewat Admin Dashboard (MVP 3).
- **Aktor Sistem:**
  - **MVP 1:** `[FAKTA PRD: Bab 7.1, 20]` `Guest Learner` (pengguna tanpa akun) dan `Registered Learner` (akun Email + Password). `[ASUMSI]` `System Seeder` bertindak sebagai pengisi konten awal database sebelum Admin Dashboard hadir di MVP 3.
  - **Pasca-MVP 1 (MVP 3):** `[FAKTA PRD: Bab 5.4]` `Super Admin`, `Content Admin`, dan `Analyst / Viewer`.

### 1.2 Evaluasi Kesiapan PRD v0.1
- **Tingkat Kesiapan:** **~70% siap untuk arsitektur tingkat tinggi, tetapi BELUM siap langsung dikode untuk MVP 1 tanpa Scope Lock.**
- **Kelebihan PRD v0.1:** Visi produk, hierarki materi (`Language -> Proficiency Level -> Unit -> Lesson -> Exercise`), arah arsitektur (NestJS Modular Monolith + PostgreSQL/Prisma + Supabase Storage + Expo React Native + Next.js), serta pembagian roadmap MVP 1/2/3/Lanjutan sudah terpetakan rapi. `[FAKTA PRD: Bab 12, 20]`
- **Penghambat Utama:**
  1. Terdapat **kebocoran fitur MVP 2/3 dan Lanjutan** ke dalam deskripsi layar dan persyaratan MVP 1 (misalnya tab `Practice` & `League`, komponen `Streak` & `Daily Goal` di Home, `Listening` tanpa manajemen media, serta klaim `Offline SQLite sync`).
  2. Terdapat **7 dari 14 keputusan terbuka (Bab 22)** yang memblokir penulisan skema database dan kontrak API MVP 1.

---

## 2. Gap & Kontradiksi Internal PRD v0.1

Berikut 9 temuan celah dan kontradiksi internal PRD beserta solusi paling sederhana untuk MVP 1:

| No | Area | Kontradiksi / Gap di PRD | Dampak jika Dibiarkan | Rekomendasi Solusi MVP 1 `[REKOMENDASI]` |
|---|---|---|---|---|
| 1 | **FR-003 Verifikasi Email & Reset Password di MVP 1** | `[FAKTA PRD: Bab 11, 15.1, 19.2]` Verifikasi email dan reset password ditandai **MVP**, namun `[FAKTA PRD: Bab 12, 22]` tidak menunjuk penyedia layanan email (SMTP/Resend/SES) dan tidak menetapkan apakah akun yang belum verifikasi email diblokir dari belajar. | Developer bingung memilih provider berbayar/gratis, atau user tidak bisa masuk jika belum klik link verifikasi. | **Non-blocking verification + dev log:** Registrasi langsung mengaktifkan sesi login (`emailVerifiedAt` dicatat, namun **tidak memblokir** akses belajar di MVP 1). Endpoint request verifikasi & reset password tetap dibuat menggunakan token di DB; di development lokal token dikirim ke console/Mailpit, dan konfigurasi SMTP/Resend disiapkan lewat env var saat deploy staging. `[BUTUH KONFIRMASI USER]` |
| 2 | **Guest Mode di MVP 1 Tanpa Batas & Aturan Migrasi** | `[FAKTA PRD: Bab 7.2, FR-002]` Guest Mode masuk MVP 1 dan progres lokal "sebaiknya dimigrasikan" tanpa reward ganda, tetapi `[FAKTA PRD: Bab 22 #8]` aturan batas akses dan konflik data belum ditetapkan. | Guest bisa menamatkan seluruh kurikulum tanpa pernah daftar, atau terjadi duplikasi XP dan bentrok data saat login ke akun lama. | **Batas Unit 1 + Merge Hanya saat Daftar Akun Baru:** Progres Guest disimpan lokal (AsyncStorage/SecureStore dengan `guestSessionId` dan `clientAttemptId` UUID per penyelesaian lesson). Guest **maksimal hanya bisa mengakses Unit 1**; saat mengetuk Unit 2+, muncul prompt *"Daftar akun untuk lanjut & simpan progres"*. Migrasi otomatis berjalan **hanya saat Register akun baru** secara idempotent. Jika Guest memilih **Login ke akun eksisting**, sistem menampilkan peringatan bahwa progres lokal Guest tidak akan menimpa data akun lama. `[BUTUH KONFIRMASI USER]` |
| 3 | **Home Memuat Streak, Daily Goal & Rekomendasi** | `[FAKTA PRD: Bab 6.2 & 9.1]` Home merencanakan Streak, Daily Goal, dan Rekomendasi latihan, padahal `[FAKTA PRD: Bab 11 FR-015 & Bab 20]` Daily Goal, Streak, dan Rekomendasi masuk **MVP 2**. | UI/UX designer dan frontend bisa membuang waktu membangun widget dan endpoint yang backend-nya belum ada. | **Pangkas Widget Home MVP 1:** Home MVP 1 hanya menampilkan 4 blok nyata: (1) Sapaan + Maskot Twingo, (2) Total XP bahasa aktif, (3) Kartu *Continue Learning* (lesson terakhir yang belum selesai / lesson berikutnya), dan (4) Ringkasan progres Unit/Learning Path. Streak, Daily Goal, dan Rekomendasi dihapus dari layout MVP 1. |
| 4 | **Navigasi 5 Tab Mobile Memuat Tab MVP 2 & Pasca-MVP** | `[FAKTA PRD: Bab 9.1]` Mobile App mendefinisikan 5 tab (`Home`, `Learn`, `Practice`, `League`, `Profile`), padahal `Practice` (Free Practice) baru ada di **MVP 2** dan `League` (Leaderboard) di **Pengembangan Lanjutan** `[FAKTA PRD: Bab 20]`. | Merilis aplikasi dengan 2 tab mati/kosong melanggar kualitas UI dan membingungkan pengguna. | **Kunci 3 Tab di MVP 1:** Bottom navigation Mobile App MVP 1 hanya memiliki **3 tab aktif**: `Home`, `Learn`, dan `Profile`. Tab `Practice` ditambahkan saat rilis MVP 2, dan `League` ditambahkan di fase Lanjutan. |
| 5 | **Latihan Listening di MVP 1 vs Media Management di MVP 3** | `[FAKTA PRD: Bab 6.4]` `Listening` adalah satu dari 4 tipe latihan awal MVP 1, tetapi `[FAKTA PRD: Bab 20]` `Media Management` di Admin Dashboard baru dibangun di **MVP 3**. | Tidak ada antarmuka upload audio, dan user bisa macet di tengah lesson jika berada di tempat ramai atau perangkat di-mute. | **Static Seeded Audio + Tombol Bypass Sementara:** File audio pendek Bahasa Inggris (`.mp3`, maks 200 KB/file, 3-8 detik) di-seed langsung ke bucket publik Supabase Storage (atau folder static asset backend lokal) dan URL-nya disimpan di tabel `media_assets`/`exercises`. Tambahkan tombol aksesibilitas *"Tidak bisa mendengar sekarang"* pada soal Listening yang melewati soal tersebut untuk sesi saat itu (tanpa penalti dan tanpa XP bonus khusus) agar alur belajar tidak buntu. |
| 6 | **Offline SQLite Sync (Bab 16) vs Roadmap (FR-020 & Bab 20)** | `[FAKTA PRD: Bab 12.3, 16.1, 19.2]` menyebut `Expo SQLite` untuk materi unduhan dan antrean sinkronisasi offline, namun `[FAKTA PRD: Bab 11 FR-020 & Bab 20]` menunda fitur offline download dan sync ke **Tahap berikutnya / Lanjutan**. | Membangun engine sinkronisasi offline + resolusi konflik di MVP 1 akan melipatgandakan kompleksitas tanpa nilai uji awal yang sebanding. | **MVP 1 = Online-First + Idempotent Retry:** Di MVP 1, Mobile App berjalan **online-first** lewat REST API. Penyimpanan lokal hanya memakai `Expo SecureStore` (token) dan storage ringan untuk state Guest Mode serta draft sesi lesson aktif agar tidak hilang jika aplikasi ter-refresh. `Expo SQLite` + unduhan materi offline + background sync queue ditunda ke **MVP 2 / Lanjutan**. |
| 7 | **Mekanisme Hearts (Bab 8.4) vs Prioritas MVP 2 (FR-016)** | `[FAKTA PRD: Bab 8.4]` merinci aturan 5 Hearts per bahasa dan recovery, tetapi `[FAKTA PRD: Bab 11 FR-016 & Bab 20]` menempatkan Hearts di **MVP 2**. | Risiko frontend menambahkan UI nyawa yang belum didukung logika pemulihan di backend. | **Tanpa Hearts di MVP 1:** Pada MVP 1, jawaban salah hanya memunculkan feedback jawaban benar + penjelasan singkat serta menurunkan skor akurasi akhir lesson, tanpa memotong nyawa atau mengunci Learning Path. |
| 8 | **Prinsip Content-Driven vs Ketiadaan Admin Dashboard di MVP 1** | `[FAKTA PRD: Bab 2.3]` mewajibkan materi tidak ditanam permanen di UI, sedangkan `[FAKTA PRD: Bab 20]` Admin Dashboard baru hadir di **MVP 3**. | Jika materi di-hardcode di React Native, migrasi ke CMS Admin Dashboard di MVP 3 akan membongkar ulang UI. | **Database-Driven via Seeder:** Konten tetap disimpan penuh di PostgreSQL dan disajikan lewat API `/api/v1/learning-paths` & `/api/v1/lessons`. Untuk MVP 1, pengisian dan pembaruan konten dilakukan lewat **Prisma Seed Script** dari file JSON terstruktur. |
| 9 | **Education Level (SD/SMP/SMA/Mahasiswa/Umum) di Onboarding MVP 1** | `[FAKTA PRD: Bab 3 & FR-004]` pengguna memilih `education_level` (5 jenjang) dan `proficiency_level` (3 level) saat onboarding. | Jika 5 jenjang x 3 level dibuatkan kurikulum terpisah di MVP 1, volume pembuatan konten menjadi 15x lipat. | **1 Jalur Kurikulum Umum di MVP 1:** Pilihan `education_level` tetap dikumpulkan saat onboarding dan disimpan di `user_profiles` untuk data analitik masa depan, tetapi di MVP 1 **seluruh jenjang mengakses kurikulum Bahasa Inggris yang sama**. Penentuan titik mulai unit hanya memakai `proficiency_level` dan hasil `Placement Test`. `[BUTUH KONFIRMASI USER]` |

---

## 3. Usulan Scope Lock MVP 1 & Acceptance Criteria Terukur

### 3.1 Batasan Scope MVP 1 (In-Scope vs Out-of-Scope)

| Modul / Fitur | Status MVP 1 | Keterangan Sumber & Penyesuaian |
|---|---|---|
| **Auth Email + Password (Register, Login, Logout, Refresh Token Rotation)** | **IN SCOPE** | `[FAKTA PRD: FR-001, Bab 15.2, 15.4]` Hashing Argon2id, JWT Access Token + Refresh Token di `Expo SecureStore`. |
| **Verifikasi Email & Reset Password** | **IN SCOPE (Sederhana)** | `[REKOMENDASI]` Endpoint token + flow reset password aktif; verifikasi email bersifat opsional/non-blocking di MVP 1. |
| **Guest Mode + Migrasi saat Register Baru** | **IN SCOPE** | `[FAKTA PRD: FR-002]` `[REKOMENDASI]` Maksimal Unit 1 untuk Guest; migrasi idempotent hanya saat Register akun baru. |
| **Onboarding & Placement Test (Bahasa Inggris saja)** | **IN SCOPE** | `[FAKTA PRD: FR-004, FR-005, Bab 20]` Pilih `education_level`, pilih perkiraan `proficiency_level`, kerjakan Placement Test 6 soal. |
| **Mobile App (Android-first Expo) - 3 Tab (`Home`, `Learn`, `Profile`)** | **IN SCOPE** | `[FAKTA PRD: Bab 12.3, 20]` `[REKOMENDASI]` Pangkas tab `Practice` & `League` dari navigasi MVP 1. |
| **Learning Path (`Unit -> Lesson -> Exercise`) + Continue Learning** | **IN SCOPE** | `[FAKTA PRD: FR-007, FR-008, FR-009]` Alur 5 tahap lesson: Penjelasan -> Contoh -> Latihan -> Feedback -> Hasil & XP. |
| **4 Tipe Exercise (`Multiple Choice`, `Word Matching`, `Sentence Building`, `Listening`)** | **IN SCOPE** | `[FAKTA PRD: Bab 6.4]` `[REKOMENDASI]` Listening pakai audio seed statis + opsi lewati sementara. |
| **Repeat Lesson & Ubah Proficiency Level di Profile** | **IN SCOPE** | `[FAKTA PRD: FR-012, Bab 6.3]` Mengulang lesson tidak menghapus riwayat dan tidak memberi XP penuh berulang. |
| **XP Dasar (Lesson Completion +10 XP) tervalidasi backend** | **IN SCOPE** | `[FAKTA PRD: FR-011, Bab 8.1]` `[ASUMSI]` Hanya XP penyelesaian lesson yang aktif di MVP 1 (tanpa XP Daily Goal/Weekly Challenge). |
| **Free Practice, Global Search, Daily Goal, Streak, Hearts, Achievement, Notifikasi** | **OUT OF SCOPE (MVP 2)** | `[FAKTA PRD: FR-013 s.d. FR-017, Bab 20]` Jangan dibuat UI placeholder maupun tabel DB-nya di MVP 1. |
| **Web Learning & Admin Dashboard (serta Multi-language aktif)** | **OUT OF SCOPE (MVP 3)** | `[FAKTA PRD: FR-018, FR-019, FR-021 s.d. FR-023, Bab 20]` Backend modular tetap siap, namun client Web/Admin belum dibangun di MVP 1. |
| **Offline SQLite Download & Sync Queue, Google Sign-In, League/Leaderboard, Speaking/Reading** | **OUT OF SCOPE (Lanjutan)** | `[FAKTA PRD: Bab 4.2, 20]` Fokus stabilitas online-first terlebih dahulu. |

### 3.2 Persyaratan Fungsional (FR) & Non-Fungsional (NFR) Terukur MVP 1

**Persyaratan Fungsional MVP 1 (Refinement FR-001 s.d. FR-012):**
- **FR-001 (Auth):** Pengguna dapat mendaftar (email, password min 8 karakter, nama), login, memperbarui sesi via refresh token rotation, dan logout (mencabut refresh token aktif di server). `[FAKTA PRD: Bab 15.2]` `[ASUMSI: min 8 karakter]`
- **FR-002 (Guest Mode):** Pengguna dapat belajar sebagai Guest hingga menyelesaikan seluruh lesson pada **Unit 1**; mencoba membuka Unit 2+ menampilkan ajakan registrasi. Progres Guest berpindah ke akun baru tanpa duplikasi XP saat mendaftar. `[REKOMENDASI]`
- **FR-003 (Verifikasi & Reset Password):** Pengguna dapat meminta token reset password dan menetapkan password baru; verifikasi email tersedia sebagai status profil tanpa memblokir akses belajar MVP 1. `[REKOMENDASI]`
- **FR-004 (Onboarding Profil Belajar):** Pengguna baru/Guest mengunci bahasa aktif `English (en)`, memilih 1 `education_level` (`SD|SMP|SMA_SMK|MAHASISWA|UMUM`), dan memilih perkiraan `proficiency_level` (`BEGINNER|INTERMEDIATE|ADVANCED`). `[FAKTA PRD: Bab 3]`
- **FR-005 (Placement Test):** Pengguna mengerjakan Placement Test (6 soal) atau memilih untuk melewatinya (`[ASUMSI]` jika dilewati, titik awal mengikuti perkiraan `proficiency_level` pilihan user). Sistem memetakan skor ke `BEGINNER` (Unit 1), `INTERMEDIATE` (Unit 2), atau `ADVANCED` (Unit terakhir tersedia). `[REKOMENDASI]`
- **FR-006 & FR-007 (Home & Continue Learning):** Layar `Home` menampilkan sapaan, total XP Bahasa Inggris, kartu *Continue Learning* yang langsung membuka lesson pertama berstatus `IN_PROGRESS` atau `UNLOCKED` berikutnya, serta ringkasan unit. `[FAKTA PRD: Bab 6.2]` `[REKOMENDASI]`
- **FR-008 & FR-009 (Learning Path & Lesson Flow):** Lesson berjalan berurutan (Lesson N+1 terbuka setelah Lesson N selesai dengan skor `>= 60%` `[ASUMSI]`). Setiap lesson memuat minimal 1 kartu Penjelasan, minimal 1 Contoh, minimal 4 Exercise, feedback benar/salah per soal (menampilkan jawaban benar + penjelasan saat salah), dan layar Hasil (Akurasi %, XP yang didapat).
- **FR-010 & FR-011 (Progres & Anti-Eksploitasi XP):** Penyelesaian lesson mengirim `clientAttemptId` (UUID v4) dan array jawaban ke backend. Backend memvalidasi seluruh jawaban, menyimpan `lesson_attempts`, dan memberi **+10 XP** hanya pada penyelesaian pertama yang lulus (`first_completion`). Pengulangan lesson (`REPEAT`) tidak menambah XP (atau 0 XP di MVP 1 `[REKOMENDASI]`) agar tidak bisa dieksploitasi `[FAKTA PRD: Bab 8.1]`.
- **FR-012 (Repeat & Level Switch):** Lesson berstatus `COMPLETED` dapat diulang kapan saja tanpa menimpa record `lesson_attempts` sebelumnya. Mengubah `proficiency_level` di tab `Profile` membuka akses unit sesuai level baru tanpa menghapus XP maupun riwayat attempt lama. `[FAKTA PRD: Bab 6.3]`

**Persyaratan Non-Fungsional (NFR) Terukur MVP 1 (`[REKOMENDASI]` melengkapi Bab 17 PRD):**
- **Keamanan (Security):** Password di-hash menggunakan **Argon2id** (`[FAKTA PRD: Bab 15.4]`). Access Token berlaku **15 menit**, Refresh Token berlaku **7 hari** dengan deteksi reuse/revocation, disimpan di `Expo SecureStore`. Semua endpoint privat wajib memvalidasi ownership `userId`. Rate limit endpoint auth (`login`, `register`, `forgot-password`) maks **10 request/menit per IP**. `[ASUMSI]`
- **Keandalan (Reliability & Idempotency):** Endpoint `POST /api/v1/lessons/:id/attempts` wajib idempotent berdasarkan `clientAttemptId`: pengiriman ulang payload dengan `clientAttemptId` yang sama harus mengembalikan hasil attempt yang sudah tersimpan (`200 OK`) dan **0 tambahan `xp_transactions`**. `[FAKTA PRD: Bab 16.3, 17.3]`
- **Performa (Performance):** Di staging/lokal dengan beban uji 20 concurrent users `[ASUMSI]`, P95 latency endpoint baca (`GET /learning-paths`, `GET /lessons/:id`) **< 300 ms**; endpoint submit (`POST /attempts`) **< 500 ms**. Ukuran file audio Listening **<= 200 KB** per file (format `.mp3`).
- **Aksesibilitas & Usability (Usability):** Area sentuh tombol/pilihan kata minimal **44x44 dp**; rasio kontras teks minimal **4.5:1**; seluruh layar menampilkan state **Loading**, **Empty**, dan **Error + Tombol Retry**.

### 3.3 User Stories Utama (Given / When / Then)

- **US-01 (Onboarding & Placement Test - Guest):**
  - **Given** pengguna baru pertama kali membuka aplikasi dan memilih *"Coba sebagai Guest"*,
  - **When** pengguna memilih bahasa Inggris, tingkat pendidikan `SMA/SMK`, perkiraan level `Beginner`, lalu menyelesaikan 6 soal Placement Test dengan skor `4/6`,
  - **Then** sistem memetakan level awal ke `Intermediate`, membuka status `UNLOCKED` pada Unit 1 dan Unit 2 (dengan Lesson 2.1 sebagai target *Continue Learning*), menyimpan hasil Placement Test, dan mengarahkan pengguna ke layar `Home`.

- **US-02 (Registrasi & Migrasi Guest tanpa Duplikasi XP):**
  - **Given** seorang Guest telah menyelesaikan Lesson 1.1 (+10 XP lokal) dan Lesson 1.2 (+10 XP lokal), lalu mengetuk Unit 2 yang terkunci untuk mendaftar akun baru,
  - **When** pengguna mengisi form Register (email valid, password >= 8 karakter, nama) dan mengirim request registrasi beserta `guestProgress` (masing-masing membawa `clientAttemptId` unik),
  - **Then** backend membuat akun baru, memvalidasi dan menyimpan 2 `lesson_attempts` beserta tepat **20 XP** (tidak ganda walau request ter-retry), menandai Unit 2 Lesson 2.1 menjadi `UNLOCKED`, dan menghapus state Guest lokal dari perangkat.

- **US-03 (Sesi Lesson Interaktif & Feedback):**
  - **Given** pengguna membuka Lesson 1.1 yang berstatus `UNLOCKED`,
  - **When** pengguna membaca kartu Penjelasan & Contoh, lalu menjawab 4 soal (`Multiple Choice`, `Word Matching`, `Sentence Building`, `Listening`), di mana 1 soal dijawab salah dan 3 soal benar (akurasi 75%),
  - **Then** setiap jawaban langsung menampilkan banner feedback (untuk jawaban salah, menampilkan jawaban yang benar + penjelasan sebelum tombol *Lanjut* aktif), dan di akhir lesson backend memvalidasi attempt, menandai Lesson 1.1 `COMPLETED`, membuka Lesson 1.2, serta menambahkan **+10 XP**.

- **US-04 (Repeat Lesson Tanpa Eksploitasi XP):**
  - **Given** pengguna sudah berstatus `COMPLETED` pada Lesson 1.1 (sudah pernah menerima +10 XP),
  - **When** pengguna mengulang Lesson 1.1 hingga selesai dengan akurasi 100%,
  - **Then** backend menyimpan baris baru di `lesson_attempts` (histori lama tidak terhapus), menampilkan layar hasil dengan akurasi 100%, dan memberikan **+0 XP** (total XP pengguna tidak bertambah lagi dari lesson yang sama).

- **US-05 (Ubah Proficiency Level Manual):**
  - **Given** pengguna terdaftar berada di level `Beginner` dengan total 20 XP dan 2 `lesson_attempts` tersimpan,
  - **When** pengguna membuka tab `Profile` dan mengubah `Proficiency Level` Bahasa Inggris menjadi `Intermediate`,
  - **Then** sistem memperbarui level di `user_languages`, membuka kunci Unit 2 Lesson 2.1 di Learning Path, serta mempertahankan total 20 XP dan seluruh riwayat `lesson_attempts` lama.

### 3.4 Edge Cases Kritis MVP 1
1. **Double-tap atau jaringan putus saat menekan *"Selesai Lesson"*:** Client melakukan retry dengan `clientAttemptId` yang sama; backend mengembalikan respons attempt yang pertama kali tersimpan tanpa membuat transaksi XP kedua.
2. **Aplikasi ditutup paksa di tengah Lesson (soal ke-3 dari 4):** Saat dibuka kembali, progres lokal draft lesson tidak dianggap selesai di server (karena belum disubmit penuh); `[ASUMSI]` di MVP 1 user mengulang dari soal 1 lesson tersebut (atau melanjutkan draft lokal jika masih tersimpan di state perangkat).
3. **Guest memiliki progres lokal di Unit 1 lalu memilih *Login* ke akun lama (bukan Register):** Sistem memunculkan dialog konfirmasi: *"Masuk ke akun lama akan memakai progres akun tersebut dan mengabaikan progres Guest di perangkat ini. Lanjutkan?"* agar histori akun lama tidak tertimpa.
4. **File audio Listening gagal dimuat (offline/timeout) atau perangkat sedang mute:** Audio player menampilkan tombol *Retry Load Audio* dan tombol *"Tidak bisa mendengar sekarang"* untuk menandai soal audio sebagai *skipped* sementara selama sesi lesson tersebut tanpa memblokir penyelesaian lesson.
5. **Skor Placement Test tidak lulus batas minimum (`< 60%` pada level tertentu) atau user memilih level manual di bawah/atas skor:** Placement Test tetap menentukan rekomendasi titik awal; user tetap boleh mengubahnya kapan saja lewat `Profile` sesuai aturan Bab 6.3.

---

## 4. Klasifikasi 14 Keputusan Terbuka (Bab 22 PRD)

Seluruh 14 item pada Bab 22 PRD dipilah menjadi **7 Blocker sebelum coding MVP 1** dan **7 Keputusan Pasca-MVP 1**.

### Kelompok A: Blocker Sebelum Coding MVP 1 (7 Item) `[BUTUH KONFIRMASI USER]`

| No (Bab 22) | Topik Keputusan | Mengapa Jadi Blocker MVP 1? | Rekomendasi Default Paling Sederhana `[REKOMENDASI]` |
|---|---|---|---|
| **#1** | Skema database fisik lengkap (tabel, kolom, indeks, constraint, relasi) | `database-engineer` tidak bisa membuat `schema.prisma` tanpa batas tabel yang jelas. | Bangun **hanya tabel domain MVP 1**: `users`, `user_profiles`, `user_sessions`, `languages`, `user_languages`, `units`, `lessons`, `exercises`, `exercise_options`, `media_assets`, `placement_test_results`, `user_learning_progress`, `lesson_attempts`, `exercise_answers`, `xp_transactions`. Kolom/tabel Streak, Hearts, Daily Goal, Achievement, Leaderboard, Audit Log **jangan dibuat dulu**. |
| **#3** | Aturan detail Placement Test & pemetaan skor ke level | Menentukan kontrak API `/placement-tests/submit` dan logika pembukaan unit awal. | **6 soal** (2 Beginner, 2 Intermediate, 2 Advanced; 1 poin per jawaban benar). Pemetaan: **0-2** -> `BEGINNER` (buka Unit 1); **3-4** -> `INTERMEDIATE` (buka Unit 1 & 2, fokus di Unit 2 Lesson 1); **5-6** -> `ADVANCED` (buka seluruh unit yang ada). User dapat melewati Placement Test (default pakai perkiraan level yang dipilih saat onboarding). |
| **#7** | Aturan perubahan level & pemetaan ulang Learning Path | Mempengaruhi logika `PATCH /user-languages/:code` dan status unlock unit/lesson. | Mengubah `proficiency_level` di Profile otomatis mengubah status unit di bawah level baru menjadi `UNLOCKED` (bisa diakses tanpa mengulang unit sebelumnya), namun **tidak memberikan XP gratis** untuk lesson yang dilewati dan **tidak menghapus** histori `lesson_attempts` lama. |
| **#8** | Aturan migrasi Guest Progress ke akun | Mempengaruhi kontrak endpoint `/auth/register` dan pencegahan XP ganda. | Progres Guest disimpan lokal dengan `guestSessionId` dan `clientAttemptId` per attempt. Migrasi hanya berjalan **saat Register akun baru** (endpoint menerima `guestAttempts[]`, memvalidasi idempotent per `clientAttemptId`, maks 1x klaim per `guestSessionId`). Jika **Login ke akun eksisting**, progres Guest di perangkat dibuang dengan konfirmasi UI. |
| **#9** | Format kontrak API, pagination, error response, endpoint final | `backend-developer` dan `frontend-developer` harus sepakat sebelum coding paralel. | REST JSON di bawah `/api/v1/` dengan amplop seragam `{ "success": boolean, "data": ..., "meta"?: { "page", "limit", "total" }, "error"?: { "code", "message", "details" } }`. Kelompok endpoint MVP 1 dibatasi pada: `/auth`, `/users/me`, `/languages`, `/learning-paths`, `/lessons`, `/progress`. |
| **#12** | Target performa, kapasitas, retensi data, anggaran operasional (subset MVP 1) | Menentukan setup infrastruktur awal (`devops-engineer`) dan validasi NFR QA. | Selama pengembangan hingga validasi MVP 1: gunakan **PostgreSQL + Supabase Storage Free Tier** dan backend lokal/staging tunggal. Target uji awal: 20 concurrent users, API read P95 < 300 ms, submit P95 < 500 ms, ukuran audio <= 200 KB/file. Retensi data penuh tanpa auto-purge di MVP 1. |
| **#13** | Konten kurikulum Bahasa Inggris & validasi materi (subset MVP 1) | Tanpa spesifikasi data awal, UI lesson dan Placement Test tidak dapat diuji end-to-end. | Gunakan paket **Konten Dummy Terstruktur Bahasa Inggris** (1 Placement Test 6 soal + 2 Unit, 4 Lesson, 16 Exercise) yang didefinisikan pada Bagian 5 dokumen ini melalui `prisma/seed.ts`. |

### Kelompok B: Keputusan MVP 2 / MVP 3 / Lanjutan (Dapat Ditunda - 7 Item)

| No (Bab 22) | Topik Keputusan | Target Fase | Alasan Dapat Ditunda |
|---|---|---|---|
| **#2** | Matriks izin rinci untuk setiap role admin | **MVP 3** | Admin Dashboard (`Super Admin`, `Content Admin`, `Analyst`) baru dibangun di MVP 3. |
| **#4** | Kriteria aktivitas yang memenuhi syarat untuk Streak | **MVP 2** | Fitur Streak & Daily Goal baru masuk di MVP 2. |
| **#5** | Durasi pemulihan Hearts & pemulihan saat aplikasi tertutup | **MVP 2** | Fitur Hearts baru masuk di MVP 2. |
| **#6** | Konfirmasi final bahwa Hearts berlaku per bahasa | **MVP 2** | Fitur Hearts & Multi-language aktif baru relevan di MVP 2/3. |
| **#10** | Resolusi konflik sinkronisasi offline & dukungan offline per tipe latihan | **MVP 2 / Lanjutan** | MVP 1 berjalan online-first dengan idempotent API submit (`clientAttemptId`); offline SQLite sync queue masuk tahap berikutnya. |
| **#11** | Penyedia hosting production, deployment, backup, monitoring | **Menjelang Rilis MVP 1** | Tidak menghambat coding awal MVP 1 di environment lokal/Docker/Supabase dev; keputusan final cukup dikunci sebelum deploy production. |
| **#14** | Detail leaderboard, challenge, dan kebijakan kompetisi | **Pengembangan Lanjutan** | Fitur League/Weekly Challenge berada di luar MVP 1 dan MVP 2. |

---

## 5. Spesifikasi Kebutuhan Konten Dummy Awal Bahasa Inggris (MVP 1)

Spesifikasi ini disiapkan agar `database-engineer` dan `backend-developer` dapat langsung membuat file seed JSON dan menyiapkan aset audio dummy untuk pengujian MVP 1.

### 5.1 Kontrak Struktur Data Latihan `[REKOMENDASI]`
Seluruh 4 tipe soal menggunakan payload terstruktur (JSON di kolom `content` atau tabel relasi `exercise_options`) sebagai berikut:
1. **`MULTIPLE_CHOICE`**: `prompt` (teks pertanyaan), `options[]` (`id`, `text`, `isCorrect`), `explanation` (penjelasan feedback).
2. **`WORD_MATCHING`**: `prompt` (instruksi), `pairs[]` (`pairId`, `leftText` [EN], `rightText` [ID]), `explanation`.
3. **`SENTENCE_BUILDING`**: `prompt` (kalimat Indonesia yang harus disusun ke Bahasa Inggris), `targetTokens[]` (urutan kata benar), `distractorTokens[]` (1-2 kata pengecoh), `explanation`.
4. **`LISTENING`**: `prompt`, `audioKey` (path di Supabase Storage, mis. `audio/en/u1-l1-ex4.mp3`), `transcript`, `answerMode: "MULTIPLE_CHOICE" | "SENTENCE_BUILDING"`, `options[]` atau `targetTokens[]`, `explanation`.

### 5.2 Paket A: Placement Test Singkat (6 Soal)
- **Skor:** 1 poin per jawaban benar (maks 6). **Durasi estimasi:** 2-3 menit.

| No | Level Target Soal | Tipe | Pertanyaan & Kunci Jawaban | Penjelasan Singkat |
|---|---|---|---|---|
| 1 | Beginner | `MULTIPLE_CHOICE` | *"Apa arti dari kalimat: 'Good morning, how are you?' "* -> Pilihan: A) Selamat malam, siapa namamu? / **B) Selamat pagi, apa kabarmu?** / C) Sampai jumpa besok / D) Terima kasih banyak | `Good morning` = selamat pagi, `how are you` = apa kabarmu. |
| 2 | Beginner | `MULTIPLE_CHOICE` | *"Lengkapi kalimat: 'She ___ a student.'"* -> Pilihan: A) am / **B) is** / C) are / D) be | Subjek tunggal `She` berpasangan dengan to-be `is`. |
| 3 | Intermediate | `MULTIPLE_CHOICE` | *"Pilih kalimat yang benar untuk rutinitas harian:"* -> Pilihan: A) He go to school every day / **B) He goes to school every day** / C) He going to school every day / D) He is go to school every day | Simple Present untuk subjek `He` menambah akhiran `-es` pada `go`. |
| 4 | Intermediate | `SENTENCE_BUILDING` | Terjemahkan: *"Saya biasanya minum kopi di pagi hari."* -> Kunci: `["I", "usually", "drink", "coffee", "in", "the", "morning"]` (pengecoh: `"drinks"`, `"at"`) | Kata keterangan frekuensi `usually` diletakkan sebelum kata kerja `drink`. |
| 5 | Advanced | `MULTIPLE_CHOICE` | *"Lengkapi kalimat: 'If it ___ tomorrow, we will stay at home.'"* -> Pilihan: A) rained / B) will rain / **C) rains** / D) raining | First Conditional memakai Simple Present (`rains`) di klausa `if`. |
| 6 | Advanced | `SENTENCE_BUILDING` | Terjemahkan: *"Meskipun hujan, dia tetap pergi bekerja tepat waktu."* -> Kunci: `["Although", "it", "was", "raining", "she", "went", "to", "work", "on", "time"]` (pengecoh: `"because"`, `"goes"`) | `Although` menunjukkan pertentangan dan konteks lampau memakai `was raining` + `went`. |

### 5.3 Paket B: Learning Path Bahasa Inggris (2 Unit, 4 Lesson, 16 Exercise)

#### **Unit 1: Greetings & Introductions** (`proficiencyLevel: BEGINNER`, `order: 1`, terbuka untuk Guest & Registered)

- **Lesson 1.1: Saying Hello & Goodbye** (`order: 1`, `xpReward: 10`)
  - **1. Penjelasan:** Sapaan dasar dalam bahasa Inggris dibedakan menurut waktu (`Good morning`, `Good afternoon`, `Good evening`) dan situasi kasual (`Hello`, `Hi`, `See you`).
  - **2. Contoh:**
    - *"Good morning, Budi! How are you today?"* (Selamat pagi, Budi! Apa kabarmu hari ini?)
    - *"I am fine, thank you. See you tomorrow!"* (Saya baik, terima kasih. Sampai jumpa besok!)
  - **3. Latihan (4 Soal):**
    1. `[MULTIPLE_CHOICE]` *"Pilih sapaan yang tepat saat bertemu teman pukul 08.00 pagi:"* -> A) Good night / **B) Good morning** / C) Good evening / D) Goodbye.
    2. `[WORD_MATCHING]` Cocokkan 4 pasangan: `Hello` <-> `Halo`, `Good afternoon` <-> `Selamat siang/sore`, `Thank you` <-> `Terima kasih`, `See you later` <-> `Sampai jumpa nanti`.
    3. `[SENTENCE_BUILDING]` Susun terjemahan: *"Apa kabarmu hari ini?"* -> Target: `["How", "are", "you", "today?"]` (pengecoh: `"is"`, `"morning"`).
    4. `[LISTENING]` Audio `audio/en/u1-l1-ex4.mp3` (Transkrip: *"Hi, nice to meet you. Goodbye!"*) -> Mode `MULTIPLE_CHOICE`: *"Kalimat apa yang Anda dengar?"* -> A) Hello, how are you? / **B) Hi, nice to meet you. Goodbye!** / C) Good night, see you tomorrow.

- **Lesson 1.2: Introducing Yourself** (`order: 2`, `xpReward: 10`)
  - **1. Penjelasan:** Untuk memperkenalkan nama dan asal, gunakan pola `My name is ...` atau `I am ...` serta `I come from ...` / `I live in ...`.
  - **2. Contoh:**
    - *"Hello, my name is Rani. I live in Bandung."* (Halo, nama saya Rani. Saya tinggal di Bandung.)
    - *"I am a university student."* (Saya seorang mahasiswa.)
  - **3. Latihan (4 Soal):**
    1. `[MULTIPLE_CHOICE]` *"Lengkapi kalimat: 'My name ___ Andi.'"* -> A) am / B) are / **C) is** / D) were.
    2. `[WORD_MATCHING]` Cocokkan 4 pasangan: `My name is` <-> `Nama saya`, `I live in` <-> `Saya tinggal di`, `Student` <-> `Pelajar/Mahasiswa`, `Nice to meet you` <-> `Senang bertemu denganmu`.
    3. `[SENTENCE_BUILDING]` Susun terjemahan: *"Saya berasal dari Surabaya."* -> Target: `["I", "come", "from", "Surabaya"]` (pengecoh: `"comes"`, `"at"`).
    4. `[LISTENING]` Audio `audio/en/u1-l2-ex4.mp3` (Transkrip: *"I am Dika and I live in Jakarta."*) -> Mode `SENTENCE_BUILDING`: Susun kalimat yang Anda dengar -> Target: `["I", "am", "Dika", "and", "I", "live", "in", "Jakarta"]` (pengecoh: `"is"`, `"from"`).

#### **Unit 2: Daily Routines & Time** (`proficiencyLevel: INTERMEDIATE`, `order: 2`, terkunci untuk Guest -> butuh akun terdaftar)

- **Lesson 2.1: Morning Activities** (`order: 1`, `xpReward: 10`)
  - **1. Penjelasan:** Gunakan **Simple Present Tense** untuk kebiasaan harian. Subjek `I/You/We/They` memakai kata kerja dasar (`wake up`), sedangkan `He/She/It` menambah `-s/-es` (`wakes up`, `goes`).
  - **2. Contoh:**
    - *"I wake up at six o'clock and take a shower."* (Saya bangun pukul enam dan mandi.)
    - *"She eats breakfast before going to work."* (Dia sarapan sebelum berangkat kerja.)
  - **3. Latihan (4 Soal):**
    1. `[MULTIPLE_CHOICE]` *"Pilih bentuk kata kerja yang benar: 'My sister ___ breakfast at seven.'"* -> A) eat / **B) eats** / C) eating / D) ate.
    2. `[WORD_MATCHING]` Cocokkan 4 pasangan: `Wake up` <-> `Bangun tidur`, `Take a shower` <-> `Mandi`, `Eat breakfast` <-> `Sarapan`, `Go to work` <-> `Berangkat kerja`.
    3. `[SENTENCE_BUILDING]` Susun terjemahan: *"Dia (laki-laki) berjalan ke sekolah setiap pagi."* -> Target: `["He", "walks", "to", "school", "every", "morning"]` (pengecoh: `"walk"`, `"night"`).
    4. `[LISTENING]` Audio `audio/en/u2-l1-ex4.mp3` (Transkrip: *"I always brush my teeth after breakfast."*) -> Mode `MULTIPLE_CHOICE`: *"Kapan pembicara menggosok gigi?"* -> A) Before waking up / **B) After breakfast** / C) At night / D) At work.

- **Lesson 2.2: Talking About Schedules** (`order: 2`, `xpReward: 10`)
  - **1. Penjelasan:** Gunakan preposisi waktu yang tepat: **`at`** untuk jam spesifik (`at 07:00`), **`on`** untuk hari/tanggal (`on Monday`), dan **`in`** untuk bagian hari/bulan (`in the afternoon`).
  - **2. Contoh:**
    - *"The English class starts at nine in the morning."* (Kelas bahasa Inggris dimulai pukul sembilan pagi.)
    - *"We have a meeting on Friday."* (Kami punya rapat di hari Jumat.)
  - **3. Latihan (4 Soal):**
    1. `[MULTIPLE_CHOICE]` *"Lengkapi kalimat: 'Our team meets ___ Monday morning.'"* -> A) at / **B) on** / C) in / D) to.
    2. `[WORD_MATCHING]` Cocokkan 4 pasangan: `At noon` <-> `Pada tengah hari`, `On weekends` <-> `Di akhir pekan`, `In the evening` <-> `Di malam hari`, `Every day` <-> `Setiap hari`.
    3. `[SENTENCE_BUILDING]` Susun terjemahan: *"Pertemuan dimulai pukul sepuluh."* -> Target: `["The", "meeting", "starts", "at", "ten"]` (pengecoh: `"start"`, `"on"`).
    4. `[LISTENING]` Audio `audio/en/u2-l2-ex4.mp3` (Transkrip: *"She finishes her homework at eight in the evening."*) -> Mode `MULTIPLE_CHOICE`: *"Pukul berapa dia menyelesaikan PR-nya?"* -> A) At six in the morning / B) At eight in the morning / **C) At eight in the evening** / D) On Monday.

> **Kebutuhan Aset Audio Minimal MVP 1:** Total **4 file `.mp3`** (`u1-l1-ex4.mp3`, `u1-l2-ex4.mp3`, `u2-l1-ex4.mp3`, `u2-l2-ex4.mp3`), bitrate 64-96 kbps mono, durasi 3-6 detik, ukuran masing-masing < 100 KB. Saat pengembangan lokal, bisa digenerate menggunakan TTS standar (mis. `edge-tts` / Google TTS CLI) atau audio placeholder berlabel resmi, lalu diunggah ke bucket `twingo-media` di Supabase Storage.

---

## 6. Risiko, Dependensi & Langkah Handoff Selanjutnya

### 6.1 Risiko & Mitigasi Utama
1. **Scope Creep saat Coding Dimulai:** Developer menyisipkan kolom/UI `Streak` atau `SQLite sync` dari Bab 6/16 karena tidak mengacu ke Scope Lock. *Mitigasi:* Jadikan Bagian 3 dokumen ini acuan mutlak PR/code review MVP 1.
2. **Aset Audio Listening Terlambat Dibuat:** Menghambat uji end-to-end Lesson 1.1 s.d. 2.2. *Mitigasi:* Generate 4 file audio dummy segera setelah skema & media bucket siap.
3. **Konflik Progres Guest vs Akun Eksisting:** Jika migrasi tidak dibatasi hanya saat Register baru, user bisa kehilangan data atau menggandakan XP. *Mitigasi:* Terapkan aturan idempotent `clientAttemptId` + kunci migrasi hanya pada flow Register.

### 6.2 Urutan Kerja Setelah Konfirmasi User
1. **User / `team-lead`:** Mengonfirmasi 7 keputusan default Blocker MVP 1 (Bagian 4 Kelompok A) serta catatan Gap 1, 2, dan 9.
2. **`software-architect` & `database-engineer` (paralel):** Merancang ADR arsitektur monorepo/modul NestJS MVP 1, skema fisik Prisma subset MVP 1 + seeder dari Bagian 5, serta kontrak REST API `/api/v1/`.
3. **`ui-ux-designer`:** Merancang alur layar dan komponen Mobile App MVP 1 (Onboarding, Placement Test, 3 tab: `Home`, `Learn`, `Profile`, serta 4 tipe layar Exercise termasuk fallback tombol lewati Listening).
