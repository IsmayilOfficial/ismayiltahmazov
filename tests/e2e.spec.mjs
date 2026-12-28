import { expect, test } from '@playwright/test';

test.describe('Portfolio E2E Regression Suite', () => {
  test('renders clean without console or page errors across theme & language toggles', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.locator('#profile-title')).toBeVisible();
    await expect(page.locator('#projects-grid .project-card')).toHaveCount(6);
    await expect(page.locator('.proj-chart-card')).toBeVisible();

    // Theme toggle light -> dark -> light
    const themeBtn = page.locator('#theme-toggle');
    await themeBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await themeBtn.click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');

    // Language switch EN -> AZ -> RU -> EN
    await page.locator('.lang-switch-btn[data-lang="az"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'az');
    await expect(page.locator('#projects-heading')).toContainText('Seçilmiş Layihələr');
    await expect(page.locator('.proj-chart-title')).toHaveText('Portfel bölgüsü');

    await page.locator('.lang-switch-btn[data-lang="ru"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(page.locator('#projects-heading')).toContainText('Избранные проекты');
    await expect(page.locator('.proj-chart-title')).toHaveText('Структура портфолио');

    await page.locator('.lang-switch-btn[data-lang="en"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.proj-chart-title')).toHaveText('Portfolio Breakdown');

    expect(errors).toEqual([]);
  });

  test('Case Study drawer shows Overview, Architecture, README.md, Live Preview tabs and keyboard nav', async ({ page }) => {
    await page.goto('/');

    // Open ISIPlay-iOS (which has Live Preview)
    await page.locator('[data-open-case="ISIPlay-iOS"]').click();
    const drawer = page.locator('#case-study-drawer');
    await expect(drawer).toBeVisible();
    await expect(page.locator('#drawer-project-title')).toHaveText('ISIPlay-iOS');
    await expect(page.locator('#case-tab-preview')).toBeVisible();

    // Switch to Architecture tab
    await page.locator('#case-tab-arch').click();
    await expect(page.locator('#case-panel-arch')).toBeVisible();
    await expect(page.locator('#arch-flow-steps .arch-step')).toHaveCount(4);
    await expect(page.locator('#arch-layers-grid .arch-layer-card')).toHaveCount(4);

    // Keyboard ArrowRight to README.md tab
    await page.locator('#case-tab-arch').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#case-tab-readme')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#case-panel-readme')).toBeVisible();

    // Switch to Live Preview tab
    await page.locator('#case-tab-preview').click();
    await expect(page.locator('#case-panel-preview')).toBeVisible();
    await expect(page.locator('#case-preview-load-btn')).toBeVisible();

    // Close via Escape
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  });

  test('Deep-link URL params restore category filter, language, and open case study drawer', async ({ page }) => {
    await page.goto('/?category=mobile&project=SwiftUI-Weather&lang=az');

    await expect(page.locator('html')).toHaveAttribute('lang', 'az');
    await expect(page.locator('.project-filter-btn[data-filter="mobile"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#case-study-drawer')).toBeVisible();
    await expect(page.locator('#drawer-project-title')).toHaveText('SwiftUI-Weather');
    await expect(page.locator('#case-tab-preview')).toBeHidden();
  });

  test('Repo Explorer filters list and opens quick-view README drawer', async ({ page }) => {
    await page.goto('/');

    // Wait for repo cards to populate
    const inspectBtns = page.locator('#repo-explorer-list .repo-item-inspect-btn');
    await expect(inspectBtns.first()).toBeVisible({ timeout: 10_000 });

    // Search for ISIPlay-iOS and inspect
    await page.locator('#repo-explorer-search').fill('ISIPlay-iOS');
    await expect(inspectBtns.first()).toBeVisible();
    await inspectBtns.first().click();

    const repoDrawer = page.locator('#repo-preview-drawer');
    await expect(repoDrawer).toBeVisible();
    await expect(page.locator('#repo-drawer-title')).toContainText('ISIPlay-iOS');

    // Toggle Rendered <-> Raw Markdown
    await page.locator('#repo-readme-mode-raw').click();
    await expect(page.locator('#repo-drawer-readme-raw')).toBeVisible();
    await page.locator('#repo-readme-mode-rendered').click();
    await expect(page.locator('#repo-drawer-readme')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(repoDrawer).toBeHidden();
  });

  test('Raw README Saved vs Auto-Synced mode and Contact Modal QR work cleanly', async ({ page }) => {
    await page.goto('/');

    await page.locator('#tab-raw').click();
    await expect(page.locator('#panel-raw-wrap')).toBeVisible();
    await page.locator('#raw-mode-synced').click();
    await expect(page.locator('#panel-raw')).toContainText('# Ismayil Tahmazov');
    await page.locator('#tab-preview').click();

    await page.locator('#gmail-badge').click();
    await expect(page.locator('#contact-modal')).toBeVisible();
    await page.locator('#modal-tab-qr').click();
    await expect(page.locator('#contact-qr-frame svg')).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press('Escape');
    await expect(page.locator('#contact-modal')).toBeHidden();
  });
});
