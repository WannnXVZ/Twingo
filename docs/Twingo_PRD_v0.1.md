# Twingo --- Product Requirements Document (PRD)

**Versi:** 0.1 --- Draft untuk validasi\
**Status:** Draft berdasarkan keputusan perencanaan\
**Tanggal:** 26 November 2026\
**Produk:** Twingo --- aplikasi pembelajaran bahasa\
**Platform:** Mobile App, Web Learning, dan Admin Dashboard

------------------------------------------------------------------------

## 1. Ringkasan Produk

Twingo adalah platform pembelajaran bahasa yang membantu pengguna
mempelajari bahasa secara bertahap melalui Learning Path, latihan
interaktif, umpan balik langsung, dan sistem gamifikasi. Pengembangan
dimulai dengan bahasa Inggris, dengan arsitektur yang memungkinkan
penambahan bahasa lain pada tahap berikutnya.

Twingo menyediakan tiga pengalaman utama:

1.  **Mobile App** sebagai pengalaman belajar harian utama.
2.  **Web Learning** agar pengguna dapat belajar melalui browser dengan
    akun dan progres yang sama.
3.  **Admin Dashboard** untuk mengelola pengguna, bahasa, kurikulum,
    materi, media, dan analitik.

Ketiga platform menggunakan backend terpusat dan database utama yang
sama.

## 2. Visi dan Tujuan Produk

### 2.1 Visi

Menyediakan pengalaman belajar bahasa yang ramah, mudah diakses,
konsisten, dan dapat dikembangkan untuk berbagai kelompok pengguna.

### 2.2 Tujuan

-   Membantu pengguna belajar bahasa melalui sesi singkat sekitar 5--10
    menit.
-   Memberikan jalur belajar terstruktur sesuai bahasa dan kemampuan
    pengguna.
-   Memungkinkan pengguna berlatih di luar Learning Path.
-   Menampilkan progres yang mudah dipahami dan memotivasi.
-   Mendukung lebih dari satu bahasa dalam satu akun.
-   Menyediakan pengalaman belajar melalui mobile dan web.
-   Memudahkan pengelolaan konten melalui Admin Dashboard.

### 2.3 Prinsip Produk

-   **Beginner-friendly:** alur mudah dipahami oleh pengguna baru.
-   **Structured learning:** materi disusun dalam jalur pembelajaran.
-   **Encouraging:** kesalahan menjadi bagian dari proses belajar, bukan
    hukuman.
-   **Consistent progress:** progres tersimpan dan tersinkronisasi.
-   **Expandable:** sistem dapat mendukung bahasa dan tipe latihan baru.
-   **Content-driven:** materi dikelola melalui sistem administrasi,
    bukan ditanam permanen di antarmuka aplikasi.

## 3. Target Pengguna

Twingo ditujukan untuk semua kalangan. Pada onboarding, pengguna memilih
tingkat pendidikan sebagai konteks kurikulum:

-   SD
-   SMP
-   SMA/SMK
-   Mahasiswa
-   Umum

Tingkat pendidikan berbeda dari kemampuan bahasa. Kemampuan bahasa
dipilih secara terpisah:

-   Pemula (Beginner)
-   Menengah (Intermediate)
-   Mahir (Advanced)

Sistem menggunakan tingkat pendidikan untuk membantu menentukan konteks
materi dan menggunakan kemampuan bahasa serta Placement Test untuk
menentukan titik awal Learning Path.

## 4. Ruang Lingkup Produk

### 4.1 Dalam cakupan

-   Akun pengguna dan Guest Mode.
-   Onboarding dan pemilihan bahasa.
-   Education Level dan Proficiency Level.
-   Placement Test.
-   Learning Path, Unit, Lesson, dan Exercise.
-   Free Practice.
-   Vocabulary, Grammar, Lesson, dan Topic Search.
-   XP, Daily Goal, Streak, Hearts, Achievement, dan tantangan.
-   Notifikasi dan pengaturan preferensi.
-   Multi-language account dengan progres terpisah per bahasa.
-   Web Learning.
-   Admin Dashboard dengan tiga role.
-   Sinkronisasi data lintas platform.
-   Offline learning terbatas untuk materi yang telah diunduh.
-   Pengelolaan media pembelajaran.

### 4.2 Di luar cakupan MVP awal

Fitur berikut direncanakan untuk tahap pengembangan berikutnya dan tidak
menjadi syarat rilis MVP pertama:

-   Google Sign-In.
-   Pencarian semantik/AI.
-   Speaking dengan speech recognition.
-   Fitur Reading khusus yang lebih mendalam.
-   Offline mode penuh untuk seluruh fitur.
-   Dukungan banyak bahasa selain bahasa Inggris.
-   Kompetisi leaderboard yang kompleks.

## 5. Platform dan Peran Pengguna

### 5.1 Mobile App

Platform utama untuk pengalaman belajar harian. Target pengembangan awal
adalah Android, dengan arsitektur yang memungkinkan dukungan iOS.

### 5.2 Web Learning

Versi pembelajaran melalui browser. Menggunakan akun dan backend yang
sama dengan Mobile App.

### 5.3 Admin Dashboard

Digunakan oleh administrator untuk mengelola konten dan memantau
penggunaan sistem.

### 5.4 Role Admin

  -----------------------------------------------------------------------
  Role                                Hak akses
  ----------------------------------- -----------------------------------
  Super Admin                         Akses penuh, termasuk pengelolaan
                                      akun admin, role, pengaturan
                                      sistem, dan seluruh modul
                                      administrasi.

  Content Admin                       Mengelola bahasa, kurikulum, unit,
                                      lesson, exercise, dan media. Tidak
                                      dapat mengelola role admin atau
                                      pengaturan sistem yang dibatasi.

  Analyst / Viewer                    Akses baca untuk dashboard,
                                      statistik, perkembangan
                                      pembelajaran, dan laporan.
  -----------------------------------------------------------------------

Setiap admin memiliki satu role. Aktivitas administratif penting dicatat
dalam audit log. Matriks izin rinci per endpoint dan per aksi perlu
ditetapkan pada tahap System Design.

## 6. Pengalaman Pengguna dan Alur Utama

### 6.1 Onboarding

1.  Pengguna membuka aplikasi.
2.  Pengguna dapat masuk, mendaftar, atau mencoba Guest Mode.
3.  Pengguna memilih bahasa yang ingin dipelajari.
4.  Pengguna memilih tingkat pendidikan.
5.  Pengguna memilih perkiraan kemampuan bahasa.
6.  Pengguna mengerjakan Placement Test singkat.
7.  Sistem memperkirakan kemampuan dan menentukan titik awal Learning
    Path.
8.  Pengguna diarahkan ke Home.

### 6.2 Home

Home merupakan halaman pertama setelah pengguna membuka aplikasi.
Komponen yang direncanakan:

-   Sapaan pengguna dan maskot Twingo.
-   Ringkasan XP dan Streak.
-   Progres Daily Goal.
-   Kartu Continue Learning untuk melanjutkan lesson terakhir yang belum
    selesai.
-   Ringkasan Learning Path.
-   Rekomendasi latihan jika tersedia.

### 6.3 Learning Path

Hierarki pembelajaran:

`Language → Proficiency Level → Unit → Lesson → Exercise`

Ketentuan:

-   Unit berisi beberapa Lesson.
-   Lesson dibuka secara berurutan berdasarkan aturan penyelesaian.
-   Lesson yang selesai dapat diulang.
-   Pengulangan tidak menghapus riwayat sebelumnya.
-   Unit berikutnya terbuka setelah persyaratan unit terpenuhi.
-   Learning Path dipersonalisasi berdasarkan kemampuan dan hasil
    Placement Test.
-   Perubahan level oleh pengguna mempertahankan riwayat, XP, Streak,
    achievement, dan statistik lama. Sistem membuat atau menyesuaikan
    jalur belajar baru tanpa menghapus histori.

### 6.4 Struktur Lesson

Satu sesi lesson dirancang sekitar 5--10 menit. Urutannya:

1.  Penjelasan.
2.  Contoh.
3.  Latihan interaktif.
4.  Evaluasi dan feedback.
5.  Hasil dan XP.

Tipe latihan awal:

-   Multiple Choice.
-   Word Matching.
-   Sentence Building.
-   Listening.

Speaking dan Reading dapat ditambahkan kemudian setelah kesiapan fitur
dan konten terpenuhi.

### 6.5 Feedback Jawaban

-   Feedback diberikan segera setelah jawaban.
-   Jawaban salah menampilkan jawaban yang benar dan penjelasan.
-   Kesalahan berulang dapat memicu hint atau contoh tambahan.
-   Riwayat kesalahan disimpan untuk membantu rekomendasi latihan.

### 6.6 Free Practice

Pengguna dapat memilih latihan tambahan tanpa harus mengikuti urutan
Learning Path. Kategori yang direncanakan:

-   Vocabulary.
-   Grammar.
-   Listening.
-   Speaking (tahap berikutnya).
-   Reading (tahap berikutnya).

Free Practice tidak menggunakan Hearts.

### 6.7 Global Search

Pencarian tersedia di Mobile App dan Web Learning. Kategori pencarian:

-   Vocabulary.
-   Grammar.
-   Lesson.
-   Topic.

Ketentuan:

-   Pencarian mengikuti bahasa yang sedang aktif.
-   Hasil menampilkan judul, kategori, dan deskripsi singkat.
-   Pengguna dapat membuka materi yang tersedia.
-   Materi yang terkunci tetap mengikuti aturan akses Learning Path.
-   Pencarian dasar masuk dalam rencana MVP; pencarian cerdas/semantik
    merupakan pengembangan berikutnya.

## 7. Akun, Profil, dan Multi-language

### 7.1 Metode akses

-   Email + Password.
-   Guest Mode.
-   Verifikasi email.
-   Lupa Password melalui email.
-   Google Sign-In direncanakan setelah autentikasi dasar stabil.

### 7.2 Guest Mode

-   Guest dapat mencoba pengalaman belajar tanpa membuat akun.
-   Progres guest disimpan sementara di perangkat.
-   Ketika guest membuat akun, sistem sebaiknya memigrasikan progres
    lokal ke akun.
-   Migrasi harus mencegah data dan reward tercatat ganda.
-   Batasan Guest Mode dan aturan konflik data perlu dirinci dalam
    desain teknis.

### 7.3 Multi-language

-   Satu akun dapat mempelajari beberapa bahasa.
-   Setiap bahasa memiliki Learning Path dan progres masing-masing.
-   Proficiency Level ditetapkan secara independen untuk setiap bahasa.
-   Riwayat belajar disimpan per bahasa.
-   XP memiliki total global dan rincian per bahasa.
-   Daily Goal bersifat global dan XP dari semua bahasa berkontribusi.
-   Streak bersifat global; aktivitas yang memenuhi syarat pada bahasa
    apa pun dapat mempertahankan streak.
-   Achievement dapat bersifat global maupun per bahasa.

### 7.4 Profil dan Preferensi

Profil dan pengaturan mencakup:

-   Nama, foto, username, dan email.
-   Pengaturan akun.
-   Education Level.
-   Bahasa yang dipelajari.
-   Proficiency Level per bahasa.
-   Daily Goal.
-   Pengingat dan preferensi notifikasi.
-   Preferensi suara dan tampilan.

## 8. Gamification

### 8.1 XP

Nilai awal yang direncanakan:

  Aktivitas                XP
  ---------------------- ----
  Menyelesaikan lesson     10
  Extra Practice            5
  Mencapai Daily Goal      15
  Weekly Challenge         30

Nilai ini merupakan nilai awal untuk diuji dan dapat disesuaikan
berdasarkan hasil evaluasi.

XP diberikan berdasarkan aktivitas bermakna yang tervalidasi backend.
Membuka halaman atau mengulang aktivitas tanpa batas tidak boleh menjadi
sumber XP yang dapat dieksploitasi.

### 8.2 Daily Goal

Pilihan target:

  Mode                       Target
  ----------- ---------------------
  Light                       10 XP
  Normal                      20 XP
  Intensive                   30 XP
  Custom        Ditentukan pengguna

Daily Goal bersifat global dan dapat diubah kapan saja.

### 8.3 Streak

-   Streak berlaku global untuk akun.
-   Satu hari dihitung jika pengguna menyelesaikan setidaknya satu
    aktivitas belajar yang memenuhi syarat.
-   Belajar beberapa bahasa pada hari yang sama tetap dihitung satu
    hari.
-   Tidak melakukan aktivitas yang memenuhi syarat dalam satu hari
    menyebabkan streak terputus.
-   Zona waktu pengguna perlu diperhitungkan untuk menentukan pergantian
    hari.

### 8.4 Hearts

Rekomendasi rancangan:

-   Setiap bahasa memiliki 5 Hearts.
-   Jawaban salah dalam Learning Path mengurangi 1 Heart.
-   Jawaban benar tidak mengurangi Heart.
-   Hearts pulih secara berkala.
-   Free Practice tidak menggunakan Hearts.
-   Ketika Hearts habis, pengguna tetap dapat membaca penjelasan,
    mengulang materi yang sudah dipelajari, dan menggunakan Free
    Practice.
-   Learning Path dapat dilanjutkan ketika Hearts tersedia kembali.

**Catatan:** Hearts per bahasa adalah keputusan desain yang
direkomendasikan dalam rancangan ini dan perlu dikonfirmasi pada
validasi final sebelum implementasi.

### 8.5 Achievement dan Tantangan

Contoh achievement:

-   First Step --- menyelesaikan lesson pertama.
-   Consistent Learner --- belajar selama 7 hari.
-   Vocabulary Explorer --- mempelajari 100 kosakata.
-   Perfect Lesson --- menyelesaikan lesson dengan semua jawaban benar.

Achievement dapat bersifat global atau per bahasa. Weekly Challenge
direncanakan sebagai aktivitas tambahan. Leaderboard bersifat opsional
dan bukan syarat utama MVP.

## 9. Navigasi dan Struktur Halaman

### 9.1 Mobile App

Lima tab navigasi utama:

1.  **Home:** ringkasan progres, target harian, streak, dan rekomendasi.
2.  **Learn:** Learning Path.
3.  **Practice:** Free Practice.
4.  **League:** leaderboard dan tantangan.
5.  **Profile:** profil, pengaturan, dan akun.

XP, Streak, dan notifikasi dapat ditampilkan di area header Home.

### 9.2 Web Learning

Halaman yang direncanakan:

-   Landing Page.
-   Login dan Register.
-   Home Dashboard.
-   Learning Path.
-   Lesson.
-   Practice.
-   Global Search.
-   Progress.
-   Profile.
-   Settings.

### 9.3 Admin Dashboard

Menu awal:

-   Dashboard.
-   User Management.
-   Language Management.
-   Curriculum Management.
-   Lesson & Exercise.
-   Media Management.
-   Analytics.
-   Admin Management.
-   Settings.
-   Audit Logs.

Menu dan aksi yang tampil harus mengikuti role admin.

## 10. Notifikasi

Jenis notifikasi:

-   Daily Reminder pada waktu pilihan pengguna.
-   Streak Reminder ketika streak berisiko terputus.
-   Daily Goal Reminder ketika target belum tercapai.
-   Achievement Notification.
-   Learning Update.

Pengguna dapat mengatur waktu, jenis, frekuensi, quiet mode, dan
menonaktifkan notifikasi secara individual. Implementasi push
notification bergantung pada izin perangkat dan kesiapan layanan
notifikasi.

## 11. Persyaratan Fungsional

  -----------------------------------------------------------------------
  ID                      Persyaratan             Prioritas awal
  ----------------------- ----------------------- -----------------------
  FR-001                  Pengguna dapat          MVP
                          mendaftar dan login     
                          dengan email/password.  

  FR-002                  Pengguna dapat mencoba  MVP
                          Guest Mode.             

  FR-003                  Pengguna dapat          MVP
                          melakukan verifikasi    
                          email dan reset         
                          password.               

  FR-004                  Pengguna dapat memilih  MVP
                          bahasa, education       
                          level, dan proficiency  
                          level.                  

  FR-005                  Sistem menyediakan      MVP
                          Placement Test.         

  FR-006                  Sistem menampilkan Home MVP
                          setelah pengguna masuk. 

  FR-007                  Pengguna dapat          MVP
                          melanjutkan lesson      
                          terakhir.               

  FR-008                  Sistem menyediakan      MVP
                          Learning Path           
                          terstruktur.            

  FR-009                  Lesson mendukung        MVP
                          penjelasan, contoh,     
                          latihan, feedback, dan  
                          hasil.                  

  FR-010                  Sistem menyimpan        MVP
                          progres dan riwayat     
                          belajar.                

  FR-011                  Sistem memberikan XP    MVP
                          berdasarkan             
                          penyelesaian            
                          tervalidasi.            

  FR-012                  Pengguna dapat          MVP
                          mengulang lesson tanpa  
                          menghapus histori.      

  FR-013                  Pengguna dapat          Tahap berikutnya
                          menggunakan Free        
                          Practice.               

  FR-014                  Pengguna dapat mencari  Tahap berikutnya
                          vocabulary, grammar,    
                          lesson, dan topic.      

  FR-015                  Sistem mengelola Daily  Tahap berikutnya
                          Goal dan Streak.        

  FR-016                  Sistem mengelola Hearts Tahap berikutnya
                          dan Achievement.        

  FR-017                  Pengguna menerima       Tahap berikutnya
                          notifikasi sesuai       
                          preferensi.             

  FR-018                  Satu akun mendukung     Arsitektur awal;
                          beberapa bahasa dengan  aktivasi bertahap
                          progres terpisah.       

  FR-019                  Progres tersinkronisasi Tahap multi-platform
                          antara Mobile App dan   
                          Web Learning.           

  FR-020                  Pengguna dapat          Tahap berikutnya
                          mengakses materi yang   
                          telah diunduh secara    
                          offline.                

  FR-021                  Admin mengelola bahasa  Tahap Admin Dashboard
                          dan konten sesuai role. 

  FR-022                  Analyst / Viewer dapat  Tahap Admin Dashboard
                          melihat analitik tanpa  
                          mengubah data.          

  FR-023                  Sistem mencatat         Tahap Admin Dashboard
                          aktivitas administratif 
                          penting.                
  -----------------------------------------------------------------------

Prioritas dapat berubah setelah validasi scope MVP dan estimasi
pengembangan.

## 12. System Architecture

### 12.1 Arsitektur utama

Twingo menggunakan **Centralized Backend Architecture**. Mobile App, Web
Learning, dan Admin Dashboard mengakses satu backend dan database utama
melalui API.

### 12.2 Backend

-   Bahasa: TypeScript.
-   Framework: NestJS.
-   Pola arsitektur: Modular Monolith.
-   Komunikasi: REST API.
-   Format data: JSON.
-   Versioning API: `/api/v1/`.
-   Dokumentasi: Swagger/OpenAPI.

Modul backend yang direncanakan:

-   Authentication.
-   User Management.
-   Language Management.
-   Learning Management.
-   Progress Tracking.
-   Gamification.
-   Notification.
-   Admin Management.
-   Analytics.
-   Media Management.

### 12.3 Mobile App

-   React Native.
-   Expo.
-   TypeScript.
-   Target awal Android.
-   Expo Router untuk navigasi.
-   Expo SQLite untuk data lokal dan antrean sinkronisasi.
-   Expo SecureStore untuk token.
-   Expo FileSystem untuk media offline.

### 12.4 Web Application

-   Next.js.
-   TypeScript.
-   Tailwind CSS.
-   shadcn/ui.
-   Web Learning dan Admin Dashboard dapat berbagi komponen dasar,
    tetapi dipisahkan berdasarkan area dan hak akses.

### 12.5 Database dan ORM

-   PostgreSQL sebagai database relasional utama.
-   Prisma ORM untuk model, query, dan migrasi.
-   Database menjadi sumber data utama (*source of truth*).

### 12.6 Media Storage

Supabase Storage digunakan untuk file gambar, audio, foto profil, dan
aset pembelajaran. PostgreSQL menyimpan metadata serta referensi file,
bukan isi file media.

File privat harus menggunakan aturan akses yang sesuai, termasuk signed
URL jika diperlukan. Penggunaan Supabase Storage tidak menggantikan
NestJS sebagai backend utama.

## 13. Database Requirements

Database dirancang secara relasional dan dikelompokkan berdasarkan
domain.

### 13.1 Domain akun

Entitas konseptual:

-   Users.
-   User Profiles.
-   User Preferences.
-   User Sessions.
-   User Roles.
-   Role Permissions.
-   Audit Logs.

### 13.2 Domain bahasa dan pembelajaran

-   Languages.
-   User Languages.
-   Learning Paths.
-   Units.
-   Lessons.
-   Exercises.
-   Exercise Options.
-   Learning Resources.

### 13.3 Domain progres

-   User Learning Progress.
-   Lesson Attempts.
-   Exercise Answers.
-   Mistake History.
-   Placement Test Results.
-   Downloaded Lessons.

### 13.4 Domain gamifikasi

-   User XP.
-   XP Transactions.
-   User Streaks.
-   User Hearts.
-   Achievements.
-   User Achievements.
-   Daily Goals.
-   Weekly Challenges.
-   Leaderboard Entries.

### 13.5 Domain notifikasi dan media

-   Notifications.
-   Notification Preferences.
-   Notification Devices.
-   App Configurations.
-   Media Assets.

Daftar ini adalah model konseptual, bukan skema final. Nama tabel,
kolom, tipe data, foreign key, unique constraint, indeks, dan kebijakan
retensi harus ditetapkan dalam Database Design sebelum implementasi.

## 14. API Requirements

API menggunakan REST dengan prefix versi `/api/v1/`.

Contoh kelompok endpoint:

  Modul            Contoh path
  ---------------- --------------------------
  Authentication   `/api/v1/auth`
  Users            `/api/v1/users`
  Languages        `/api/v1/languages`
  Learning Paths   `/api/v1/learning-paths`
  Lessons          `/api/v1/lessons`
  Progress         `/api/v1/progress`
  Gamification     `/api/v1/gamification`
  Notifications    `/api/v1/notifications`
  Admin            `/api/v1/admin`

Kontrak request/response, pagination, error format, idempotency, dan
izin per endpoint ditetapkan pada API Specification. Swagger/OpenAPI
menjadi dokumentasi API.

## 15. Authentication dan Authorization

### 15.1 Autentikasi

-   Email + Password sebagai metode utama.
-   Guest Mode.
-   Verifikasi email.
-   Reset password melalui email.
-   Google Sign-In pada tahap berikutnya.

### 15.2 Token

-   JWT Access Token untuk akses API.
-   Refresh Token untuk memperbarui sesi.
-   Refresh Token menggunakan rotasi dan dapat dicabut.
-   Logout mencabut sesi/token yang relevan.

### 15.3 Penyimpanan token

-   Mobile: Expo SecureStore.
-   Web: HttpOnly Secure Cookie dengan konfigurasi SameSite dan
    perlindungan CSRF yang sesuai.

### 15.4 Password

Password disimpan menggunakan password hashing Argon2id, bukan plaintext
atau enkripsi yang dapat dibalik.

### 15.5 Authorization

RBAC diterapkan untuk membatasi akses pengguna dan administrator.
Pemeriksaan izin dilakukan di backend, bukan hanya dengan menyembunyikan
menu di frontend.

## 16. Offline Mode dan Sinkronisasi

Twingo menggunakan pendekatan Hybrid Online + Offline.

### 16.1 Mobile

-   Expo SQLite menyimpan materi yang diunduh, progres sementara, dan
    antrean sinkronisasi.
-   Expo FileSystem menyimpan media offline.
-   Expo SecureStore menyimpan token.

### 16.2 Web

-   IndexedDB menyimpan data lokal yang diperlukan.
-   Browser Cache menyimpan aset pendukung.
-   Dukungan offline Web Learning dibatasi pada fitur dan materi yang
    telah disiapkan.

### 16.3 Aturan sinkronisasi

-   Backend/PostgreSQL adalah sumber data utama.
-   Aktivitas lokal memiliki ID unik.
-   Pengiriman ulang aktivitas harus idempotent.
-   Aktivitas yang belum dikonfirmasi server tetap berstatus pending.
-   Backend memvalidasi aktivitas sebelum memperbarui progres dan
    reward.
-   Konflik diselesaikan berdasarkan aturan domain, bukan sekadar
    menimpa data server dengan data lokal.

### 16.4 Batasan offline

Login, registrasi, leaderboard, dan aktivitas yang memerlukan data
server tidak dijamin tersedia ketika offline. Pengguna dapat mengerjakan
materi yang telah diunduh dan didukung oleh aplikasi.

## 17. Non-Functional Requirements

### 17.1 Usability

-   Antarmuka mudah dipahami pengguna baru.
-   Instruksi latihan jelas.
-   Feedback mudah dimengerti.
-   Layout menyesuaikan ukuran layar.

### 17.2 Performance

-   Halaman dan latihan harus responsif.
-   Query database perlu menggunakan indeks yang sesuai.
-   Media dioptimalkan untuk ukuran dan format yang tepat.
-   Target performa numerik ditentukan setelah pengujian pada perangkat
    dan infrastruktur yang dipilih.

### 17.3 Reliability

-   Aktivitas pembelajaran tidak boleh menghasilkan reward ganda akibat
    retry.
-   Kegagalan jaringan tidak boleh menghapus antrean lokal yang belum
    tersinkron.
-   Backup dan prosedur pemulihan database harus tersedia.

### 17.4 Scalability

-   Modul backend dipisahkan berdasarkan domain.
-   Konten dipisahkan dari kode frontend.
-   Penambahan bahasa dan tipe latihan tidak memerlukan perubahan
    arsitektur menyeluruh.

### 17.5 Accessibility

-   Kontras teks dan latar harus memadai.
-   Kontrol interaktif memiliki label yang jelas.
-   Informasi tidak hanya dibedakan melalui warna.
-   Ukuran teks dan area sentuh mempertimbangkan kenyamanan pengguna.

## 18. Security Requirements

Lapisan keamanan yang direncanakan:

1.  RBAC dan pemeriksaan izin di backend.
2.  Argon2id untuk password hashing.
3.  Rate limiting untuk endpoint sensitif.
4.  Input validation dan sanitasi sesuai konteks.
5.  CORS hanya mengizinkan origin yang diperlukan.
6.  Audit log untuk aktivitas administratif penting.
7.  HTTPS untuk komunikasi.
8.  Backup database berkala dan uji pemulihan.
9.  Secrets disimpan di environment/secret manager, bukan di repository.
10. Validasi XP, Streak, Hearts, dan penyelesaian lesson di backend.
11. Proteksi terhadap replay dan duplikasi aktivitas melalui
    idempotency.
12. Pembatasan akses media privat.

## 19. Testing dan Acceptance Criteria

### 19.1 Jenis pengujian

-   Unit Testing.
-   Integration Testing.
-   API Testing.
-   UI Testing.
-   Security Testing.
-   Synchronization Testing.
-   Performance Testing.

### 19.2 Acceptance Criteria awal

-   Pengguna dapat membuat akun, memverifikasi email, dan login.
-   Guest dapat memulai pengalaman belajar tanpa registrasi.
-   Pengguna dapat menyelesaikan onboarding dan Placement Test.
-   Home menampilkan ringkasan progres dan Continue Learning.
-   Lesson menjalankan alur penjelasan, contoh, latihan, feedback, dan
    hasil.
-   Progres tersimpan dan dapat dipulihkan setelah aplikasi dibuka
    kembali.
-   Lesson yang selesai dapat diulang tanpa menghapus riwayat.
-   XP hanya diberikan untuk aktivitas yang tervalidasi dan tidak
    terduplikasi.
-   Akses admin sesuai role.
-   Analyst / Viewer tidak dapat mengubah data.
-   Aktivitas offline yang didukung dapat disinkronkan tanpa reward
    ganda.
-   Data antarbahasa tetap terpisah sesuai aturan produk.

## 20. MVP Scope dan Roadmap

### MVP 1 --- Core Learning Experience

Fokus pada pengalaman belajar inti:

-   Registrasi/login dasar.
-   Guest Mode.
-   Onboarding.
-   Pemilihan bahasa Inggris.
-   Education Level dan Proficiency Level.
-   Placement Test.
-   Home.
-   Learning Path.
-   Unit dan Lesson.
-   Exercise dasar.
-   Feedback dan hasil lesson.
-   Penyimpanan progres.
-   XP dasar.

### MVP 2 --- Learning Expansion

-   Free Practice.
-   Global Search.
-   Daily Goal.
-   Streak.
-   Hearts.
-   Achievement.
-   Notifikasi dasar.
-   Riwayat kesalahan dan rekomendasi sederhana.

### MVP 3 --- Multi-platform dan Content Management

-   Web Learning.
-   Admin Dashboard.
-   Manajemen bahasa dan kurikulum.
-   Manajemen lesson dan exercise.
-   Media Management.
-   Role dan permission admin.
-   Sinkronisasi lintas perangkat.
-   Analytics dasar.

### Pengembangan lanjutan

-   Offline Learning lebih lengkap.
-   Google Sign-In.
-   Leaderboard dan kompetisi lebih lanjut.
-   Speaking dan Reading.
-   Bahasa tambahan.
-   Pencarian cerdas.
-   Rekomendasi pembelajaran yang lebih personal.

Roadmap ini merupakan urutan rekomendasi. Prioritas akhir dan estimasi
waktu ditentukan setelah desain rinci, kapasitas pengembangan, dan
validasi MVP.

## 21. Risiko dan Batasan Teknis

  -----------------------------------------------------------------------
  Risiko                  Dampak                  Mitigasi
  ----------------------- ----------------------- -----------------------
  Scope terlalu besar     Proyek sulit selesai    Bangun MVP secara
  untuk pengembangan solo                         bertahap

  Konten pembelajaran     Fitur belajar tidak     Gunakan dummy content
  belum tersedia          dapat diuji secara      untuk prototipe, lalu
                          realistis               validasi konten

  Konflik sinkronisasi    Progres tidak konsisten ID aktivitas unik,
  offline                                         idempotency, dan aturan
                                                  konflik

  Manipulasi XP/progres   Integritas gamifikasi   Validasi seluruh reward
                          terganggu               di backend

  Media tidak terkontrol  Biaya dan performa      Batas ukuran, optimasi,
                          meningkat               dan kebijakan storage

  Banyak bahasa           Kurikulum sulit         Model konten berbasis
  meningkatkan            dikelola                bahasa dan level
  kompleksitas konten                             

  Infrastruktur belum     Deployment tertunda     Evaluasi biaya dan
  dipilih                                         kebutuhan sebelum
                                                  production
  -----------------------------------------------------------------------

## 22. Keputusan yang Masih Perlu Divalidasi

PRD ini cukup untuk menjadi dasar pembahasan dan desain lanjutan, tetapi
beberapa detail belum final:

1.  Skema database fisik lengkap, termasuk seluruh kolom, indeks,
    constraint, dan relasi.
2.  Matriks izin rinci untuk setiap role admin.
3.  Aturan detail Placement Test dan pemetaan skor ke level.
4.  Kriteria aktivitas yang memenuhi syarat untuk Streak.
5.  Durasi pemulihan Hearts dan apakah pemulihan berjalan saat aplikasi
    tertutup.
6.  Konfirmasi final bahwa Hearts berlaku per bahasa.
7.  Aturan perubahan level dan pemetaan ulang Learning Path.
8.  Aturan migrasi Guest Progress ke akun.
9.  Format kontrak API, pagination, error response, dan endpoint final.
10. Aturan resolusi konflik sinkronisasi dan dukungan offline per tipe
    latihan.
11. Penyedia hosting, deployment, backup, dan monitoring.
12. Target performa, kapasitas pengguna, retensi data, serta anggaran
    operasional.
13. Konten kurikulum bahasa Inggris dan proses validasi kualitas materi.
14. Detail leaderboard, challenge, dan kebijakan kompetisi.

Keputusan yang belum final tidak boleh dianggap telah diimplementasikan.
Detail tersebut harus ditetapkan dalam System Design atau validasi
produk sebelum fitur terkait dibangun.

## 23. Kesimpulan

Twingo dirancang sebagai platform pembelajaran bahasa dengan Mobile App
sebagai pengalaman utama, Web Learning sebagai alternatif akses, dan
Admin Dashboard sebagai pusat pengelolaan konten.

Arsitektur menggunakan backend terpusat berbasis NestJS dan TypeScript,
Modular Monolith, REST API, PostgreSQL, Prisma, serta Supabase Storage.
Mobile App menggunakan React Native dan Expo, sedangkan Web Application
menggunakan Next.js, TypeScript, Tailwind CSS, dan shadcn/ui.

Pengembangan diprioritaskan pada pengalaman belajar inti terlebih
dahulu. Fitur lanjutan seperti offline learning yang lebih lengkap,
bahasa tambahan, speaking, leaderboard, dan pencarian cerdas
dikembangkan setelah fondasi MVP stabil.

Dokumen ini menjadi baseline kebutuhan produk. Perubahan berikutnya
harus dicatat sebagai revisi versi PRD agar keputusan produk, rancangan
teknis, dan implementasi tetap konsisten.
