import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile, chmod } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';

// Run locally as the Firebase project owner. Never print credentials or tokens.
const require = createRequire(import.meta.url);
const cliAuth = require('firebase-tools/lib/auth');
const project = 'irl-ti-so';
const match = 'be-vs-shopee-2026-11-30';
const apiKey = 'AIzaSyCQdg87geu7Wr4KjLyCqxOPpq2eE-V_eqw';
const folder = path.join(homedir(), '.local/share/irl-ti-so');
const credentialPath = path.join(folder, 'be-shopee-admin.json');

async function request(label, url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.json();
  if (!response.ok) throw new Error(`${label}: HTTP ${response.status}; kiểm tra Firebase Console. Không thay đổi trận cũ.`);
  return body;
}

try {
  const account = cliAuth.getGlobalDefaultAccount();
  if (!account?.tokens?.refresh_token) throw new Error('Cần chạy npx firebase-tools login --no-localhost trước.');
  const token = await cliAuth.getAccessToken(account.tokens.refresh_token, ['https://www.googleapis.com/auth/cloud-platform', 'https://www.googleapis.com/auth/firebase', 'https://www.googleapis.com/auth/userinfo.email', 'openid']);
  const headers = { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json', 'x-goog-user-project': project };
  const config = await request('Đọc cấu hình Auth', `https://identitytoolkit.googleapis.com/admin/v2/projects/${project}/config`, { headers });
  if (!config.signIn?.email?.enabled || !config.signIn?.email?.passwordRequired) throw new Error('Đức cần bật Authentication → Email/Password trong Firebase Console trước.');

  await mkdir(folder, { recursive: true, mode: 0o700 });
  await chmod(folder, 0o700);
  let credentials;
  try { credentials = JSON.parse(await readFile(credentialPath, 'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw new Error('Không đọc được tệp tài khoản riêng.');
    credentials = { email: 'dangphuong.be-shopee@irl-ti-so.firebaseapp.com', password: randomBytes(24).toString('base64url'), uid: null };
    await writeFile(credentialPath, JSON.stringify(credentials, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  }
  await chmod(credentialPath, 0o600);
  const authBase = 'https://identitytoolkit.googleapis.com/v1';
  const result = await request(credentials.uid ? 'Kiểm tra tài khoản' : 'Tạo tài khoản', `${authBase}/accounts:${credentials.uid ? 'signInWithPassword' : 'signUp'}?key=${apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: credentials.email, password: credentials.password, returnSecureToken: true })
  });
  credentials.uid = result.localId;
  await writeFile(credentialPath, JSON.stringify(credentials, null, 2) + '\n', { mode: 0o600 });
  await request('Cấp quyền đúng trận', `https://${project}-default-rtdb.firebaseio.com/matchAdmins/${match}/${credentials.uid}.json`, { method: 'PUT', headers, body: 'true' });
  console.log(`Đã tạo/kiểm tra tài khoản và cấp quyền đúng trận. Tệp riêng: ${credentialPath}`);
} catch (error) {
  // Only our fixed messages are safe to show; SDK/network exceptions can carry tokens.
  console.error(error.message?.startsWith('Đức cần') || error.message?.startsWith('Cần chạy') || error.message?.includes('HTTP ') || error.message?.startsWith('Không đọc được') ? error.message : 'Không hoàn tất cấp tài khoản. Kiểm tra phiên CLI, Auth Console và tệp riêng; không in debug chứa bí mật.');
  process.exitCode = 1;
}
