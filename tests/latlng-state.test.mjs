/**
 * src/lib/latlng/state.mjs の単体テスト。緯度経度とは（/explanation/latlng/）のツールの、
 * 操作の前後関係と待ち時間の扱い。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { centerMoved, centerWasClamped, createGeneration, isFromMarker, loadWithDeadline } from '../src/lib/latlng/state.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 外から resolve と reject を呼べる promise。 */
const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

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
    await sleep(delay);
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

test('中心の緯度が入力と違えば、端で止められたとみなす', () => {
  assert.equal(centerWasClamped(35.681236, 35.681236), false);
  assert.equal(centerWasClamped(35.681236, 35.68123600000001), false);
  assert.equal(centerWasClamped(90, 85.051056), true);
  // 縮小した状態では、もっと内側の緯度でも止められる
  assert.equal(centerWasClamped(84, 79.3), true);
  assert.equal(centerWasClamped(-84, -79.3), true);
});

test('期限の前に読み込めたら、wait() は値を返し、期限の知らせは来ない', async () => {
  const load = loadWithDeadline(Promise.resolve('map'), 30);
  assert.equal(await load.wait(), 'map');
  assert.equal(load.state(), 'loaded');
  let timedOut = false;
  load.timedOut.then(() => {
    timedOut = true;
  });
  await sleep(50);
  assert.equal(timedOut, false);
  assert.equal(load.state(), 'loaded');
});

test('期限を過ぎたら知らせ、そのあとで読み込めたら使えるようになる', async () => {
  const d = deferred();
  const load = loadWithDeadline(d.promise, 20);
  // 期限の前に待ち始めた操作は、期限で null を受け取る
  const early = load.wait();
  await load.timedOut;
  assert.equal(load.state(), 'timeout');
  assert.equal(await early, null);
  assert.equal(await load.wait(), null);
  // 期限のあとで読み込めた
  d.resolve('map');
  assert.equal(await load.loaded, 'map');
  assert.equal(load.state(), 'loaded');
  assert.equal(await load.wait(), 'map');
});

test('読み込みに失敗したら、wait() は null を返し、loaded は reject する', async () => {
  const load = loadWithDeadline(Promise.reject(new Error('style failed')), 50);
  assert.equal(await load.wait(), null);
  assert.equal(load.state(), 'failed');
  await assert.rejects(load.loaded, /style failed/);
});

test('中心が動いたときだけ、読者の操作として数える', () => {
  const tokyo = { lat: 35.681236, lng: 139.767125 };
  // 中心を軸にした拡大縮小と回転では、中心は変わらない（計算の誤差だけ）
  assert.equal(centerMoved(tokyo, { lat: 35.681236, lng: 139.767125 }), false);
  assert.equal(centerMoved(tokyo, { lat: 35.681236 + 1e-12, lng: 139.767125 - 1e-12 }), false);
  // ドラッグや矢印キーでは中心が動く
  assert.equal(centerMoved(tokyo, { lat: 35.6813, lng: 139.767125 }), true);
  assert.equal(centerMoved(tokyo, { lat: 35.681236, lng: 139.7672 }), true);
});

test('マーカーの要素の中で起きたクリックを見分ける', () => {
  const inMarker = { closest: (sel) => (sel === '.maplibregl-marker' ? {} : null) };
  const onCanvas = { closest: () => null };
  assert.equal(isFromMarker(inMarker), true);
  assert.equal(isFromMarker(onCanvas), false);
  assert.equal(isFromMarker(null), false);
  assert.equal(isFromMarker(undefined), false);
  // closest を持たない target（テキストノードなど）
  assert.equal(isFromMarker({}), false);
});
