/**
 * public/_redirects の各規則に、末尾スラッシュの無い形も書いてあることの検査。
 *
 * 配信側は from を書いたとおりにしか照合しないので、`/tutorial/` だけを書くと
 * `/tutorial` は 404 になる。旧サイトへのリンクや検索エンジンの記録には
 * どちらの形も残っているため、両方を同じ転送先へ送る。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const rules = (await readFile(new URL('../public/_redirects', import.meta.url), 'utf8'))
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => {
    const [from, to, status] = l.split(/\s+/);
    return { from, to, status };
  });

test('スラッシュ付きの from には、スラッシュの無い from が同じ転送先で並ぶ', () => {
  const byFrom = new Map(rules.map((r) => [r.from, r]));
  const missing = [];
  for (const r of rules) {
    if (!r.from.endsWith('/') || r.from === '/') continue;
    const bare = byFrom.get(r.from.slice(0, -1));
    if (!bare || bare.to !== r.to || bare.status !== r.status) missing.push(r.from);
  }
  assert.deepEqual(missing, []);
});

test('旧チュートリアルの入口はスラッシュの有無によらず転送する', () => {
  const byFrom = new Map(rules.map((r) => [r.from, r]));
  assert.equal(byFrom.get('/tutorial')?.to, '/tutorials/');
  assert.equal(byFrom.get('/tutorial/')?.to, '/tutorials/');
});
