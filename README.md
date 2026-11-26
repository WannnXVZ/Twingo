# Twingo

Twingo adalah aplikasi pembelajaran bahasa interaktif bergaya gamifikasi (Android-first) dengan arsitektur monorepo modern.

## 📂 Struktur Repositori (Monorepo)

```
.
├── apps/
│   ├── api/          # Backend API (NestJS + Prisma + PostgreSQL)
│   └── mobile/       # Mobile Application (Expo React Native + TypeScript)
├── packages/
│   └── shared/       # Shared Types, DTOs, dan Enums
├── docs/             # Dokumentasi Arsitektur, PRD, Database, API, & UI/UX
└── refrence/         # Aset referensi visual & maskot
```

## 🚀 Prasyarat Lokal
- Node.js >= 20.x (disarankan v22 LTS / v24)
- PostgreSQL 18
- npm workspaces

## 📖 Dokumentasi
Seluruh spesifikasi teknis dan desain dapat dilihat di folder `docs/`:
- `PRD_ANALYSIS.md` — Analisis kebutuhan & scope lock MVP 1
- `ARCHITECTURE.md` — Arsitektur sistem bertahap & monorepo
- `DATABASE.md` — Desain relasional 22 tabel PostgreSQL & Prisma
- `API_CONTRACT.md` — Standar REST API /api/v1 & 20 endpoint inti
- `UI_UX_FLOW.md` — Alur pengguna, wireframe logic & design system
