import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const page = await readFile(
  new URL('../src/pages/howto/admin-boundaries.mdx', import.meta.url),
  'utf8',
);

const CREDIT =
  '出典：[「国土数値情報（行政区域データ）」（国土交通省）](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html)を加工して作成';

test('行政区域のページは、すべての例の地図のすぐ下に出典を書いている', () => {
  const afterDemos = page.split('</LiveCode>').slice(1);
  assert.ok(afterDemos.length > 0, '例が 1 つも見つからない');
  afterDemos.forEach((after, i) => {
    assert.ok(after.trimStart().startsWith(CREDIT), `${i + 1} つ目の例のすぐ下に出典が無い`);
  });
});
