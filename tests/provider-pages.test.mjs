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
    Object.entries(PROVIDERS).map(([id, p]) => ({ id, href: `/pricing/${p.slug}/`, label: p.label, title: `${p.label} の料金` })),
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

test('料金のサイドバーは、全社の料金のページを「他のサービスの料金」にまとめる', () => {
  const nav = buildDocNav('pricing', '/pricing');
  assert.deepEqual(nav.groups.map((g) => g.label), ['他のサービスの料金']);
  assert.deepEqual(
    nav.groups[0].links.map((l) => [l.href, l.label]),
    providerPages().map((pg) => [pg.href, pg.label]),
  );
  // 他社のページはグループの中だけに出し、フラットなリンクには混ぜない
  const flat = nav.links.map((l) => l.href);
  for (const pg of providerPages()) assert.ok(!flat.includes(pg.href), pg.href);
});

test('料金のサイドバーは、表示中の社のページに印を付け、そのグループを開く', () => {
  for (const pg of providerPages()) {
    const nav = buildDocNav('pricing', pg.href.replace(/\/$/, ''));
    const current = nav.groups.flatMap((g) => g.links).filter((l) => l.current);
    assert.deepEqual(current.map((l) => l.href), [pg.href]);
    assert.equal(nav.groups[0].open, true);
    assert.ok(nav.links.every((l) => !l.current));
  }
});

// /pricing/ と /pricing/cost-reduction/ のリンクは ProviderPageLinks で出す。
// 部品は providerPages() の全件をそのまま並べ、絞り込まない。社ごとの URL を手で書くと、
// 片方の社だけを載せられてしまうので、ページ側にも書かせない。
test('ProviderPageLinks は providerPages() の全件を絞り込まずに並べる', async () => {
  const source = await read('src/components/ProviderPageLinks.astro');
  const body = source.split(/^---$/m).at(-1);
  assert.match(body, /^\{providerPages\(\)\.map\(/m);
  assert.doesNotMatch(body, /\.(filter|slice|splice|find)\(/);
});

for (const path of ['src/pages/pricing/index.mdx', 'src/pages/pricing/cost-reduction.astro']) {
  test(`${path} は、全社の料金のページへのリンクを ProviderPageLinks で出す`, async () => {
    const source = await read(path);
    assert.match(source, /<ProviderPageLinks \/>/);
    for (const p of Object.values(PROVIDERS)) {
      assert.ok(!source.includes(`/pricing/${p.slug}/`), `${p.slug} の URL を手で書いている`);
    }
  });
}
