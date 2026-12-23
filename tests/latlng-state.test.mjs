/**
 * src/lib/latlng/state.mjs の単体テスト。緯度経度とは（/explanation/latlng/）のツールの、
 * 操作の前後関係と待ち時間の扱い。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_MAP_LATITUDE, createGeneration, exceedsMapLatitude, withTimeout } from '../src/lib/latlng/state.mjs';

test('後から始めた操作があると、前の操作の世代は古くなる', () => {
  const gen = createGeneration();
  const address = gen.next(); // 住所を検索する
  assert.equal(gen.isCurrent(address), true);
  const coord = gen.next(); // 結果が届く前に緯度経度を入力する
  assert.equal(gen.isCurrent(address), false);
  assert.equal(gen.isCurrent(coord), true);
});

test('遅れて届いた結果は、後の操作を上書きしない', async () => {
  const gen = createGeneration();
  let center = 'start';
  const apply = async (value, delay) => {
    const token = gen.next();
    await new Promise((r) => setTimeout(r, delay));
    if (gen.isCurrent(token)) center = value;
  };
  await Promise.all([apply('address', 30), apply('coord', 5)]);
  assert.equal(center, 'coord');
});

test('同じボタンを二度押したときは、後の 1 回の結果だけを使う', () => {
  const gen = createGeneration();
  const first = gen.next();
  const second = gen.next();
  assert.deepEqual([gen.isCurrent(first), gen.isCurrent(second)], [false, true]);
});

test('地図の中心に置ける緯度は ±85.051129 まで', () => {
  assert.equal(MAX_MAP_LATITUDE, 85.051129);
  assert.equal(exceedsMapLatitude(85.051129), false);
  assert.equal(exceedsMapLatitude(-85.051129), false);
  assert.equal(exceedsMapLatitude(85.06), true);
  assert.equal(exceedsMapLatitude(-90), true);
  assert.equal(exceedsMapLatitude(35.681236), false);
});

test('期限までに決まれば、その値で resolve する', async () => {
  assert.equal(await withTimeout(Promise.resolve('ok'), 50), 'ok');
});

test('期限までに決まらなければ reject する', async () => {
  const never = new Promise(() => {});
  await assert.rejects(withTimeout(never, 10, 'map timeout'), /map timeout/);
});

test('期限の前に reject されたら、その理由で reject する', async () => {
  await assert.rejects(withTimeout(Promise.reject(new Error('style failed')), 50), /style failed/);
});
