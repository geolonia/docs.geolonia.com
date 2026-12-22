/**
 * MapLibre GL JS から Geolonia Maps の地図に切り替えるページ（#328）と、
 * サポートの対象に maps-core を含めること（#331）の検査。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const PAGE = 'src/pages/howto/migrate-from-maplibre.mdx';
const HREF = '/howto/migrate-from-maplibre/';

const codeBlocks = (source) => [...source.matchAll(/^```[a-z]*\n([\s\S]*?)^```$/gm)].map((m) => m[1]);

test('MapLibre のページのコードは、素の maplibregl.Map に Geolonia のスタイルを渡さない', async () => {
  const source = await read(PAGE);
  for (const code of codeBlocks(source)) {
    const usesPlainMap = /new (maplibregl\.)?Map\(/.test(code);
    if (!usesPlainMap) continue;
    assert.doesNotMatch(code, /geolonia\/|geolonia:\/\/|cdn\.geolonia\.com\/style|api\.geolonia\.com|apiKey/, `素の Map に Geolonia のスタイルを渡している:\n${code}`);
  }
});

test('MapLibre のページの移行後のコードは GeoloniaMap か geolonia.Map で地図を作る', async () => {
  const source = await read(PAGE);
  const blocks = codeBlocks(source);
  assert.ok(blocks.some((c) => /new GeoloniaMap\(/.test(c) && /from "@geolonia\/maps-core"/.test(c)));
  assert.ok(blocks.some((c) => /cdn\.geolonia\.com\/embed\/v6\/embed/.test(c) && /new geolonia\.Map\(/.test(c)));
});

test('MapLibre のページは、利用のルール、maps-core-access、ほかの移行のページ、Agent Skills にリンクする', async () => {
  const source = await read(PAGE);
  for (const href of ['/explanation/usage-rules/', '/howto/maps-core-access/', '/howto/migrate-from-mapbox/', '/howto/migrate-from-google-maps/', '/explanation/agent-skills/']) {
    assert.ok(source.includes(`](${href}`), href);
  }
  assert.match(source, /`geolonia-maplibre-migration`/);
});

test('MapLibre のページへ、maps-core-access、ほかの移行のページ、Agent Skills からリンクする', async () => {
  for (const path of ['src/pages/howto/maps-core-access.mdx', 'src/pages/howto/migrate-from-mapbox.mdx', 'src/pages/howto/migrate-from-google-maps.mdx', 'src/pages/explanation/agent-skills.md']) {
    assert.ok((await read(path)).includes(`](${HREF})`), path);
  }
});

test('サポートの対象の公式のライブラリに maps-core を含め、利用のルールと FAQ で同じ並びにする', async () => {
  const list = '公式のライブラリ（embed、maps-suite、maps-react、maps-core）';
  for (const path of ['src/pages/explanation/usage-rules.md', 'src/pages/explanation/faq.md']) {
    const source = await read(path);
    assert.ok(source.includes(list), path);
    assert.doesNotMatch(source, /公式のライブラリ（embed、maps-suite、maps-react）/, path);
    assert.ok(source.includes(`](${HREF})`), `${path} から MapLibre のページへのリンク`);
  }
});
