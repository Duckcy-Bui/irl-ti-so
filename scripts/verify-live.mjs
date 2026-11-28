import { firefox, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';

// Owner-only smoke test. Credentials stay in memory; no traces or request logs.
const require = createRequire(import.meta.url);
const cliAuth = require('firebase-tools/lib/auth');
const privateFolder = path.join(homedir(), '.local/share/irl-ti-so');
const credentials = JSON.parse(await readFile(path.join(privateFolder, 'be-shopee-admin.json'), 'utf8'));
const backup = JSON.parse(await readFile(path.join(privateFolder, 'be-shopee-release-before.json'), 'utf8'));
const root = 'https://irl-ti-so-default-rtdb.firebaseio.com';
const matchPath = 'matches/be-vs-shopee-2026-11-30';
const token = await cliAuth.getAccessToken(cliAuth.getGlobalDefaultAccount().tokens.refresh_token, ['https://www.googleapis.com/auth/cloud-platform', 'https://www.googleapis.com/auth/firebase', 'https://www.googleapis.com/auth/userinfo.email', 'openid']);
const ownerHeaders = { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json' };
const report = { environment: 'production', browser: 'Firefox', capturedAt: new Date().toISOString(), checks: [] };
let browser;
let createdId;
let stage = 'preflight';

async function read(route) {
  const response = await fetch(`${root}/${route}.json`, { headers: ownerHeaders });
  if (!response.ok) throw new Error('Owner read failed');
  return response.json();
}
try {
  const before = await read(`${matchPath}/orders`);
  if (before !== null) throw new Error('Real orders exist; skip mutating smoke test');
  browser = await firefox.launch({ headless: true });
  const adminContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const obsContext = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const admin = await adminContext.newPage();
  const obs = await obsContext.newPage();
  stage = 'login';
  await admin.goto('https://irl-ti-so.web.app/be-shopee/?admin=1');
  await admin.getByLabel('Email', { exact: true }).fill(credentials.email);
  await admin.getByLabel('Mật khẩu', { exact: true }).fill(credentials.password);
  await admin.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(admin.locator('#editor')).toBeVisible({ timeout: 15000 });
  await obs.goto('https://irl-ti-so.web.app/be-shopee/?overlay=1');
  await expect(obs.locator('#sync')).toHaveText('● Đã đồng bộ');
  stage = 'write-and-sync';
  const started = Date.now();
  await admin.locator('[data-team="be"] [data-amount="15000"]').click();
  await expect(admin.locator('#history li')).toHaveCount(1);
  createdId = await admin.locator('#history li').first().getAttribute('data-order-id');
  await expect(obs.locator('#be-total')).toHaveText('15.000 ₫', { timeout: 2000 });
  report.syncMs = Date.now() - started;
  if (report.syncMs > 2000) throw new Error('Sync exceeded 2 seconds');
  await expect(admin.locator('#message')).toContainText('Đã thêm');
  const entered = await read(`${matchPath}/orders`);
  const entries = Object.entries(entered || {});
  if (entries.length !== 1 || entries[0][1].amount !== 15000 || entries[0][1].team !== 'be') throw new Error('Unexpected live data');
  createdId = entries[0][0];
  stage = 'undo';
  await admin.locator('#undo').click();
  await expect(obs.locator('#be-total')).toHaveText('0 ₫');
  if (await read(`${matchPath}/orders`) !== null) throw new Error('Smoke order not removed');
  createdId = null;
  report.checks.push('operator login, live write, independent OBS sync ≤2s, undo, clean database');
  stage = 'guest-rules';
  const denied = await fetch(`${root}/${matchPath}/orders/__permission_probe.json`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ team: 'be', amount: 1, createdAt: { '.sv': 'timestamp' }, updatedAt: { '.sv': 'timestamp' } })
  });
  if (denied.status !== 401 && denied.status !== 403) {
    await fetch(`${root}/${matchPath}/orders/__permission_probe.json`, { method: 'DELETE', headers: ownerHeaders });
    throw new Error('Guest write was not denied');
  }
  report.checks.push('real rules denied guest write');
  stage = 'legacy-preservation';
  for (const [id, key] of [['sblt-xomnghien-2026-10-29', 'legacy'], ['sblt-midfeed-2026-11-05', 'midfeed']]) {
    if (!isDeepStrictEqual(await read(`matches/${id}`), backup[key])) throw new Error('Legacy data changed');
  }
  const rules = await read('.settings/rules');
  for (const [id, rule] of Object.entries(backup.rules.rules.matches)) {
    if (!isDeepStrictEqual(rules.rules.matches[id], rule)) throw new Error('Legacy rules changed');
  }
  for (const file of ['index.html', 'app.js', 'styles.css']) {
    const response = await fetch(`https://irl-ti-so.web.app/${file}`, { cache: 'no-store' });
    const current = Buffer.from(await response.arrayBuffer());
    if (!current.equals(await readFile(path.join(privateFolder, 'hosting-before', file)))) throw new Error('Legacy root asset changed');
  }
  report.checks.push('both legacy datasets, live legacy rules and three deployed root assets unchanged');
  stage = 'screenshots';
  await mkdir('artifacts', { recursive: true });
  await admin.screenshot({ path: 'artifacts/live-trang-nhap-390.png', fullPage: true });
  await obs.screenshot({ path: 'artifacts/live-obs-1920x1080.png' });
  await admin.locator('#logout').click();
  await expect(admin.locator('#editor')).toBeHidden();
  report.status = 'PASS';
  console.log(`PASS production Firefox: sync ${report.syncMs} ms, undo, guest denial, clean data, preserved legacy assets/rules/data.`);
} catch {
  report.status = 'FAIL';
  report.failedStage = stage;
  console.error(`Production verification failed at ${stage}. No credentials printed. Inspect privately before retrying.`);
  process.exitCode = 1;
} finally {
  if (createdId) await fetch(`${root}/${matchPath}/orders/${createdId}.json`, { method: 'DELETE', headers: ownerHeaders });
  await browser?.close();
  await mkdir('artifacts', { recursive: true });
  await writeFile('artifacts/live-summary.json', JSON.stringify(report, null, 2) + '\n');
}
