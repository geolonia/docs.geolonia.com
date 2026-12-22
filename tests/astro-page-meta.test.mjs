/**
 * .astro で書いたページが OGP 画像の生成対象に入っていることの検査。
 *
 * OGP 画像は src/pages/og/[...route].ts が .md / .mdx の frontmatter と
 * src/lib/astro-page-meta.mjs の astroOgPages() から作る。一方で og:image の URL は
 * レイアウトがすべてのページに付けるので、.astro のページを足して astroOgPages() に
 * 載せ忘れると、og:image が生成されない画像を指す。ビルド後の検査
 * （scripts/check-links.mjs）でも分かるが、ここではビルドせずに先に見つける。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { astroOgPages } from '../src/lib/astro-page-meta.mjs';
import { PROVIDERS } from '../src/lib/cost-reduction/calc.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const pagesDir = path.join(root, 'src/pages');

// OGP 画像を持たないページ。og/ は画像そのもの、demos/ は iframe 用で DocLayout を使わない。
const EXCLUDED_DIRS = ['og', 'demos'];

const astroPages = () => {
  const out = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      const rel = path.relative(pagesDir, full);
      if (e.isDirectory()) {
        if (!EXCLUDED_DIRS.includes(rel)) walk(full);
      } else if (e.name.endsWith('.astro')) out.push(rel);
    }
  };
  walk(pagesDir);
  return out.sort();
};

test('DocLayout を使う .astro のページはすべて astroOgPages() にある', () => {
  const keys = Object.keys(astroOgPages());
  const providerSlugs = Object.values(PROVIDERS).map((p) => p.slug);
  for (const rel of astroPages()) {
    const src = fs.readFileSync(path.join(pagesDir, rel), 'utf8');
    if (!src.includes('DocLayout')) continue;
    // 動的ルートは URL ごとに 1 件ずつ展開されているかを見る
    const expected = rel === 'pricing/[provider].astro'
      ? providerSlugs.map((s) => `/src/pages/pricing/${s}.astro`)
      : [`/src/pages/${rel}`];
    assert.ok(!/\[/.test(rel) || rel === 'pricing/[provider].astro', `${rel}: 動的ルートの展開をこのテストに足してください`);
    for (const k of expected) assert.ok(keys.includes(k), `${k} が astroOgPages() にありません`);
  }
});

test('各ページは astro-page-meta.mjs の値を DocLayout に渡している（画像とページの文言がずれない）', () => {
  for (const rel of astroPages()) {
    const src = fs.readFileSync(path.join(pagesDir, rel), 'utf8');
    if (!src.includes('DocLayout')) continue;
    assert.match(src, /from '[./]+\/lib\/astro-page-meta\.mjs'/, `${rel} が astro-page-meta.mjs を読んでいません`);
    assert.doesNotMatch(src, /const frontmatter = \{/, `${rel} が frontmatter をページの中で定義しています`);
  }
});

test('すべてのエントリーに title と description がある', () => {
  for (const [k, v] of Object.entries(astroOgPages())) {
    assert.ok(v.frontmatter.title, `${k} の title`);
    assert.ok(v.frontmatter.description, `${k} の description`);
  }
});
