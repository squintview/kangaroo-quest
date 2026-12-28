// Checks that keep the installable app consistent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { APP_VERSION } from '../js/version.js';

const root = new URL('..', import.meta.url).pathname;
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const sw = readFileSync(join(root, 'sw.js'), 'utf8');

test('service worker caches every app file (so nothing breaks offline)', () => {
  const appFiles = [...walk(join(root, 'js')), ...walk(join(root, 'css')), ...walk(join(root, 'icons'))]
    .map((p) => './' + relative(root, p)).filter((p) => !p.endsWith('.DS_Store'));
  appFiles.push('./index.html', './manifest.webmanifest');
  for (const f of appFiles) assert.ok(sw.includes(`'${f}'`), `sw.js FILES is missing ${f}`);
  const listed = [...sw.matchAll(/'(\.\/[^']+)'/g)].map((m) => m[1]);
  for (const f of listed) assert.ok(existsSync(join(root, f)), `sw.js lists a file that does not exist: ${f}`);
});

test('service worker version matches the app version', () => {
  assert.ok(sw.includes(`const VERSION = '${APP_VERSION}'`), 'bump VERSION in sw.js and js/version.js together');
});

test('manifest and iPad meta tags are present', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const manifest = JSON.parse(readFileSync(join(root, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(html.includes('apple-mobile-web-app-capable'));
  assert.ok(html.includes('apple-touch-icon'));
  for (const i of manifest.icons) assert.ok(existsSync(join(root, i.src)), `missing icon ${i.src}`);
});

test('no browser dialogs (they freeze a Home Screen app) and no external requests', () => {
  for (const f of walk(join(root, 'js'))) {
    const src = readFileSync(f, 'utf8');
    assert.ok(!/\b(alert|confirm|prompt)\(/.test(src), `${relative(root, f)} uses a blocking dialog`);
    assert.ok(!/https?:\/\//.test(src.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')), `${relative(root, f)} references an external URL`);
  }
});
