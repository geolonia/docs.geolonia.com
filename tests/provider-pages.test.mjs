/**
 * 他社の料金のページ（/pricing/google-maps/、/pricing/mapbox/）の検査。
 *
 * 1 社だけを取り上げないよう、どの社のページも同じテンプレートから作り、
 * サイドバー・/pricing/・/pricing/cost-reduction/ のどれからも全社へリンクする（#317）。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PROVIDERS, providerPages } from '../src/lib/cost-reduction/calc.mjs';
import { buildDocNav } from '../src/lib/doc-nav.ts';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('どの社にも、URL に使える重複しない slug がある', () => {
  const slugs = Object.values(PROVIDERS).map((p) => p.slug);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.equal(new Set(slugs).size, slugs.length);
});

test('料金のページの一覧は、PROVIDERS の全社を同じ形で含む', () => {
  assert.deepEqual(
    providerPages(),
    Object.entries(PROVIDERS).map(([id, p]) => ({ id, href: `/pricing/${p.slug}/`, title: `${p.label} の料金` })),
  );
});

test('どの社のページも 1 つのテンプレートから作り、社ごとのページファイルは無い', async () => {
  const files = await readdir(new URL('../src/pages/pricing/', import.meta.url));
  const template = await read('src/pages/pricing/[provider].astro');
  assert.match(template, /export function getStaticPaths\(\) \{\s*return Object\.entries\(PROVIDERS\)\.map\(/);
  for (const p of Object.values(PROVIDERS)) {
    assert.ok(!files.some((f) => f.replace(/\.[^.]+$/, '') === p.slug), `${p.slug} 専用のページファイルがある`);
    assert.ok(!files.includes(p.slug), `${p.slug} のディレクトリがある`);
  }
});

test('料金のサイドバーは、全社の料金のページへリンクする', () => {
  const hrefs = buildDocNav('pricing', '/pricing').links.map((l) => l.href);
  for (const pg of providerPages()) assert.ok(hrefs.includes(pg.href), pg.href);
});

test('料金のサイドバーは、表示中の社のページに印を付ける', () => {
  for (const pg of providerPages()) {
    const current = buildDocNav('pricing', pg.href.replace(/\/$/, '')).links.filter((l) => l.current);
    assert.deepEqual(current.map((l) => l.href), [pg.href]);
  }
});

// 両ページのリンクは providerPages() から作るので、ソースではその呼び出しを確かめる。
// 社ごとの URL を手で書くと、片方の社だけを載せられてしまう。
for (const path of ['src/pages/pricing/index.mdx', 'src/pages/pricing/cost-reduction.astro']) {
  test(`${path} は、全社の料金のページへのリンクを providerPages() から作る`, async () => {
    const source = await read(path);
    assert.match(source, /providerPages\(\)/);
    assert.match(source, /\.map\(\((?:p|pg), i\) => <>\{i > 0 && '、'\}<a href=\{(?:p|pg)\.href\}>\{(?:p|pg)\.title\}<\/a><\/>\)/);
    for (const p of Object.values(PROVIDERS)) {
      assert.ok(!source.includes(`/pricing/${p.slug}/`), `${p.slug} の URL を手で書いている`);
    }
  });
}
