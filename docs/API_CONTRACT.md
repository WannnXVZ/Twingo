# Spesifikasi Kontrak API REST Twingo (`/api/v1/`) - MVP 1

**Dokumen Acuan:** [Twingo_PRD_v0.1.md](file:///E:/Project_Kuliah/Twingo/docs/Twingo_PRD_v0.1.md), [PRD_ANALYSIS.md](file:///E:/Project_Kuliah/Twingo/docs/PRD_ANALYSIS.md), [ARCHITECTURE.md](file:///E:/Project_Kuliah/Twingo/docs/ARCHITECTURE.md)  
**Disusun oleh:** Principal Software Architect (`software-architect`)  
**Tanggal:** 26 November 2026  
**Status:** Draft Kontrak API MVP 1 (Acuan bersama `backend-developer`, `frontend-developer`, `database-engineer`, dan `qa-engineer`)

> **Keterangan Label Kepastian:**
> - `[FAKTA PRD]`: Ketetapan dari Bab 12.2, 14, 15, dan 16 `Twingo_PRD_v0.1.md`.
> - `[REKOMENDASI]`: Spesifikasi konkret request/response/error/idempotency agar backend dan mobile dapat dikerjakan paralel.
> - `[BUTUH KEPUTUSAN USER]`: Perilaku bisnis kontrak yang menunggu persetujuan pemilik proyek (lihat Bab 4 `PRD_ANALYSIS.md`).

---

## 1. Konvensi Global REST API (`/api/v1/`)

### 1.1 Base URL, Format, dan Dokumentasi `[FAKTA PRD: Bab 12.2, 14]`
- **Base Prefix:** `/api/v1` (contoh lokal: `http://localhost:3000/api/v1`).
- **Swagger / OpenAPI UI:** Tersedia di `/api/docs` (dan spesifikasi JSON di `/api/docs-json`) pada environment `development` dan `staging`.
- **Content-Type:** `application/json; charset=utf-8`.
- **Format Waktu & ID:** Semua timestamp menggunakan format **ISO-8601 UTC** (`2026-11-26T04:30:00.000Z`). Semua identifier utama (`id`, `clientAttemptId`, `guestSessionId`) menggunakan **UUID v4**.

### 1.2 Header Standar (Authentication & Idempotency) `[REKOMENDASI]`
| Header | Wajib Pada | Contoh Nilai | Keterangan |
|---|---|---|---|
| `Authorization` | Semua endpoint bertanda `Auth: Bearer JWT` | `Bearer eyJhbGciOiJIUzI1NiIs...` | Access Token JWT (TTL 15 menit). Untuk Mobile disimpan di `Expo SecureStore`. |
| `Idempotency-Key` | Endpoint mutasi kritis (`POST /lessons/:id/attempts`, `POST /progress/guest-migration`) | `550e8400-e29b-41d4-a716-446655440000` | UUID v4 unik per aksi user. Jika tidak dikirim di header pada submit attempt, backend membaca field `clientAttemptId` pada body. |
| `X-Client-Platform` | Opsional (Persiapan MVP 3) | `mobile-android` \| `web` | Default `mobile-android`. Di MVP 3, nilai `web` mengaktifkan pengiriman Refresh Token via `HttpOnly Cookie`. |

### 1.3 Amplop Respons Standar (Response Envelope) `[REKOMENDASI]`
Seluruh endpoint `/api/v1/` wajib mengembalikan struktur amplop JSON yang konsisten melalui global NestJS interceptor & exception filter.

**A. Respons Sukses (`200 OK`, `201 Created`):**
```json
{
  "success": true,
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "totalItems": 42,
    "totalPages": 3
  }
}
```
*(Catatan: objek `meta` hanya disertakan pada endpoint yang mengembalikan daftar terpaginasi).*

**B. Respons Error (`4xx`, `5xx`):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data yang dikirim tidak valid.",
    "details": [
      {
        "field": "password",
        "issue": "Password minimal harus terdiri dari 8 karakter."
      }
    ]
  }
}
```

### 1.4 Konvensi Pagination Standar `[REKOMENDASI]`
Untuk endpoint koleksi yang mendukung pagination (seperti riwayat attempt), gunakan query parameter berbasis offset sederhana:
- `page` (integer, default: `1`, min: `1`)
- `limit` (integer, default: `20`, min: `1`, max: `50`)

### 1.5 Katalog Kode Error & HTTP Status Standar `[REKOMENDASI]`
| HTTP Status | `error.code` | Kapan Digunakan |
|---|---|---|
| `400 Bad Request` | `VALIDATION_ERROR` | Payload body/query gagal melewati DTO `ValidationPipe`. |
| `400 Bad Request` | `INVALID_TOKEN` | Token verifikasi email atau reset password tidak valid / sudah kedaluwarsa. |
| `401 Unauthorized` | `AUTH_INVALID_CREDENTIALS` | Email atau password salah saat login. |
| `401 Unauthorized` | `AUTH_TOKEN_EXPIRED` | Access Token kedaluwarsa (client harus memanggil `/api/v1/auth/refresh`) atau Refresh Token sudah dicabut. |
| `403 Forbidden` | `LESSON_LOCKED` | Pengguna mencoba memulai atau mengirim attempt pada lesson yang statusnya masih `LOCKED`. |
| `403 Forbidden` | `FORBIDDEN_RESOURCE` | Pengguna mencoba mengakses resource yang bukan miliknya atau role tidak mencukupi. |
| `404 Not Found` | `RESOURCE_NOT_FOUND` | Bahasa, unit, lesson, atau user tidak ditemukan. |
| `409 Conflict` | `AUTH_EMAIL_ALREADY_EXISTS` | Email sudah terdaftar saat registrasi. |
| `409 Conflict` | `IDEMPOTENCY_CONFLICT` | `Idempotency-Key` / `clientAttemptId` yang sama dikirim dengan payload lesson/user yang berbeda. |
| `429 Too Many Requests` | `RATE_LIMIT_EXCEEDED` | Melewati batas rate limiter (10 req/menit pada endpoint auth). |
| `500 Internal Server Error` | `INTERNAL_SERVER_ERROR` | Kesalahan tak terduga di sisi server (stack trace tidak boleh diekspos ke client). |

### 1.6 Enum Domain Standar (`packages/shared`)
- **`EducationLevel`**: `"SD" | "SMP" | "SMA_SMK" | "MAHASISWA" | "UMUM"`
- **`ProficiencyLevel`**: `"BEGINNER" | "INTERMEDIATE" | "ADVANCED"`
- **`ExerciseType`**: `"MULTIPLE_CHOICE" | "WORD_MATCHING" | "SENTENCE_BUILDING" | "LISTENING"`
- **`ProgressStatus`**: `"LOCKED" | "UNLOCKED" | "IN_PROGRESS" | "COMPLETED"`
- **`UserRole`**: `"LEARNER" | "SUPER_ADMIN" | "CONTENT_ADMIN" | "ANALYST"`

---

## 2. Ringkasan Peta Endpoint Inti MVP 1

| Grup | Method & Path | Auth | Ringkasan Fungsi |
|---|---|---|---|
| **Auth** | `POST /api/v1/auth/register` | Public | Daftar akun baru (+ opsi migrasi otomatis progres Guest dalam 1 transaksi). |
| **Auth** | `POST /api/v1/auth/login` | Public | Masuk dengan email & password; mengembalikan pasangan token + profil singkat. |
| **Auth** | `POST /api/v1/auth/refresh` | Public (Refresh Token) | Rotasi Refresh Token untuk mendapatkan pasangan `accessToken` & `refreshToken` baru. |
| **Auth** | `POST /api/v1/auth/logout` | Bearer JWT | Mencabut (`revoke`) sesi refresh token aktif di database. |
| **Auth** | `POST /api/v1/auth/verify-email` | Public | Verifikasi email menggunakan token (non-blocking di MVP 1). |
| **Auth** | `POST /api/v1/auth/forgot-password` | Public | Meminta pengiriman token reset password ke email (atau log lokal saat dev). |
| **Auth** | `POST /api/v1/auth/reset-password` | Public | Menetapkan password baru menggunakan token reset password. |
| **Profile & Onboarding** | `GET /api/v1/users/me` | Bearer JWT | Mengambil profil lengkap pengguna, bahasa aktif, level, dan total XP. |
| **Profile & Onboarding** | `PATCH /api/v1/users/me` | Bearer JWT | Memperbarui nama, username, atau `educationLevel`. |
| **Profile & Onboarding** | `PUT /api/v1/users/me/onboarding` | Bearer JWT | Menyimpan pilihan awal bahasa (`en`), `educationLevel`, dan `proficiencyLevel` perkiraan. |
| **Profile & Onboarding** | `PATCH /api/v1/users/me/languages/:languageCode` | Bearer JWT | Mengubah `proficiencyLevel` bahasa secara manual (membuka unit level baru tanpa hapus histori). |
| **Languages & Placement** | `GET /api/v1/languages` | Public | Daftar bahasa yang tersedia (di MVP 1: `en` aktif). |
| **Languages & Placement** | `GET /api/v1/placement-tests/:languageCode` | Public / Optional JWT | Mengambil daftar 6 soal Placement Test untuk bahasa terkait (mendukung Guest & Registered). |
| **Languages & Placement** | `POST /api/v1/placement-tests/:languageCode/submit` | Public / Optional JWT | Menilai jawaban Placement Test (atau flag `skipped: true`), memetakan level awal, dan membuka unit awal bila user sudah login. |
| **Home & Learning Path** | `GET /api/v1/progress/home` | Bearer JWT | Data layar `Home` MVP 1 (sapaan, total XP, kartu *Continue Learning*, ringkasan unit). |
| **Home & Learning Path** | `GET /api/v1/learning-paths/:languageCode` | Public / Optional JWT | Daftar terstruktur Unit dan Lesson beserta status `LOCKED`/`UNLOCKED`/`COMPLETED`. |
| **Lesson & Attempts** | `GET /api/v1/lessons/:lessonId` | Public / Optional JWT | Mengambil materi lengkap 1 lesson: kartu Penjelasan, Contoh, dan daftar 4 Exercise. |
| **Lesson & Attempts** | `POST /api/v1/lessons/:lessonId/attempts` | Bearer JWT | Submit penyelesaian lesson secara idempotent (`clientAttemptId`), evaluasi jawaban, buka lesson berikutnya, dan beri +10 XP (hanya pada kelulusan pertama). |
| **Lesson & Attempts** | `GET /api/v1/progress/attempts` | Bearer JWT | Riwayat penyelesaian lesson pengguna (terpaginasi). |
| **Guest Migration** | `POST /api/v1/progress/guest-migration` | Bearer JWT | Endpoint khusus migrasi progres Guest jika tidak dikirim bersamaan saat `/auth/register`. |

---

## 3. Spesifikasi Detail Kontrak Endpoint MVP 1

### 3.1 Grup Authentication (`/api/v1/auth`)

#### `POST /api/v1/auth/register`
Mendaftarkan pengguna baru dengan hashing Argon2id. Mendukung payload opsional `guestMigration` agar Guest yang baru menyelesaikan Unit 1 dapat langsung mendaftar dan memindahkan progresnya dalam satu panggilan atomik `[REKOMENDASI]` `[BUTUH KEPUTUSAN USER]`.
- **Auth:** Public (Rate limit: 10 req/menit/IP)
- **Request Body:**
```json
{
  "email": "budi@example.com",
  "password": "PasswordKuat123!",
  "displayName": "Budi Santoso",
  "onboarding": {
    "languageCode": "en",
    "educationLevel": "SMA_SMK",
    "proficiencyLevel": "BEGINNER"
  },
  "guestMigration": {
    "guestSessionId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "placementTest": {
      "skipped": false,
      "answers": [
        { "exerciseId": "pt-ex-1", "selectedOptionId": "opt-b" },
        { "exerciseId": "pt-ex-2", "selectedOptionId": "opt-b" }
      ]
    },
    "attempts": [
      {
        "clientAttemptId": "110e8400-e29b-41d4-a716-446655440001",
        "lessonId": "lesson-u1-l1",
        "completedAtClient": "2026-11-26T04:10:00.000Z",
        "answers": [
          { "exerciseId": "u1-l1-ex1", "type": "MULTIPLE_CHOICE", "selectedOptionId": "opt-b" },
          {
            "exerciseId": "u1-l1-ex2",
            "type": "WORD_MATCHING",
            "matches": [
              { "leftId": "l1", "rightId": "r1" },
              { "leftId": "l2", "rightId": "r2" },
              { "leftId": "l3", "rightId": "r3" },
              { "leftId": "l4", "rightId": "r4" }
            ]
          },
          {
            "exerciseId": "u1-l1-ex3",
            "type": "SENTENCE_BUILDING",
            "submittedTokens": ["How", "are", "you", "today?"]
          },
          {
            "exerciseId": "u1-l1-ex4",
            "type": "LISTENING",
            "listeningSkipped": false,
            "selectedOptionId": "opt-b"
          }
        ]
      }
    ]
  }
}
```
*(Catatan: objek `onboarding` dan `guestMigration` bersifat opsional jika pengguna mendaftar langsung dari halaman awal sebelum mencoba Guest Mode).*
- **Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "rt_8f9d2a7b4c...",
      "expiresInSeconds": 900
    },
    "user": {
      "id": "c3b4a1d2-0000-4000-8000-000000000001",
      "email": "budi@example.com",
      "displayName": "Budi Santoso",
      "role": "LEARNER",
      "emailVerifiedAt": null,
      "educationLevel": "SMA_SMK",
      "activeLanguageCode": "en",
      "totalXp": 10
    },
    "migrationSummary": {
      "migratedAttemptsCount": 1,
      "xpAwarded": 10
    }
  }
}
```
- **Error Responses:** `400 VALIDATION_ERROR`, `409 AUTH_EMAIL_ALREADY_EXISTS`, `429 RATE_LIMIT_EXCEEDED`.

---

#### `POST /api/v1/auth/login`
- **Auth:** Public (Rate limit: 10 req/menit/IP)
- **Request Body:**
```json
{
  "email": "budi@example.com",
  "password": "PasswordKuat123!",
  "deviceInfo": "Expo Android 14"
}
```
- **Response `200 OK`:** Struktur `data.tokens` dan `data.user` identik dengan respons `register` (tanpa `migrationSummary`).
- **Error Responses:** `400 VALIDATION_ERROR`, `401 AUTH_INVALID_CREDENTIALS`, `429 RATE_LIMIT_EXCEEDED`.

---

#### `POST /api/v1/auth/refresh`
Menukar Refresh Token aktif dengan pasangan `accessToken` dan `refreshToken` baru (rotasi). Sesi lama langsung ditandai `revoked`.
- **Auth:** Public (membawa `refreshToken` di body untuk Mobile, atau di `HttpOnly Cookie` untuk Web di MVP 3)
- **Request Body:**
```json
{
  "refreshToken": "rt_8f9d2a7b4c..."
}
```
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "rt_new_99a8b7c6...",
      "expiresInSeconds": 900
    }
  }
}
```
- **Error Responses:** `401 AUTH_TOKEN_EXPIRED` (termasuk jika terdeteksi reuse token yang sudah dicabut).

---

#### `POST /api/v1/auth/logout`
- **Auth:** Bearer JWT
- **Request Body:** `{ "refreshToken": "rt_new_99a8b7c6..." }` (opsional; jika kosong, mencabut sesi yang terkait token saat ini).
- **Response `200 OK`:** `{ "success": true, "data": { "loggedOut": true } }`

---

#### `POST /api/v1/auth/verify-email` | `POST /api/v1/auth/forgot-password` | `POST /api/v1/auth/reset-password`
Memenuhi **FR-003**.
- **`POST /api/v1/auth/verify-email`**:
  - Request: `{ "token": "verif_token_string" }`
  - Response `200 OK`: `{ "success": true, "data": { "emailVerifiedAt": "2026-11-26T05:00:00.000Z" } }`
- **`POST /api/v1/auth/forgot-password`**:
  - Request: `{ "email": "budi@example.com" }`
  - Response `200 OK` (selalu `200` agar tidak membocorkan keberadaan email / anti user-enumeration): `{ "success": true, "data": { "message": "Jika email terdaftar, instruksi reset password telah dikirim." } }`
- **`POST /api/v1/auth/reset-password`**:
  - Request: `{ "token": "reset_token_string", "newPassword": "PasswordBaru456!" }`
  - Response `200 OK`: `{ "success": true, "data": { "passwordReset": true } }` (sekaligus mencabut seluruh sesi refresh token lama milik user tersebut).

---

### 3.2 Grup Onboarding & Profile (`/api/v1/users/me`)

#### `GET /api/v1/users/me`
- **Auth:** Bearer JWT
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "id": "c3b4a1d2-0000-4000-8000-000000000001",
    "email": "budi@example.com",
    "displayName": "Budi Santoso",
    "username": "budisantoso",
    "avatarUrl": null,
    "role": "LEARNER",
    "emailVerifiedAt": null,
    "educationLevel": "SMA_SMK",
    "activeLanguageCode": "en",
    "totalXp": 20,
    "languages": [
      {
        "languageCode": "en",
        "languageName": "English",
        "proficiencyLevel": "BEGINNER",
        "xp": 20,
        "placementCompletedAt": "2026-11-26T04:05:00.000Z"
      }
    ]
  }
}
```

#### `PUT /api/v1/users/me/onboarding`
Menyimpan atau memperbarui pilihan onboarding untuk akun terdaftar (`FR-004`).
- **Auth:** Bearer JWT
- **Request Body:**
```json
{
  "languageCode": "en",
  "educationLevel": "SMA_SMK",
  "proficiencyLevel": "BEGINNER"
}
```
- **Response `200 OK`:** Mengembalikan objek profil yang sama seperti `GET /api/v1/users/me`.

#### `PATCH /api/v1/users/me`
Memperbarui informasi dasar profil di tab `Profile`.
- **Auth:** Bearer JWT
- **Request Body:** `{ "displayName"?: "Budi S.", "username"?: "budi_s", "educationLevel"?: "MAHASISWA" }`
- **Response `200 OK`:** Objek profil terbaru.

#### `PATCH /api/v1/users/me/languages/:languageCode`
Mengubah `proficiencyLevel` bahasa secara manual dari tab `Profile` (`Bab 6.3` & `FR-012`). Membuka status `UNLOCKED` pada unit awal di level baru tanpa menghapus XP maupun histori `lesson_attempts` lama `[REKOMENDASI]`.
- **Auth:** Bearer JWT
- **Request Body:**
```json
{
  "proficiencyLevel": "INTERMEDIATE"
}
```
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "languageCode": "en",
    "previousProficiencyLevel": "BEGINNER",
    "currentProficiencyLevel": "INTERMEDIATE",
    "unlockedUnitIds": ["unit-en-1", "unit-en-2"],
    "totalXpPreserved": 20
  }
}
```

---

### 3.3 Grup Languages & Placement Test (`/api/v1/languages` & `/api/v1/placement-tests`)

#### `GET /api/v1/languages`
- **Auth:** Public
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": [
    {
      "code": "en",
      "name": "English",
      "nativeName": "English",
      "flagEmoji": "🇬🇧",
      "isActive": true
    }
  ]
}
```

#### `GET /api/v1/placement-tests/:languageCode`
Mengambil 6 soal Placement Test singkat Bahasa Inggris (`FR-005`). Dapat diakses baik oleh Guest maupun pengguna terdaftar.
- **Auth:** Public / Optional Bearer JWT
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "languageCode": "en",
    "totalQuestions": 6,
    "questions": [
      {
        "exerciseId": "pt-ex-1",
        "order": 1,
        "targetLevel": "BEGINNER",
        "type": "MULTIPLE_CHOICE",
        "prompt": "Apa arti dari kalimat: 'Good morning, how are you?'",
        "content": {
          "options": [
            { "id": "opt-a", "text": "Selamat malam, siapa namamu?" },
            { "id": "opt-b", "text": "Selamat pagi, apa kabarmu?" },
            { "id": "opt-c", "text": "Sampai jumpa besok" },
            { "id": "opt-d", "text": "Terima kasih banyak" }
          ]
        }
      },
      {
        "exerciseId": "pt-ex-4",
        "order": 4,
        "targetLevel": "INTERMEDIATE",
        "type": "SENTENCE_BUILDING",
        "prompt": "Terjemahkan: 'Saya biasanya minum kopi di pagi hari.'",
        "content": {
          "availableTokens": ["I", "usually", "drink", "coffee", "in", "the", "morning", "drinks", "at"]
        }
      }
    ]
  }
}
```

#### `POST /api/v1/placement-tests/:languageCode/submit`
Menilai hasil Placement Test (atau melewati test jika `skipped: true`).
- **Aturan Pemetaan Skor `[REKOMENDASI]` `[BUTUH KEPUTUSAN USER]`:**
  - `skipped: true` -> menggunakan `fallbackProficiencyLevel` dari pilihan onboarding user.
  - Skor `0 - 2` -> `BEGINNER` (Unit 1 terbuka, mulai dari Lesson 1.1).
  - Skor `3 - 4` -> `INTERMEDIATE` (Unit 1 & Unit 2 terbuka, titik mulai direkomendasikan di Lesson 2.1).
  - Skor `5 - 6` -> `ADVANCED` (Seluruh unit yang tersedia dibuka).
- **Auth:** Public / Optional Bearer JWT (Jika mengirim Bearer JWT, hasil langsung disimpan ke `placement_test_results` dan `user_languages` di DB; jika Guest tanpa token, server mengembalikan hasil evaluasi untuk disimpan di local storage perangkat).
- **Request Body:**
```json
{
  "skipped": false,
  "fallbackProficiencyLevel": "BEGINNER",
  "answers": [
    { "exerciseId": "pt-ex-1", "type": "MULTIPLE_CHOICE", "selectedOptionId": "opt-b" },
    { "exerciseId": "pt-ex-2", "type": "MULTIPLE_CHOICE", "selectedOptionId": "opt-b" },
    { "exerciseId": "pt-ex-3", "type": "MULTIPLE_CHOICE", "selectedOptionId": "opt-b" },
    { "exerciseId": "pt-ex-4", "type": "SENTENCE_BUILDING", "submittedTokens": ["I", "usually", "drink", "coffee", "in", "the", "morning"] },
    { "exerciseId": "pt-ex-5", "type": "MULTIPLE_CHOICE", "selectedOptionId": "opt-a" },
    { "exerciseId": "pt-ex-6", "type": "SENTENCE_BUILDING", "submittedTokens": ["Although", "it", "was", "raining", "she", "goes"] }
  ]
}
```
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "score": 4,
    "maxScore": 6,
    "assignedProficiencyLevel": "INTERMEDIATE",
    "recommendedStartUnitId": "unit-en-2",
    "recommendedStartLessonId": "lesson-u2-l1",
    "persistedToAccount": true
  }
}
```

---

### 3.4 Grup Home & Learning Path (`/api/v1/progress/home` & `/api/v1/learning-paths`)

#### `GET /api/v1/progress/home`
Menyajikan data ringkas untuk layar `Home` MVP 1 (`FR-006`, `FR-007`), bebas dari widget Streak/Daily Goal yang baru dibangun di MVP 2.
- **Auth:** Bearer JWT (Query opsional: `?languageCode=en`, default ke `activeLanguageCode` user)
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "greeting": {
      "displayName": "Budi Santoso",
      "mascotState": "MINT_PEEKING"
    },
    "activeLanguage": {
      "code": "en",
      "name": "English",
      "proficiencyLevel": "BEGINNER",
      "totalXp": 10
    },
    "continueLearning": {
      "unitId": "unit-en-1",
      "unitOrder": 1,
      "unitTitle": "Greetings & Introductions",
      "lessonId": "lesson-u1-l2",
      "lessonOrder": 2,
      "lessonTitle": "Introducing Yourself",
      "status": "UNLOCKED",
      "estimatedMinutes": 5
    },
    "pathSummary": {
      "completedLessonsCount": 1,
      "totalLessonsCount": 4,
      "completedUnitsCount": 0,
      "totalUnitsCount": 2
    }
  }
}
```

#### `GET /api/v1/learning-paths/:languageCode`
Mengambil pohon Learning Path (`Unit -> Lesson`) beserta status progres (`FR-008`).
- **Auth:** Public / Optional Bearer JWT (Jika Guest tanpa JWT, Unit 1 Lesson 1.1 otomatis berstatus `UNLOCKED`, dan Unit 2 ditandai `requiresAccount: true`).
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "languageCode": "en",
    "languageName": "English",
    "units": [
      {
        "id": "unit-en-1",
        "order": 1,
        "title": "Greetings & Introductions",
        "description": "Sapaan dasar menurut waktu dan cara memperkenalkan diri.",
        "proficiencyLevel": "BEGINNER",
        "status": "IN_PROGRESS",
        "requiresAccount": false,
        "lessons": [
          {
            "id": "lesson-u1-l1",
            "order": 1,
            "title": "Saying Hello & Goodbye",
            "xpReward": 10,
            "status": "COMPLETED",
            "bestScorePercentage": 100,
            "attemptsCount": 1
          },
          {
            "id": "lesson-u1-l2",
            "order": 2,
            "title": "Introducing Yourself",
            "xpReward": 10,
            "status": "UNLOCKED",
            "bestScorePercentage": null,
            "attemptsCount": 0
          }
        ]
      },
      {
        "id": "unit-en-2",
        "order": 2,
        "title": "Daily Routines & Time",
        "description": "Kebiasaan harian dengan Simple Present Tense dan keterangan waktu.",
        "proficiencyLevel": "INTERMEDIATE",
        "status": "LOCKED",
        "requiresAccount": true,
        "lessons": [
          {
            "id": "lesson-u2-l1",
            "order": 1,
            "title": "Morning Activities",
            "xpReward": 10,
            "status": "LOCKED",
            "bestScorePercentage": null,
            "attemptsCount": 0
          },
          {
            "id": "lesson-u2-l2",
            "order": 2,
            "title": "Talking About Schedules",
            "xpReward": 10,
            "status": "LOCKED",
            "bestScorePercentage": null,
            "attemptsCount": 0
          }
        ]
      }
    ]
  }
}
```

---

### 3.5 Grup Lesson & Penyelesaian Attempt (`/api/v1/lessons` & `/api/v1/progress`)

#### `GET /api/v1/lessons/:lessonId`
Mengambil seluruh tahapan 1 sesi lesson (`FR-009`): **1. Penjelasan -> 2. Contoh -> 3. Latihan (4 tipe Exercise) & data feedback**.
- **Catatan Arsitektur:** Agar feedback benar/salah dapat muncul **seketika (0 ms latency)** begitu pengguna mengetuk tombol *"Periksa"* di setiap soal, payload soal menyertakan kunci evaluasi dan `explanation` untuk UI feedback instan, namun **pemberian XP dan pembukaan kunci lesson berikutnya wajib divalidasi ulang oleh backend** dari `answers[]` mentah saat `POST /api/v1/lessons/:lessonId/attempts` dipanggil.
- **Auth:** Public / Optional Bearer JWT (Untuk Guest, hanya lesson di Unit 1 yang dapat diakses; meminta lesson Unit 2 tanpa Bearer JWT mengembalikan `403 LESSON_LOCKED`).
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "id": "lesson-u1-l1",
    "unitId": "unit-en-1",
    "order": 1,
    "title": "Saying Hello & Goodbye",
    "xpReward": 10,
    "passingScorePercentage": 60,
    "explanations": [
      {
        "order": 1,
        "title": "Sapaan Berdasarkan Waktu",
        "bodyMarkdown": "Sapaan dasar dalam bahasa Inggris dibedakan menurut waktu (**Good morning**, **Good afternoon**, **Good evening**) dan situasi kasual (**Hello**, **Hi**, **See you**)."
      }
    ],
    "examples": [
      {
        "order": 1,
        "sourceText": "Good morning, Budi! How are you today?",
        "translatedText": "Selamat pagi, Budi! Apa kabarmu hari ini?",
        "audioUrl": null
      },
      {
        "order": 2,
        "sourceText": "I am fine, thank you. See you tomorrow!",
        "translatedText": "Saya baik, terima kasih. Sampai jumpa besok!",
        "audioUrl": null
      }
    ],
    "exercises": [
      {
        "id": "u1-l1-ex1",
        "order": 1,
        "type": "MULTIPLE_CHOICE",
        "prompt": "Pilih sapaan yang tepat saat bertemu teman pukul 08.00 pagi:",
        "explanation": "Pukul 08.00 pagi menggunakan sapaan 'Good morning'.",
        "content": {
          "options": [
            { "id": "opt-a", "text": "Good night", "isCorrect": false },
            { "id": "opt-b", "text": "Good morning", "isCorrect": true },
            { "id": "opt-c", "text": "Good evening", "isCorrect": false },
            { "id": "opt-d", "text": "Goodbye", "isCorrect": false }
          ]
        }
      },
      {
        "id": "u1-l1-ex2",
        "order": 2,
        "type": "WORD_MATCHING",
        "prompt": "Cocokkan kata bahasa Inggris di kiri dengan artinya di kanan:",
        "explanation": "Hello = Halo, Good afternoon = Selamat siang/sore, Thank you = Terima kasih, See you later = Sampai jumpa nanti.",
        "content": {
          "pairs": [
            { "pairId": "p1", "leftId": "l1", "leftText": "Hello", "rightId": "r1", "rightText": "Halo" },
            { "pairId": "p2", "leftId": "l2", "leftText": "Good afternoon", "rightId": "r2", "rightText": "Selamat siang/sore" },
            { "pairId": "p3", "leftId": "l3", "leftText": "Thank you", "rightId": "r3", "rightText": "Terima kasih" },
            { "pairId": "p4", "leftId": "l4", "leftText": "See you later", "rightId": "r4", "rightText": "Sampai jumpa nanti" }
          ]
        }
      },
      {
        "id": "u1-l1-ex3",
        "order": 3,
        "type": "SENTENCE_BUILDING",
        "prompt": "Susun terjemahan yang benar untuk: 'Apa kabarmu hari ini?'",
        "explanation": "Kalimat tanya kabar untuk subjek 'you' memakai pola 'How are you today?'.",
        "content": {
          "targetTokens": ["How", "are", "you", "today?"],
          "distractorTokens": ["is", "morning"]
        }
      },
      {
        "id": "u1-l1-ex4",
        "order": 4,
        "type": "LISTENING",
        "prompt": "Dengarkan audio berikut, lalu pilih kalimat yang diucapkan:",
        "explanation": "Pembicara mengucapkan: 'Hi, nice to meet you. Goodbye!'",
        "content": {
          "audioUrl": "http://localhost:3000/media/audio/en/u1-l1-ex4.mp3",
          "audioTranscript": "Hi, nice to meet you. Goodbye!",
          "allowSkipListening": true,
          "answerMode": "MULTIPLE_CHOICE",
          "options": [
            { "id": "opt-a", "text": "Hello, how are you?", "isCorrect": false },
            { "id": "opt-b", "text": "Hi, nice to meet you. Goodbye!", "isCorrect": true },
            { "id": "opt-c", "text": "Good night, see you tomorrow.", "isCorrect": false }
          ]
        }
      }
    ]
  }
}
```

---

#### `POST /api/v1/lessons/:lessonId/attempts`
Mencatat penyelesaian lesson, menghitung skor resmi di backend, membuka lesson berikutnya jika lulus (`scorePercentage >= 60`), dan memberikan **+10 XP hanya pada kelulusan pertama** (`FR-010`, `FR-011`, `FR-012`).
- **Idempotency Wajib:** Client mengirim `clientAttemptId` (UUID v4) di body dan/atau header `Idempotency-Key`. Jika `clientAttemptId` yang sama dikirim ulang (karena double-tap atau retry koneksi), backend mengembalikan `200 OK` dengan hasil attempt yang sudah tersimpan dan **`xpAwarded: 0` tambahan** (tidak membuat baris duplikat).
- **Aturan Repeat Lesson:** Jika user sudah pernah menyelesaikan lesson ini dengan status `COMPLETED` sebelumnya, attempt baru tetap disimpan di `lesson_attempts` (`isRepeat: true`), tetapi `xpAwarded` bernilai **`0`** agar XP tidak dapat di-farming tanpa batas `[FAKTA PRD: Bab 8.1]`.
- **Auth:** Bearer JWT
- **Request Body:**
```json
{
  "clientAttemptId": "550e8400-e29b-41d4-a716-446655440000",
  "startedAtClient": "2026-11-26T04:20:00.000Z",
  "completedAtClient": "2026-11-26T04:26:30.000Z",
  "answers": [
    {
      "exerciseId": "u1-l1-ex1",
      "type": "MULTIPLE_CHOICE",
      "selectedOptionId": "opt-b"
    },
    {
      "exerciseId": "u1-l1-ex2",
      "type": "WORD_MATCHING",
      "matches": [
        { "leftId": "l1", "rightId": "r1" },
        { "leftId": "l2", "rightId": "r2" },
        { "leftId": "l3", "rightId": "r3" },
        { "leftId": "l4", "rightId": "r4" }
      ]
    },
    {
      "exerciseId": "u1-l1-ex3",
      "type": "SENTENCE_BUILDING",
      "submittedTokens": ["How", "are", "you", "today?"]
    },
    {
      "exerciseId": "u1-l1-ex4",
      "type": "LISTENING",
      "listeningSkipped": false,
      "selectedOptionId": "opt-b"
    }
  ]
}
```
*(Catatan: untuk soal `LISTENING` dengan `answerMode: "SENTENCE_BUILDING"` seperti pada Lesson 1.2 Soal 4, field jawaban menggunakan `submittedTokens: [...]` menggantikan `selectedOptionId`. Jika user menekan tombol aksesibilitas "Tidak bisa mendengar sekarang", client mengirim `"listeningSkipped": true` dan soal tersebut dikecualikan dari pembagi penalti akurasi).*
- **Response `200 OK` (atau `201 Created` pada penyimpanan pertama):**
```json
{
  "success": true,
  "data": {
    "attemptId": "a7c9e112-4455-4111-9222-334455667788",
    "clientAttemptId": "550e8400-e29b-41d4-a716-446655440000",
    "lessonId": "lesson-u1-l1",
    "isIdempotentReplay": false,
    "isRepeat": false,
    "passed": true,
    "scorePercentage": 100,
    "correctCount": 4,
    "totalEvaluatedCount": 4,
    "skippedListeningCount": 0,
    "xpAwarded": 10,
    "newTotalXp": 20,
    "lessonStatus": "COMPLETED",
    "nextUnlockedLesson": {
      "unitId": "unit-en-1",
      "lessonId": "lesson-u1-l2",
      "title": "Introducing Yourself"
    },
    "exerciseResults": [
      { "exerciseId": "u1-l1-ex1", "isCorrect": true, "skipped": false },
      { "exerciseId": "u1-l1-ex2", "isCorrect": true, "skipped": false },
      { "exerciseId": "u1-l1-ex3", "isCorrect": true, "skipped": false },
      { "exerciseId": "u1-l1-ex4", "isCorrect": true, "skipped": false }
    ]
  }
}
```
- **Error Responses:** `400 VALIDATION_ERROR`, `403 LESSON_LOCKED`, `404 RESOURCE_NOT_FOUND`, `409 IDEMPOTENCY_CONFLICT`.

---

#### `GET /api/v1/progress/attempts`
Mengambil daftar riwayat pengerjaan lesson pengguna (`FR-010`, `FR-012`) dengan pagination standar.
- **Auth:** Bearer JWT
- **Query Params:** `?languageCode=en&page=1&limit=20`
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": [
    {
      "attemptId": "a7c9e112-4455-4111-9222-334455667788",
      "lessonId": "lesson-u1-l1",
      "lessonTitle": "Saying Hello & Goodbye",
      "unitTitle": "Greetings & Introductions",
      "scorePercentage": 100,
      "passed": true,
      "isRepeat": false,
      "xpAwarded": 10,
      "completedAt": "2026-11-26T04:26:35.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "totalItems": 1,
    "totalPages": 1
  }
}
```

---

#### `POST /api/v1/progress/guest-migration`
Endpoint terpisah apabila aplikasi Mobile memilih memigrasikan progres Guest sesaat setelah `/auth/register` selesai (menggunakan format payload `guestMigration` yang sama persis dengan field `guestMigration` pada `POST /api/v1/auth/register`).
- **Auth:** Bearer JWT (`Idempotency-Key` = `guestSessionId`)
- **Aturan Bisnis `[REKOMENDASI]`:** Hanya memproses attempt untuk lesson pada **Unit 1** dan hanya dapat diklaim **1 kali per akun baru**.
- **Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "guestSessionId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "migratedAttemptsCount": 2,
    "xpAwarded": 20,
    "newTotalXp": 20,
    "nextUnlockedLessonId": "lesson-u2-l1"
  }
}
```

---

## 4. Ringkasan Modul Endpoint MVP 2, MVP 3, dan Lanjutan (Ditunda)

Endpoint di bawah ini **dilarang dibangun di MVP 1** untuk menjaga ketepatan waktu dan fokus kualitas Core Learning Experience, namun namespace path-nya sudah dipesan agar tidak bentrok dengan `/api/v1/` MVP 1:

| Target Fase | Prefix Path yang Dipesan | Ringkasan Kapabilitas yang Ditunda |
|---|---|---|
| **MVP 2 (Learning Expansion)** | `/api/v1/practice/*` | Daftar latihan Free Practice per kategori (`VOCABULARY`, `GRAMMAR`, `LISTENING`) dan submit latihan (+5 XP tanpa mengurangi Hearts). |
| **MVP 2 (Learning Expansion)** | `/api/v1/search` | Global Search (`GET /api/v1/search?q=...&languageCode=en&category=VOCABULARY\|GRAMMAR\|LESSON\|TOPIC`). |
| **MVP 2 (Learning Expansion)** | `/api/v1/gamification/*` | Pengaturan & progres `Daily Goal` (10/20/30/Custom XP), status `Streak` harian lintas bahasa, status `Hearts` (5 per bahasa + waktu pemulihan berikutnya), dan daftar `Achievements`. |
| **MVP 2 (Learning Expansion)** | `/api/v1/notifications/*` | Registrasi push token perangkat, jadwal `Daily Reminder`, pengaturan `quiet mode`, dan daftar notifikasi in-app. |
| **MVP 3 (Web & Admin CMS)** | `/api/v1/admin/users/*` | Manajemen pengguna & pengelolaan akun admin (`SUPER_ADMIN`). |
| **MVP 3 (Web & Admin CMS)** | `/api/v1/admin/curriculum/*` | CRUD Bahasa, Unit, Lesson, Exercise, dan Exercise Options (`SUPER_ADMIN`, `CONTENT_ADMIN`). |
| **MVP 3 (Web & Admin CMS)** | `/api/v1/admin/media/*` | Upload file audio/gambar ke Supabase Storage dan katalog `media_assets` (`SUPER_ADMIN`, `CONTENT_ADMIN`). |
| **MVP 3 (Web & Admin CMS)** | `/api/v1/admin/analytics/*` & `/api/v1/admin/audit-logs` | Statistik pembelajaran untuk `ANALYST` (read-only) dan log audit aktivitas administratif (`FR-022`, `FR-023`). |
| **Pengembangan Lanjutan** | `/api/v1/auth/google`, `/api/v1/leagues/*`, `/api/v1/offline/packages/*` | Google Sign-In, papan peringkat (League/Leaderboard) & Weekly Challenge, serta unduhan paket SQLite offline & sinkronisasi batch. |
