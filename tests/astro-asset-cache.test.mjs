/**
 * /_astro/ のハッシュ付きファイルを長くキャッシュさせる（#149）の検査。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

test('_headers は /_astro/* を 1 年、immutable でキャッシュさせる', async () => {
  const headers = await readFile(new URL('../public/_headers', import.meta.url), 'utf8');
  assert.match(headers, /^\/_astro\/\*\n {2}Cache-Control: public, max-age=31536000, immutable$/m);
});

test('public/ に _astro ディレクトリを置かない（ハッシュの無いファイルが長くキャッシュされる）', async () => {
  const entries = await readdir(new URL('../public/', import.meta.url));
  assert.ok(!entries.includes('_astro'));
});
