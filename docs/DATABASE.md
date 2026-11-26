# Desain Skema Database Twingo (PostgreSQL 18 + Prisma ORM)

**Dokumen Acuan:** [Twingo_PRD_v0.1.md](file:///E:/Project_Kuliah/Twingo/docs/Twingo_PRD_v0.1.md), [PRD_ANALYSIS.md](file:///E:/Project_Kuliah/Twingo/docs/PRD_ANALYSIS.md), [ARCHITECTURE.md](file:///E:/Project_Kuliah/Twingo/docs/ARCHITECTURE.md), [API_CONTRACT.md](file:///E:/Project_Kuliah/Twingo/docs/API_CONTRACT.md)  
**Disusun oleh:** Senior Database Engineer (`database-engineer`)  
**Tanggal:** 26 November 2026  
**Status:** Draft Desain Skema Awal MVP 1 (Menunggu konfirmasi user sebelum pembuatan `schema.prisma` dan migrasi awal)

> **Keterangan Label Kepastian:**
> - `[FAKTA PRD]`: Ketetapan eksplisit dari `Twingo_PRD_v0.1.md` (terutama Bab 12.5, 13, 15.4, 20).
> - `[FAKTA LOKAL]`: Fakta lingkungan lokal Windows yang sudah diverifikasi.
> - `[ASUMSI]`: Asumsi kerja DBA agar relasi, tipe data, dan constraint tidak ambigu.
> - `[REKOMENDASI]`: Desain skema paling ramping (Poteto Mode: tanpa trigger, stored procedure, atau indeks spekulatif) yang memenuhi seluruh kontrak MVP 1 dan siap diperluas ke MVP 2/3 tanpa breaking refactor.
> - `[BUTUH KONFIRMASI USER]`: Poin skema atau prasyarat database yang membutuhkan persetujuan pemilik proyek.

---

## 1. Prinsip Desain & Konvensi PostgreSQL + Prisma

1. **Naming Convention:** Seluruh nama tabel dan kolom fisik di PostgreSQL menggunakan `snake_case` (dipetakan di Prisma via `@@map` dan `@map`). Nama model dan enum di Prisma memakai `PascalCase` sesuai standar TypeScript.
2. **Primary Key:** Seluruh entitas transaksional dan konten utama menggunakan `UUID` v4 (`@id @default(uuid()) @db.Uuid`), selaras dengan konvensi `API_CONTRACT.md` Bab 1.1. Entitas `languages` menggunakan kode ISO pendek (`code VARCHAR(10) PK`, mis. `'en'`) agar query dan URL `/learning-paths/:languageCode` tetap ringkas.
3. **Timestamp:** Seluruh waktu memakai `TIMESTAMPTZ` (UTC). Timestamp dari client (`started_at_client`, `completed_at_client`) disimpan terpisah dari waktu server (`completed_at`, `created_at`).
4. **Poteto-Mode Guardrail:**
   - **Tanpa Trigger & Stored Procedure:** Logika bisnis (kalkulasi skor, buka kunci lesson, pemberian XP, rotasi refresh token) berada di layer service NestJS dalam blok `prisma.$transaction(...)`.
   - **Indeks Berbasis Bukti Query:** Indeks hanya dibuat untuk FK yang sering di-join, lookup login/token, dan unique constraint anti-duplikasi.
   - **Penamaan `user_lesson_progress`:** Menyeragamkan istilah konseptual `User Learning Progress` (PRD Bab 13.3 / `PRD_ANALYSIS.md`) menjadi `user_lesson_progress` agar jelas granularitasnya per lesson.

---

## 2. Diagram Relasi Entitas (ERD) MVP 1

```mermaid
erDiagram
    users ||--o| user_profiles : "has profile"
    users ||--o| user_preferences : "has prefs"
    users ||--o| user_roles : "has role"
    users ||--o{ user_sessions : "has sessions"
    users ||--o{ auth_tokens : "has tokens"
    users ||--o| user_xp : "has total xp"
    users ||--o| guest_migrations : "claims once"
    users ||--o{ user_languages : "learns"
    users ||--o{ placement_test_results : "takes"
    users ||--o{ user_lesson_progress : "tracks"
    users ||--o{ lesson_attempts : "submits"
    users ||--o{ xp_transactions : "earns"

    languages ||--o{ user_languages : "enrolled by"
    languages ||--o{ learning_paths : "contains"
    languages ||--o{ exercises : "placement scope"
    learning_paths ||--o{ units : "contains"
    units ||--o{ lessons : "contains"
    lessons ||--o{ exercises : "contains"
    exercises ||--o{ exercise_options : "has options"
    media_assets ||--o{ exercises : "used by"

    lesson_attempts ||--o{ exercise_answers : "contains"
    exercises ||--o{ exercise_answers : "answered in"
```

---

## 3. Enum Domain PostgreSQL (`packages/shared` & Prisma)

Seluruh enum ini wajib identik dengan `API_CONTRACT.md` Bab 1.6 dan `ARCHITECTURE.md` Bab 4:

| Nama Enum | Nilai | Dipakai di Tabel |
|---|---|---|
| `UserRole` | `LEARNER`, `SUPER_ADMIN`, `CONTENT_ADMIN`, `ANALYST` | `user_roles` |
| `AuthTokenType` | `EMAIL_VERIFICATION`, `PASSWORD_RESET` | `auth_tokens` |
| `EducationLevel` | `SD`, `SMP`, `SMA_SMK`, `MAHASISWA`, `UMUM` | `user_profiles` |
| `ProficiencyLevel` | `BEGINNER`, `INTERMEDIATE`, `ADVANCED` | `user_languages`, `units`, `exercises`, `placement_test_results` |
| `ExerciseType` | `MULTIPLE_CHOICE`, `WORD_MATCHING`, `SENTENCE_BUILDING`, `LISTENING` | `exercises` |
| `ProgressStatus` | `LOCKED`, `UNLOCKED`, `IN_PROGRESS`, `COMPLETED` | `user_lesson_progress` |
| `StorageProvider` | `LOCAL_STATIC`, `SUPABASE` | `media_assets` |
| `XpSourceType` | `LESSON_COMPLETION`, `GUEST_MIGRATION` *(hook MVP 2: `FREE_PRACTICE`, `DAILY_GOAL`, `WEEKLY_CHALLENGE`)* | `xp_transactions` |

---

## 4. Desain Skema Tabel MVP 1

### 4.1 Domain Akun, Autentikasi & RBAC Baseline

#### 1. `users`
Menyimpan identitas inti dan kredensial login `[FAKTA PRD: Bab 13.1, 15.4]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID unik pengguna |
| `email` | `VARCHAR(255)` | `UNIQUE NOT NULL` | Disimpan lowercase/trimmed oleh service |
| `password_hash` | `TEXT` | `NOT NULL` | Hash **Argon2id**, bukan plaintext |
| `email_verified_at` | `TIMESTAMPTZ` | `NULL` | Non-blocking di MVP 1 (`[REKOMENDASI]`) |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT true` | Flag soft-disable akun (hook Admin MVP 3) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | Waktu registrasi |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | Waktu pembaruan terakhir |

#### 2. `user_profiles`
Menyimpan data profil publik dan konteks pendidikan pengguna `[FAKTA PRD: Bab 3, 7.4]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID profil |
| `user_id` | `UUID` | `UNIQUE NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | Relasi 1-ke-1 dengan `users` |
| `display_name` | `VARCHAR(100)` | `NOT NULL` | Nama tampilan di Home & Profile |
| `username` | `VARCHAR(50)` | `UNIQUE NULL` | Opsional di MVP 1 (`PATCH /users/me`) |
| `avatar_url` | `TEXT` | `NULL` | URL foto profil (siap dipakai saat upload aktif) |
| `education_level` | `EducationLevel` | `NOT NULL DEFAULT 'UMUM'` | `SD \| SMP \| SMA_SMK \| MAHASISWA \| UMUM` |
| `active_language_code` | `VARCHAR(10)` | `NULL`, FK -> `languages(code)` `ON DELETE SET NULL` | Bahasa aktif saat ini (MVP 1: `'en'`) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

#### 3. `user_preferences`
Menyimpan preferensi dasar akun dan zona waktu untuk kesiapan Streak MVP 2 `[FAKTA PRD: Bab 8.3, 13.1]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID preferensi |
| `user_id` | `UUID` | `UNIQUE NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | Relasi 1-ke-1 dengan `users` |
| `sound_enabled` | `BOOLEAN` | `NOT NULL DEFAULT true` | Preferensi efek suara/audio di app |
| `timezone` | `VARCHAR(64)` | `NOT NULL DEFAULT 'Asia/Jakarta'` | IANA timezone; hook wajib untuk Streak harian MVP 2 |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

#### 4. `user_sessions`
Menyimpan Refresh Token (dalam bentuk hash) untuk rotasi token dan deteksi reuse `[FAKTA PRD: Bab 15.2]` `[REKOMENDASI ADR-001]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID sesi |
| `user_id` | `UUID` | `NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | Pemilik sesi |
| `token_hash` | `TEXT` | `NOT NULL` | Hash **Argon2id** dari refresh token |
| `device_info` | `VARCHAR(255)` | `NULL` | Info perangkat (mis. `"Expo Android 14"`) |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | TTL 7 hari |
| `revoked_at` | `TIMESTAMPTZ` | `NULL` | Diisi saat logout, rotasi, atau deteksi reuse |
| `replaced_by_session_id` | `UUID` | `NULL`, FK -> `user_sessions(id)` `ON DELETE SET NULL` | Jejak rantai rotasi sesi |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Indeks:** `INDEX idx_user_sessions_user_active (user_id, revoked_at)`, `INDEX idx_user_sessions_expires (expires_at)`.

#### 5. `auth_tokens`
Menyimpan token satu kali pakai untuk `FR-003` (Verifikasi Email & Reset Password) `[REKOMENDASI]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID token |
| `user_id` | `UUID` | `NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | Pemilik token |
| `type` | `AuthTokenType` | `NOT NULL` | `EMAIL_VERIFICATION \| PASSWORD_RESET` |
| `token_hash` | `VARCHAR(64)` | `UNIQUE NOT NULL` | Hash SHA-256 hex dari token acak 32-byte (agar lookup O(1) via `token` dari URL/input) |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Batas berlaku token |
| `used_at` | `TIMESTAMPTZ` | `NULL` | Terisi saat token sudah dikonsumsi |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Indeks:** `INDEX idx_auth_tokens_user_type (user_id, type)`.

#### 6. `user_roles`
Mapping role RBAC per pengguna. PRD Bab 5.4 menetapkan setiap pengguna/admin memiliki satu role aktif `[FAKTA PRD: Bab 5.4, 13.1]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID mapping |
| `user_id` | `UUID` | `UNIQUE NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | 1 user = 1 role aktif |
| `role` | `UserRole` | `NOT NULL DEFAULT 'LEARNER'` | `LEARNER \| SUPER_ADMIN \| CONTENT_ADMIN \| ANALYST` |
| `assigned_by` | `UUID` | `NULL`, FK -> `users(id)` `ON DELETE SET NULL` | Admin pemberi role (MVP 3) |
| `assigned_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

---

### 4.2 Domain Bahasa & Kurikulum

#### 7. `languages`
Katalog bahasa yang didukung platform `[FAKTA PRD: Bab 13.2]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `code` | `VARCHAR(10)` | `PK` | Kode ISO (MVP 1: `'en'`) |
| `name` | `VARCHAR(100)` | `NOT NULL` | `"English"` |
| `native_name` | `VARCHAR(100)` | `NOT NULL` | `"English"` |
| `flag_emoji` | `VARCHAR(16)` | `NULL` | Emoji bendera |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT false` | Hanya `'en'` bernilai `true` di MVP 1 |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

#### 8. `user_languages`
Menyimpan bahasa yang diambil pengguna beserta level kemampuan dan total XP per bahasa `[FAKTA PRD: Bab 7.3, 13.2]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID pendaftaran bahasa |
| `user_id` | `UUID` | `NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | - |
| `language_code` | `VARCHAR(10)` | `NOT NULL`, FK -> `languages(code)` `ON DELETE RESTRICT` | - |
| `proficiency_level` | `ProficiencyLevel` | `NOT NULL DEFAULT 'BEGINNER'` | Level aktif pengguna untuk bahasa ini |
| `xp` | `INTEGER` | `NOT NULL DEFAULT 0`, `CHECK (xp >= 0)` | Rincian XP khusus bahasa ini |
| `placement_completed_at` | `TIMESTAMPTZ` | `NULL` | Terisi setelah Placement Test selesai/dilewati |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Unique Constraint:** `UNIQUE (user_id, language_code)` untuk menjamin isolasi progres per bahasa.

#### 9. `learning_paths`
Jalur pembelajaran utama per bahasa `[FAKTA PRD: Bab 6.3, 13.2]`. Di MVP 1 terdapat 1 path Bahasa Inggris untuk seluruh jenjang pendidikan (`PRD_ANALYSIS.md` Gap #9).

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID learning path |
| `language_code` | `VARCHAR(10)` | `NOT NULL`, FK -> `languages(code)` `ON DELETE RESTRICT` | - |
| `slug` | `VARCHAR(100)` | `UNIQUE NOT NULL` | Mis. `'en-core-mvp1'` |
| `title` | `VARCHAR(150)` | `NOT NULL` | Mis. `"English Core Path"` |
| `description` | `TEXT` | `NULL` | Deskripsi jalur belajar |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT true` | - |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

#### 10. `units`
Pengelompokan lesson dalam Learning Path `[FAKTA PRD: Bab 6.3]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID unit |
| `learning_path_id` | `UUID` | `NOT NULL`, FK -> `learning_paths(id)` `ON DELETE CASCADE` | - |
| `code` | `VARCHAR(64)` | `UNIQUE NOT NULL` | Slug stabil untuk seed/referensi, mis. `'unit-en-1'` |
| `order_index` | `SMALLINT` | `NOT NULL`, `CHECK (order_index > 0)` | Urutan unit (`1`, `2`, ...) |
| `title` | `VARCHAR(150)` | `NOT NULL` | Judul unit |
| `description` | `TEXT` | `NULL` | Deskripsi singkat |
| `proficiency_level` | `ProficiencyLevel` | `NOT NULL` | Tag level unit (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`) |
| `is_published` | `BOOLEAN` | `NOT NULL DEFAULT true` | Hook publikasi CMS MVP 3 |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Unique Constraint:** `UNIQUE (learning_path_id, order_index)`.

#### 11. `lessons`
Unit materi belajar 5-10 menit berisi Penjelasan, Contoh, dan daftar Exercise `[FAKTA PRD: Bab 6.4]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID lesson |
| `unit_id` | `UUID` | `NOT NULL`, FK -> `units(id)` `ON DELETE CASCADE` | - |
| `code` | `VARCHAR(64)` | `UNIQUE NOT NULL` | Mis. `'lesson-u1-l1'` |
| `order_index` | `SMALLINT` | `NOT NULL`, `CHECK (order_index > 0)` | Urutan lesson di dalam unit |
| `title` | `VARCHAR(150)` | `NOT NULL` | Judul lesson |
| `estimated_minutes` | `SMALLINT` | `NOT NULL DEFAULT 5` | Estimasi durasi |
| `xp_reward` | `SMALLINT` | `NOT NULL DEFAULT 10` | Reward XP dasar saat lulus pertama kali |
| `passing_score_percentage` | `SMALLINT` | `NOT NULL DEFAULT 60` | Ambang batas kelulusan (`>= 60%`) |
| `explanations` | `JSONB` | `NOT NULL` | Array `{ order, title, bodyMarkdown }` |
| `examples` | `JSONB` | `NOT NULL` | Array `{ order, sourceText, translatedText, audioUrl? }` |
| `is_published` | `BOOLEAN` | `NOT NULL DEFAULT true` | Hook publikasi CMS MVP 3 |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Unique Constraint:** `UNIQUE (unit_id, order_index)`.

#### 12. `media_assets`
Metadata file audio/gambar pembelajaran yang disimpan di Supabase Storage atau static lokal `[FAKTA PRD: Bab 12.6]` `[REKOMENDASI ADR-004]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID aset media |
| `storage_provider` | `StorageProvider` | `NOT NULL` | `LOCAL_STATIC \| SUPABASE` |
| `bucket_name` | `VARCHAR(100)` | `NULL` | Mis. `'twingo-media'` |
| `object_key` | `VARCHAR(255)` | `UNIQUE NOT NULL` | Mis. `'audio/en/u1-l1-ex4.mp3'` |
| `mime_type` | `VARCHAR(100)` | `NOT NULL` | Mis. `'audio/mpeg'` |
| `size_bytes` | `INTEGER` | `NOT NULL`, `CHECK (size_bytes > 0)` | Maks 200 KB untuk audio MVP 1 |
| `public_url` | `TEXT` | `NULL` | Cache URL atau dibentuk dinamis oleh `MediaModule` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

#### 13. `exercises`
Soal latihan lesson maupun soal Placement Test `[FAKTA PRD: Bab 6.4, 13.2]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID soal |
| `lesson_id` | `UUID` | `NULL`, FK -> `lessons(id)` `ON DELETE CASCADE` | `NULL` jika `is_placement_test = true` |
| `language_code` | `VARCHAR(10)` | `NOT NULL`, FK -> `languages(code)` `ON DELETE RESTRICT` | Memudahkan query Placement Test & Global Search MVP 2 |
| `code` | `VARCHAR(64)` | `UNIQUE NOT NULL` | Mis. `'u1-l1-ex1'`, `'pt-ex-1'` |
| `is_placement_test` | `BOOLEAN` | `NOT NULL DEFAULT false` | Penanda soal Placement Test |
| `target_level` | `ProficiencyLevel` | `NULL` | Level target soal (wajib untuk Placement Test) |
| `order_index` | `SMALLINT` | `NOT NULL`, `CHECK (order_index > 0)` | Urutan tampil soal |
| `type` | `ExerciseType` | `NOT NULL` | `MULTIPLE_CHOICE \| WORD_MATCHING \| SENTENCE_BUILDING \| LISTENING` |
| `prompt` | `TEXT` | `NOT NULL` | Instruksi atau pertanyaan soal |
| `explanation` | `TEXT` | `NOT NULL` | Penjelasan feedback saat user menjawab |
| `media_asset_id` | `UUID` | `NULL`, FK -> `media_assets(id)` `ON DELETE SET NULL` | Relasi ke audio `.mp3` untuk soal `LISTENING` |
| `content_payload` | `JSONB` | `NOT NULL DEFAULT '{}'` | Payload spesifik tipe: `pairs` (`WORD_MATCHING`), `targetTokens` + `distractorTokens` (`SENTENCE_BUILDING`), `audioTranscript` + `answerMode` + `allowSkipListening` (`LISTENING`) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Indeks:** `INDEX idx_exercises_lesson_order (lesson_id, order_index)`, `INDEX idx_exercises_placement (language_code, is_placement_test, order_index)`.

#### 14. `exercise_options`
Pilihan jawaban untuk soal `MULTIPLE_CHOICE` dan `LISTENING` bermode `MULTIPLE_CHOICE` `[FAKTA PRD: Bab 13.2]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID opsi |
| `exercise_id` | `UUID` | `NOT NULL`, FK -> `exercises(id)` `ON DELETE CASCADE` | - |
| `option_key` | `VARCHAR(32)` | `NOT NULL` | Mis. `'opt-a'`, `'opt-b'` |
| `label_text` | `TEXT` | `NOT NULL` | Teks pilihan jawaban |
| `is_correct` | `BOOLEAN` | `NOT NULL DEFAULT false` | Penanda jawaban benar |
| `order_index` | `SMALLINT` | `NOT NULL`, `CHECK (order_index > 0)` | Urutan tampil |

- **Unique Constraint:** `UNIQUE (exercise_id, option_key)`.

---

### 4.3 Domain Progres & Evaluasi

#### 15. `placement_test_results`
Menyimpan riwayat hasil Placement Test per pengguna dan bahasa `[FAKTA PRD: Bab 13.3]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID hasil |
| `user_id` | `UUID` | `NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | - |
| `language_code` | `VARCHAR(10)` | `NOT NULL`, FK -> `languages(code)` `ON DELETE RESTRICT` | - |
| `score` | `SMALLINT` | `NOT NULL`, `CHECK (score >= 0)` | Skor benar (0-6) |
| `max_score` | `SMALLINT` | `NOT NULL`, `CHECK (max_score > 0)` | Maksimal skor (6) |
| `skipped` | `BOOLEAN` | `NOT NULL DEFAULT false` | `true` jika user melewati Placement Test |
| `assigned_level` | `ProficiencyLevel` | `NOT NULL` | Level hasil pemetaan |
| `recommended_start_unit_id` | `UUID` | `NULL`, FK -> `units(id)` `ON DELETE SET NULL` | Unit awal yang direkomendasikan |
| `answers_snapshot` | `JSONB` | `NULL` | Snapshot jawaban saat Placement Test |
| `completed_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Indeks:** `INDEX idx_placement_user_lang (user_id, language_code, completed_at DESC)`.

#### 16. `user_lesson_progress`
Menyimpan status terkini (`LOCKED`, `UNLOCKED`, `IN_PROGRESS`, `COMPLETED`) dan skor terbaik tiap lesson per pengguna `[FAKTA PRD: Bab 6.3, 13.3]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID progres |
| `user_id` | `UUID` | `NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | - |
| `language_code` | `VARCHAR(10)` | `NOT NULL`, FK -> `languages(code)` `ON DELETE RESTRICT` | Mempercepat query `Home` & `Learning Path` per bahasa |
| `lesson_id` | `UUID` | `NOT NULL`, FK -> `lessons(id)` `ON DELETE CASCADE` | - |
| `status` | `ProgressStatus` | `NOT NULL DEFAULT 'LOCKED'` | `LOCKED \| UNLOCKED \| IN_PROGRESS \| COMPLETED` |
| `best_score_percentage` | `SMALLINT` | `NULL`, `CHECK (best_score_percentage BETWEEN 0 AND 100)` | Skor tertinggi dari seluruh attempt |
| `attempts_count` | `INTEGER` | `NOT NULL DEFAULT 0` | Jumlah attempt selesai |
| `first_completed_at` | `TIMESTAMPTZ` | `NULL` | Waktu kelulusan pertama kali |
| `last_attempted_at` | `TIMESTAMPTZ` | `NULL` | Waktu pengerjaan terakhir |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Unique Constraint:** `UNIQUE (user_id, lesson_id)`.
- **Indeks:** `INDEX idx_user_lesson_progress_lang_status (user_id, language_code, status)`.

#### 17. `lesson_attempts`
Log riwayat penyelesaian lesson yang bersifat *append-only* (pengulangan lesson menambah baris baru tanpa menimpa baris lama) `[FAKTA PRD: Bab 6.3, 13.3, 16.3]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID attempt server (`attemptId`) |
| `user_id` | `UUID` | `NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | - |
| `language_code` | `VARCHAR(10)` | `NOT NULL`, FK -> `languages(code)` `ON DELETE RESTRICT` | - |
| `lesson_id` | `UUID` | `NOT NULL`, FK -> `lessons(id)` `ON DELETE RESTRICT` | Histori belajar tetap aman walau lesson dikelola |
| `client_attempt_id` | `UUID` | `UNIQUE NOT NULL` | Kunci idempotency dari client (`UUID v4`) |
| `is_repeat` | `BOOLEAN` | `NOT NULL DEFAULT false` | `true` jika lesson sudah `COMPLETED` sebelumnya |
| `passed` | `BOOLEAN` | `NOT NULL` | `true` jika `score_percentage >= passing_score_percentage` |
| `score_percentage` | `SMALLINT` | `NOT NULL`, `CHECK (score_percentage BETWEEN 0 AND 100)` | Skor resmi hasil evaluasi backend |
| `correct_count` | `SMALLINT` | `NOT NULL` | Jumlah soal benar |
| `total_evaluated_count` | `SMALLINT` | `NOT NULL` | Total soal yang dinilai (tidak termasuk Listening skipped) |
| `skipped_listening_count` | `SMALLINT` | `NOT NULL DEFAULT 0` | Jumlah soal Listening yang di-skip user |
| `xp_awarded` | `SMALLINT` | `NOT NULL DEFAULT 0` | `10` hanya saat lulus pertama kali; `0` saat repeat/replay/gagal |
| `started_at_client` | `TIMESTAMPTZ` | `NULL` | Timestamp mulai dari client |
| `completed_at_client` | `TIMESTAMPTZ` | `NULL` | Timestamp selesai dari client |
| `completed_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | Timestamp pencatatan resmi server |

- **Indeks:** `INDEX idx_lesson_attempts_user_lang_date (user_id, language_code, completed_at DESC)`, `INDEX idx_lesson_attempts_user_lesson (user_id, lesson_id)`.

#### 18. `exercise_answers`
Detail jawaban per soal pada setiap `lesson_attempts` `[FAKTA PRD: Bab 13.3]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID jawaban |
| `attempt_id` | `UUID` | `NOT NULL`, FK -> `lesson_attempts(id)` `ON DELETE CASCADE` | - |
| `exercise_id` | `UUID` | `NOT NULL`, FK -> `exercises(id)` `ON DELETE RESTRICT` | - |
| `is_correct` | `BOOLEAN` | `NOT NULL` | Hasil evaluasi backend |
| `is_skipped` | `BOOLEAN` | `NOT NULL DEFAULT false` | `true` jika soal Listening dilewati |
| `submitted_payload` | `JSONB` | `NOT NULL` | Jawaban mentah client (`selectedOptionId` / `matches` / `submittedTokens`) |
| `answered_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Indeks:** `INDEX idx_exercise_answers_attempt (attempt_id)`.

#### 19. `mistake_history` (Hook MVP 2)
Mencatat soal yang dijawab salah oleh user agar fitur rekomendasi & Free Practice di MVP 2 dapat langsung membaca daftar kesalahan tanpa memindai seluruh `exercise_answers` `[FAKTA PRD: Bab 6.5, 13.3]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID catatan kesalahan |
| `user_id` | `UUID` | `NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | - |
| `language_code` | `VARCHAR(10)` | `NOT NULL`, FK -> `languages(code)` `ON DELETE RESTRICT` | - |
| `exercise_id` | `UUID` | `NOT NULL`, FK -> `exercises(id)` `ON DELETE CASCADE` | - |
| `wrong_count` | `INTEGER` | `NOT NULL DEFAULT 1` | Akumulasi jumlah salah |
| `last_wrong_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | Waktu salah terakhir |
| `resolved_at` | `TIMESTAMPTZ` | `NULL` | Diisi saat berhasil dijawab benar di latihan ulang (MVP 2) |

- **Unique Constraint:** `UNIQUE (user_id, exercise_id)`. *(Di MVP 1 boleh di-upsert ringan saat `passed`/`submitted` atau dibiarkan kosong hingga MVP 2 aktif).*

#### 20. `guest_migrations`
Tabel pengunci agar migrasi Guest Mode hanya bisa diklaim **1 kali per akun baru** dan **1 kali per `guestSessionId`** `[REKOMENDASI ADR-002]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID klaim |
| `user_id` | `UUID` | `UNIQUE NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | Mencegah 1 akun mengklaim berkali-kali |
| `guest_session_id` | `UUID` | `UNIQUE NOT NULL` | Mencegah `guestSessionId` yang sama diklaim ke beberapa akun |
| `migrated_attempts_count` | `SMALLINT` | `NOT NULL` | Jumlah attempt Unit 1 yang berhasil dimigrasi |
| `migrated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

---

### 4.4 Domain Gamifikasi MVP 1

#### 21. `user_xp`
Menyimpan agregat total XP global pengguna untuk pembacaan cepat O(1) di layar `Home` dan `Profile` `[FAKTA PRD: Bab 7.3, 13.4]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `user_id` | `UUID` | `PK`, FK -> `users(id)` `ON DELETE CASCADE` | Relasi 1-ke-1 dengan `users` |
| `total_xp` | `INTEGER` | `NOT NULL DEFAULT 0`, `CHECK (total_xp >= 0)` | Total XP lintas bahasa |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

#### 22. `xp_transactions`
Buku besar (*immutable ledger*) seluruh penambahan XP yang tervalidasi backend `[FAKTA PRD: Bab 8.1, 13.4, 17.3]`.

| Kolom | Tipe PostgreSQL | Constraint / Default | Keterangan |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | ID transaksi XP |
| `user_id` | `UUID` | `NOT NULL`, FK -> `users(id)` `ON DELETE CASCADE` | - |
| `language_code` | `VARCHAR(10)` | `NULL`, FK -> `languages(code)` `ON DELETE RESTRICT` | Diisi untuk aktivitas per bahasa; `NULL` untuk reward global (MVP 2) |
| `source_type` | `XpSourceType` | `NOT NULL` | `LESSON_COMPLETION \| GUEST_MIGRATION` |
| `reference_id` | `UUID` | `NULL` | Mengacu ke `lesson_attempts.id` terkait |
| `amount` | `INTEGER` | `NOT NULL`, `CHECK (amount > 0)` | Jumlah XP yang diberikan |
| `idempotency_key` | `VARCHAR(128)` | `UNIQUE NOT NULL` | Kunci anti-duplikasi, mis. `lesson_complete:<userId>:<lessonId>` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT now()` | - |

- **Indeks:** `INDEX idx_xp_transactions_user_date (user_id, created_at DESC)`.

---

## 5. Sketsa Ekstensi Tabel MVP 2 & MVP 3 (Tanpa Breaking Refactor)

Tabel-tabel berikut **tidak dibuat di migrasi MVP 1**, tetapi relasinya sudah disiapkan agar penambahan di MVP 2 dan MVP 3 bersifat *purely additive* (`CREATE TABLE` baru tanpa mengubah/menghapus struktur tabel MVP 1):

| Fase | Nama Tabel | Kolom Kunci & Relasi ke Skema MVP 1 | Tujuan Bisnis |
|---|---|---|---|
| **MVP 2** | `daily_goals` | `user_id` (PK/FK -> `users.id`), `mode` (`LIGHT\|NORMAL\|INTENSIVE\|CUSTOM`), `target_xp`, `updated_at` | Target XP harian global (`xp_transactions` sudah punya `created_at`). |
| **MVP 2** | `user_streaks` | `user_id` (PK/FK -> `users.id`), `current_streak`, `longest_streak`, `last_active_date` (`DATE`), `updated_at` | Streak global memakai zona waktu di `user_preferences.timezone`. |
| **MVP 2** | `user_hearts` | `id`, `user_id` (FK -> `users.id`), `language_code` (FK -> `languages.code`), `current_hearts` (max 5), `last_heart_lost_at` (`TIMESTAMPTZ`). `UNIQUE(user_id, language_code)` | Hearts per bahasa dengan lazy recovery on-read tanpa cron job. |
| **MVP 2** | `achievements` & `user_achievements` | `achievements(id, code, scope_type, target_value)`, `user_achievements(id, user_id, achievement_id, language_code NULL, unlocked_at)` | Badge global maupun per bahasa. |
| **MVP 2** | `notifications`, `notification_preferences`, `notification_devices` | FK -> `users.id`; simpan Expo push token, jadwal reminder, dan log notifikasi in-app | Daily/Streak/Achievement reminder. |
| **MVP 2 / Lanjutan** | `downloaded_lessons` | `id`, `user_id` (FK -> `users.id`), `lesson_id` (FK -> `lessons.id`), `content_version`, `downloaded_at` | Pelacakan materi offline di `Expo SQLite` + `FileSystem`. |
| **MVP 3** | `role_permissions` | `id`, `role` (`UserRole`), `permission_key` (`VARCHAR(100)`). `UNIQUE(role, permission_key)` | Matriks izin granular Admin Dashboard; terhubung ke `user_roles.role`. |
| **MVP 3** | `audit_logs` | `id`, `actor_user_id` (FK -> `users.id` `ON DELETE SET NULL`), `action`, `target_entity`, `target_id`, `metadata JSONB`, `ip_address`, `created_at` | Pencatatan aksi administratif (`FR-023`). |

---

## 6. Aturan Integritas Data Kritis

1. **Pemisahan Progres Per Bahasa (`FR-018`):**
   - Setiap bahasa yang dipelajari user tercatat sebagai baris terpisah pada `user_languages(user_id, language_code)`.
   - `user_lesson_progress`, `lesson_attempts`, `placement_test_results`, dan `xp_transactions` selalu membawa `language_code` (kecuali XP global di fase lanjut). Mengubah `proficiency_level` di satu bahasa hanya memperbarui baris `user_languages` bahasa tersebut dan `user_lesson_progress` pada unit bahasa tersebut.
2. **Pengulangan Lesson Tanpa Menghapus Histori (`FR-012` & Anti-Farming XP):**
   - `lesson_attempts` bersifat *append-only*. Mengulang lesson `COMPLETED` membuat baris baru dengan `is_repeat = true`.
   - `user_lesson_progress.best_score_percentage` hanya diperbarui dengan `GREATEST(best_score_percentage, new_score)`.
   - `xp_transactions.idempotency_key` untuk penyelesaian lesson memakai pola deterministik **`lesson_complete:<user_id>:<lesson_id>`**. Jika lesson yang sama diselesaikan ulang, insert kedua ke `xp_transactions` dicegah di level service maupun constraint `UNIQUE`, sehingga total XP tidak bisa di-farming.
3. **Migrasi Guest Anti-Duplikasi (`FR-002` & ADR-002):**
   - Saat Guest melakukan `POST /api/v1/auth/register` (atau `POST /api/v1/progress/guest-migration`), seluruh proses dibungkus satu `prisma.$transaction`:
     1. Insert `guest_migrations(user_id, guest_session_id)` -> gagal otomatis jika akun sudah pernah klaim atau `guest_session_id` sudah pernah dipakai akun lain.
     2. Filter hanya `lesson_id` yang berada di **Unit 1** bahasa `'en'`.
     3. Insert ke `lesson_attempts` dengan `client_attempt_id` unik; jika ada `client_attempt_id` duplikat, kembalikan hasil yang sudah ada (idempotent).
     4. Evaluasi ulang jawaban di backend, lalu berikan `+10 XP` per lesson yang lulus lewat `xp_transactions` dengan `idempotency_key = lesson_complete:<user_id>:<lesson_id>`.
   - Jika Guest memilih **Login** ke akun eksisting, backend tidak memproses `guestMigration`; state lokal perangkat dibuang setelah konfirmasi UI.
4. **Keamanan Kredensial & Token (`Bab 15.4 PRD`):**
   - `users.password_hash` dan `user_sessions.token_hash` wajib di-hash memakai **Argon2id** (`@node-rs/argon2` atau `argon2`).
   - Saat `/auth/refresh` menerima refresh token yang sudah memiliki `revoked_at IS NOT NULL`, backend mendeteksi *token reuse* dan langsung mencabut seluruh sesi aktif milik `user_id` tersebut (`UPDATE user_sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL`).
   - `auth_tokens.token_hash` (token verifikasi email/reset password dari random 32-byte) disimpan sebagai hash SHA-256 hex agar lookup token tetap O(1) tanpa menyimpan token mentah di DB.

---

## 7. Checklist Prasyarat Database Lokal & Poin Butuh Validasi User

### 7.1 Fakta Lingkungan Lokal & Checklist Prasyarat `[FAKTA LOKAL]`
1. **PostgreSQL 18 Terpasang Lokal:** Tersedia di `C:\Program Files\PostgreSQL\18` (`psql.exe` belum ada di `PATH`). Docker dan Supabase CLI belum terpasang.
2. **Tindakan Prasyarat Sebelum Migrasi Pertama (Belum Dijalankan):**
   - Tambahkan `C:\Program Files\PostgreSQL\18\bin` ke `PATH` Windows dan pastikan service `postgresql-x64-18` aktif (`Running`).
   - Siapkan dua database terpisah di instance lokal:
     - `twingo_dev`: untuk development harian & Swagger testing.
     - `twingo_test`: khusus automated integration/E2E test (`qa-engineer` & `backend-developer`) agar test reset tidak menghapus data development.
   - Siapkan `.env` lokal (`DATABASE_URL` ke `twingo_dev`) yang diabaikan oleh `.gitignore`.
3. **Kebutuhan Seed Dummy Content (`prisma/seed.ts`):**
   - Mengisi 1 bahasa aktif (`en`), 1 `learning_paths` (`en-core-mvp1`), 6 `exercises` Placement Test (`is_placement_test = true`), 2 `units`, 4 `lessons`, 16 `exercises` + `exercise_options`, dan 4 `media_assets` audio `.mp3` (`u1-l1-ex4.mp3`, `u1-l2-ex4.mp3`, `u2-l1-ex4.mp3`, `u2-l2-ex4.mp3`) sesuai `PRD_ANALYSIS.md` Bab 5.
   - Seeder wajib bersifat **idempotent** (`upsert` berdasarkan `code`/`object_key`) agar aman dijalankan berulang kali.

### 7.2 Poin Skema yang Menunggu Konfirmasi User `[BUTUH KONFIRMASI USER]`
1. **Target Database Development Awal:** Apakah tahap coding awal memakai **PostgreSQL 18 lokal** (`localhost:5432/twingo_dev`) terlebih dahulu, atau langsung mengarah ke proyek **Supabase PostgreSQL** cloud (jika URL koneksi sudah tersedia)?
2. **Konfirmasi Penambahan `auth_tokens`, `guest_migrations`, dan Hook `mistake_history` di MVP 1:** Setuju menyertakan tabel `auth_tokens` (untuk FR-003), `guest_migrations` (untuk kunci anti-duplikasi klaim Guest), serta tabel hook `mistake_history` di migrasi awal agar tidak ada perubahan struktur tabel saat fitur terkait diuji/diaktifkan?
3. **Konfirmasi Nama Tabel `user_lesson_progress`:** Setuju menamai entitas konseptual *User Learning Progress* menjadi `user_lesson_progress` di PostgreSQL agar konsisten dengan granularitas per-lesson?
