/**
 * 解説のサイドバーと /explanation/ の一覧ページの検査。
 *
 * サイドバー（src/lib/doc-nav.ts の EXPLANATION_PAGES）は手で並べているので、
 * ページを足しても載せ忘れることがある（SimpleStyle のページが載っていなかった）。
 * src/pages/explanation/ にあるページがどれもサイドバーに載り、一覧ページから
 * リンクされていることを止める。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDocNav } from '../src/lib/doc-nav.ts';

const dir = fileURLToPath(new URL('../src/pages/explanation/', import.meta.url));

/** src/pages/explanation/ のページの URL（索引ページを除く）。 */
const pageHrefs = async () => {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((e) => e.isFile() && /\.(md|mdx|astro)$/.test(e.name))
    .map((e) => path.relative(dir, path.join(e.parentPath ?? e.path, e.name)))
    .map((rel) => rel.replace(/\.(md|mdx|astro)$/, '').replace(/(^|\/)index$/, ''))
    .filter((slug) => slug !== '')
    .map((slug) => `/explanation/${slug}/`)
    .sort();
};

test('解説のページは、どれもサイドバーに 1 回だけ載る', async () => {
  const nav = buildDocNav('explanation', '/explanation/').links.map((l) => l.href);
  assert.equal(new Set(nav).size, nav.length);
  assert.deepEqual([...nav].sort(), await pageHrefs());
});

test('GeoJSON とは のページは SimpleStyle とは より前に載る', () => {
  const nav = buildDocNav('explanation', '/explanation/').links.map((l) => l.href);
  const geojson = nav.indexOf('/explanation/geojson/');
  assert.ok(geojson >= 0);
  assert.ok(geojson < nav.indexOf('/explanation/simplestyle/'));
});

test('解説のページは、/explanation/ の一覧ページからリンクされている（Embed v1 の移行の個別ページを除く）', async () => {
  const index = await readFile(path.join(dir, 'index.md'), 'utf8');
  for (const href of await pageHrefs()) {
    if (href.startsWith('/explanation/embed-migration/v1-to-')) continue;
    assert.ok(index.includes(`](${href})`), href);
  }
});
