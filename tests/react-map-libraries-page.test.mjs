/**
 * 「React の地図ライブラリの選び方」（#347）の検査。
 * どのライブラリも同じ構成で並べ、Google Maps と Mapbox は同じ分量で書く。
 * 他社の価格は転記せず、料金のページへリンクする。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/pages/explanation/react-map-libraries.md', import.meta.url), 'utf8');

const LIBRARIES = [
  '@geolonia/maps-react',
  '@vis.gl/react-maplibre',
  '@vis.gl/react-google-maps',
  '@vis.gl/react-mapbox',
  'react-leaflet',
];

/** `## ` で始まる節のうち、見出しにライブラリ名を含むものの本文（次の `## ` まで）。 */
const section = (name) => {
  const parts = source.split(/^## /m);
  const found = parts.filter((p) => p.split('\n')[0].includes(`\`${name}\``));
  assert.equal(found.length, 1, `${name} の節はちょうど 1 つ`);
  return found[0];
};

/** 節の中の小見出し（`### `）の並び。 */
const subheadings = (body) => [...body.matchAll(/^### (.+)$/gm)].map((m) => m[1]);

test('どのライブラリの節も、同じ小見出しを同じ順で持つ', () => {
  const expected = subheadings(section(LIBRARIES[0]));
  assert.ok(expected.length >= 3, expected.join(','));
  for (const name of LIBRARIES) {
    assert.deepEqual(subheadings(section(name)), expected, name);
  }
});

test('Google Maps と Mapbox の節は、ほぼ同じ分量で書く', () => {
  const prose = (body) => body.replace(/```[\s\S]*?```/g, '').length;
  const google = prose(section('@vis.gl/react-google-maps'));
  const mapbox = prose(section('@vis.gl/react-mapbox'));
  assert.ok(Math.abs(google - mapbox) / Math.max(google, mapbox) < 0.2, `${google} vs ${mapbox}`);
});

test('料金は転記せず、料金のページと公式の料金のページへリンクする', () => {
  for (const url of [
    '/pricing/',
    '/pricing/google-maps/',
    '/pricing/mapbox/',
    'https://developers.google.com/maps/billing-and-pricing/pricing',
    'https://www.mapbox.com/pricing',
  ]) {
    assert.ok(source.includes(`](${url})`), url);
  }
  assert.doesNotMatch(source, /[$＄]\s?\d|\d+\s?(円|ドル)/);
});

test('確かめた日と、Geolonia が maps-react を開発していることを冒頭に書く', () => {
  const head = source.split(/^## /m)[0];
  assert.match(head, /\d{4} 年 \d{1,2} 月 \d{1,2} 日/);
  assert.match(head, /Geolonia/);
  assert.match(head, /開発/);
});

test('評価の言葉と、ダウンロード数やスター数を使わない', () => {
  for (const word of ['遅い', '古い', '最強', 'おすすめ', 'ダウンロード数', 'スター数', 'GitHub のスター']) {
    assert.ok(!source.includes(word), word);
  }
});
