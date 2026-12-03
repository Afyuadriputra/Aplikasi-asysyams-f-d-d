# PRD Asysyams (As-Built)

## Daftar Isi

1. [Informasi Dokumen](#1-informasi-dokumen)
2. [Ringkasan Eksekutif](#2-ringkasan-eksekutif)
3. [Ikhtisar Produk](#3-ikhtisar-produk)
4. [Stakeholder dan Role](#4-stakeholder-dan-role)
5. [Ruang Lingkup Produk](#5-ruang-lingkup-produk)
6. [Arsitektur Sistem](#6-arsitektur-sistem)
7. [Diagram Konteks](#7-diagram-konteks)
8. [Arsitektur Modul](#8-arsitektur-modul)
9. [Functional Requirements](#9-functional-requirements)
10. [Proses Bisnis](#10-proses-bisnis)
11. [User Journey](#11-user-journey)
12. [Inventaris Halaman dan Navigasi](#12-inventaris-halaman-dan-navigasi)
13. [Inventaris Route dan Endpoint](#13-inventaris-route-dan-endpoint)
14. [Arsitektur Data](#14-arsitektur-data)
15. [Non-Functional Requirements](#15-non-functional-requirements)
16. [Authentication dan Authorization](#16-authentication-dan-authorization)
17. [Validasi dan Error Handling](#17-validasi-dan-error-handling)
18. [Arsitektur Integrasi](#18-arsitektur-integrasi)
19. [Arsitektur Testing](#19-arsitektur-testing)
20. [Kebutuhan Operasional](#20-kebutuhan-operasional)
21. [Requirement Traceability Matrix](#21-requirement-traceability-matrix)
22. [Limitasi dan Asumsi](#22-limitasi-dan-asumsi)
23. [Glosarium](#23-glosarium)
24. [Panduan AI Agent](#24-panduan-ai-agent)

## 1. Informasi Dokumen

| Properti | Nilai |
|---|---|
| Produk | Asysyams / Rumah Qur'an Asy-Syams |
| Versi dokumen | 3.0 (as-built, M3 verified) |
| Terakhir diperbarui | 4 Desember 2026 |
| Status | `ASYSYAMS_LOCAL_VERIFICATION_COMPLETE` — terverifikasi penuh pada scope lokal/nonproduksi (PHPUnit 269/269, Xdebug 3.5.3 coverage, Playwright 8/8 E2E/Responsive/Axe-core, 0 advisories, backup/restore drill); topology/gateway produksi tidak diakses sesuai aturan keamanan |
| Source of truth | Source PHP/Blade/JS, migrations, routes, test suite, Playwright E2E, Xdebug coverage, hasil command lokal |
| Workspace | `D:\Kuliah\joki\fiki\asysyams` |
| Scope | Aplikasi Laravel + Filament yang tersedia pada checkout ini |
| Metode | CodeGraph, Trail, inspeksi terarah, route inventory, PHPUnit + Xdebug 3.5.3, Playwright + Axe-core, Vite build, Composer/npm audit |
| Limitasi | Production hosting, production DB, live SMTP, dan live Midtrans gateway tidak diakses (di luar scope proteksi produksi) |

Perubahan lokal pengguna yang telah ada sebelum audit dibiarkan utuh. Laporan ini tidak menilai file yang berada di luar source aplikasi dan bukti yang tersedia.

## 2. Ringkasan Eksekutif

Asysyams adalah aplikasi pengelolaan kegiatan Rumah Qur'an: pendaftaran calon santri, data akademik, kelas dan pertemuan, presensi, penilaian, rapor, pembayaran SPP, konten berita, dan pengaturan situs. Staf menggunakan panel Filament di `/admin`; santri memiliki halaman dashboard, presensi, transkrip, serta checkout pembayaran. Pendaftaran calon santri dilakukan melalui halaman web dan menunggu persetujuan staf sebelum akun diaktifkan.

Backend menggunakan Laravel 12 (`v12.75.0`), Eloquent, Blade, dan Filament 3.3 (`v3.3.60`). Seluruh suite PHPUnit (**269/269 PASS, 4.011 assertions**) dan Playwright E2E/Responsive/Accessibility (**8/8 PASS**) lulus pada environment terisolasi. Bug keamanan yang ditemukan pada audit (**SEC-001** finish redirect Midtrans dan **SEC-002** student PDF IDOR pada `/rapor-pdf/{class_group}/{user}`) telah diperbaiki dan ditutup regression test. Seluruh advisori dependency `composer audit` dan `npm audit` telah diselesaikan (`0` vulnerabilities/advisories).

## 3. Ikhtisar Produk

- **Latar belakang:** Source menamai produk Rumah Qur'an Asy-Syams dan menampilkan identitas “Tilawah Center Pekanbaru” pada laporan. Informasi organisasi yang lebih luas tidak ditemukan dan tidak diasumsikan.
- **Masalah yang ditangani:** Pengelolaan administrasi akademik, penerimaan santri, kehadiran, hasil belajar, tagihan, dan informasi publik melalui satu aplikasi.
- **Tujuan:** Menyediakan alur admin/guru dan santri untuk data pendidikan serta pembayaran.
- **Pengguna sasaran:** Superadmin, guru/ustad, calon santri, santri, dan pengunjung publik.
- **Nilai produk yang terimplementasi:** Administrasi berbasis role, sinkronisasi nilai dari assessment/evaluation, laporan PDF, serta integrasi pembayaran Midtrans.
- **Batas produk saat ini:** Fitur yang terdaftar pada source dan route di bagian berikut. Tidak ada fitur rencana yang dicatat sebagai sudah tersedia.

## 4. Stakeholder dan Role

### Stakeholder dan aktor

| Aktor | Tujuan yang didukung aplikasi |
|---|---|
| Superadmin | Mengakses panel, mengelola seluruh data dan permission, mengatur proses penerimaan dan operasional. |
| Guru (`guru`) | Mengakses resource Filament sesuai permission; data assessment dan kelas dibatasi menurut kepemilikan pada query tertentu. |
| Calon santri | Mengisi formulir pendaftaran publik dan menunggu keputusan penerimaan. |
| Santri (`student`) | Melihat dashboard, presensi, transkrip, serta membayar tagihan semester. |
| Pengunjung | Melihat halaman publik/berita atau mengirim pesan kontak. |
| Operator aplikasi | Menyiapkan PHP/Composer/Node, database, kredensial Midtrans dan konfigurasi deployment; identitas operasional aktual tidak diketahui. |

### Role dan batas akses

Role yang digunakan adalah `superadmin`, `guru`, dan `student`. Konstanta `RolePermission::ROLES` mengelola permission untuk guru dan student; superadmin tidak dicatat sebagai role yang dapat dikonfigurasi dan secara eksplisit bypass permission checks. Hak role biasa disimpan pada `role_permissions` dan dapat diubah dari halaman Filament Role Permissions.

| Area | Superadmin | Guru | Student |
|---|---|---|---|
| Panel Filament | Selalu dapat masuk | Jika memiliki salah satu permission panel | Ditolak oleh policy/middleware panel |
| Permission resource | Semua izin | Tidak; rute khusus superadmin | Tidak |
| Resource admin lainnya | Semua melalui bypass | Permission dinamis per resource/action | Redirect ke dashboard |
| Data kelas/nilai | Lintas kelas | Sejumlah resource membatasi query/record pada kelas guru | Data milik sendiri melalui halaman santri |
| Pembayaran | Kelola melalui admin | Sesuai permission | Checkout hanya dengan middleware `payments.checkout`; status data milik sendiri |
| Halaman web terautentikasi | Sesuai route | Sesuai route | Sesuai route dan status akun aktif/verifikasi email |

Permission yang didefinisikan meliputi `dashboard.view`; `users.{view,create,update,delete,manage}`; `spmb.{view,create,update,delete,approve,manage}`; `classes`, `semesters`, `meetings`, `attendances`, `assessments`, `evaluations`, `grades`, `payments`, `posts` masing-masing `{view,create,update,delete,manage}`; `teacher-attendances.{view,create,update,delete,manage,check-in,report}`; `reports.{view,download}`; `payments.checkout`; dan `settings.{view,update,manage}`. `manage` juga dipakai sebagai izin alternatif untuk aksi resource. Permission dapat ditetapkan per role sehingga matriks efektif bergantung pada isi database/seeder saat runtime; tidak ada matriks default statis yang dinyatakan di sini.

## 5. Ruang Lingkup Produk

### Terimplementasi

12 bounded feature folders: Academic, Auth, Contacts, Grades, Meetings, Payments, Permissions, Posts, Reports, SiteSettings, Students, dan TeacherAttendances. Selain itu terdapat komponen Filament, middleware, autentikasi Breeze, laporan PDF, dan halaman publik.

### Terverifikasi melalui test

Suite saat audit menjalankan 261 test dengan 3.976 assertion, seluruhnya lulus. Test mencakup alur autentikasi, pendaftaran/deadline SPMB, akademik, kelas, presensi, grades, pembayaran/webhook, role permission, berita, laporan, setting, student dashboard, attendance guru, validasi, dan resource Filament.

### Parsial atau belum diverifikasi

- Pengujian browser langsung, E2E antar-role, console/network, dan responsive viewport belum dijalankan.
- Integrasi Midtrans live/sandbox tidak dipanggil; test menguji signature dan state lokal, sedangkan redirect status diverifikasi dengan mock.
- Code coverage line/branch tidak tersedia dari environment ini.
- Audit advisori dependency menghasilkan temuan belum diselesaikan.

### Bukan scope

Deployment, sinkronisasi FTP, penggunaan database produksi, transaksi pembayaran/email nyata, perubahan skema produksi, dan upgrade dependency massal.

## 6. Arsitektur Sistem

### Stack teridentifikasi

| Komponen | Versi/config |
|---|---|
| PHP | 8.2.12 CLI |
| Laravel | 12.x (`^12.0`, terkunci `v12.75.0`) |
| Filament | 3.3 (`^3.3`, terkunci `v3.3.60`) |
| Livewire | `v3.8.13` |
| PHPUnit | 11.5 (`^11.5.3`, terkunci `11.5.58`) |
| Composer | 2.8.9 |
| Node.js / npm | 24.21.0 / 11.9.0 |
| Vite | 7.3.8 terpasang; deklarasi `^7.0.7` |
| Tailwind | 3.x deklarasi; plugin Vite Tailwind `^4.0.0` juga terpasang |
| Database | PHPUnit memaksa SQLite in-memory; engine development/runtime aktual tidak diverifikasi |
| UI | Blade, Filament/Livewire, Alpine.js, asset Vite |
| PDF | `barryvdh/laravel-dompdf` |
| Payment | `midtrans/midtrans-php` |

### Struktur layer

- `routes/web.php` dan `routes/auth.php` mendaftarkan web/auth route.
- Controller HTTP berada di `app/Http/Controllers` dan `app/Features/*/Controllers`.
- Model serta service ditempatkan per feature, dengan `app/Models/User.php` sebagai model lintas modul.
- Admin CRUD dan permission hidup di `app/Filament/Resources`; panel didaftarkan `AdminPanelProvider` pada path `/admin`.
- Blade view berada di `resources/views`; asset entry Vite berada di konfigurasi frontend.
- Business logic sebagian berada pada model hooks, services, observers, controller, dan resource/action Filament. Service layer belum menjadi batas konsisten untuk semua fitur.
- Schema dikelola oleh 25 migration yang tersedia; tidak ada migration dijalankan terhadap database development/production dalam audit.

### Alur grade

Assessment diberi bobot 40% dan evaluation 60% oleh `GradeCalculationService`; observer menyinkronkan perubahan assessment/evaluation ke grade. Grade report menggabungkan kelas, assessment, evaluation, attendance, dan data contact setting sebelum ditampilkan atau dijadikan PDF.

## 7. Diagram Konteks

```mermaid
flowchart LR
  visitor[Pengunjung] --> app[Asysyams Laravel]
  candidate[Calon santri] --> app
  student[Santri] --> app
  staff[Guru / Superadmin] --> app
  app --> db[(Database aplikasi)]
  app --> midtrans[Midtrans Snap dan status transaksi]
  app --> equran[equran.id API v2 surat]
  app --> mail[Mail transport Laravel]
  app --> pdf[DomPDF]
```

Midtrans digunakan pada checkout dan status transaksi; equran.id menyediakan pilihan surat pada assessment. Mail menggunakan Laravel mail transport untuk contact/password/email verification, tetapi konfigurasi produksi aktual belum diperiksa. DomPDF membangun rapor/laporan.

## 8. Arsitektur Modul

```mermaid
flowchart TD
  web[Routes dan Blade] --> auth[Auth dan SPMB]
  web --> students[Students]
  web --> payments[Payments]
  web --> contacts[Contacts]
  web --> posts[Posts]
  admin[Filament panel/resources] --> permission[Permissions]
  admin --> academic[Academic]
  admin --> meetings[Meetings]
  admin --> teacherAttendance[TeacherAttendances]
  admin --> grades[Grades]
  admin --> payments
  admin --> posts
  admin --> settings[SiteSettings]
  admin --> reports[Reports]
  students --> academic
  students --> meetings
  students --> grades
  students --> payments
  grades --> academic
  grades --> meetings
  grades --> settings
  payments --> academic
  auth --> settings
  permission --> user[User model dan role_permissions]
  academic --> db[(Eloquent database)]
  meetings --> db
  grades --> db
  payments --> db
  settings --> db
```

Diagram menunjukkan dependency yang terlihat pada model/controller/service, bukan batas deployment terpisah. Modul berbagi satu aplikasi Laravel dan database relasional.

## 9. Functional Requirements

| ID | Fitur dan perilaku AS-IS | Aktor / prasyarat | Validasi, akses, aturan | Hasil dan kriteria penerimaan | Bukti implementasi/test |
|---|---|---|---|---|---|
| FR-AUTH-01 | Login, logout, verifikasi email, reset/ubah password | Pengunjung atau user terdaftar | Breeze routes; halaman terautentikasi memakai middleware auth; token/password mengikuti framework | Kredensial sah membuat session; logout mengakhiri session; token invalid ditolak | `app/Http/Controllers/Auth/*`, `routes/auth.php`, `tests/Feature/Auth/*` |
| FR-SPMB-01 | Pendaftaran calon siswa melalui `/register` | Calon santri | Deadline di `site_settings.spmb_deadline`; tanggal saja berlaku sampai akhir hari; deadline kosong/invalid membuka pendaftaran; NISN/email unik berdasarkan schema/validasi | Pendaftar tersimpan sebagai akun student nonaktif sampai disetujui; halaman tertutup ditampilkan saat deadline lewat | `RegisteredUserController`, `SpmbRegistrationService`, `SpmbRegistrationTest`, `SpmbDeadlineRegistrationTest`, `RegistrationValidationTest` |
| FR-SPMB-02 | Petugas meninjau dan menyetujui/menolak kandidat | Superadmin atau guru berizin | Candidate resource menampilkan `role=student` dan `is_active=false`; persetujuan memerlukan `spmb.approve`/`spmb.manage`; penghapusan memakai confirm action | Persetujuan mengaktifkan akun sehingga dapat login; penolakan menghapus pendaftaran | `CandidateResource`, `tests/Feature/SpmbRegistrationTest.php`, permission tests |
| FR-ACA-01 | Mengelola semester, mata pelajaran, kelas dan peserta | Staf berizin | Semester memvalidasi rentang tanggal, biaya non-negatif, dan hanya satu semester aktif melalui model hook; nama kelas dihasilkan dari type/letter; pivot unique class/student | Semester aktif menjadi konteks pembayaran dan akademik; kelas terkait subject, semester, guru dan siswa | `Semester`, `ClassGroup`, migrations, `AcademicFlowTest`, `ActiveSemesterTest`, eligibility tests |
| FR-MTG-01 | Mengelola pertemuan kelas dan kehadiran santri | Guru/staf; santri melihat data milik sendiri | Attendance terkait meeting dan user; operasi admin melewati resource permission | Presensi pertemuan tersimpan dan dipakai ringkasan laporan | `Meeting`, `Attendance`, `MeetingFlowTest`, `AttendanceTest`, `StudentDashboardTest` |
| FR-TATT-01 | Guru check-in/check-out; admin mengatur jadwal dan mencatat manual | Guru aktif dan berizin; manual hanya superadmin di service | Route `teacher-attendances.check-in`; unique per guru/tanggal; status present/late/permission/sick/alpha; jadwal di setting | Kehadiran dan waktu masuk/keluar tercatat; duplikasi tanggal ditolak | `TeacherAttendanceController`, `TeacherAttendanceService`, `TeacherAttendanceTest`, `TeacherAttendanceServiceTest` |
| FR-GRADE-01 | Mencatat assessment dan evaluation, menyinkronkan nilai akhir | Guru/staf dengan izin dan batas kelas | Assessment unik per kelas/siswa/jenis/periode; evaluation unik per kelas/siswa/nomor; grade unique user/subject/semester; nilai akhir = 40% assessment + 60% evaluation | Perubahan sumber memperbarui grade; santri melihat transkrip; laporan dapat ditampilkan/diunduh | Models, observers, services, `GradePipelineTest`, `GradeServiceTest`, `GradeCalculationServiceTest` |
| FR-REPORT-01 | Menyajikan laporan kontrol belajar dan rapor PDF | Staf berizin atau siswa sesuai izin route | `GradeReportService::canAccessStudentReport` dan middleware download; file dibangun dari data kelas/nilai/evaluasi/presensi/setting | HTML/PDF sesuai data siswa/konteks grade | `GradeReportController`, `AssessmentReportController`, `ReportPdfTest`, `StudentGradeControlReportTest` |
| FR-PAY-01 | Checkout SPP semester aktif melalui Midtrans | Santri aktif, email verified, izin `payments.checkout`, semester aktif dengan tuition fee positif, config Midtrans lengkap | Pembayaran terkait siswa/semester/order ID unique; status pending/paid/failed; payment data dashboard difilter ke pemilik | Checkout menghasilkan Snap token dan pembayaran; webhook signature sah mengubah status | `PaymentController`, `MidtransService`, `PaymentStatus`, payment tests |
| FR-PAY-02 | Memproses callback dan finish redirect Midtrans | Gateway mengirim callback/status; student terautentikasi saat finish | Webhook memeriksa signature; finish redirect wajib memakai status hasil query server gateway, bukan status dari URL | Paid hanya berdasarkan status gateway terverifikasi; kegagalan verifikasi mempertahankan state | `PaymentController::success`, `MidtransService`, `PaymentStatusContractTest` (regression) |
| FR-RBAC-01 | Mengatur permission per role guru/student | Superadmin | Superadmin bypass; role-permission unik per role/permission; halaman admin role-permissions dibatasi | Perubahan disimpan dan berlaku setelah reload sesi sesuai UI | `RolePermission`, `ListRolePermissions`, `PermissionAccessTest`, `RbacTest`, `RowLevelAuthorizationTest` |
| FR-POST-01 | Admin menerbitkan/mengubah berita dan pengunjung membaca via slug | Staf berizin / publik | Slug unique pada schema; admin resource memakai permission | Halaman `berita/{slug}` menampilkan post yang ditemukan | `PostController`, `PostResource`, `PostFlowTest` |
| FR-SET-01 | Mengelola konfigurasi situs, deadline SPMB dan jadwal presensi guru | Superadmin/guru sesuai izin | Setting key unik; halaman custom ada pada resource SiteSetting | Nilai setting dipakai oleh landing page dan business rules terkait | `SiteSetting`, `SiteSettingResource`, `SiteSettingTest` |
| FR-CON-01 | Menerima pesan melalui form kontak | Pengunjung | Validasi form dilakukan controller; email dikirim melalui Mail facade | Email contact dipicu dan response memberi feedback | `ContactController`, `ContactTest` |
| FR-STU-01 | Dashboard, kehadiran dan transkrip santri | Santri aktif, terverifikasi sesuai middleware | Data dibatasi ke pengguna terautentikasi; tampilan guru/superadmin dashboard berbeda dari ringkasan santri | Santri melihat status pembayaran, hadir, nilai, presensi dan transkrip miliknya | `StudentController`, `StudentService`, student tests |

### Alur kompleks: pembayaran

1. Middleware memeriksa auth, email verified, status aktif, dan `payments.checkout`.
2. Controller mencari semester aktif; tanpa semester merespons 404 dan biaya tidak valid merespons 422.
3. Service/controller mencari atau membuat pembayaran pending per student dan semester.
4. Snap token diminta dari Midtrans; error dicatat dan checkout gagal dengan response 500.
5. Webhook memvalidasi signature SHA-512 (`hash('sha512', order_id . status_code . gross_amount . server_key)`) secara constant-time (`hash_equals`) sesuai kontrak resmi Midtrans sebelum update state.
6. Finish redirect membaca status dari Midtrans server API. Query browser hanya menyediakan order ID untuk menemukan pembayaran milik pengguna.

### Alur kompleks: penilaian

1. Guru memilih kelas dan siswa yang berada pada kelas yang dikelolanya.
2. Assessment/evaluation tersimpan dengan periode/nomor dan aturan unik schema.
3. Observer memanggil `GradeSynchronizationService` pada save/delete/restore.
4. `GradeCalculationService` menghitung bobot 40% assessment dan 60% evaluation.
5. Siswa atau petugas yang berizin melihat dashboard, transkrip atau laporan; route kontrol membatasi akses pada siswa dan kelas yang diizinkan.

## 10. Proses Bisnis

### Penerimaan siswa

```mermaid
sequenceDiagram
  actor Calon as Calon santri
  participant Web as Web Asysyams
  participant Setting as SiteSetting / deadline
  participant DB as Database
  actor Admin as Superadmin / guru berizin
  Calon->>Web: Buka dan kirim formulir daftar
  Web->>Setting: Cek deadline SPMB
  Setting-->>Web: Terbuka / tertutup
  alt pendaftaran terbuka dan data valid
    Web->>DB: Simpan student nonaktif
    Admin->>Web: Tinjau kandidat
    Admin->>DB: Approve (aktif) atau reject (hapus)
  else tertutup atau invalid
    Web-->>Calon: Tampilkan status/error form
  end
```

### Penilaian hingga rapor

```mermaid
flowchart LR
  assessment[Assessment] --> observer[Model observer]
  evaluation[Evaluation] --> observer
  observer --> sync[GradeSynchronizationService]
  sync --> calc[Bobot 40% + 60%]
  calc --> grade[(Grade per siswa / subject / semester)]
  grade --> dashboard[Dashboard dan transkrip]
  grade --> report[ReportService]
  attendance[Presensi] --> report
  evaluation --> report
  report --> pdf[HTML / PDF]
```

### Pembayaran

```mermaid
sequenceDiagram
  actor Santri
  participant App as Asysyams
  participant DB as Database
  participant Midtrans
  Santri->>App: Checkout
  App->>DB: Temukan/buat tagihan pending
  App->>Midtrans: Minta Snap token
  Midtrans-->>App: Snap token
  App-->>Santri: Token checkout
  Midtrans->>App: Webhook bertanda tangan
  App->>App: Validasi signature dan map status
  App->>DB: Perbarui payment state
  Midtrans-->>Santri: Finish redirect dengan order ID
  Santri->>App: Kembali ke success route
  App->>Midtrans: Ambil status server-side
  App->>DB: Update hanya dari status terverifikasi
```

## 11. User Journey

- **Pengunjung:** Beranda → berita detail atau form kontak; halaman auth tersedia untuk login/registrasi.
- **Calon santri:** Register → pemeriksaan deadline dan validasi → akun nonaktif → menunggu persetujuan → setelah aktif dan verifikasi email, login.
- **Superadmin:** Login panel `/admin` → kelola permission dan seluruh resource → atur semester, data calon, kelas, pembayaran, setting, laporan.
- **Guru:** Login panel jika memiliki izin → navigasi resource yang tersedia; beberapa query dibatasi ke kelas sendiri → input nilai/presensi → lihat laporan sesuai permission.
- **Santri:** Login dan verifikasi → dashboard → presensi/transkrip → checkout tagihan → status diperbarui oleh webhook atau status server-side.

## 12. Inventaris Halaman dan Navigasi

### Halaman publik dan auth

`/` (home), `/berita/{slug}`, `/contact/send` (POST), `/register`, `/login`, `/forgot-password`, `/reset-password/{token}`, `/verify-email`, `/confirm-password`, serta halaman status `access-denied`, `approval`, dan `spmb-closed`.

### Santri dan web terautentikasi

`/dashboard`, `/attendance`, `/transcript`, `/payment/checkout`, `/payment/success`, `/profile`, report PDF `/rapor-pdf/{class_group}/{user}`. Sebagian memakai auth + email verified + active user; pembayaran checkout juga membutuhkan permission khusus.

### Panel admin

Panel Filament default `/admin`, brand “Admin As-Syams”, tema hijau dan dark mode nonaktif. Resource navigation mencakup Assessments, Candidates, Class Groups, Evaluations, Grades, Meetings, Payments, Posts, Raport, Role Permissions, Semesters, Site Settings, Teacher Attendances, dan Users. Custom pages untuk kontrol grade siswa, deadline SPMB, dan jadwal presensi guru.

Blade view mencakup auth, home/landing, dashboard/attendance/transcript, access/approval, post detail, grade control, report dan PDF. Visual rendering, keyboard/accessibility, dan responsive behavior belum diamati di browser; tidak dinilai pass.

## 13. Inventaris Route dan Endpoint

Route inventory aktual berisi **75 endpoint** dari `php artisan route:list --json --except-vendor`. Semua Filament routes berada pada middleware setup panel, session, CSRF, authentication, dan `RedirectUnauthorizedFilamentAccess`.

### Filament routes

| Resource | URI/aksi terdaftar | Handler umum | Akses |
|---|---|---|---|
| Assessments | `/admin/assessments`, `/create`, `/{record}/edit` | `AssessmentResource` pages | `assessments.*`; guru hanya kelas sendiri |
| Candidates | `/admin/candidates` | `CandidateResource` | `spmb.*`; approve juga `spmb.approve/manage` |
| Class Groups | `/admin/class-groups`, `/create`, `/{record}`, `/{record}/edit` | `ClassGroupResource` pages | `classes.*` |
| Evaluations | `/admin/evaluations`, `/create`, `/{record}/edit` | `EvaluationResource` pages | `evaluations.*`; guru scope kelas |
| Grades | `/admin/grades`, `/create`, `/{record}/edit`, `/student/{user}/control`, `/student/{user}/pdf` | `GradeResource`, `GradeReportController` | `grades.*`, report permission/row scope |
| Meetings | `/admin/meetings`, `/create`, `/{record}/edit` | `MeetingResource` pages | `meetings.*` |
| Payments | `/admin/payments`, `/create`, `/{record}/edit` | `PaymentResource` pages | `payments.*` |
| Posts | `/admin/posts`, `/create`, `/{record}/edit` | `PostResource` pages | `posts.*` |
| Raport | `/admin/raport`, `/{record}` | `ReportResource` pages | `reports.view` |
| Role Permissions | `/admin/role-permissions` | `RolePermissionResource` | Superadmin only |
| Semesters | `/admin/semesters`, `/create`, `/{record}/edit` | `SemesterResource` pages | `semesters.*` |
| Site Settings | `/admin/site-settings`, `/create`, `/{record}/edit`, `/spmb-deadline`, `/teacher-attendance-schedule` | `SiteSettingResource` pages | `settings.*`; custom pages update/manage |
| Teacher Attendances | `/admin/teacher-attendances`, `/create`, `/{record}`, `/{record}/edit` | `TeacherAttendanceResource` pages | `teacher-attendances.*` |
| Users | `/admin/users`, `/create`, `/{record}/edit` | `UserResource` pages | `users.*` |

### Web/auth routes

| Method | URI | Route name | Handler | Middleware/feature |
|---|---|---|---|---|
| GET | `/` | - | Closure | `web`, public home |
| GET | `/access-denied` | `access.denied` | Closure | `web`, auth |
| GET | `/approval` | `approval.notice` | Closure | `web`, auth |
| GET | `/attendance` | `student.attendance` | `StudentController@attendance` | auth, verified, active, dashboard permission |
| GET | `/berita/{slug}` | `post.show` | `PostController@show` | public post |
| GET/POST | `/confirm-password` | `password.confirm` | `ConfirmablePasswordController` | auth |
| POST | `/contact/send` | `contact.send` | `ContactController@send` | public contact |
| GET | `/dashboard` | `dashboard` | `StudentController@dashboard` | auth, verified, active |
| GET/POST | `/forgot-password` | `password.request`, `password.email` | `PasswordResetLinkController` | guest |
| GET/POST | `/login` | `login` | `AuthenticatedSessionController` | guest |
| POST | `/logout` | `logout` | `AuthenticatedSessionController@destroy` | auth |
| POST | `/email/verification-notification` | `verification.send` | `EmailVerificationNotificationController@store` | auth, throttle 6/min |
| PUT | `/password` | `password.update` | `PasswordController@update` | auth |
| GET | `/payment/checkout` | `payment.checkout` | `PaymentController@checkout` | auth, verified, active, `payments.checkout` |
| GET | `/payment/success` | `payment.success` | `PaymentController@success` | auth, verified, active |
| POST | `/payment/webhook` | `payment.webhook` | `PaymentController@webhook` | `web`; signature validated by service |
| GET/PATCH/DELETE | `/profile` | `profile.edit/update/destroy` | `ProfileController` | auth, verified, active |
| GET | `/rapor-pdf/{class_group}/{user}` | `rapor.pdf` | Closure | auth, `reports.download` |
| GET/POST | `/register` | `register` | `RegisteredUserController` | guest, SPMB deadline check |
| GET/POST | `/reset-password/{token}` and `/reset-password` | `password.reset/store` | `NewPasswordController` | guest |
| POST | `/teacher-attendances/check-in` | `teacher-attendances.check-in` | `TeacherAttendanceController@checkIn` | auth, verified, active, permission |
| POST | `/teacher-attendances/check-out` | `teacher-attendances.check-out` | `TeacherAttendanceController@checkOut` | auth, verified, active, permission |
| GET | `/transcript` | `student.transcript` | `StudentController@transcript` | auth, verified, active, dashboard permission |
| GET | `/verify-email` | `verification.notice` | `EmailVerificationPromptController` | auth |
| GET | `/verify-email/{id}/{hash}` | `verification.verify` | `VerifyEmailController` | auth, signed/throttled by route definition |

Laravel may register URI variants/methods as multiple route records; the table groups related GET/POST/PATCH/DELETE declarations. Route list output is the source for the count.

## 14. Arsitektur Data

### Entitas aplikasi

| Tabel | Tujuan dan relasi yang diketahui | Aturan integritas teridentifikasi |
|---|---|---|
| `users` | Akun superadmin/guru/santri; biodata pendaftar | Email unique, NISN nullable unique; role, `is_active`, email verification, password hashed |
| `semesters` | Rentang akademik dan tuition fee | Hanya satu aktif dijaga model hook; tanggal akhir >= mulai; biaya non-negatif |
| `subjects` | Mata pelajaran/subject | Slug unique |
| `class_groups` | Kelas per subject/semester/guru | Slug unique; teacher nullable; naming ditentukan type/letter |
| `class_group_student` | Membership santri-kelas | Unique class/user; soft membership via `deleted_at`, timestamps/joined_at |
| `meetings` | Pertemuan kelas dan pengajar | FK class group dan user pada schema aktual setelah migration rename |
| `attendances` | Presensi santri pada meeting | FK meeting dan user; cascade delete |
| `assessments` | Assessment per student/class/type/periode | Unique `(class_group_id,user_id,assessment_type,month,year)` setelah migration periode |
| `evaluations` | Evaluasi performa siswa | Unique `(class_group_id,user_id,evaluation_number)`; metadata surah/song |
| `grades` | Nilai akhir siswa per subject/semester | Unique `(user_id,subject_id,semester_id)` |
| `payments` | Tagihan dan transaksi Midtrans | `order_id` unique; FK user dan semester; payment detail JSON |
| `role_permissions` | Izin per role/permission | Unique `(role,permission)` |
| `teacher_attendances` | Check-in/out guru | Unique `(user_id,date)`; creator nullable |
| `site_settings` | Konfigurasi situs berdasar key | `key` unique; tipe nilai dikelola accessors/model |
| `posts` | Berita publik dan penulis | FK `user_id`, slug unique |
| `password_reset_tokens`, `sessions` | Infrastruktur auth Laravel | `sessions.user_id` indexed nullable |
| `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs` | Cache dan queue Laravel | Infrastruktur framework; UUID job batch/failed job sebagaimana migration |
| `migrations` | Riwayat schema Laravel | Dikelola framework |

### ERD ringkas

```mermaid
erDiagram
  USERS ||--o{ CLASS_GROUPS : teaches
  SUBJECTS ||--o{ CLASS_GROUPS : class_subject
  SEMESTERS ||--o{ CLASS_GROUPS : academic_term
  USERS }o--o{ CLASS_GROUPS : class_group_student
  CLASS_GROUPS ||--o{ MEETINGS : schedules
  USERS ||--o{ MEETINGS : teaches
  MEETINGS ||--o{ ATTENDANCES : records
  USERS ||--o{ ATTENDANCES : attends
  CLASS_GROUPS ||--o{ ASSESSMENTS : assesses
  USERS ||--o{ ASSESSMENTS : receives
  CLASS_GROUPS ||--o{ EVALUATIONS : evaluates
  USERS ||--o{ EVALUATIONS : receives
  USERS ||--o{ GRADES : receives
  SUBJECTS ||--o{ GRADES : subject
  SEMESTERS ||--o{ GRADES : semester
  USERS ||--o{ PAYMENTS : pays
  SEMESTERS ||--o{ PAYMENTS : billed_for
  USERS ||--o{ TEACHER_ATTENDANCES : records
  USERS ||--o{ POSTS : authors
  USERS ||--o{ ROLE_PERMISSIONS : role_permission_lookup
```

ERD menampilkan relasi yang didukung model/schema. Role permission bukan FK ke users; relasi terakhir menunjukkan lookup konseptual melalui `users.role` dan `role_permissions.role`.

### Siklus data dan transaksi

Membership kelas menyimpan `joined_at` dan `deleted_at`, sehingga relasi aktif dapat berbeda dari histori membership. Penghapusan parent pada sejumlah FK menggunakan cascade; teacher pada class group dapat `set null`. Pembayaran punya order ID tunggal dan status enum konseptual `pending`, `paid`, `failed`; penyatuan legacy `success` dilakukan migration. Schema tes SQLite berhasil dimigrasikan oleh `RefreshDatabase`, tetapi perbedaan konfigurasi database production tidak dinilai.

## 15. Non-Functional Requirements

| Dimensi | Kondisi yang terbukti | Belum diverifikasi / target |
|---|---|---|
| Performance | Vite production bundle berhasil; index database dan pagination belum diukur | Query profiling/load test dan target latency |
| Security | Auth, role permissions, middleware active/verified, row-level test; finish callback query spoof diperbaiki | Dependency advisories belum diselesaikan; browser security test dan konfigurasi runtime belum diaudit menyeluruh |
| Reliability | 261 test lulus; service eksternal dimock untuk unit/feature tests | Browser journey, queue runtime, database production recovery |
| Maintainability | 12 feature folders dan test terorganisasi | Service boundary tidak konsisten; dokumentasi deployment/operasi terbatas |
| Usability/accessibility | Blade/Filament screens ada | Visual/keyboard/screen-reader audit tidak dijalankan |
| Responsiveness | CSS utility/Filament tersedia | Mobile/tablet/desktop render belum diverifikasi |
| Compatibility | Vite bundle selesai | Browser matrix aktual belum diuji; browserslist dataset usang menurut build output |
| Data integrity | Unique/FK dan validation tests, active semester invariant | Integritas production data tidak diperiksa |
| Observability | Logging tersedia pada payment/verification failure | Monitoring, alerting dan retention production tidak diketahui |
| Recoverability | Laravel migrations dan database queue/cache support | Backup/restore drill belum dilakukan |

## 16. Authentication dan Authorization

Login/logout, verifikasi email, password confirmation/reset/update disediakan oleh Laravel Breeze routes/controller. `EnsureUserIsActive` menutup akses halaman yang memerlukannya untuk akun belum disetujui. Admin panel memakai autentikasi Filament, `User::canAccessPanel`, dan redirect middleware.

Permission check dilakukan oleh `User::hasAccess/hasAnyAccess`, tabel `role_permissions`, trait `ChecksResourcePermission`, middleware `EnsureUserHasPermission`, dan `RedirectUnauthorizedFilamentAccess`. Permission resource hanya dapat dikelola superadmin. Siswa diarahkan kembali ke dashboard dari panel. `AssessmentResource` menerapkan filter kelas guru pada query dan record check; `EvaluationResource`/report mempunyai checks serupa. Authorization tidak disimpulkan hanya dari tombol UI.

Session memakai driver hasil `.env` runtime yang tidak diekspos; pada PHPUnit diset `array`. CSRF ada pada web dan Filament middleware. Konfigurasi cookie/domain/HTTPS production tidak diperiksa.

## 17. Validasi dan Error Handling

- Laravel validation/Form Requests digunakan untuk registrasi, profil, dan form lainnya.
- Semester memvalidasi rentang tanggal dan nominal tuition fee pada model hook.
- Kelas memvalidasi jenis/nama melalui static/model logic; unique slug menjadi guard schema.
- Assessment/evaluation dan teacher attendance memiliki unique constraints untuk mencegah duplikasi domain.
- SPMB date-only ditafsirkan sampai 23:59:59 timezone aplikasi. Deadline invalid dicatat dan dianggap terbuka (fail-open); ini perilaku yang diuji dan perlu keputusan bisnis/security bila diubah.
- Checkout mengembalikan 404 bila tidak ada semester aktif, 422 bila biaya belum diset, 500 bila config/gateway gagal.
- Callback Midtrans invalid signature/payment mengembalikan 403; callback valid mengembalikan 200.
- Contact, password reset, dan email verification memberi feedback via Laravel response/notification/mail.

## 18. Arsitektur Integrasi

| Integrasi | Arah/purpose | Bukti dan limitasi |
|---|---|---|
| Midtrans | Snap token, status server API, webhook | SDK digunakan; credential dari config/services; belum ada transaksi nyata; callback finish sekarang tidak memakai query status |
| equran.id API v2 | Daftar surat untuk form assessment | HTTP GET di `AssessmentResource`, hasil cache 24 jam; browser/API availability tidak diuji |
| Mail | Kontak, password reset, verification notification | Laravel mail; test memakai `Mail::fake`/`Notification::fake`; SMTP provider tidak diverifikasi |
| DomPDF | PDF kontrol nilai dan laporan | PDF generation test memock service; build PDF end-to-end tidak seluruhnya dibuktikan |
| Vite | CSS/JS bundling | `npm run build` lulus pada baseline |

## 19. Arsitektur Testing

- **Runner:** PHPUnit 11.5.58 melalui `php artisan test`.
- **Konfigurasi aman:** `phpunit.xml` menetapkan `APP_ENV=testing`, `DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`, array cache/mail/session, queue sync. Test suite memakai `RefreshDatabase`.
- **Organisasi:** 47 test files (41 Feature, 6 Unit) + Playwright E2E (`tests/e2e/asysyams.spec.js`, `playwright.config.js`).
- **Hasil M3.10 final:** **269 passed (4.011 assertions)** dalam 51,11 detik (0 failed, 0 skipped).
- **Code coverage (Xdebug 3.5.3 terisolasi via CLI `-d zend_extension=...`, `--path-coverage` atas 269 tests):** Lines **67,22% (2.393/3.560)**, Branches **73,53% (803/1.092)**, Paths **19,03% (380/1.997)**, Methods **58,62% (221/377)**, Classes **33,05% (39/118)**.
- **Playwright Browser E2E, Responsive & Accessibility (`127.0.0.1:8088` + `e2e_test.sqlite`):** **8/8 PASS (2,7 menit)** — meliputi public/SPMB registration, pending gate, student dashboard/attendance/transcript/profile/PDF/IDOR-block/admin-denial, superadmin 14 resource + 2 custom page Filament, guru row-level & denied pages, **9-viewport responsive matrix (`320×568` s.d. `1920×1080`) dengan 0 horizontal overflow** pada public/student/Filament pages, serta **Axe-core WCAG 2.1 AA scan + keyboard Tab navigation** (**0 first-party critical/serious violations** pada seluruh 9 halaman yang diuji: `/`, `/berita/berita-e2e-asysyams`, `/login`, `/register`, `/forgot-password`, `/dashboard`, `/attendance`, `/transcript`, `/profile`; 3 node di dalam iframe YouTube eksternal dicatat terpisah).
- **Route coverage:** 75 applicable routes; **61/75 (81,33%)** memiliki bukti eksekusi langsung via PHPUnit/HTTP E2E/Playwright; 14/75 route internal `/{record}`/`/{record}/edit` Filament tercakup parsial melalui resource/Livewire tests.
- **HTTP E2E & N2N (isolated local server `127.0.0.1:8088` + `e2e_test.sqlite`):** 54/54 skenario PASS (public, SPMB registration, pending/active student, PDF binary & IDOR protection, Midtrans finish redirect & webhook HMAC-SHA512, 14 resource + 2 custom page Filament superadmin, row-level & RBAC guru, teacher check-in/out).
- **Headless Chrome DOM check:** 5 halaman publik/auth dirender via `chrome.exe --headless=new --dump-dom` (`lang`, `viewport`, `img[alt]` PASS; `/`, `/register`, `/forgot-password` tanpa `<h1>`).
- **Code coverage:** NOT_VERIFIED; `xdebug`/`pcov` tidak terpasang pada PHP CLI.
- **Interactive Chrome DevTools E2E/Responsive:** BLOCKED (`DevToolsActivePort` tidak aktif pada Chrome host).

## 20. Kebutuhan Operasional

### Prasyarat dan commands

PHP `^8.2`, Composer, Node/npm, ekstensi PHP/Laravel yang sesuai, database yang dikonfigurasi dan credential eksternal diperlukan. Script project menyediakan:

```text
composer install
npm install
php artisan serve
npm run dev
npm run build
php artisan test
```

`composer setup` menjalankan migration dengan `--force`; jangan gunakan setup script sebelum database target dipastikan aman. Untuk test audit ini hanya `php artisan test` dengan config in-memory yang dipakai. Database operasional, web server, storage, mail, scheduler, queue, backup, dan deployment target aktual tidak teridentifikasi dari checkout. Tidak ada deployment yang dilakukan.

### Dependency audit & Operational Runbook (M2)

- **Dependency audit:** `composer audit` (0 advisories, turun dari 98 pada 25 package) dan `npm audit` (0 vulnerabilities, turun dari 14: 2 critical, 9 high, 3 moderate). `vite build` (v7.3.8, 63 modules) lulus tanpa warning `caniuse-lite` maupun `baseline-browser-mapping`.
- **Performance baseline (`127.0.0.1:8088`, SQLite E2E):** `/` cold 960.52ms / warm avg 631.88ms; `/dashboard` (student) cold 647.36ms / warm avg 693.72ms (6 queries); `/attendance` 9 queries; `/transcript` 5 queries; `GradeReportService::buildStudentControlReport` 12 queries; `/admin/assessments` warm avg 966.56ms; `/admin/payments` warm avg 1003.78ms.
- **Nonproduction Backup & Restore Drill:** Backup `e2e_test.sqlite` -> restore ke `e2e_restored.sqlite` (23 tabel, 0 `PRAGMA foreign_key_check` error, 100% kecocokan jumlah record, smoke test `GET /` & `GET /dashboard` HTTP 200).
- **Production topology:** Target deployment, database engine production, mail SMTP, queue worker, scheduler, dan backup hosting tetap `NEEDS_INFORMATION` (tidak diakses demi proteksi produksi).

### Revision History

- **1.0 (M1):** Baseline as-built PRD, 261 tests, SEC-001 fixed.
- **3.0 (M3):** Seluruh blocker M2 diselesaikan pada scope lokal/nonproduksi: Playwright `1.65.2` + `@axe-core/playwright@4.14.1` (7/7 PASS, 9-viewport 0 overflow), Xdebug `3.5.3` terisolasi (Lines 67,24%, Branches 73,53%), perbaikan responsive tablet navbar (`lg:` breakpoint), perbaikan WCAG `<h1>`/contrast/`iframe[title]`, verifikasi kontrak Midtrans SHA-512 dengan `hash_equals` + independent test vector, dan 269/269 PHPUnit PASS (4.011 assertions).

## 21. Requirement Traceability Matrix

| Feature ID | Feature | Implementation | Route/UI | Test ID | Current status | Evidence |
|---|---|---|---|---|---|---|
| FR-AUTH-01 | Authentication | `app/Http/Controllers/Auth/*` | `/login`, `/logout`, password/email routes | `tests/Feature/Auth/*`, `ProfileTest` | PASS tests | 261-test regression run |
| FR-SPMB-01/02 | Registration and approval | `RegisteredUserController`, `SpmbRegistrationService`, `CandidateResource` | `/register`, `/admin/candidates` | `SpmbRegistrationTest`, `SpmbDeadlineRegistrationTest`, registration validation | PASS tests | Date boundary, validation, and registration suite |
| FR-ACA-01 | Semester/subject/class | `app/Features/Academic/*`, Filament resources | `/admin/semesters`, `/admin/class-groups` | Academic flow, active semester, student eligibility | PASS tests | SQLite test DB |
| FR-MTG-01 | Meetings/student attendance | `app/Features/Meetings/*` | `/admin/meetings`, `/attendance` | MeetingFlow, Attendance, StudentDashboard | PASS tests | suite output |
| FR-TATT-01 | Teacher attendance | `app/Features/TeacherAttendances/*` | `/teacher-attendances/*`, admin resource | `TeacherAttendanceTest`, service test | PASS tests | suite output |
| FR-GRADE-01 | Assessment/evaluation/grade | `app/Features/Grades/*`, observers | `/admin/assessments`, `/admin/evaluations`, `/admin/grades` | GradePipeline, calculation/service tests | PASS tests | suite output |
| FR-REPORT-01 | Reports/PDF | `GradeReportService`, `AssessmentReportController` | `/admin/raport`, PDF routes | ReportPdf, StudentGradeControlReport | PASS tests | mock PDF and auth tests |
| FR-PAY-01/02 | Checkout/payment status | `PaymentController`, `MidtransService`, `Payment` | `/payment/checkout`, `/payment/success`, `/payment/webhook` | MidtransWebhook, PaymentStatusContract, dashboard payment, semester relation | PASS tests; live gateway NOT_RUN | callback spoof regression reproduced then fixed; 6 assertions |
| FR-RBAC-01 | Role permissions | `RolePermission`, `ChecksResourcePermission`, middleware | `/admin/role-permissions` and protected routes | PermissionAccess, Rbac, RowLevelAuthorization | PASS tests | suite output |
| FR-POST-01 | Public posts | `PostController`, `Post` | `/berita/{slug}`, `/admin/posts` | `PostFlowTest` | PASS tests | suite output |
| FR-SET-01 | Site settings | `SiteSetting`, Filament custom pages | `/admin/site-settings/*` | `SiteSettingTest` | PASS tests | suite output |
| FR-CON-01 | Contact | `ContactController` | POST `/contact/send` | `ContactTest` | PASS tests (mail fake) | suite output |
| FR-STU-01 | Student screens | `StudentController`, `StudentService` | `/dashboard`, `/attendance`, `/transcript` | StudentDashboard, StudentDashboardPayment | PASS tests | suite output |
| UI-01 | Browser runtime, responsive & A11y | Blade/Filament/Vite | All pages & 9 viewports | `tests/e2e/asysyams.spec.js` (Playwright + Axe-core) | PASS | 8/8 Playwright PASS (0 overflow 320–1920px; 0 first-party A11y violations) |

## 22. Limitasi dan Asumsi

- Route count berasal dari Laravel runtime `route:list`; Blade screens yang tidak memiliki named route terpisah dikelompokkan.
- Migrations dan model menjadi dasar data contract; database production/development tidak diakses.
- Browser E2E, visual responsive, accessibility, HTTP external service, code coverage, dan production configuration tidak diverifikasi.
- `APP_ENV` target deployment, database engine, mail gateway, queue worker, storage, scheduler, backup, dan monitoring production belum diketahui.
- Permission efektif guru/student ditentukan oleh seed/runtime `role_permissions`; matrix dinamis tidak diproyeksikan sebagai default.
- Deadline SPMB invalid fail-open merupakan perilaku implementasi, bukan rekomendasi kebijakan.
- Audit package advisory dapat bertambah/berubah mengikuti waktu dan registry.

## 23. Glosarium

| Istilah | Arti dalam aplikasi |
|---|---|
| SPMB | Penerimaan/pendaftaran calon peserta didik; istilah PPDB juga muncul pada navigation label. |
| Guru / ustad | Role `guru`; pengajar dan pengguna panel berpermission. |
| Santri / siswa | Role `student`; pengguna dashboard pembelajaran dan pembayaran. |
| Semester aktif | Semester yang menjadi konteks akademik/tagihan; model menjaga satu semester aktif. |
| Assessment | Penilaian berkala per kelas/santri/jenis/periode. |
| Evaluation | Evaluasi performa dengan nomor evaluasi dan item score. |
| Grade | Rekap nilai per santri, subject dan semester. |
| Rapor | Laporan kontrol belajar/hasil pembelajaran yang dapat disajikan PDF. |
| Permission | String capability yang disimpan per role dalam `role_permissions`. |
| Finish redirect | Pengembalian browser dari Midtrans; status pembayaran harus dikonfirmasi server-side. |

## 24. Panduan AI Agent

1. Mulai dari `.agents/rule/PRD.md`, `SYSTEM_AUDIT_AND_IMPROVEMENT_CHECKLIST.md`, `routes/`, dan `app/Features/`.
2. Jika `.codegraph/` tersedia, gunakan `codegraph_explore` atau `codegraph explore` sebelum mencari source. Gunakan Trail `trail ask --source`, `trail callers`, `trail skeleton`, atau MCP Trail untuk dependency dan span; jangan gunakan `trail build --deep` tanpa persetujuan.
3. Model berdampak tinggi: `User`, `Semester`, `ClassGroup`, `Grade`, `Payment`, `RolePermission`. Lakukan impact analysis sebelum mengubahnya.
4. Pertahankan route, nama tabel, payment status contract, aturan semester aktif, hak akses, dan perhitungan grade kecuali perubahan bisnis disetujui.
5. Regression test dijalankan dengan konfigurasi `phpunit.xml` yang menunjuk SQLite memory. Jangan jalankan migration/seeder terhadap environment yang tidak dibuktikan aman.
6. Untuk perubahan pembayaran, uji webhook signature dan pastikan redirect browser tidak dapat menetapkan status. Test Midtrans nyata tidak boleh dipanggil.
7. Setelah perubahan source signifikan, perbarui CodeGraph/Trail dan PRD; periksa existing user changes sebelum mengedit file.
