# Arsitektur Sistem Twingo (MVP 1 -> MVP 3)

**Dokumen Acuan:** [Twingo_PRD_v0.1.md](file:///E:/Project_Kuliah/Twingo/docs/Twingo_PRD_v0.1.md), [PRD_ANALYSIS.md](file:///E:/Project_Kuliah/Twingo/docs/PRD_ANALYSIS.md)  
**Disusun oleh:** Principal Software Architect (`software-architect`)  
**Tanggal:** 26 November 2026  
**Status:** Draft Rancangan Arsitektur MVP 1 (Menunggu konfirmasi user pada poin `[BUTUH KEPUTUSAN USER]`)

> **Keterangan Label Kepastian:**
> - `[FAKTA PRD]`: Ketetapan eksplisit dari `Twingo_PRD_v0.1.md`.
> - `[FAKTA LOKAL]`: Fakta mesin development lokal Windows yang telah diverifikasi.
> - `[ASUMSI]`: Asumsi kerja teknis yang diambil agar rancangan tidak menggantung.
> - `[REKOMENDASI]`: Keputusan arsitektur paling sederhana (Modular Monolith, anti over-engineering) yang disarankan untuk MVP 1.
> - `[BUTUH KEPUTUSAN USER]`: Poin arsitektur atau infrastruktur yang memerlukan persetujuan pemilik proyek sebelum coding dimulai.

---

## 1. Architecture Summary & Pendekatan Bertahap (MVP 1 -> 3)

Twingo menggunakan pola **Centralized Backend Architecture** berbentuk **NestJS Modular Monolith** dengan database utama **PostgreSQL + Prisma ORM** dan penyimpanan objek **Supabase Storage** `[FAKTA PRD: Bab 12.1, 12.2, 12.5, 12.6]`. Tidak ada microservices, message broker (Kafka/RabbitMQ), atau cache server eksternal (Redis) di MVP 1 karena beban target awal (20 pengguna bersamaan) sepenuhnya mampu ditangani oleh satu instance NestJS + PostgreSQL terindeks `[REKOMENDASI]`.

```mermaid
flowchart TD
    subgraph Clients["Client Layer"]
        Mobile["Mobile App (MVP 1)\nExpo React Native (Android-first)\nSecureStore + AsyncStorage"]
        Web["Web Learning & Admin (MVP 3)\nNext.js + Tailwind + shadcn/ui\nHttpOnly Cookie + CSRF"]
    end

    subgraph Backend["Centralized Backend - NestJS Modular Monolith (/api/v1)"]
        API["REST Controllers + Guards + ValidationPipe"]
        AuthMod["AuthModule & UsersModule"]
        LearnMod["LanguagesModule & LearningModule"]
        ProgMod["ProgressModule & GamificationModule"]
        MediaMod["MediaModule (Static/Supabase Adapter)"]
        FutureMod["Hooks MVP 2/3:\nPractice, Search, Streak/Hearts, Admin, Audit"]
    end

    subgraph Data["Data & Storage Layer"]
        PG[("PostgreSQL 18\n(Prisma ORM - Source of Truth)")]
        SB[("Supabase Storage / Local Static Fallback\n(Audio .mp3 & Image Assets)")]
    end

    Mobile -->|"HTTPS REST JSON\nBearer JWT + Idempotency-Key"| API
    Web -.->|"HTTPS REST JSON (MVP 3)\nHttpOnly Cookie"| API
    API --> AuthMod
    API --> LearnMod
    API --> ProgMod
    API --> MediaMod
    AuthMod --> PG
    LearnMod --> PG
    ProgMod --> PG
    MediaMod --> PG
    MediaMod --> SB
    Mobile -->|"Public/Signed Audio URL"| SB
```

### Evolusi Arsitektur Bertahap
| Fase | Fokus Platform & Fitur | Komponen Aktif di Arsitektur | Yang Sengaja Ditunda (YAGNI) |
|---|---|---|---|
| **MVP 1 (Core Learning)** | Mobile App (Android-first, 3 tab: `Home`, `Learn`, `Profile`) + NestJS API + PostgreSQL + Audio Seed `[FAKTA PRD: Bab 20]` `[REKOMENDASI]` | `apps/api`, `apps/mobile`, `packages/shared`. Modul: Auth, Users, Languages (`en`), Learning Path (Unit/Lesson/4 Exercise), Placement Test, Progress, XP Dasar (+10 XP), Guest Mode (maks Unit 1). | Web Learning, Admin Dashboard, SQLite Offline Sync Queue, Streak, Daily Goal, Hearts, Free Practice, Search, Redis, Docker wajib. |
| **MVP 2 (Learning Expansion)** | Ekspansi fitur belajar & retensi di Mobile App + Backend `[FAKTA PRD: Bab 20]` | Tambah tab ke-4 (`Practice`). Aktifkan modul: Free Practice, Global Search (PostgreSQL `ILIKE` / Full-Text Search sederhana), Daily Goal, Streak (berbasis zona waktu user), Hearts (5 per bahasa + kalkulasi lazy recovery), Achievements, Push Notification (Expo Push API), Mistake History. | Elasticsearch/Meilisearch (cukup Postgres FTS), cron worker terpisah untuk Hearts (hitung on-read dari `last_heart_lost_at`). |
| **MVP 3 (Multi-platform & CMS)** | Web Learning + Admin Dashboard (3 Role) + Multi-language aktif `[FAKTA PRD: Bab 5.4, 20]` | Tambah `apps/web` (Next.js App Router). Aktifkan HttpOnly Cookie auth untuk web, RBAC Guard (`SUPER_ADMIN`, `CONTENT_ADMIN`, `ANALYST`), CRUD Kurikulum/Media upload langsung ke Supabase Storage, Audit Log middleware, Analytics query. | Microservices split, custom video streaming server. |
| **Lanjutan (Post-MVP)** | Offline penuh, kompetisi, latihan lanjut `[FAKTA PRD: Bab 20]` | Aktifkan `Expo SQLite` + `Expo FileSystem` untuk unduhan paket lesson offline & background sync queue, Google Sign-In, tab ke-5 (`League`/Leaderboard), Speaking/Reading. | AI semantic search sampai jumlah lesson > 500. |

---

## 2. Fakta Lingkungan Lokal & Keputusan Teknis (Technical Decisions & Trade-offs)

### 2.1 Fakta Lingkungan Lokal Windows `[FAKTA LOKAL]`
Hasil pemeriksaan mesin development saat ini:
- **Direktori Proyek:** `E:\Project_Kuliah\Twingo` (belum diinisialisasi Git / `IS_GIT=False`).
- **Runtime & Package Manager Tersedia:** `git 2.53.0`, `node v24.15.0`, `npm 11.12.1`, `npx 11.12.1`, `corepack`, `java 24.0.2`, `python 3.12.10`, `wsl`.
- **Database Lokal:** `PostgreSQL 18` terpasang di `C:\Program Files\PostgreSQL\18` (`psql.exe` belum masuk `PATH` environment variable).
- **Mobile Tooling Lokal:** `Android SDK` terpasang di `%LOCALAPPDATA%\Android\Sdk` (`ANDROID_HOME` dan `adb` belum masuk `PATH`).
- **Belum Terpasang:** `pnpm`, `yarn`, `docker`, `supabase CLI`.

### 2.2 Evaluasi Monorepo & Package Manager (`npm workspaces` vs `pnpm`)
| Opsi | Kelebihan | Kekurangan | Keputusan `[REKOMENDASI]` |
|---|---|---|---|
| **`npm workspaces` (via `npm 11.12.1` bawaan)** | Sudah terpasang dan siap jalan (`0` instalasi global tambahan). Dukungan hoisting `node_modules` di root adalah pola paling ramah untuk **Expo React Native (Metro bundler)** di Windows tanpa perlu konfigurasi `node-linker=hoisted` tambahan. | Resolusi instalasi sedikit lebih lambat dibanding `pnpm`. | **DIPILIH UNTUK MVP 1.** Paling minim friksi di mesin lokal saat ini dan menghindari bug symlink Metro bundler Expo di Windows. |
| **`pnpm workspaces` (via `corepack enable`)** | Hemat disk dan ketat terhadap phantom dependencies. | Belum aktif di mesin lokal; Expo React Native sering membutuhkan `.npmrc` khusus (`node-linker=hoisted`) agar Metro tidak gagal membaca transitive dependencies. | Alternatif jika tim ingin pindah ke `pnpm` nanti. |

### 2.3 Evaluasi `packages/shared`
- **Keputusan `[REKOMENDASI]`:** Buat `packages/shared` **super tipis (hanya TypeScript types, enum domain, dan konstanta/skema validasi payload)**.
- **Alasan:** Di MVP 1 ada `apps/api` (NestJS) dan `apps/mobile` (Expo), lalu di MVP 3 menyusul `apps/web` (Next.js). Menyimpan enum (`EducationLevel`, `ProficiencyLevel`, `ExerciseType`) dan interface kontrak payload JSON di `packages/shared` mencegah ketidakcocokan nama field antara backend dan mobile tanpa menambah kompleksitas build (cukup dikonsumsi sebagai internal TypeScript package atau `tsc --build`). Dilarang menaruh kode UI atau dependensi spesifik platform (seperti Prisma Client atau komponen React Native) di `packages/shared`.

---

## 3. Folder & Module Structure

### 3.1 Struktur Monorepo (`E:\Project_Kuliah\Twingo`) `[REKOMENDASI]`
```text
E:\Project_Kuliah\Twingo\
├── package.json                 # Root npm workspaces: ["apps/*", "packages/*"]
├── tsconfig.base.json           # Base TypeScript config bersama
├── .env.example                 # Template variabel environment
├── docs/                        # Dokumentasi Single Source of Truth
│   ├── Twingo_PRD_v0.1.md
│   ├── PRD_ANALYSIS.md
│   ├── ARCHITECTURE.md
│   ├── API_CONTRACT.md
│   ├── DATABASE.md
│   └── UI_UX_FLOW.md
├── refrence/                    # Aset referensi visual maskot Mint
├── packages/
│   └── shared/                  # Shared TS contracts (Zero platform dependency)
│       ├── package.json
│       └── src/
│           ├── enums.ts         # EducationLevel, ProficiencyLevel, ExerciseType, Role
│           ├── contracts.ts     # DTO types & Exercise content payload interfaces
│           └── index.ts
└── apps/
    ├── api/                     # NestJS Modular Monolith (/api/v1)
    │   ├── package.json
    │   ├── prisma/
    │   │   ├── schema.prisma    # Skema PostgreSQL (MVP 1 tables)
    │   │   ├── migrations/
    │   │   └── seed.ts          # Seeder Placement Test (6 soal) + 2 Unit, 4 Lesson, 16 Exercise
    │   ├── public/
    │   │   └── media/           # Fallback file audio/gambar statis untuk dev lokal
    │   └── src/
    │       ├── main.ts          # Bootstrap, global prefix /api/v1, ValidationPipe, Swagger
    │       ├── app.module.ts
    │       ├── common/          # Envelope interceptor, HttpExceptionFilter, Guards, Decorators
    │       ├── prisma/          # PrismaModule & PrismaService
    │       └── modules/         # Domain modules (lihat Bagian 3.2)
    ├── mobile/                  # Expo React Native App (Android-first, MVP 1)
    │   ├── package.json
    │   ├── app.json
    │   └── src/
    │       ├── app/             # Expo Router: (auth), (onboarding), (tabs)/{home,learn,profile}, lesson/[id]
    │       ├── components/      # Kartu Penjelasan, Contoh, 4 komponen Exercise, AudioPlayer
    │       ├── services/        # API client (fetch/axios + token refresh interceptor)
    │       └── store/           # State auth (SecureStore) & state Guest/Draft Lesson (AsyncStorage)
    └── web/                     # [DITUNDA KE MVP 3] Next.js (Web Learning & Admin Dashboard)
```

### 3.2 Batas Modul NestJS (`apps/api/src/modules/`)
Setiap modul memiliki batas tanggung jawab tegas. Komunikasi antarmodul dilakukan lewat *exported service* NestJS (bukan query lintas tabel sembarangan di controller), dan operasi tulis multi-tabel (seperti penyelesaian lesson + pemberian XP) dibungkus dalam satu transaksi `prisma.$transaction(...)`.

| Nama Modul | Status MVP 1 | Tanggung Jawab Utama & Batas Domain | Hook Ekstensi untuk MVP 2 / MVP 3 |
|---|---|---|---|
| **`AuthModule`** | **AKTIF** | Register (termasuk pemicu migrasi Guest), Login, Refresh Token Rotation, Logout, Verify Email token, Forgot/Reset Password, Argon2id hashing, JWT Guard & RBAC Guard dasar. | MVP 3: Dukungan dual-transport token (Bearer header untuk Mobile + HttpOnly Cookie & CSRF guard untuk Web/Admin). Lanjutan: Google OAuth2 strategy. |
| **`UsersModule`** | **AKTIF** | Profil pengguna (`GET/PATCH /users/me`), pengaturan `education_level`, manajemen bahasa yang dipelajari (`user_languages`), dan perubahan manual `proficiency_level`. | MVP 2: Pengaturan preferensi notifikasi & suara (`user_preferences`). |
| **`LanguagesModule`** | **AKTIF** | Katalog bahasa yang didukung (`GET /languages`, di MVP 1 aktif `en` - English) dan pengaktifan bahasa pada akun user. | MVP 3: Endpoint CRUD bahasa untuk `SUPER_ADMIN` / `CONTENT_ADMIN`. |
| **`LearningModule`** | **AKTIF** | Penyajian Placement Test (`GET /placement-tests/:languageCode`, `POST /placement-tests/:languageCode/submit`), pohon kurikulum (`GET /learning-paths/:languageCode`), detail Unit, detail Lesson (Penjelasan, Contoh, daftar Exercise tanpa membocorkan kunci jawaban jika tidak diperlukan, atau payload terstruktur untuk validasi), dan evaluasi jawaban. | MVP 2: `PracticeModule` (Free Practice per kategori) & `SearchModule` (`GET /search`). MVP 3: CRUD Kurikulum/Unit/Lesson/Exercise oleh Admin. |
| **`ProgressModule`** | **AKTIF** | Agregasi data layar Home (`GET /progress/home`), pencatatan penyelesaian lesson idempotent (`POST /lessons/:lessonId/attempts`), pembukaan kunci (`UNLOCKED`) lesson/unit berikutnya, dan migrasi batch progres Guest saat registrasi. | MVP 2: Pencatatan `mistake_history` terperinci untuk rekomendasi latihan. Lanjutan: Sinkronisasi batch offline (`POST /progress/sync`). |
| **`GamificationModule`** | **AKTIF (Terbatas)** | Pencatatan buku besar `xp_transactions` (idempotent per `idempotency_key` / `clientAttemptId`) dan pembaruan total XP pengguna (+10 XP pada penyelesaian pertama lesson; +0 XP pada repeat). | MVP 2: Kalkulasi `DailyGoal`, `Streak` harian lintas bahasa, `Hearts` (5 per bahasa + lazy recovery), dan `Achievements`. Lanjutan: `Leaderboard`. |
| **`MediaModule`** | **AKTIF (Read/Seed)** | Resolusi URL aset media (`media_assets`), menyajikan URL publik/signed dari Supabase Storage atau fallback static file lokal (`/media/audio/en/...`) selama development. | MVP 3: Endpoint upload file multipart/signed upload URL untuk `CONTENT_ADMIN`. |
| **`NotificationsModule`** | *Ditunda (MVP 2)* | Belum di-mount di `AppModule` MVP 1. | MVP 2: Jadwal pengingat belajar & Expo Push Notification. |
| **`AdminModule` & `AnalyticsModule`** | *Ditunda (MVP 3)* | Belum di-mount di `AppModule` MVP 1. | MVP 3: User management, CMS kurikulum, dashboard metrik belajar, dan `AuditLogInterceptor`. |

---

## 4. Architecture Decision Records (ADR)

### ADR-001: Strategi Autentikasi, Hashing Argon2id, Rotasi Token, dan Dual-Client Storage
- **ADR ID:** ADR-001
- **TITLE:** Autentikasi JWT + Refresh Token Rotation dengan Argon2id dan Penyimpanan Spesifik Platform
- **STATUS:** Proposed `[REKOMENDASI]`
- **DATE:** 26 November 2026
- **CONTEXT:** PRD Bab 15 mewajibkan Email+Password, hashing Argon2id, JWT Access Token, Refresh Token dengan rotasi & pencabutan (revocation), penyimpanan di `Expo SecureStore` untuk Mobile, serta `HttpOnly Secure Cookie` + proteksi CSRF untuk Web (MVP 3).
- **DECISION:**
  1. **Password Hashing:** Gunakan algoritma **Argon2id** untuk seluruh password pengguna dan hash Refresh Token di tabel `user_sessions`.
  2. **Siklus Hidup Token:**
     - `accessToken` (JWT, TTL **15 menit**): berisi klaim minimal `{ sub: userId, role: userRole }`.
     - `refreshToken` (Opaque random token atau signed token, TTL **7 hari**): disimpan hash-nya di tabel `user_sessions` (`id`, `user_id`, `token_hash`, `device_info`, `expires_at`, `revoked_at`, `replaced_by_session_id`).
     - Saat `/api/v1/auth/refresh` dipanggil: sesi lama ditandai `revoked_at = now()` dan diganti sesi baru (rotasi). Jika token yang sudah dicabut dipakai lagi (*token reuse detection*), cabut seluruh sesi aktif milik `user_id` tersebut.
  3. **Transport & Penyimpanan per Platform:**
     - **Mobile App (MVP 1):** Token dikembalikan di body JSON (`accessToken`, `refreshToken`) dan disimpan di `Expo SecureStore`. Request API mengirim header `Authorization: Bearer <accessToken>`.
     - **Web Learning & Admin (MVP 3):** Endpoint auth mendeteksi header `X-Client-Platform: web` (atau cookie mode) untuk menyetel `HttpOnly; Secure; SameSite=Lax` cookie dan memvalidasi header `X-CSRF-Token` (Double Submit Cookie pattern) pada seluruh request mutasi (`POST/PATCH/PUT/DELETE`).
  4. **Verifikasi Email (FR-003) di MVP 1:** Bersifat **non-blocking** (pengguna langsung mendapat sesi aktif setelah register agar tidak batal belajar), namun token verifikasi dan reset password tetap dibuat di DB. Pada development lokal, link/token dicetak ke log server (atau Mailpit lokal); di staging/production dikirim via provider SMTP/Resend `[BUTUH KEPUTUSAN USER]`.
- **ALTERNATIVES:**
  - *Session stateful murni di DB untuk setiap request:* Menambah 1 query tulis/baca ke DB pada setiap panggilan API.
  - *Bcrypt:* Lebih tua dan kurang tahan terhadap serangan GPU/ASIC dibanding Argon2id yang sudah diwajibkan PRD.
- **TRADE-OFFS:** Implementasi rotasi refresh token membutuhkan tabel `user_sessions` dan penanganan concurrency di client (refresh queue di HTTP interceptor mobile agar request paralel tidak memicu false-positive token reuse).
- **CONSEQUENCES:** Keamanan sesi setara standar industri, memenuhi Bab 15 PRD secara penuh, dan siap menyambut Web Learning di MVP 3 tanpa mengubah skema tabel sesi.

---

### ADR-002: Mekanisme Guest Mode, Batas Akses, dan Idempotency Migrasi Progres/XP
- **ADR ID:** ADR-002
- **TITLE:** Guest Mode Berbasis Local Storage dengan Migrasi Idempotent Satu Kali saat Registrasi
- **STATUS:** Proposed `[REKOMENDASI]` `[BUTUH KEPUTUSAN USER]`
- **DATE:** 26 November 2026
- **CONTEXT:** PRD Bab 7.2 & FR-002 meminta Guest Mode dapat mencoba belajar tanpa akun, menyimpan progres sementara di perangkat, dan memigrasikan progres ke akun tanpa duplikasi reward. Bab 22 #8 meminta aturan batas Guest dan resolusi konflik.
- **DECISION:**
  1. **Tanpa Baris User Palsu di DB untuk Guest:** Selama berada di Guest Mode, aplikasi **tidak** membuat baris `users` anonim di PostgreSQL (menghindari sampah akun yatim di DB). Guest mengambil data kurikulum publik (`GET /languages`, `GET /placement-tests/en`, `GET /learning-paths/en`, `GET /lessons/:id`) atau memvalidasi latihan tanpa menyimpan progres di server.
  2. **Penyimpanan Lokal Guest:** Perangkat membuat `guestSessionId` (UUID v4) di `AsyncStorage` dan menyimpan: pilihan onboarding (`educationLevel`, `proficiencyLevel`), skor Placement Test lokal, serta daftar penyelesaian lesson (`clientAttemptId` UUID v4, `lessonId`, `answers[]`, `completedAt`).
  3. **Batas Akses Guest:** Guest dibatasi maksimal menyelesaikan **Unit 1** (Lesson 1.1 dan 1.2). Membuka Unit 2 memunculkan layar ajakan pembuatan akun.
  4. **Aturan Migrasi & Resolusi Konflik:**
     - **Saat Register Akun Baru (`POST /api/v1/auth/register` atau `POST /api/v1/progress/guest-migration`):** Client mengirimkan objek opsional `guestMigration` yang memuat `guestSessionId`, profil onboarding, hasil placement test, dan array `attempts` (maksimal lesson di Unit 1).
     - **Validasi & Idempotency Backend:** Backend memvalidasi ulang jawaban tiap attempt, menghitung skor, dan mencatat transaksi XP memakai `idempotency_key = "lesson_complete:" + userId + ":" + lessonId` serta `client_attempt_id` unik. Walau request dikirim ulang berkali-kali karena koneksi lambat, user baru **maksimal hanya memperoleh +10 XP satu kali per lesson yang lulus**.
     - **Saat Login ke Akun Lama:** Progres Guest lokal **tidak** digabungkan ke akun lama (untuk mencegah pencampuran histori dua orang berbeda di satu HP). UI menampilkan konfirmasi sebelum menghapus state Guest lokal.
- **ALTERNATIVES:**
  - *Membuat akun guest sementara di tabel `users` sejak awal:* Memudahkan backend, tetapi mengotori database dengan ribuan baris akun hantu yang tidak pernah mendaftar dan membutuhkan cron cleanup.
- **TRADE-OFFS:** Logika perhitungan progres Unit 1 harus bisa berjalan secara lokal di Mobile App selama user masih berstatus Guest.
- **CONSEQUENCES:** Database tetap bersih dari akun anonim, konversi Guest ke Registered User punya insentif jelas di batas Unit 2, dan eksploitasi XP ganda tertutup rapat lewat constraint database.

---

### ADR-003: Strategi Offline MVP 1 (Online-First + Local Draft) vs Ekspansi SQLite MVP 2/Lanjutan
- **ADR ID:** ADR-003
- **TITLE:** Pendekatan Online-First dengan Idempotent Retry di MVP 1 (Penundaan Expo SQLite Sync Engine)
- **STATUS:** Proposed `[REKOMENDASI]`
- **DATE:** 26 November 2026
- **CONTEXT:** Terdapat kontradiksi di PRD antara Bab 12.3/16.1 (menyebut `Expo SQLite` untuk materi unduhan dan antrean sinkronisasi) dengan Bab 11 FR-020 & Bab 20 (menempatkan akses materi offline di Tahap Berikutnya / Pengembangan Lanjutan).
- **DECISION:**
  1. **MVP 1 berjalan Online-First:** Seluruh pembacaan kurikulum dan pengiriman penyelesaian lesson membutuhkan koneksi ke REST API `/api/v1/`.
  2. **Ketahanan Jaringan di MVP 1:**
     - Selama pengguna mengerjakan 1 sesi lesson (5-10 menit), seluruh materi lesson + 4 soal diunduh sekali di awal lesson (`GET /api/v1/lessons/:lessonId`).
     - Jawaban per langkah disimpan sebagai draft lokal ringan di perangkat (`AsyncStorage`) beserta `clientAttemptId` (UUID v4) yang digenerate saat lesson dimulai.
     - Saat pengguna menekan *"Selesai"* di akhir lesson, aplikasi mengirim `POST /api/v1/lessons/:lessonId/attempts` dengan `clientAttemptId` tersebut. Jika jaringan gagal, layar menampilkan tombol **Coba Lagi (Retry)** tanpa kehilangan jawaban yang baru saja dikerjakan.
  3. **Hook menuju MVP 2/Lanjutan:** Kontrak API sejak MVP 1 sudah mewajibkan `clientAttemptId` dan `completedAtClient`. Saat `Expo SQLite` + background sync queue dibangun di fase lanjutan, backend tidak perlu merombak skema `lesson_attempts`.
- **ALTERNATIVES:**
  - *Membangun penuh Expo SQLite + background sync engine di MVP 1:* Menambah waktu pengerjaan 2-3 minggu untuk fitur yang oleh Bab 20 PRD sendiri dikategorikan sebagai Pengembangan Lanjutan.
- **TRADE-OFFS:** Pengguna MVP 1 tidak bisa mengunduh bundel multi-unit untuk belajar di pesawat tanpa internet.
- **CONSEQUENCES:** Scope MVP 1 terpangkas signifikan, risiko bug sinkronisasi dua arah hilang di awal, namun fondasi idempotency server sudah 100% siap untuk masa depan.

---

### ADR-004: Strategi Media Storage (Supabase Storage + Fallback Statis Lokal + Bypass Aksesibilitas Listening)
- **ADR ID:** ADR-004
- **TITLE:** Abstraksi Media Storage untuk Audio Listening MVP 1 dan Fallback Development Lokal
- **STATUS:** Proposed `[REKOMENDASI]`
- **DATE:** 26 November 2026
- **CONTEXT:** MVP 1 mewajibkan tipe latihan `Listening` (4 file audio `.mp3` pada konten dummy), sedangkan fitur `Media Management` di Admin Dashboard baru dibangun di MVP 3. Selain itu, developer lokal harus bisa menjalankan dan menguji aplikasi meskipun belum memiliki kredensial proyek cloud Supabase.
- **DECISION:**
  1. **Penyimpanan Metadata di PostgreSQL:** Tabel `media_assets` hanya menyimpan `id`, `storage_provider` (`SUPABASE` | `LOCAL_STATIC`), `bucket_name`, `object_key` (mis. `audio/en/u1-l1-ex4.mp3`), `mime_type` (`audio/mpeg`), `size_bytes` (maks 200 KB), dan `public_url`.
  2. **Dual-Mode Storage Adapter di `MediaModule`:**
     - Jika env `STORAGE_DRIVER=supabase` (dan `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` terisi), seeder dan API membentuk URL publik/signed ke bucket Supabase Storage `twingo-media`.
     - Jika env `STORAGE_DRIVER=local` (default development lokal tanpa internet/akun cloud), NestJS menyajikan folder `apps/api/public/media/` secara statis lewat `http://<host>:3000/media/audio/en/u1-l1-ex4.mp3`.
  3. **Bypass Aksesibilitas & Ketahanan UI:** Pada latihan `Listening`, jika pengguna menekan *"Tidak bisa mendengar sekarang"* (atau audio gagal dimuat setelah retry), client mengirim flag `listeningSkipped: true` pada attempt/soal terkait sehingga pengguna tetap dapat menyelesaikan lesson tanpa terjebak.
- **ALTERNATIVES:**
  - *Menyimpan binary audio (`BYTEA`) di dalam PostgreSQL:* Membebani ukuran backup database dan memperlambat query.
  - *Mewajibkan koneksi Supabase Cloud sejak hari pertama koding lokal:* Menghambat developer atau QA saat bekerja offline di mesin lokal.
- **TRADE-OFFS:** Perlu menyiapkan 4 file `.mp3` kecil (< 100 KB/file, total < 400 KB) di dalam repo `apps/api/public/media/audio/en/` untuk keperluan seed awal.
- **CONSEQUENCES:** Pengujian end-to-end Lesson 1.1 s.d. 2.2 bisa langsung jalan di mesin lokal dari menit pertama, dan perpindahan ke Supabase Storage hanya perlu mengubah variabel `.env`.

---

### ADR-005: Mitigasi Risiko Kompatibilitas Node.js v24.15.0 (Current) vs Node.js 22 LTS
- **ADR ID:** ADR-005
- **TITLE:** Kebijakan Runtime Node.js untuk NestJS, Prisma, Argon2 Natives, dan Expo CLI di Windows
- **STATUS:** Proposed `[REKOMENDASI]`
- **DATE:** 26 November 2026
- **CONTEXT:** Mesin lokal saat ini menjalankan **Node.js `v24.15.0`** `[FAKTA LOKAL]`. Node v24 adalah rilis *Current/Even-major baru*, sementara ekosistem **Expo SDK**, **Prisma Query Engine**, dan library native C++ binding seperti **`argon2`** (node-gyp prebuilt binaries di Windows) biasanya menargetkan versi **LTS aktif (Node 20 LTS / Node 22 LTS)** terlebih dahulu.
- **DECISION:**
  1. **Strategi Utama (Tetap Jalan di Node 24 Lokal dengan Paket Prebuilt/WASM-ready):**
     - Di `package.json`, pasang `"engines": { "node": ">=22.0.0" }` (tanpa mengunci keras `<23` agar tidak memblokir `npm install` di mesin lokal user yang memakai Node v24.15.0).
     - Untuk hashing Argon2id di NestJS: gunakan package `argon2` terbaru (yang sudah mendukung N-API / Node-API lintas versi Node tanpa recompile C++ setiap ganti major Node). Jika binary `argon2` gagal dimuat di Node 24 Windows tanpa Visual Studio C++ Build Tools, fallback resmi yang diizinkan tanpa menurunkan standar algoritma Argon2id adalah **`@node-rs/argon2`** (prebuilt Rust N-API binary untuk Windows x64, 0 kompilasi C++).
  2. **Rekomendasi Cadangan Lingkungan (`nvm-windows` / Node 22 LTS):**
     - Jika saat tahap scaffolding ditemukan bug inkompatibilitas Metro Bundler Expo pada Node v24.15.0, devops/developer disarankan menyediakan **Node 22 LTS** berdampingan melalui `nvm-windows` atau `fnm`.
- **ALTERNATIVES:**
  - *Memaksa user menurunkan Node.js lokal sekarang juga sebelum lanjut:* Tidak perlu dilakukan sebelum terbukti ada blocker nyata, namun risikonya wajib dicatat sejak awal.
- **TRADE-OFFS:** Harus memverifikasi instalasi `@node-rs/argon2` atau `argon2` + `prisma generate` pada tahap scaffolding backend pertama.
- **CONSEQUENCES:** Developer tidak terjebak error `node-gyp rebuild / MSB8020` di Windows saat menginstal library hashing Argon2id.

---

## 5. Urutan Implementasi Paralel (Implementation Order MVP 1)

Agar tim (`database-engineer`, `backend-developer`, `frontend-developer`, `ui-ux-designer`, `qa-engineer`) dapat bekerja paralel dengan minim konflik file:

```mermaid
flowchart LR
    P0["Fase 0: Konfirmasi User\n& Prasyarat PATH Lokal"] --> P1A["Fase 1A (DB Engineer)\nDATABASE.md & schema.prisma\n+ Migration & Seed 2 Unit"]
    P0 --> P1B["Fase 1B (UI/UX Designer)\nUI_UX_FLOW.md & Komponen Dasar\nMaskot Mint (3 Tab)"]
    P1A --> P2A["Fase 2A (Backend Dev)\nNestJS Core: Auth, Users,\nLanguages, Placement, Learning,\nProgress/XP Idempotent"]
    P1B --> P2B["Fase 2B (Frontend Dev)\nExpo App Shell: Onboarding,\nGuest Store, 3 Tab, 4 Exercise UI"]
    P2A --> P3["Fase 3: Integrasi End-to-End\nMobile <-> NestJS API\n+ Migrasi Guest ke Akun"]
    P2B --> P3
    P3 --> P4["Fase 4 (QA & Security)\nUji E2E User Stories US-01..05,\nIdempotency XP, Audit Auth"]
```

1. **Fase 0 - Lock Keputusan & Setup Mesin Lokal:** User menyetujui 7 keputusan terbuka MVP 1; rapikan `PATH` lokal untuk PostgreSQL 18 dan Android SDK.
2. **Fase 1 - Fondasi Data & Desain (Paralel):**
   - `database-engineer` menyusun `DATABASE.md`, lalu setelah disetujui membuat `apps/api/prisma/schema.prisma` dan `seed.ts` (6 soal Placement Test + 2 Unit, 4 Lesson, 16 Exercise + 4 file `.mp3` dummy).
   - `ui-ux-designer` menyusun `UI_UX_FLOW.md` (alur 3 tab, 4 tipe soal, palet warna Mint WCAG AA).
   - Setup `packages/shared` untuk enum dan tipe kontrak API dari `API_CONTRACT.md`.
3. **Fase 2 - Implementasi Backend & Mobile Secara Paralel:**
   - `backend-developer` bekerja eksklusif di `apps/api/` mengimplementasikan endpoint `/api/v1/` sesuai `API_CONTRACT.md` + Swagger `/api/docs`.
   - `frontend-developer` bekerja eksklusif di `apps/mobile/` membangun layar menggunakan kontrak `packages/shared` (bisa memakai mock response singkat sambil menunggu endpoint siap).
4. **Fase 3 - Integrasi & Uji Alur Kritis:** Hubungkan `apps/mobile` ke `apps/api`, uji alur Guest -> Placement Test -> Lesson 1.1 & 1.2 -> Register & Migrasi Guest -> Unlock Unit 2 -> Repeat Lesson (+0 XP).
5. **Fase 4 - Verifikasi QA & Security Review:** `qa-engineer` menguji skenario US-01 s.d. US-05 dan retry idempotency; `security-reviewer` mengaudit Argon2id, rotasi refresh token, rate limit, dan kepemilikan resource (`userId`).

---

## 6. Security & Performance Considerations (MVP 1 Baseline)

### 6.1 Keamanan (Security Guardrails)
1. **Validasi Input Ketat:** Global `ValidationPipe` di NestJS dengan `{ whitelist: true, forbidNonWhitelisted: true, transform: true }`. Field ekstra yang tidak ada di DTO langsung ditolak (`400 Bad Request`).
2. **Anti-Tampering XP & Jawaban:** Client **dilarang** mengirimkan jumlah XP (`xpEarned: 10`) atau status kelulusan ke backend. Client hanya mengirim `answers[]`; backend yang menilai jawaban terhadap database, menentukan kelulusan (`scorePercentage >= 60`), dan menulis `xp_transactions`.
3. **Rate Limiting (`@nestjs/throttler`):**
   - Endpoint Auth (`/auth/register`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`): maksimal **10 request / 60 detik per IP**.
   - Endpoint API umum: maksimal **120 request / 60 detik per IP/User**.
4. **Kerahasiaan Kunci Jawaban:** Endpoint `GET /api/v1/lessons/:lessonId` mendukung evaluasi feedback instan per soal, namun validasi skor resmi yang menghasilkan XP dan membuka lesson berikutnya **tetap dihitung ulang di server** pada `POST /api/v1/lessons/:lessonId/attempts`.
5. **Zero Secret di Repo:** `.env` wajib masuk `.gitignore` sejak inisialisasi Git pertama; hanya `.env.example` yang boleh di-commit.

### 6.2 Performa (Performance Baseline)
1. **Target Latensi MVP 1 (20 Concurrent Users):**
   - Endpoint baca (`GET /learning-paths/en`, `GET /lessons/:id`, `GET /progress/home`): **P95 < 300 ms**.
   - Endpoint tulis (`POST /lessons/:id/attempts`, `POST /auth/login`): **P95 < 500 ms**.
2. **Optimasi Query & Indeks Database:**
   - Gunakan composite unique index pada `user_learning_progress(user_id, lesson_id)` dan `xp_transactions(idempotency_key)`.
   - Hindari N+1 query saat memuat Learning Path: gunakan satu query terstruktur `Units -> Lessons` dengan join status progres user untuk bahasa aktif.
3. **Anggaran Media:** Setiap file audio Listening berformat `.mp3` mono (64-96 kbps) dengan ukuran **<= 200 KB** agar waktu muat di jaringan seluler < 1 detik.

---

## 7. Checklist Kebutuhan Teknis & Prasyarat Setup

Bagian ini memisahkan penyesuaian pada komputer lokal Windows saat ini dengan layanan eksternal yang perlu disiapkan pengguna.

### 7.1 Penyesuaian Mesin Lokal Windows `[FAKTA LOKAL]` -> `[REKOMENDASI]`
| No | Komponen Lokal | Status Saat Ini | Tindakan Penyesuaian yang Diperlukan |
|---|---|---|---|
| 1 | **Git Repository** | `E:\Project_Kuliah\Twingo` belum `git init` (`IS_GIT=False`), `git 2.53.0` tersedia. | Jalankan `git init` dan buat `.gitignore` standar (mengabaikan `node_modules`, `.env`, `dist`, `.expo`) saat fase scaffolding dimulai. |
| 2 | **PostgreSQL 18 Lokal** | Terpasang di `C:\Program Files\PostgreSQL\18`, tetapi `psql` belum ada di `PATH`. | Tambahkan `C:\Program Files\PostgreSQL\18\bin` ke User/System `PATH` Windows, pastikan service `postgresql-x64-18` berstatus *Running*, dan siapkan database kosong `twingo_dev` (serta `twingo_test`). |
| 3 | **Android SDK & ADB** | Terpasang di `%LOCALAPPDATA%\Android\Sdk`, tetapi `ANDROID_HOME` & `adb` belum ada di `PATH`. | Set environment variable `ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk` dan tambahkan `%LOCALAPPDATA%\Android\Sdk\platform-tools` serta `%LOCALAPPDATA%\Android\Sdk\emulator` ke `PATH` (atau gunakan aplikasi **Expo Go** di HP Android fisik yang terhubung ke Wi-Fi yang sama untuk pengujian cepat MVP 1). |
| 4 | **Node.js Runtime** | Terpasang `node v24.15.0` & `npm 11.12.1`. | Dapat langsung digunakan untuk `npm workspaces`. Gunakan `@node-rs/argon2` (atau `argon2` N-API prebuilt) agar tidak butuh kompilasi C++. Opsional: siapkan `Node 22 LTS` via `nvm-windows` jika nanti dibutuhkan oleh tool native tertentu. |
| 5 | **Docker / Supabase CLI** | Belum terpasang. | **Tidak wajib diinstal untuk MVP 1**, karena PostgreSQL 18 sudah terpasang native di Windows dan media audio memiliki mode fallback statis lokal (`STORAGE_DRIVER=local`). |

### 7.2 Layanan Eksternal & Kredensial yang Perlu Disiapkan User
| Layanan / Kebutuhan | Kapan Dibutuhkan? | Fungsi di Twingo | Variabel `.env` yang Diperlukan | Opsi Fallback Lokal (Tanpa Akun Cloud) |
|---|---|---|---|---|
| **Database PostgreSQL** | **Sejak Hari 1 Coding (MVP 1)** | Menyimpan seluruh data user, kurikulum, progres, dan XP. | `DATABASE_URL="postgresql://postgres:<password>@localhost:5432/twingo_dev?schema=public"` | Gunakan **PostgreSQL 18 lokal** yang sudah terpasang di `C:\Program Files\PostgreSQL\18`. |
| **JWT Secrets** | **Sejak Hari 1 Coding (MVP 1)** | Menandatangani Access Token & Refresh Token. | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (string acak min 32 karakter). | Digenerate lokal di `.env` (jangan pernah di-commit). |
| **Supabase Storage** | **Saat Integrasi Media Cloud / Staging MVP 1** | Menyimpan file audio `.mp3` latihan Listening dan gambar. | `STORAGE_DRIVER="supabase"`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET="twingo-media"` | Set `STORAGE_DRIVER="local"` untuk menyajikan audio dari `apps/api/public/media/` selama koding lokal. |
| **Email / SMTP Provider (Resend / Gmail SMTP / Mailtrap)** | **Saat Uji Pengiriman Email Nyata (FR-003)** | Mengirim email verifikasi akun dan link/kode reset password. | `MAIL_DRIVER="smtp"`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Set `MAIL_DRIVER="log"` selama development lokal: token verifikasi & reset password dicetak langsung di terminal NestJS agar bisa dites tanpa akun SMTP berbayar. |
| **Hosting Staging / Production** | **Menjelang Rilis MVP 1** | Menjalankan NestJS API, PostgreSQL terkelola, dan build APK Android. | Kredensial akun **Supabase** (DB + Storage), **Railway / Render / VPS** (NestJS API), dan **Expo EAS Account** (untuk build `.apk` Android). | Tidak memblokir pengembangan dan pengujian lokal. |

---

## 8. Risiko Arsitektur & Poin Butuh Keputusan User

### 8.1 Ringkasan Risiko Teknis
1. **Inkompatibilitas Binary Native di Node v24.15.0 Windows:** Paket C++ lama bisa gagal build tanpa Visual Studio Build Tools. *Mitigasi:* Prioritaskan paket N-API prebuilt (`@node-rs/argon2`) dan Prisma versi stabil terbaru.
2. **Eksploitasi XP via Replay Request:** Pengguna atau jaringan buruk mengirim ulang submit lesson berkali-kali. *Mitigasi:* Wajibkan `clientAttemptId` (UUID v4) + unique constraint `idempotency_key` di tabel `xp_transactions`.
3. **Kebocoran Kunci Jawaban di Client:** Jika client hanya memvalidasi jawaban di sisi frontend, user nakal bisa memalsukan skor 100%. *Mitigasi:* `POST /api/v1/lessons/:lessonId/attempts` mengirimkan pilihan jawaban mentah (`answers[]`) dan server menghitung ulang skornya sebelum memberi XP.

### 8.2 Poin yang Membutuhkan Keputusan User `[BUTUH KEPUTUSAN USER]`
Selaras dengan `PRD_ANALYSIS.md`, mohon konfirmasi pemilik proyek untuk 5 ketetapan arsitektur berikut sebelum tim mulai menulis kode:
1. **Verifikasi Email Non-Blocking + Log Fallback (ADR-001):** Setuju bahwa di MVP 1 user yang baru register langsung bisa belajar tanpa diblokir verifikasi email, dan di dev lokal token reset/verifikasi cukup dicetak ke log server (`MAIL_DRIVER=log`) sampai kredensial SMTP/Resend disiapkan?
2. **Arsitektur Guest Mode Tanpa User Anonim di DB (ADR-002):** Setuju progres Guest disimpan lokal di perangkat (maksimal Unit 1) dan baru dikirim ke database secara idempotent hanya ketika Guest melakukan **Register akun baru**?
3. **Strategi Online-First di MVP 1 (ADR-003):** Setuju menunda `Expo SQLite` offline download & background sync queue ke MVP 2/Lanjutan, dan di MVP 1 cukup memakai penyimpanan draft lesson lokal + retry idempotent?
4. **Dual-Mode Media Storage untuk Audio Listening (ADR-004):** Setuju memakai adapter `STORAGE_DRIVER=local` (file `.mp3` statis di backend lokal) selama koding awal dan beralih ke `STORAGE_DRIVER=supabase` setelah proyek Supabase Storage disiapkan?
5. **Database Development Lokal:** Apakah untuk koding tahap awal kita langsung menggunakan **PostgreSQL 18 lokal** yang sudah terpasang di mesin ini (`localhost:5432`), atau Anda sudah memiliki URL database **Supabase PostgreSQL cloud** yang ingin langsung dipakai?
