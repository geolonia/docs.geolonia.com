/**
 * embed のクラスタリングの既定値（#338）の検査。
 * embed v6 は data-cluster を書かなくても点をまとめる。まとめないときは data-cluster="off" を使う。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const pages = ['src/pages/howto/clustering.mdx', 'src/pages/tutorials/embed/data.mdx'];

test('embed のクラスタリングの説明は、既定でまとめることと data-cluster="off" を書く', async () => {
  for (const path of pages) {
    const source = await read(path);
    assert.match(source, /既定値/, path);
    assert.ok(source.includes('data-cluster="off"'), path);
  }
});

test('embed のクラスタリングを、data-cluster="on" を足すと有効になるものとして書かない', async () => {
  for (const path of pages) {
    const source = await read(path);
    assert.doesNotMatch(source, /data-cluster="on"` (を足すだけ|を指定すると|が書かれているか)/, path);
  }
});
