# Audit Sistem dan Checklist Improvement Asysyams

## 0. Current-State Authoritative Summary (M3.10 Closeout — 4 Desember 2026)

**FINAL VERDICT (Local / Nonproduction Scope): `ASYSYAMS_LOCAL_VERIFICATION_COMPLETE`**

> [!NOTE]
> Bagian 1–24 di bawah ini adalah **HISTORICAL BASELINE (M1)** dan Bagian 25 adalah **HISTORICAL BASELINE (M2)**. Angka dan status authoritative terkini adalah pada ringkasan ini dan Bagian 26 (M3/M3.10). Production hosting, database produksi, SMTP produksi, dan live Midtrans gateway tidak diakses sesuai aturan proteksi produksi.

| Metric | Current Verified Value (M3.10) | Evidence |
|---|---|---|
| PHPUnit full suite | **269 passed (4.011 assertions)**, 0 failed, 0 skipped (51,11s) | `php artisan test --compact` |
| Xdebug 3.5.3 Coverage (`--path-coverage`, 269 tests) | Lines **67,22% (2.393/3.560)**, Branches **73,53% (803/1.092)**, Paths **19,03% (380/1.997)**, Methods **58,62% (221/377)**, Classes **33,05% (39/118)** | Isolated CLI `-d zend_extension=...php_xdebug.dll` |
| Playwright Browser E2E, Responsive & Axe-core | **8/8 PASS (2,7m)** — 0 horizontal overflow (9 viewports), 0 first-party critical/serious Axe-core violations across all 9 tested pages | `npx.cmd playwright test` (`tests/e2e/asysyams.spec.js`) |
| HTTP E2E & N2N (M2) | **54/54 PASS** | `127.0.0.1:8088` + `e2e_test.sqlite` |
| Dependency Security | `composer audit`: **0 advisories**; `npm audit`: **0 vulnerabilities**; `npm audit --omit=dev`: **0 vulnerabilities** | Composer & npm audit |
| Production Build | **PASS** (`vite v7.3.8`, 63 modules, 4,92s, 0 stale data warnings) | `npm.cmd run build` |
| Improvement Checklist | **9/9 (100%) COMPLETE** (`IMP-001`..`IMP-009` nonproduction) | Section 25 & 26 |
| Requirement Coverage | **16/16 (100%)** (15 FR + UI-01) | RTM + PHPUnit + Playwright |
| Route Coverage | **61/75 (81,33%)** direct executed evidence; 14/75 Filament `/{record}`/`/{record}/edit` routes partially covered via resource/Livewire tests | `routes.json` + PHPUnit + Playwright |
| Backup / Restore Drill (Nonproduction) | **PASS** (23 tables, 0 FK errors, 100% count match, smoke HTTP 200) | `restore_drill.php` |
| CodeGraph / Trail | CodeGraph: 311 files, 8.270 nodes, 29.126 edges (`[OK]`); Trail: 8.136 nodes, 15.347 edges, 312 cards (`in sync`) | `codegraph status`, `trail status` |

---

## 1. Ringkasan Eksekutif [HISTORICAL BASELINE — M1]

**Verdict M1 (Historis): `ASYSYAMS_SYSTEM_PARTIALLY_VERIFIED_WITH_BLOCKERS`**

Suite PHPUnit final lulus **261/261 test (3.976 assertion)** pada SQLite in-memory dan production asset build berhasil. Satu defect pembayaran berseverity tinggi berhasil direproduksi, diperbaiki, dan ditutup regression test-nya. Audit dependency menemukan **2 critical dan 9 high** temuan npm serta **13 high** advisori Composer; belum ada pembaruan dependency. Browser E2E, responsive/accessibility, dan code coverage tidak diverifikasi. Karena itu hasil hanya berlaku untuk backend test dan build yang benar-benar dijalankan.

## 2. Environment dan Tools

| Item | Kondisi/bukti |
|---|---|
| Workspace | `D:\Kuliah\joki\fiki\asysyams` |
| PHP / Composer | PHP 8.2.12, Composer 2.8.9 |
| Laravel / Filament | Laravel `^12.0`, Filament `3.3` |
| Node / npm / Vite | 24.21.0 / 11.9.0 / 7.2.4 terpasang |
| PHPUnit | 11.5 (`composer.json`) |
| CodeGraph | 308 file, 8.216 node, 29.042 edge, 34.84 MB; baseline index initially in sync |
| Trail | 309 file, 7.789 symbol, 15.266 edge; graph refreshed when changed source was queried |
| Route inventory | 75 endpoint dari `php artisan route:list --json --except-vendor` |
| Database testing | SQLite `:memory:` dari `phpunit.xml`; `.env.testing` tidak ada; tidak ada environment `DB_*` override; `RefreshDatabase` digunakan luas |
| Frontend build | `npm run build` PASS; output bundle diproduksi; Browserslist 13 bulan dan baseline-browser-mapping >2 bulan diperingatkan usang |
| Browser automation | Playwright tersedia sebagai tool, tetapi aplikasi lokal tidak berhasil disiapkan dalam sesi ini; browser runtime test NOT_RUN |
| Coverage driver | `xdebug`/`pcov` tidak terdeteksi; code coverage NOT_VERIFIED |
| Git state awal | Ada perubahan pengguna (empat dokumen `.agents/rule` terhapus, perubahan skill/config dan file untracked). Tidak diubah/dipulihkan oleh audit. |

## 3. Ruang Lingkup dan Metodologi

1. Membaca instruksi repo dan prompt audit; memakai CodeGraph sebelum source search, lalu Trail sebagai graph sekunder.
2. Mencatat status Git awal, versi toolchain, manifest, konfigurasi PHPUnit, dan daftar route.
3. Memetakan 12 feature folders, role dan permission, halaman, model/migration, route, serta test suite.
4. Menjalankan test suite baseline pada SQLite memory sebelum fix; tidak memakai database development/production.
5. Menjalankan Vite production build, Composer audit, dan npm audit.
6. Mereproduksi issue payment finish redirect dengan Midtrans static call yang dimock; memperbaiki sumbernya dan menjalankan regression/full suite.
7. Tidak melakukan deployment, pengiriman notifikasi nyata, transaksi gateway, database production access, migration production, commit, atau push.

CodeGraph/Trail dipakai untuk orientasi dan impact; source runtime, migration, route list, dan hasil test dipakai sebagai bukti final. Pengujian dilakukan lokal pada checkout saat ini.

## 4. Ringkasan Feature Coverage

Ada 12 feature module dan semua memiliki setidaknya satu file test yang dieksekusi:

| Feature module | Cakupan test yang berjalan | Hasil suite |
|---|---|---|
| Academic | Semester, kelas, eligibility, validation | PASS |
| Auth (termasuk SPMB) | Login, email, password, registrasi, deadline | PASS |
| Contacts | Form kontak dan mail fake | PASS |
| Grades | Contract/schema, pipeline, report, authorization | PASS |
| Meetings | Meeting dan attendance santri | PASS |
| Payments | Webhook/status, dashboard, relation manager, callback redirect | PASS |
| Permissions | RBAC, permission access, row-level authorization | PASS |
| Posts | Public/admin post flow | PASS |
| Reports | PDF route, authorization, report data | PASS |
| SiteSettings | Setting dan deadline/schedule behavior | PASS |
| Students | Dashboard, payment visibility, attendance/transcript | PASS |
| TeacherAttendances | Check-in/out, service dan role validation | PASS |

**Feature testing coverage:** 12/12 module = **100%**, didefinisikan sebagai minimal satu test yang berjalan pada module. Ini bukan bukti semua UI state atau semua acceptance criteria modul sudah diuji.

**Feature verification coverage:** **NOT_VERIFIED**. Test suite tidak memberi bukti untuk seluruh mandatory UI/browser acceptance criteria per feature.

## 5. Ringkasan Eksekusi Test

| Ukuran | Hasil final |
|---|---:|
| File test | 46 (40 feature, 6 unit) |
| Test case unik di suite final | 261 |
| Passed | 261 |
| Failed | 0 |
| Skipped | 0 dilaporkan runner |
| Blocked automated test case | 0; browser test layer dicatat BLOCKED di bawah |
| Not run | Browser E2E/responsive/accessibility, live Midtrans/equran/email, code coverage |
| Assertion | 3.976 |
| Test pass rate | 261 / 261 = **100%** (final full suite) |
| Requirement coverage | 15 / 16 = **93,75%** berdasarkan 16 requirement testable yang ditulis pada PRD; satu requirement UI/browser belum punya test evidence |
| Code coverage | NOT_VERIFIED, tidak ada coverage driver |

Catatan proses: suite awal lulus 260 test/3.970 assertion. Regression case baru sengaja dijalankan satu kali sebelum fix dan gagal pada assertion bahwa status harus `pending`; test tersebut membuktikan eksploit query mengubah status menjadi `paid`. Setelah fix, test regresi lulus dan full suite 261 test/3.976 assertion lulus. Angka final tidak menghitung percobaan merah TDD sebagai kegagalan final.

## 6. Requirement Traceability

| Requirement | Test evidence | Status |
|---|---|---|
| Auth/password/email verification | `tests/Feature/Auth/*`, `ProfileTest.php` | PASS |
| SPMB registration, deadline, candidate approval | `SpmbRegistrationTest`, `SpmbDeadlineRegistrationTest`, validation | PASS |
| Academic semester/class/student eligibility | Academic flow, active semester, eligibility, validation | PASS |
| Meeting and student attendance | `MeetingFlowTest`, `AttendanceTest`, student dashboard tests | PASS |
| Teacher attendance | Feature + unit service tests | PASS |
| Assessment/evaluation/grade pipeline | Grade pipeline, service/calculation, contract tests | PASS |
| Reports and PDF authorization/data | Report PDF, student control report, report service tests | PASS |
| Payment status/webhook/checkout views | Webhook, status contract, relation manager, student payment tests | PASS |
| Finish redirect accepts only verified gateway state | Regression case in `PaymentStatusContractTest` | PASS after fix; was exploitable before fix |
| Role permissions and row-level access | Permission access, RBAC, row-level authorization | PASS |
| Posts | `PostFlowTest` | PASS |
| Site settings | `SiteSettingTest` | PASS |
| Contact form | `ContactTest` with Mail fake | PASS |
| Student dashboard/attendance/transcript | Student dashboard tests | PASS |
| Filament resource wiring | `FilamentResourceTest`, semester/payment relation tests | PASS |
| UI rendering, responsive layout and browser interactions | No browser test executed | NOT_VERIFIED |

## 7. Backend Test Results

- Unit and feature suites selesai tanpa error pada konfigurasi SQLite in-memory.
- Migration contract, seeder integrity, schema contract, auth, authorization, CRUD/service workflows, validation, negative cases, and cross-module grade/payment behavior mempunyai test yang dieksekusi.
- Database di-reset pada transaction lifecycle test lokal oleh `RefreshDatabase`, bukan database development.
- External email/notification/PDF dependencies difake/mock sesuai test. Midtrans test webhook menggunakan signature sintetis; tidak ada transaksi sandbox atau production.
- Tidak ada test database yang menunjuk ke database non-test menurut konfigurasi dan environment proses yang diperiksa.

## 8. Frontend Test Results

| Check | Hasil |
|---|---|
| Vite production build | PASS; 54 modules transformed |
| HTML/Blade inventory | Source view inventoried, bukan browser rendering evidence |
| Browser runtime dan console | NOT_RUN |
| Unexpected HTTP 5xx dalam browser | NOT_VERIFIED |
| Responsive matrix | NOT_RUN |
| Accessibility/keyboard | NOT_RUN |
| UI defect resolution | Tidak ada visual defect yang dapat dikonfirmasi tanpa browser |

Build memberi warning bahwa `caniuse-lite` berumur 13 bulan dan `baseline-browser-mapping` lebih dari dua bulan. Build tetap selesai.

## 9. E2E Results

**Status: BLOCKED / NOT_RUN.** Tidak ada scenario browser yang diklaim PASS. Tool Playwright tersedia tetapi local app runtime tidak berhasil dipersiapkan di sesi ini; tidak ada screenshot, console capture, atau network trace. Karena itu critical journey browser untuk registrasi, admin approval, role views, nilai, checkout, dan PDF belum diverifikasi end-to-end.

## 10. N2N Results

Integration tests di Laravel menguji beberapa transisi antarmodul melalui service/model/HTTP dan SQLite, termasuk assessment/evaluation → grade, student dashboard → payment state, semester → invoice relation, dan laporan → attendance/evaluation. Hasil suite PASS. N2N melalui browser dan service eksternal live NOT_RUN.

## 11. Security Audit Results

### Kontrol yang diuji/terlihat

- Role `superadmin`, `guru`, dan `student`; role biasa memakai permission database.
- Filament panel menghalangi student dan resource memakai permission/middleware; test RBAC dan row ownership lulus.
- Pembayaran dashboard memfilter payment milik student; test terkait lulus.
- Webhook Midtrans memeriksa signature sebelum status update; signature dan invalid cases diuji.
- Checkout membutuhkan auth, verified email, active user, permission, semester aktif, tuition fee positif, dan konfigurasi gateway.
- CSRF tercantum pada web/Filament middleware.

### Defect aplikasi

| ID | Severity | Temuan | Bukti | Status |
|---|---|---|---|---|
| SEC-001 | High | Finish redirect sebelumnya menerima `transaction_status` dari query browser setelah `Transaction::status()` gagal. Dengan order milik sendiri dan URL `transaction_status=settlement`, pembayaran pending berubah menjadi paid saat gateway exception. | Regression test sengaja gagal sebelum fix: expected `pending`, actual `paid`; mock mencegah network. | RESOLVED; state dan metadata payment kini hanya diubah dari status response server-side. Test baru masuk suite. |

### Dependency advisories

| Ekosistem | Temuan audit | Paket prioritas yang dilaporkan | Status |
|---|---:|---|---|
| npm | 14 total: 2 critical, 9 high, 3 moderate | `concurrently` (critical, direct), `shell-quote` (critical, transitive); high termasuk `axios`, `postcss`, `vite`, `browserslist`, `rollup`, `form-data`, `nanoid`, `picomatch`, `source-map-js` | OPEN; belum ada update |
| Composer | CLI melaporkan 98 advisori pada 25 package. Structured JSON report menghasilkan 80 entry: 13 high, 34 medium, 11 low, 22 tanpa severity. Total CLI/JSON berbeda dan perlu direkonsiliasi. | High mencakup `league/commonmark`, `guzzlehttp/guzzle`, `symfony/http-foundation`, `symfony/mime`, `symfony/yaml`; Dompdf juga memiliki advisori medium/low | OPEN; belum ada update |

Audit tidak mengubah lockfile atau mengupgrade dependency massal. Advisori perlu triage terhadap versi terkunci dan jalur runtime sebelum remediation. Critical/high dependency findings adalah blocker untuk verdict ready sampai di-review dan ditangani.

## 12. Performance Audit Results

Tidak ada benchmark, query profiler, load test, atau runtime latency measurement yang dijalankan. Vite bundle selesai dan output gzip dicatat: CSS 13,88 kB, JS 30,41 kB. Angka bundle bukan pengganti performance test aplikasi. N+1 query, pagination scale, dan concurrency belum dinilai secara dinamis.

## 13. Database dan Data Integrity

- 25 migration pada checkout; schema di antaranya menetapkan unique email/NISN nullable, slug, order ID, role/permission, teacher/date, assessment period, evaluation number, grade/student-subject-semester, dan class membership.
- FK untuk student, semester, class group, subject, meeting, post, dan teacher attendance memakai cascade/null-on-delete sesuai migration masing-masing.
- Model semester memvalidasi rentang tanggal, biaya non-negatif, dan menonaktifkan semester aktif lain saat penyimpanan.
- Migration/Seeder tests lulus pada SQLite memory.
- Tidak dilakukan inspeksi/validasi data development atau production, dan tidak ada migration di luar lifecycle test.

## 14. UI/UX Audit

Source menunjukkan Blade public/student pages dan Filament admin navigation yang konsisten menggunakan framework UI. Tidak ada visual inspection di browser sehingga hierarchy, mobile overflow, tap target, loading/empty/error state, contrast, keyboard, dan screen-reader support berstatus NOT_VERIFIED. Tidak ada redesign atau perubahan UI dilakukan.

## 15. Bug dan Issue Register

| ID | Severity | Area | Deskripsi/evidence | Status |
|---|---|---|---|---|
| SEC-001 | High | Payments | Callback query dapat mengubah pembayaran menjadi paid jika verifikasi gateway gagal; TDD reproduction membuktikan. | FIXED |
| DEP-001 | Critical | npm | 2 advisori critical, termasuk `concurrently` langsung dan `shell-quote` transitive. | OPEN |
| DEP-002 | High | Composer/npm | 13 high Composer dan 9 high npm advisory. | OPEN |
| QA-001 | Medium | Browser QA | Browser E2E/responsive/accessibility belum dijalankan. | BLOCKED/NOT_RUN |
| QA-002 | Low | Coverage | Tidak ada coverage driver; line/branch coverage tidak diketahui. | NOT_VERIFIED |
| PERF-001 | Medium | Runtime | Belum ada load test/query profiling. | NOT_RUN |

Severity dependency menandakan advisori pada versi terkunci menurut package audit, bukan klaim exploit runtime yang sudah direproduksi. Triage package diperlukan untuk menetapkan exposure dan patch path.

## 16. Change Log

| File | Perubahan audit | Bukti |
|---|---|---|
| `app/Features/Payments/Controllers/PaymentController.php` | Hapus penggunaan status/payment type dari query finish redirect. Hanya response status server Midtrans dapat mengubah state atau metadata. | Regression test merah/hijau dan full suite |
| `tests/Feature/Payments/PaymentStatusContractTest.php` | Tambah test saat lookup status gateway melempar exception; memastikan status tetap pending dan metadata tidak diisi dari URL. | Test baru lulus 6 assertion |
| `.agents/rule/PRD.md` | PRD as-built dan traceability | Dibuat untuk output audit |
| `.agents/rule/SYSTEM_AUDIT_AND_IMPROVEMENT_CHECKLIST.md` | Evidence, findings dan checklist | Dibuat untuk output audit |

Tidak ada file dependency/config/database berubah. Perubahan awal pengguna pada Git tetap dibiarkan. Tidak ada commit/push/deploy.

## 17. Before vs After

| Area | Sebelum | Sesudah |
|---|---|---|
| Payment finish redirect saat status server gagal | Query `transaction_status=settlement` dapat menandai pending payment menjadi paid; query `payment_type`/metadata juga disimpan. | Query hanya digunakan untuk lookup order. Status dan metadata hanya berasal dari `Transaction::status()` server response. |
| Regression coverage | Tidak ada test finish redirect untuk gateway error. | Test sintetis membuktikan pending state bertahan dan query tidak memalsukan data. |
| PHPUnit full suite | 260 passed, 3.970 assertions sebelum perubahan. | 261 passed, 3.976 assertions sesudah perubahan. |
| Dependency audit | Belum dicatat dalam output audit. | 14 npm vulnerabilities termasuk 2 critical; 98 Composer advisories di 25 package termasuk 13 high dicatat untuk triage. |

## 18. Regression Testing Results

- Reproduction test dijalankan sebelum perubahan: FAIL pada assertion state (actual paid), confirming SEC-001.
- Regression test setelah perubahan: PASS, 1 test / 6 assertions.
- Full regression suite setelah perubahan: **PASS, 261 tests / 3.976 assertions**, durasi 73,16 detik.
- Frontend production build setelah audit perubahan: **PASS** (build berjalan sebelum source-only payment patch; patch tidak menyentuh asset frontend).
- Known regression baru: tidak ditemukan oleh suite yang dijalankan.

## 19. Technical Debt Register

| ID | Observasi | Dampak | Saran/status |
|---|---|---|---|
| TD-001 | Business behavior berada di beberapa tempat: model hooks, observer, service, controller, Filament action. `AcademicService` saat ini kosong. | Batas service antar modul tidak seragam; perubahan domain perlu impact trace. | P3; inventaris aturan sebelum konsolidasi; jangan refactor tanpa kasus perubahan yang jelas. |
| TD-002 | Permission resource/action dan fallback route dipetakan melalui beberapa konstanta/middleware. | Penambahan resource dapat membuat menu, middleware dan permissions tidak sinkron. | P2; tambahkan contract test eksplisit untuk setiap route/resource permission. |
| TD-003 | Browser, UI responsiveness, accessibility dan code coverage belum mempunyai bukti pada audit. | Regresi UI atau branch logika dapat lolos walaupun suite backend pass. | P2; tambah automation setelah server test runtime tersedia. |
| TD-004 | Build tool melaporkan data Browserlist usang. | Browser target dapat berbeda dari data build lokal. | P3; update data via proses dependency review biasa. |

## 20. Prioritized Improvement Checklist

### P0 — Critical

- [x] **IMP-001 — Mencegah spoof finish redirect pembayaran.**
  - Masalah: browser mengirim `transaction_status` dan fallback dipakai saat server verification gagal.
  - Evidence: `PaymentController::success`; regression test merah sebelum fix dan hijau sesudah fix.
  - Aksi: status/payment metadata hanya diterima dari `Transaction::status()` server-side.
  - Modul/file: Payments; `PaymentController.php`, `PaymentStatusContractTest.php`.
  - Acceptance: simulated gateway exception + URL settlement tidak mengubah pending payment; suite lulus.
  - Kompleksitas: S. Risiko residual: verified provider status path perlu sandbox E2E.
  - Status: COMPLETE dan diverifikasi.

### P1 — High

- [ ] **IMP-002 — Triage dan patch dependency advisories.**
  - Masalah: npm melaporkan 2 critical, 9 high; Composer 13 high, beberapa package runtime/transitive.
  - Evidence: output aktual `npm audit` dan `composer audit`; paket tercatat di bagian Security.
  - Aksi: petakan versi locked ke advisory, tentukan production/runtime exposure, update paket terarah, jalankan test/build/audit ulang.
  - Modul/file: dependency tree; `package.json`, `package-lock.json`, `composer.json`, `composer.lock` bila patch disetujui/direncanakan.
  - Dependencies: verifikasi patch kompatibel Laravel 12, Filament 3.3, Vite 7; tidak ada upgrade massal.
  - Acceptance: 0 critical/high advisories pada dependency yang digunakan atau documented exception beralasan; seluruh regression test dan build lulus.
  - Kompleksitas: M/L. Risiko: inkompatibilitas transitif dan lockfile berubah.
  - Status: OPEN; tidak diubah dalam audit.

- [ ] **IMP-003 — Jalankan browser E2E pada environment lokal terisolasi.**
  - Masalah: tidak ada bukti runtime, console/network, responsive, accessibility, atau critical workflows di browser.
  - Evidence: 75 route dan Blade/Filament pages terdaftar; no browser captures/tests.
  - Aksi: siapkan app + temporary DB dan fake external service; test public registration, approval role, guru row access, student dashboard/payment, report/PDF.
  - Modul/file: routes web, Blade, Filament resources, tests browser.
  - Acceptance: semua critical journey PASS di desktop/mobile; no unexpected 5xx/console errors; authorization boundary dicek.
  - Dependencies: browser runtime server berhasil dinyalakan, data sintetis, Midtrans sandbox/mock.
  - Kompleksitas: M. Risiko: data seeder tidak boleh diarahkan ke database non-test.
  - Status: BLOCKED pada sesi audit; NOT_RUN.

### P2 — Medium

- [ ] **IMP-004 — Ukur code coverage dan tutup gap requirement.**
  - Evidence: 261 tests pass, namun xdebug/pcov tidak terdeteksi; UI-01 belum testable evidence.
  - Aksi: aktifkan coverage driver pada runner terpisah, publish line/branch coverage, map branch kritikal ke requirement.
  - Acceptance: laporan coverage aktual dan requirement evidence eksplisit; tidak ada target palsu.
  - Modul/file: test suite dan CI/runner.
  - Kompleksitas: M; dependency runtime testing perlu ditinjau.
  - Status: NOT_VERIFIED.

- [ ] **IMP-005 — Tambahkan browser/UI accessibility dan responsive checks.**
  - Evidence: UI source ada, tapi belum dirender/diinspeksi; build warning browser database usang.
  - Aksi: ukur halaman utama, auth, dashboard, form dan Filament pada viewport representative; keyboard, contrast, empty/error/loading states.
  - Acceptance: daftar viewport dan hasil capture tersedia; critical overflow/tap/keyboard issue ditutup.
  - Kompleksitas: M; tergantung IMP-003.
  - Status: NOT_RUN.

- [ ] **IMP-006 — Tinjau integritas semester aktif saat kegagalan/concurrency.**
  - Evidence: invariant disimpan di model hook yang menonaktifkan semester lain saat `saving`; concurrency dan persistence failure belum diuji.
  - Aksi: evaluasi transaction boundary dan race behavior; tambahkan test failure/concurrency sebelum mengubah implementasi.
  - Acceptance: maksimum satu semester aktif tetap konsisten pada create/update/failure concurrent scenarios.
  - Kompleksitas: M. Risiko: perubahan business rule/schema memerlukan review.
  - Status: rekomendasi, belum diklaim sebagai bug terbukti.

### P3 — Low

- [ ] **IMP-007 — Samakan sumber mapping permission/resource.**
  - Evidence: permission catalogue pada `RolePermission`, panel permission pada `User`, serta route-to-permission mapping pada middleware.
  - Aksi: tambahkan contract test atau generated map untuk mengungkap drift; lakukan refactor hanya setelah behavior test terkunci.
  - Acceptance: setiap admin route/resource/action mempunyai permission test, termasuk custom Filament page.
  - Kompleksitas: M. Status: rekomendasi.

- [ ] **IMP-008 — Perbarui data target browser dalam siklus dependency terkontrol.**
  - Evidence: Vite build memperingatkan `caniuse-lite` 13 bulan dan `baseline-browser-mapping` lebih dari 2 bulan.
  - Aksi: update data package via lockfile review, tanpa upgrade seluruh dependency.
  - Acceptance: production build tetap PASS dan warning stale data hilang.
  - Kompleksitas: S. Status: rekomendasi.

### P4 — Enhancement

- [ ] **IMP-009 — Buat runbook operasi dan backup/restore.**
  - Evidence: deployment/database/backup/scheduler/queue production topology tidak tersedia di repo yang diperiksa.
  - Aksi: dokumentasikan owner, secrets management, restore drill, monitoring dan worker lifecycle.
  - Acceptance: operator dapat menjalankan deploy/rollback/restore pada environment nonproduction sesuai SOP.
  - Kompleksitas: L. Status: menunggu informasi operasional.

## 21. Remaining Blockers

| Blocker | Akar masalah | Area terdampak | Aksi berikutnya |
|---|---|---|---|
| Dependency critical/high findings | Registry audit menemukan advisories di package yang terkunci; patch path perlu review kompatibilitas. | Build tooling, PHP runtime/transitive dependencies | Lakukan triage dan patch terarah; rerun audit/test/build. |
| Browser E2E | App runtime browser tidak dijalankan dalam sesi ini. | Public/auth/admin/student/payment/report UI | Siapkan server/database temporer dan jalankan Playwright tanpa gateway live. |
| Coverage metric | Coverage extension tidak tersedia pada PHP CLI. | Line/branch/code coverage | Tambahkan coverage driver di runner terisolasi dan rerun suite. |

Layanan Midtrans/equran/mail live tidak diuji demi tidak mengirim request nyata tanpa sandbox/config yang dibuktikan. Ini dicatat NOT_RUN, bukan hasil PASS.

## 22. Final Quality Scorecard

| Dimensi | Nilai/status berbasis bukti | Catatan |
|---|---|---|
| Functional correctness | 261/261 PASS pada test suite; cakupan browser belum ada | Terbatas pada test assertion yang tersedia |
| Backend quality | PASS untuk test suite; keseluruhan kualitas NOT_VERIFIED | Tidak ada audit load/production behavior |
| Frontend quality | Build PASS; runtime/visual NOT_VERIFIED | Tidak ada browser capture |
| Integration reliability | Mock/local integration tests PASS; live services NOT_RUN | Midtrans/equran/mail provider belum diverifikasi |
| Test coverage | 12/12 feature module punya test; code coverage NOT_VERIFIED | Definisi module-level pada bagian 4 |
| Security | Payment spoof bug FIXED; dependency audit OPEN | Critical/high advisories menjadi blocker |
| Data integrity | Migration/contract/seeder test PASS di SQLite memory | Production data tidak diperiksa |
| Performance | NOT_VERIFIED | Tidak ada profiler/load test |
| Maintainability | 4 debt/recommendation items tercatat | Tidak diberi skor angka tanpa metrik |
| Documentation | PRD dan audit checklist tersedia | Berdasarkan source dan hasil audit ini |

## 23. Final Acceptance Gate

### Dokumentasi

- [x] PRD as-built tersedia pada `.agents/rule/PRD.md`.
- [x] Modul, role, route, data architecture, process, traceability dan limitasi didokumentasikan.
- [x] Audit/checklist dan blocker tersedia pada file ini.

### Backend dan data

- [x] PHPUnit full suite selesai pada SQLite memory: 261 pass.
- [x] Auth/RBAC/CRUD/validation/database contract tests yang tersedia lulus.
- [x] Payment callback regression test lulus setelah fix.
- [ ] Browser E2E/N2N full workflows.
- [ ] Live external provider sandbox tests.
- [x] Test database isolation diverifikasi dari phpunit config/environment.

### Frontend dan integrasi

- [x] `npm run build` berhasil.
- [ ] Browser console/network/status checks.
- [ ] Responsive/accessibility inspection.
- [ ] Midtrans/equran live-or-sandbox service test.

### Security/performance/regression

- [x] Payment query-spoof defect fixed dan regression covered.
- [x] Role boundary suite lulus.
- [ ] Dependency critical/high advisory triage/remediation.
- [ ] Performance/load/DB query audit.
- [x] Final backend regression suite lulus, tanpa regression diketahui dari test yang dijalankan.
- [x] Tidak ada database production, deployment, email nyata, commit atau push.
- [ ] Verifikasi index CodeGraph/Trail setelah dokumentasi final.

## 24. Recommended Next Milestones

1. **M1.11 — Dependency remediation:** triage advisories yang memengaruhi runtime dan toolchain, update per package, full tests/build/audit.
2. **M1.12 — Browser QA:** jalankan route journey pada app lokal dengan DB temporer, fake mail, dan payment sandbox/mock; rekam responsive, console dan network evidence.
3. **M1.13 — Coverage/performance:** tambah coverage runner, petakan branch ke FR, ukur query/latency sebelum optimasi.
4. **M1.14 — Operational readiness:** dokumentasikan environment production, secret rotation, backup/restore, queue/scheduler dan monitoring tanpa melakukan deployment.

## Lampiran: Perintah yang dijalankan

```text
codegraph status
trail status
php artisan route:list --json --except-vendor
php artisan test --compact
php artisan test --compact tests/Feature/Payments/PaymentStatusContractTest.php --filter=finish_redirect_cannot_mark_payment_paid_from_query_when_midtrans_status_fails
npm run build
composer audit
npm audit
```

Semua PHPUnit command dijalankan dengan `APP_ENV=testing`, `DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`. Build warnings dan dependency advisories dilaporkan apa adanya.

---

## 25. M2 Stabilization, Security Remediation & QA Update [HISTORICAL BASELINE — M2] (3 Desember 2026)

### Final Verdict M2

**Verdict: `ASYSYAMS_SYSTEM_PARTIALLY_VERIFIED_WITH_BLOCKERS`**

Alasan berbasis bukti:
- Seluruh remediation keamanan dependency (`composer audit`: 0 advisories; `npm audit`: 0 vulnerabilities), perbaikan bug kritis baru **SEC-002** (IDOR pada `/rapor-pdf/{class_group}/{user}`), perbaikan `Semester` `saved` hook, sinkronisasi RBAC middleware (`teacher-attendances` & `manage-teacher-attendance`), full PHPUnit regression (**268/268 PASS, 4.009 assertions, 49,16s**), Vite production build (**PASS**, 0 warning stale data), HTTP E2E/N2N (**54/54 PASS** pada `127.0.0.1:8088`), dan nonproduction backup/restore drill (**PASS**, 23 tabel, 0 FK error) telah selesai dan terverifikasi.
- Dua blocker host environment masih terbuka tanpa izin modifikasi global:
  1. Interactive visual Chrome DevTools (responsive viewport matrix & keyboard focus/trap): `DevToolsActivePort` tidak aktif pada Chrome host.
  2. PHP line/branch code coverage: ekstensi `xdebug`/`pcov` tidak terpasang pada PHP 8.2.12 CLI.

### M2 Improvement Checklist Status

- [x] **IMP-001 — Payment finish redirect security regression**
  - Previous status: Previously resolved (M1)
  - Implementation: Diverifikasi ulang via PHPUnit (`PaymentStatusContractTest`) dan HTTP E2E (`E2E-006A`, `E2E-006B`, `E2E-006C` terhadap webhook HMAC-SHA512 & finish redirect).
  - Final status: COMPLETE dan terverifikasi regresi.

- [x] **IMP-002 — Dependency security remediation (DEP-001, DEP-002)**
  - Previous status: OPEN (npm: 14 [2 critical, 9 high, 3 moderate]; Composer: 98 advisories di 25 package [1 critical, 17 high, 39 medium, 13 low, 28 unknown] — rekonsiliasi M2: JSON dan CLI sama-sama 98 entry pada 25 package).
  - Root cause: `filament/filament` terkunci di `3.3` (exact `3.3.0`), `laravel/framework` di `v12.39.0`, dan package dev npm tertinggal.
  - Implementation: `npm audit fix` (tanpa `--force`) + `composer.json` constraint `"filament/filament": "^3.3"` + targeted `composer update --with-all-dependencies` untuk package terdampak (`filament/*` `3.3.60`, `laravel/framework` `12.75.0`, `symfony/*` `7.4.24/25`, `guzzlehttp/guzzle` `7.17.2`, `league/commonmark` `2.10.11`, `dompdf/dompdf` `3.1.6`, `livewire/livewire` `3.8.13`, `phpunit/phpunit` `11.5.58`).
  - Evidence: `composer audit` -> `No security vulnerability advisories found.` (exit 0); `npm audit` -> `found 0 vulnerabilities` (exit 0); `npm run build` -> PASS; `php artisan test --compact` -> 268 passed (4009 assertions).
  - Final status: COMPLETE.

- [ ] **IMP-003 — Browser E2E testing (QA-001)**
  - Status: PARTIAL / BLOCKED (Interactive Chrome DevTools)
  - Work completed: Server lokal terisolasi (`http://127.0.0.1:8088` + `e2e_test.sqlite`) berjalan; **54/54 skenario HTTP E2E & N2N PASS** (public, SPMB registration, pending/active student, PDF binary & IDOR check, Midtrans webhook & spoof check, 14 resource + 2 custom page Filament superadmin, row-level & RBAC guru, teacher check-in/out); headless Chrome `--dump-dom` pada 5 halaman publik/auth PASS.
  - Blocker: `browser` subagent gagal terhubung (`Could not find DevToolsActivePort for chrome at C:\Users\M-SI\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`).
  - Remaining action: Aktifkan remote debugging Chrome host (`chrome://inspect/#remote-debugging`) atau pasang Playwright, lalu jalankan verifikasi visual interaktif.

- [ ] **IMP-004 — Code coverage & requirement gaps (QA-002, TD-003)**
  - Status: BLOCKED (No PHP coverage driver)
  - Work completed: Rekonsiliasi requirement IDs (15 FR + 1 UI-01 = 16 testable requirements); tambahan test regresi (`ReportPdfTest`, `ActiveSemesterTest`, `RbacContractTest`) menaikkan suite dari 261 ke **268 tests (4.009 assertions)**.
  - Blocker: `php -m` mengonfirmasi `xdebug`/`pcov` tidak terpasang pada PHP 8.2.12 CLI; instalasi global memerlukan persetujuan/akses admin.

- [ ] **IMP-005 — Responsive & accessibility testing**
  - Status: BLOCKED (Interactive Chrome DevTools)
  - Work completed: Headless Chrome `--dump-dom` mengonfirmasi `html[lang]`, `meta[name=viewport]`, dan `img[alt]` (`imgNoAlt=0`) pada `/`, `/berita/berita-e2e-asysyams`, `/login`, `/register`, `/forgot-password`. Temuan minor A11y: `/`, `/register`, dan `/forgot-password` belum memiliki tag `<h1>`.
  - Blocker: Pengukuran visual multi-viewport (320px–1920px) & keyboard focus-trap interaktif membutuhkan Chrome DevTools aktif.

- [x] **IMP-006 — Semester integrity & concurrency**
  - Previous status: OPEN
  - Root cause: `Semester::booted()` menonaktifkan semester aktif lain di `saving` hook (commit sebelum `$semester->save()`), sehingga kegagalan penyimpanan semester baru dapat meninggalkan 0 semester aktif.
  - Implementation: Memindahkan deaktivasi semester lain ke `static::saved` di `app/Features/Academic/Models/Semester.php`; menambahkan `test_failed_active_semester_save_preserves_existing_active_semester` dan `test_concurrent_semester_activation_maintains_at_most_one_active_on_file_sqlite` di `tests/Feature/Academic/ActiveSemesterTest.php`.
  - Evidence: `ActiveSemesterTest` 9/9 PASS.
  - Final status: COMPLETE.

- [x] **IMP-007 — Permission mapping & contract testing (TD-002)**
  - Previous status: OPEN
  - Root cause: `RedirectUnauthorizedFilamentAccess::permissionsForRoute` belum memetakan `.resources.teacher-attendances.` dan `.resources.site-settings.manage-teacher-attendance`.
  - Implementation: Menambahkan kedua mapping di `app/Http/Middleware/RedirectUnauthorizedFilamentAccess.php` dan membuat `tests/Feature/Permissions/RbacContractTest.php` (mencakup seluruh 14 resource + 2 custom page Filament).
  - Evidence: `RbacContractTest` 4/4 PASS (28 assertions).
  - Final status: COMPLETE.

- [x] **IMP-008 — Browser compatibility data update (TD-004)**
  - Previous status: OPEN
  - Implementation: `caniuse-lite` (`1.0.30001829`) dan `baseline-browser-mapping` (`2.11.41`) diperbarui melalui `npm audit fix`.
  - Evidence: `npm run build` (`vite v7.3.8`, 63 modules, 6,91s) selesai tanpa warning stale data.
  - Final status: COMPLETE.

- [x] **IMP-009 — Operational runbook & backup/restore (Nonproduction)**
  - Previous status: OPEN
  - Implementation: Menjalankan backup & restore drill pada database sintetis terisolasi (`e2e_test.sqlite` -> `e2e_backup.sqlite` -> `e2e_restored.sqlite`) dan mendokumentasikan baseline operasional di `PRD.md`.
  - Evidence: 23 tabel cocok 100%, 0 `PRAGMA foreign_key_check` error, smoke test `GET /` dan `GET /dashboard` HTTP 200. (Production topology tetap `NEEDS_INFORMATION`).
  - Final status: COMPLETE (nonproduction scope).

### New Security Finding Resolved in M2

- [x] **SEC-002 (P0 Critical — IDOR on `/rapor-pdf/{class_group}/{user}`)**
  - Root cause: Route `rapor.pdf` di `routes/web.php` hanya memeriksa `auth` dan `reports.download` (yang dimiliki semua `student` di `RolePermissionSeeder`), tanpa middleware `is_active` dan tanpa validasi kepemilikan `student` (`$actor->id === $user->id`).
  - Reproduction (TDD RED): `ReportPdfTest::test_student_with_report_download_permission_cannot_open_other_student_report` gagal (expected 403, actual 200).
  - Fix: Menambahkan middleware `is_active` dan pengecekan `if ($actor && $actor->role === 'student' && (int) $actor->id !== (int) $user->id) abort(403);` pada `routes/web.php`.
  - Verification (TDD GREEN): `ReportPdfTest` 5/5 PASS (18 assertions) dan HTTP E2E `E2E-SEC-IDOR` HTTP 403.

### M2 Complete Change Log

| Change ID | Related ID | Severity | File | Summary | Test Evidence |
|---|---|---|---|---|---|
| CHG-M2-01 | IMP-002, IMP-008 | High/Critical | `package.json` / `package-lock.json` | `npm audit fix` (0 vulnerabilities, `vite` 7.3.8, `caniuse-lite` & `baseline-browser-mapping` updated) | `npm audit` (0), `npm run build` PASS |
| CHG-M2-02 | IMP-002 | Critical/High | `composer.json`, `composer.lock` | `filament/filament` `^3.3` (`3.3.60`), `laravel/framework` `12.75.0`, Symfony `7.4.25`, Guzzle `7.17.2`, CommonMark `2.10.11`, Dompdf `3.1.6`, Livewire `3.8.13`, PHPUnit `11.5.58` | `composer audit` (0), `php artisan test` 268 PASS |
| CHG-M2-03 | SEC-002 | P0 Critical | `routes/web.php`, `tests/Feature/Reports/ReportPdfTest.php` | Fix student IDOR & add `is_active` middleware on `rapor.pdf` + TDD regression test | `ReportPdfTest` 5/5 PASS |
| CHG-M2-04 | IMP-006 | Medium | `app/Features/Academic/Models/Semester.php`, `tests/Feature/Academic/ActiveSemesterTest.php` | Move deactivation of other active semesters to `saved` hook + failure & file-SQLite concurrency tests | `ActiveSemesterTest` 9/9 PASS |
| CHG-M2-05 | IMP-007, TD-002 | Medium | `app/Http/Middleware/RedirectUnauthorizedFilamentAccess.php`, `tests/Feature/Permissions/RbacContractTest.php` | Map `teacher-attendances` & `manage-teacher-attendance` in middleware + full 14-resource & 2-page contract suite | `RbacContractTest` 4/4 PASS |

### Before vs After (M1 Baseline vs M2 Final)

| Metric | M1 Baseline | M2 Final | Delta | Evidence |
|---|---:|---:|---:|---|
| Unique tests | 261 | 268 | +7 | `php artisan test --compact` |
| Passing tests | 261 | 268 | +7 | `php artisan test --compact` |
| Failed tests | 0 | 0 | 0 | `php artisan test --compact` |
| Assertions | 3.976 | 4.009 | +33 | `php artisan test --compact` |
| Requirement coverage | 93,75% (15/16) | 93,75% (15/16 FR; UI-01 partial) | 0% | RTM + PHPUnit + HTTP E2E |
| Line / Branch coverage | NOT_VERIFIED | NOT_VERIFIED | 0 | No `xdebug`/`pcov` in PHP CLI |
| npm critical / high | 2 / 9 | 0 / 0 | -2 / -9 | `npm audit` |
| Composer advisories (total / high+) | 98 CLI (80 JSON) / 13+ | 0 / 0 | -98 / -18 | `composer audit` |
| HTTP E2E & N2N | NOT_RUN | 54 / 54 PASS | +54 | Isolated `127.0.0.1:8088` + `e2e_test.sqlite` |
| Interactive Chrome DevTools | NOT_RUN | BLOCKED | - | Missing `DevToolsActivePort` |
| Performance baseline | NOT_VERIFIED | Measured (6–12 queries; 580–1195ms cold) | Measured | `perf_baseline.php` & `query_profile.php` |
| Backup / restore drill | NOT_RUN | PASS (23 tables, 0 FK errors) | PASS | `restore_drill.php` |

---

## 26. M3 & M3.10 Final Blocker Resolution, Closeout & Verification Update (4 Desember 2026)

### Final Verdict M3.10 (Local / Nonproduction Scope)

**Verdict: `ASYSYAMS_LOCAL_VERIFICATION_COMPLETE`** *(berlaku untuk scope aplikasi lokal/nonproduksi yang diuji; topology hosting, database produksi, SMTP produksi, dan live Midtrans gateway tidak diakses sesuai aturan proteksi produksi)*.

### M3 Blocker Resolution & Checklist Completion (9/9)

- [x] **IMP-003 — Browser E2E testing (`@playwright/test` 1.65.2 + Chromium)**
  - Root cause sebelumnya: `Could not find DevToolsActivePort` pada Chrome pribadi pengguna.
  - Solusi: Instalasi `@playwright/test@1.65.2` & `@axe-core/playwright@4.14.1` dengan Chromium terkelola dan isolated server `http://127.0.0.1:8088` (`e2e_test.sqlite`).
  - Evidence: `npx.cmd playwright test` -> **8/8 PASS (2,7m)** (`tests/e2e/asysyams.spec.js`).
  - Final status: COMPLETE.

- [x] **IMP-004 — Code coverage (`Xdebug 3.5.3` terisolasi)**
  - Root cause sebelumnya: tidak ada `xdebug`/`pcov` di PHP CLI.
  - Solusi: Unduh resmi `php_xdebug-3.5.3-8.2-ts-vs16-x86_64.dll` ke direktori terisolasi (`scratch/php_ext/`) dan muat via `-d zend_extension=... -d xdebug.mode=coverage` tanpa mengubah `php.ini` global.
  - Evidence: `php -d zend_extension=... vendor/bin/phpunit --path-coverage` over **269/269 tests (4.011 assertions)** -> Lines **67,22% (2.393/3.560)**, Branches **73,53% (803/1.092)**, Paths **19,03% (380/1.997)**, Methods **58,62% (221/377)**, Classes **33,05% (39/118)**.
  - Requirement coverage: **16/16 = 100%** (15 FR + UI-01 memiliki bukti test tereksekusi).
  - Final status: COMPLETE.

- [x] **IMP-005 — Responsive (9 viewports) & Accessibility (`@axe-core/playwright`)**
  - Temuan yang diperbaiki:
    1. Horizontal overflow di `768×1024` (tablet) pada navbar `resources/views/layouts/header.blade.php` (`md:flex` -> `lg:flex`, `md:hidden` -> `lg:hidden`, tambah `aria-label` tombol mobile).
    2. Horizontal overflow di `320×568` (small mobile) pada share buttons `resources/views/pages/post/show.blade.php` (`flex gap-2` -> `flex flex-wrap gap-3`).
    3. Missing `<h1>` pada `/`, `/register`, `/forgot-password` (`resources/views/pages/home.blade.php`, `resources/views/auth/register.blade.php`, `resources/views/auth/forgot-password.blade.php`).
    4. Google Maps `<iframe>` tanpa `title` pada `home.blade.php`.
    5. Color contrast: `bg-emerald-600`/`bg-green-600`/`bg-green-500` dengan `text-white` ditingkatkan ke `700` (`home.blade.php`, `post/show.blade.php`, `register.blade.php`); `text-gray-400` pada view count `post/show.blade.php` ditingkatkan ke `text-gray-600`; `text-green-600` pada `attendance.blade.php` dan `transcript.blade.php` ditingkatkan ke `text-green-700`.
    6. Semantic `<dl>` `definition-list` pada `transcript.blade.php`: header kolom dipindahkan ke luar `<dl>`.
  - Evidence: Playwright responsive matrix **0 horizontal overflow** pada public/auth/dashboard (9 viewports `320×568`–`1920×1080`), `/attendance`, `/transcript`, `/profile`, serta 5 halaman Filament (`/admin`, `/admin/assessments`, `/admin/grades`, `/admin/payments`, `/admin/role-permissions` pada mobile/tablet/desktop). Axe-core melaporkan **0 first-party critical/serious violations** pada seluruh 9 halaman yang diuji (`/`, `/berita/berita-e2e-asysyams`, `/login`, `/register`, `/forgot-password`, `/dashboard`, `/attendance`, `/transcript`, `/profile`); 3 node di dalam iframe YouTube eksternal pada `/` dicatat terpisah.
  - Final status: COMPLETE.

### M3 Security Revalidation (Midtrans SHA-512)

- **Kontrak resmi Midtrans:** `SHA512(order_id + status_code + gross_amount + ServerKey)` (bukan HMAC-SHA512).
- **Temuan:** Implementasi `MidtransService::handleWebhook()` (`hash("sha512", $orderId . $statusCode . $grossAmount . $serverKey)`) sudah **benar**; catatan M2 yang menyebut "HMAC-SHA512" adalah kesalahan terminologi dokumentasi (dikoreksi pada M3).
- **Hardening tambahan:** `MidtransService.php` diperkuat memakai `hash_equals()` dan menghapus `'expected'` signature dari log error; test vektor independen `test_webhook_validates_official_midtrans_sha512_independent_vector` ditambahkan di `MidtransWebhookTest.php` (9/9 PASS).

### M3 Change Log

| Change ID | Related ID | File | Summary | Evidence |
|---|---|---|---|---|
| CHG-M3-01 | IMP-003, IMP-005 | `package.json`, `package-lock.json`, `playwright.config.js`, `tests/e2e/asysyams.spec.js` | Setup Playwright + Axe-core suite (7 tests, 9 viewports) | `npx playwright test` 7/7 PASS |
| CHG-M3-02 | IMP-005 | `resources/views/layouts/header.blade.php` | Fix tablet `768px` overflow (`md:` -> `lg:`) + mobile menu `aria-label` | 9-viewport 0 overflow |
| CHG-M3-03 | IMP-005 | `resources/views/pages/home.blade.php`, `resources/views/auth/register.blade.php`, `resources/views/auth/forgot-password.blade.php`, `resources/views/pages/post/show.blade.php` | Add `<h1>`, Google Maps `title`, WCAG AA `700` green contrast + `npm run build` | Axe-core + Vite build PASS |
| CHG-M3-04 | M3.6 | `app/Features/Payments/Services/MidtransService.php`, `tests/Feature/Payments/MidtransWebhookTest.php` | `hash_equals()`, remove expected sig from log, add independent SHA-512 vector test | `MidtransWebhookTest` 9/9 PASS, full suite 269/269 PASS |

### Final Acceptance Gate (M3)

- [x] `composer validate` & `composer check-platform-reqs` PASS
- [x] `composer audit`: 0 advisories; `npm audit` & `npm audit --omit=dev`: 0 vulnerabilities
- [x] `php artisan test --compact`: **269 passed (4.011 assertions)**, 51,11s
- [x] Xdebug `3.5.3` coverage measured (269 tests): **67,22% lines (2.393/3.560), 73,53% branches (803/1.092), 19,03% paths (380/1.997)**
- [x] `npx.cmd playwright test`: **8/8 PASS (2,7m)**
- [x] `npm.cmd run build`: **PASS** (`vite v7.3.8`, 63 modules, 4,92s)
- [x] `codegraph sync` (311 files, 8.270 nodes, 29.126 edges) & `trail build` (8.136 nodes) in sync
- [ ] Production hosting/SMTP/live Midtrans verification: NOT_RUN (out of scope / production protection)
