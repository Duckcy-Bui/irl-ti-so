import { test, expect } from '@playwright/test';
import { mkdir, writeFile, readFile } from 'node:fs/promises';

const match = 'be-vs-shopee-2026-11-30';
const base = 'http://127.0.0.1:9000';
const namespace = 'demo-irl-ti-so-default-rtdb';
const evidence = { browser: 'Firefox', emulator: true, syncMs: [] };
const url = (path) => `${base}/${path}.json?ns=${namespace}`;
async function rest(path, method = 'GET', data, token) {
  return fetch(url(path) + (token && token !== 'owner' ? `&auth=${encodeURIComponent(token)}` : ''), { method, headers: { 'Content-Type': 'application/json', ...(token === 'owner' ? { Authorization: 'Bearer owner' } : {}) }, ...(data !== undefined ? { body: JSON.stringify(data) } : {}) });
}
async function openEditor(page, width = 1280) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/be-shopee/?admin=1&emulator=1');
  await expect(page.locator('#editor')).toBeVisible();
  await expect(page.locator('input[type="password"], #login-form, #logout')).toHaveCount(0);
  await expect(page.locator('[data-team="be"] [data-amount="15000"]')).toBeEnabled();
}
async function checkLogos(page, count) {
  const logos = page.locator('.team-logo img:visible');
  await expect(logos).toHaveCount(count);
  for (const logo of await logos.all()) {
    await expect(logo).toBeVisible();
    expect(await logo.evaluate((image) => image.complete && image.naturalWidth > 0 && new URL(image.currentSrc).origin === location.origin)).toBe(true);
    expect(await logo.evaluate((image) => getComputedStyle(image).objectFit)).toBe('contain');
  }
  for (const identity of await page.locator('.team-heading:visible').all()) {
    expect(await identity.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    const logo = await identity.locator('.team-logo').boundingBox();
    const name = await identity.locator('h1').boundingBox();
    expect(logo.x + logo.width <= name.x).toBe(true);
    expect(Math.min(logo.y + logo.height, name.y + name.height) > Math.max(logo.y, name.y)).toBe(true);
  }
}
test.beforeAll(async () => {
  expect((await rest(`matches/${match}`, 'DELETE', undefined, 'owner')).status).toBe(200);
  await rest('matches/sblt-xomnghien-2026-10-29', 'PUT', { preserved: 'legacy-match' }, 'owner');
  await mkdir('artifacts', { recursive: true });
});
test.afterAll(async () => {
  await writeFile('artifacts/test-summary.json', JSON.stringify(evidence, null, 2) + '\n');
});

test('rules: public write only to this match, strict schema and no changes to other paths', async () => {
  const path = `matches/${match}/orders/security-test`;
  const order = { team: 'be', amount: 15000, createdAt: { '.sv': 'timestamp' }, updatedAt: { '.sv': 'timestamp' } };
  expect((await rest(`matches/${match}/orders`)).status).toBe(200);
  expect((await rest(path, 'PUT', order)).status).toBe(200);
  expect((await rest(path, 'DELETE')).status).toBe(200);
  expect((await rest(`matchAdmins/${match}/outsider`, 'PUT', true)).status).toBe(401);
  expect((await rest(`matchAdmins/${match}`)).status).toBe(401);
  expect((await rest('')).status).toBe(401);
  for (const protectedPath of ['matches/unknown/orders', 'matches/sblt-xomnghien-2026-10-29', 'matches/sblt-midfeed-2026-11-05', 'matches']) {
    expect((await rest(protectedPath, 'PUT', { x: order })).status).toBe(401);
  }
  for (const bad of [{ ...order, amount: 0 }, { ...order, amount: -1 }, { ...order, amount: 1.5 }, { ...order, amount: '15000' }, { ...order, amount: true }, { ...order, amount: 10000001 }, { ...order, team: 'other' }, { ...order, extra: true }, { ...order, createdAt: 'now' }, { ...order, updatedAt: 'now' }, { team: 'be', amount: 15000 }]) {
    expect((await rest(path, 'PUT', bad)).status).toBe(401);
  }
  for (const bad of ['spam', 1, { orders: 1 }, { orders: 'spam' }, { garbage: true }]) {
    expect((await rest(`matches/${match}`, 'PUT', bad)).status).toBe(401);
  }
  expect((await rest(path, 'PUT', order)).status).toBe(200);
  expect((await rest(path, 'PATCH', { createdAt: 1 })).status).toBe(401);
  expect((await rest(path, 'DELETE')).status).toBe(200);
  evidence.rules = 'PASS: unauthenticated valid write/delete, rejected malformed payloads, restricted other matches and ACL';
});

test('rules: Vietnam expiry boundary allows before midnight and denies read/write/delete at midnight', async () => {
  const rules = JSON.parse(await readFile('database.rules.json', 'utf8'));
  const expiry = Date.parse('2026-12-02T00:00:00+07:00');
  expect(rules.rules.matches[match]['.read']).toBe(`now < ${expiry}`);
  expect(rules.rules.matches[match]['.write']).toBe(`now < ${expiry}`);
  // Evaluate the actual deployed expressions at both boundary instants in the
  // emulator; the machine clock and other match rules remain untouched.
  try {
    for (const instant of [expiry - 1, expiry]) {
      const evaluated = structuredClone(rules);
      for (const access of ['.read', '.write']) evaluated.rules.matches[match][access] = rules.rules.matches[match][access].replace(/\bnow\b/g, String(instant));
      expect((await rest('.settings/rules', 'PUT', evaluated, 'owner')).status).toBe(200);
      const status = instant < expiry ? 200 : 401;
      expect((await rest(`matches/${match}/orders`)).status).toBe(status);
      expect((await rest(`matches/${match}/orders/expiry-probe`, 'PUT', { team: 'be', amount: 15000, createdAt: { '.sv': 'timestamp' }, updatedAt: { '.sv': 'timestamp' } })).status).toBe(status);
      expect((await rest(`matches/${match}/orders`, 'DELETE')).status).toBe(status);
    }
  } finally {
    expect((await rest('.settings/rules', 'PUT', rules, 'owner')).status).toBe(200);
  }
  evidence.expiry = 'PASS: rule expressions at 2026-12-02 00:00:00 Vietnam deny read/write/delete; previous millisecond allows access';
});

test('mobile input → separate OBS ≤2s; undo, custom amount, edit, delete, reset and reconnect', async ({ browser, request }) => {
  expect(await (await request.get('/')).text()).toContain('Scoreboard SBLT FC vs FC MIDFEED - 05/11/2026');
  expect(await (await request.get('/sblt-xomnghien-2026-10-29/')).text()).toContain('Scoreboard SBLT FC vs FC XÓM NGHIỆN - 29/10/2026');
  expect((await request.get('/scripts/provision-admin.mjs')).status()).toBe(404);
  expect((await request.get('/HUONG-DAN-BE-SHOPEE.md')).status()).toBe(404);
  const adminContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const obsContext = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const admin = await adminContext.newPage();
  const obs = await obsContext.newPage();
  const errors = [];
  admin.on('pageerror', (error) => errors.push(error.message));
  obs.on('pageerror', (error) => errors.push(error.message));
  await openEditor(admin, 390);
  await obs.goto('/be-shopee/?overlay=1&emulator=1');
  await expect(obs.locator('#sync')).toHaveText('● Đã đồng bộ');
  await expect(obs.locator('#admin-panel')).toBeHidden();
  await checkLogos(admin, 4);
  await checkLogos(obs, 2);
  expect(await obs.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  const start = Date.now();
  await admin.locator('[data-team="be"] [data-amount="15000"]').click();
  await expect(obs.locator('#be-total')).toHaveText('15.000 ₫', { timeout: 2000 });
  evidence.syncMs.push(Date.now() - start);
  expect(evidence.syncMs.at(-1)).toBeLessThanOrEqual(2000);
  await expect(obs.locator('#be-total')).toHaveClass(/money-up/);
  await expect(admin.locator('#message')).toContainText('Đã thêm');
  await admin.locator('[data-team="shopee"] [data-amount="30000"]').click();
  await expect(obs.locator('#shopee-total')).toHaveText('30.000 ₫', { timeout: 2000 });
  await expect(obs.locator('#difference')).toHaveText('Team Shopee dẫn 15.000 ₫');
  await admin.getByRole('button', { name: 'Hoàn tác đơn mới nhất' }).click();
  await expect(obs.locator('#shopee-total')).toHaveText('0 ₫');
  await admin.locator('#be-amount').fill('1.250.000');
  await admin.locator('[data-team="be"]').getByRole('button', { name: 'Thêm đơn' }).click();
  await expect(obs.locator('#be-total')).toHaveText('1.265.000 ₫');
  await expect(admin.locator('#be-amount')).toBeEmpty();
  await admin.locator('#history li').first().getByRole('button', { name: /^Sửa/ }).click();
  await admin.locator('#edit-amount').fill('25000');
  await admin.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(obs.locator('#be-total')).toHaveText('40.000 ₫');
  admin.once('dialog', (dialog) => dialog.accept());
  await admin.locator('#history li').first().getByRole('button', { name: /^Xoá/ }).click();
  await expect(obs.locator('#be-total')).toHaveText('15.000 ₫');
  // Invalid decimal input must never become a much larger income amount.
  await admin.locator('#shopee-amount').fill('12.5');
  await admin.locator('[data-team="shopee"]').getByRole('button', { name: 'Thêm đơn' }).click();
  await expect(admin.locator('#message')).toContainText('Nhập số tiền nguyên');
  await expect(obs.locator('#shopee-count')).toHaveText('0');
  // First and second reset confirmations must each be cancellable.
  admin.once('dialog', (dialog) => dialog.dismiss());
  await admin.locator('#reset').click();
  await expect(obs.locator('#be-total')).toHaveText('15.000 ₫');
  let phase = 0;
  const wrongReset = (dialog) => phase++ === 0 ? dialog.accept() : dialog.accept('SAI');
  admin.on('dialog', wrongReset);
  await admin.locator('#reset').click();
  admin.off('dialog', wrongReset);
  await expect(admin.locator('#message')).toHaveText('Đã huỷ đặt lại trận.');
  await expect(obs.locator('#be-total')).toHaveText('15.000 ₫');
  // Reconnect and reload must retain confirmed server data.
  await obsContext.setOffline(true);
  await admin.locator('[data-team="shopee"] [data-amount="25000"]').click();
  await expect(admin.locator('#message')).toContainText('Đã thêm');
  await obsContext.setOffline(false);
  await expect(obs.locator('#shopee-total')).toHaveText('25.000 ₫');
  await admin.reload();
  await expect(admin.locator('#editor')).toBeVisible();
  await expect(admin.locator('#be-count')).toHaveText('1');
  await expect(admin.locator('#shopee-count')).toHaveText('1');
  expect(await admin.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const control of await admin.locator('#editor button, #editor input').all()) {
    const bounds = await control.boundingBox();
    if (bounds) expect(bounds.x >= 0 && bounds.x + bounds.width <= 390).toBe(true);
  }
  await checkLogos(admin, 4);
  await checkLogos(obs, 2);
  await admin.screenshot({ path: 'artifacts/trang-nhap-khong-dang-nhap-390.png', fullPage: true, animations: 'disabled' });
  await obs.screenshot({ path: 'artifacts/obs-khong-dang-nhap-1920x1080.png', animations: 'disabled' });
  evidence.logos = 'PASS: local images decoded, visible beside team names, preserved aspect ratio, no heading overflow at 390px and 1920x1080';
  const legacy = await rest('matches/sblt-xomnghien-2026-10-29', 'GET', undefined, 'owner');
  expect(await legacy.json()).toEqual({ preserved: 'legacy-match' });
  // Reset must clear both counts and totals, with exactly two confirmations.
  phase = 0;
  const confirmReset = (dialog) => phase++ === 0 ? dialog.accept() : dialog.accept('XOA');
  admin.on('dialog', confirmReset);
  await admin.locator('#reset').click();
  admin.off('dialog', confirmReset);
  expect(phase).toBe(2);
  await expect(obs.locator('#be-total')).toHaveText('0 ₫');
  await expect(obs.locator('#shopee-total')).toHaveText('0 ₫');
  await expect(admin.locator('#history li')).toHaveCount(0);
  await admin.reload();
  await expect(admin.locator('#editor')).toBeVisible();
  await expect(admin.locator('input[type="password"], #login-form, #logout')).toHaveCount(0);
  expect(errors).toEqual([]);
  evidence.journey = 'PASS: no login, independent contexts, undo, edit, delete, two-step reset, reload, reconnect, 390px, logos, old-match isolation';
  await adminContext.close();
  await obsContext.close();
});
