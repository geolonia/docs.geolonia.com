/**
 * リファレンスの左のナビ（src/lib/api-nav.ts の buildApiTree）の検査。
 *
 * リンクは末尾スラッシュ付きの URL を指す。付けないと、リファレンスの各ページの
 * ナビから毎回 308 のリダイレクトを経由し、検索エンジンにも両方の形が知られる。
 * 本文のリンクは tests/internal-link-slash.test.mjs で見ている。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApiTree } from '../src/lib/api-nav.ts';

const modules = {
  '../pages/reference/core/index.md': {},
  '../pages/reference/core/Class.GeoloniaMap.md': {},
  '../pages/reference/core/TypeAlias.ColorMap.md': {},
  '../pages/reference/suite/geolonia.Namespace.maps.md': {},
};

const items = (tree) =>
  tree.flatMap((pkg) => [pkg.index, ...pkg.groups.flatMap((g) => g.items)].filter(Boolean));

test('ナビのリンクは末尾スラッシュ付き', () => {
  const hrefs = items(buildApiTree(modules, '/reference/core')).map((i) => i.href);
  assert.ok(hrefs.length >= 3, `リンクが少なすぎる: ${hrefs}`);
  assert.ok(hrefs.includes('/reference/core/Class.GeoloniaMap/'));
  assert.deepEqual(hrefs.filter((h) => !h.endsWith('/')), []);
});

test('現在のページの印は、スラッシュを除いたパスで付く', () => {
  // ApiNav.astro は Astro.url.pathname から末尾スラッシュを落として渡す。
  const tree = buildApiTree(modules, '/reference/core/Class.GeoloniaMap');
  const current = items(tree).filter((i) => i.current).map((i) => i.href);
  assert.deepEqual(current, ['/reference/core/Class.GeoloniaMap/']);
});

test('概要のページの印も付く', () => {
  const tree = buildApiTree(modules, '/reference/core');
  const current = items(tree).filter((i) => i.current).map((i) => i.href);
  assert.deepEqual(current, ['/reference/core/']);
});
