import { mkdir, copyFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'public');
await rm(output, { recursive: true, force: true });
// Only copy a fixed allowlist of static assets; credentials, docs and tooling
// cannot accidentally become Hosting assets.
for (const [source, destination] of [
  ['legacy/sblt-midfeed-2026-11-05', ''],
  ['legacy/sblt-midfeed-2026-11-05', 'sblt-midfeed-2026-11-05'],
  ['.', 'sblt-xomnghien-2026-10-29'],
  ['be-shopee', 'be-shopee']
]) {
  await mkdir(path.join(output, destination), { recursive: true });
  for (const name of ['index.html', 'app.js', 'styles.css']) {
    await copyFile(path.join(root, source, name), path.join(output, destination, name));
  }
}
await mkdir(path.join(output, 'be-shopee/assets'), { recursive: true });
for (const name of ['be-logo.png', 'shopee-logo.svg']) {
  await copyFile(path.join(root, 'be-shopee/assets', name), path.join(output, 'be-shopee/assets', name));
}
console.log('Hosting: 14 static files, including local brand logos; existing match routes preserved.');
