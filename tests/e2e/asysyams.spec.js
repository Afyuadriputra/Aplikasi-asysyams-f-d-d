import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const VIEWPORTS = [
  { name: 'small-mobile', width: 320, height: 568 },
  { name: 'mobile', width: 375, height: 812 },
  { name: 'modern-mobile', width: 390, height: 844 },
  { name: 'large-mobile', width: 430, height: 932 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'large-desktop', width: 1920, height: 1080 },
];

async function loginAs(page, email, password) {
  await page.goto('/login', { waitUntil: 'networkidle' });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await Promise.all([
    page.waitForLoadState('networkidle'),
    page.click('button[type="submit"]'),
  ]);
}

test.describe('Public & Auth/SPMB Interactive E2E', () => {
  test('Public homepage, news detail, forgot-password, and SPMB registration flow', async ({ page }) => {
    const serverErrors = [];
    page.on('response', (res) => {
      if (res.status() >= 500) serverErrors.push(`${res.status()} ${res.url()}`);
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page).toHaveTitle(/Asy-Syams/i);

    await page.goto('/berita/berita-e2e-asysyams', { waitUntil: 'networkidle' });
    await expect(page.locator('body')).toContainText('Berita E2E Asy-Syams');

    const notFound = await page.goto('/berita/non-existent-slug-pw', { waitUntil: 'domcontentloaded' });
    expect(notFound?.status()).toBe(404);

    await page.goto('/forgot-password', { waitUntil: 'networkidle' });
    await expect(page.locator('input[name="email"]')).toBeVisible();

    const unique = Date.now();
    await page.goto('/register', { waitUntil: 'networkidle' });
    await page.fill('input[name="name"]', `Calon PW ${unique}`);
    await page.fill('input[name="email"]', `calon.pw.${unique}@asysyams.test`);
    await page.fill('input[name="nisn"]', `${String(unique).slice(-10)}`);
    await page.selectOption('select[name="grade_level"]', "Rumah Qur'an");
    await page.fill('input[name="birth_date"]', '2012-06-15');
    await page.fill('input[name="mother_name"]', 'Ibu PW');
    await page.fill('input[name="school_origin"]', 'SDN PW 01');
    await page.fill('input[name="phone"]', '081234567899');
    await page.fill('textarea[name="address"]', 'Jl. Playwright No. 1');
    await page.selectOption('select[name="gender"]', 'L');
    await page.fill('input[name="password"]', 'Password123!');
    await page.fill('input[name="password_confirmation"]', 'Password123!');

    await Promise.all([
      page.waitForURL('**/approval'),
      page.click('button[type="submit"]'),
    ]);
    await expect(page).toHaveURL(/\/approval/);
    expect(serverErrors).toEqual([]);
  });

  test('Pending student is blocked from /dashboard and redirected to /approval', async ({ page }) => {
    await loginAs(page, 'pending.e2e@asysyams.test', 'Password123!');
    await page.goto('/dashboard', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/approval/);
  });
});

test.describe('Student Interactive E2E & Security', () => {
  test('Student dashboard, attendance, transcript, profile, PDF, IDOR block, and admin denial', async ({ page }) => {
    const serverErrors = [];
    page.on('response', (res) => {
      if (res.status() >= 500) serverErrors.push(`${res.status()} ${res.url()}`);
    });

    await loginAs(page, 'student1.e2e@asysyams.test', 'Password123!');
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.locator('body')).toContainText('Santri Satu E2E');

    await page.goto('/attendance', { waitUntil: 'networkidle' });
    await expect(page.locator('body')).toContainText('Pertemuan 1 E2E');

    await page.goto('/transcript', { waitUntil: 'networkidle' });
    await expect(page.locator('body')).toContainText('Tahsin');

    await page.goto('/profile', { waitUntil: 'networkidle' });
    await expect(page.locator('input[name="email"]')).toHaveValue('student1.e2e@asysyams.test');

    // Admin panel must redirect student back to /dashboard
    await page.goto('/admin', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/dashboard/);

    // Own PDF allowed (200), other student PDF blocked (403)
    const ownPdf = await page.request.get('/rapor-pdf/1/4');
    expect(ownPdf.status()).toBe(200);
    expect(ownPdf.headers()['content-type']).toContain('application/pdf');

    const otherPdf = await page.request.get('/rapor-pdf/1/5');
    expect(otherPdf.status()).toBe(403);

    expect(serverErrors).toEqual([]);
  });
});

test.describe('Superadmin & Guru Filament Panel E2E', () => {
  test('Superadmin can load all 14 Filament resources and 2 custom pages', async ({ page }) => {
    const serverErrors = [];
    page.on('response', (res) => {
      if (res.status() >= 500) serverErrors.push(`${res.status()} ${res.url()}`);
    });

    await loginAs(page, 'superadmin.e2e@asysyams.test', 'Password123!');

    const adminPaths = [
      '/admin',
      '/admin/users',
      '/admin/candidates',
      '/admin/semesters',
      '/admin/class-groups',
      '/admin/meetings',
      '/admin/assessments',
      '/admin/evaluations',
      '/admin/grades',
      '/admin/payments',
      '/admin/posts',
      '/admin/raport',
      '/admin/role-permissions',
      '/admin/site-settings',
      '/admin/site-settings/spmb-deadline',
      '/admin/site-settings/teacher-attendance-schedule',
      '/admin/teacher-attendances',
      '/admin/grades/student/4/control',
    ];

    for (const p of adminPaths) {
      const res = await page.goto(p, { waitUntil: 'networkidle' });
      expect(res?.status(), `Expected 200 for ${p}`).toBe(200);
    }
    expect(serverErrors).toEqual([]);
  });

  test('Guru sees own class in assessments and is denied restricted admin pages', async ({ page }) => {
    await loginAs(page, 'guru1.e2e@asysyams.test', 'Password123!');

    await page.goto('/admin/assessments', { waitUntil: 'networkidle' });
    await expect(page.locator('body')).toContainText('Santri Satu E2E');
    await expect(page.locator('body')).not.toContainText('Santri Dua E2E');

    for (const denied of ['/admin/role-permissions', '/admin/users', '/admin/site-settings']) {
      await page.goto(denied, { waitUntil: 'networkidle' });
      expect(page.url()).not.toContain(denied);
    }
  });
});

test.describe('Responsive Matrix & Accessibility (M3.5 / M3.10)', () => {
  test('Public and student pages have no horizontal overflow across viewports', async ({ page }) => {
    for (const uri of ['/', '/berita/berita-e2e-asysyams', '/login', '/register', '/forgot-password']) {
      await page.goto(uri, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(200);
      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        expect(overflow, `Horizontal overflow on ${uri} at ${vp.name} (${vp.width}x${vp.height})`).toBe(false);
      }
    }

    const coreVps = [
      { name: 'mobile', width: 375, height: 812 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'desktop-1440', width: 1440, height: 900 },
    ];

    await loginAs(page, 'student1.e2e@asysyams.test', 'Password123!');
    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `Horizontal overflow on /dashboard at ${vp.name} (${vp.width}x${vp.height})`).toBe(false);
    }
    for (const uri of ['/attendance', '/transcript', '/profile']) {
      await page.goto(uri, { waitUntil: 'domcontentloaded' });
      for (const vp of coreVps) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        expect(overflow, `Horizontal overflow on ${uri} at ${vp.name}`).toBe(false);
      }
    }
  });

  test('Superadmin Filament pages have no horizontal overflow across mobile, tablet, and desktop', async ({ page }) => {
    const coreVps = [
      { name: 'mobile', width: 375, height: 812 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'desktop-1440', width: 1440, height: 900 },
    ];

    await loginAs(page, 'superadmin.e2e@asysyams.test', 'Password123!');
    for (const uri of ['/admin', '/admin/assessments', '/admin/grades', '/admin/payments', '/admin/role-permissions']) {
      await page.goto(uri, { waitUntil: 'domcontentloaded' });
      for (const vp of coreVps) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        expect(overflow, `Horizontal overflow on ${uri} at ${vp.name}`).toBe(false);
      }
    }
  });

  test('Axe-core accessibility scan and keyboard tab navigation', async ({ page }) => {
    const publicPages = ['/', '/berita/berita-e2e-asysyams', '/login', '/register', '/forgot-password'];
    for (const uri of publicPages) {
      await page.goto(uri, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      const criticalOrSerious = results.violations.filter(v => v.impact === 'critical' || v.impact === 'serious');
      const firstParty = criticalOrSerious.filter(v =>
        v.nodes.some(n => !n.html.includes('ytmVideo') && !n.html.includes('ytp-'))
      );
      console.log(`AXE ${uri}: total=${results.violations.length} critical/serious=${criticalOrSerious.length} firstParty=${firstParty.length}`, criticalOrSerious.map(v => `${v.id}(${v.impact}:${v.nodes.length})`));
      expect(firstParty, `First-party critical/serious A11y violations on ${uri}`).toEqual([]);
    }

    await loginAs(page, 'student1.e2e@asysyams.test', 'Password123!');
    for (const uri of ['/dashboard', '/attendance', '/transcript', '/profile']) {
      await page.goto(uri, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const criticalOrSerious = results.violations.filter(v => v.impact === 'critical' || v.impact === 'serious');
      console.log(`AXE ${uri}: total=${results.violations.length} critical/serious=${criticalOrSerious.length}`, criticalOrSerious.map(v => `${v.id}(${v.impact}:${v.nodes.length})`));
      expect(criticalOrSerious, `Critical/serious A11y violations on ${uri}`).toEqual([]);
    }

    // Keyboard tab focus check on /login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    const focusedTag = await page.evaluate(() => document.activeElement?.tagName || '');
    expect(focusedTag).not.toBe('');
  });
});
