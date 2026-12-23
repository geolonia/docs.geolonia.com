/**
 * src/lib/latlng/format.mjs の単体テスト。緯度経度とは（/explanation/latlng/）のツールの整形と変換。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  decimalToDms,
  dmsToDecimal,
  formatDms,
  formatEmbedAttrs,
  formatLatLng,
  formatLngLatArray,
  formatSuiteLiteral,
  metersPerDegree,
  normalizeLatLng,
  parseLatLng,
  roundCoord,
} from '../src/lib/latlng/format.mjs';

const TOKYO = { lat: 35.681236, lng: 139.767125 };

test('4 つの形式で、緯度と経度を決まった順に並べる', () => {
  assert.equal(formatLatLng(TOKYO), '35.681236, 139.767125');
  assert.equal(formatLngLatArray(TOKYO), '[139.767125, 35.681236]');
  assert.equal(formatEmbedAttrs(TOKYO), 'data-lat="35.681236" data-lng="139.767125"');
  assert.equal(formatSuiteLiteral(TOKYO), '{ lat: 35.681236, lng: 139.767125 }');
});

test('小数点以下 6 桁に丸め、末尾の 0 と -0 を出さない', () => {
  assert.equal(roundCoord(35.6812364999), '35.681236');
  assert.equal(roundCoord(35.6812365001), '35.681237');
  assert.equal(roundCoord(35.5), '35.5');
  assert.equal(roundCoord(-0.0000001), '0');
  assert.equal(formatLatLng({ lat: 35.1234567, lng: 139 }), '35.123457, 139');
});

test('経度は -180〜180 に巻き戻し、緯度は ±90 に収める', () => {
  assert.deepEqual(normalizeLatLng({ lat: 35, lng: 139.5 + 360 }), { lat: 35, lng: 139.5 });
  assert.deepEqual(normalizeLatLng({ lat: 35, lng: -220 }), { lat: 35, lng: 140 });
  assert.equal(normalizeLatLng({ lat: 35, lng: 180 }).lng, 180);
  assert.equal(normalizeLatLng({ lat: 35, lng: -180 }).lng, -180);
  assert.equal(normalizeLatLng({ lat: 95, lng: 0 }).lat, 90);
  assert.equal(formatLngLatArray({ lat: 35.5, lng: 499.5 }), '[139.5, 35.5]');
});

test('十進の度を度分秒に分け、秒の丸めで 60 になったら繰り上げる', () => {
  assert.deepEqual(decimalToDms(35.681236), { negative: false, deg: 35, min: 40, sec: 52.45 });
  assert.deepEqual(decimalToDms(-0.5), { negative: true, deg: 0, min: 30, sec: 0 });
  // 59.9999 秒は 2 桁に丸めると 60 秒になる
  assert.deepEqual(decimalToDms(35 + 59 / 60 + 59.9999 / 3600), { negative: false, deg: 36, min: 0, sec: 0 });
});

test('度分秒から十進の度を求める', () => {
  assert.equal(dmsToDecimal(35, 30, 0), 35.5);
  assert.equal(dmsToDecimal(139, 45, 36), 139.76);
  assert.equal(dmsToDecimal(33, 30, 0, true), -33.5);
  // 負の度を渡しても、分と秒は絶対値に足してから符号を付ける（-32.5 にしない）
  assert.equal(dmsToDecimal(-33, 30, 0), -33.5);
  assert.equal(dmsToDecimal(-0, 30, 0), -0.5);
  assert.equal(dmsToDecimal(-33, 30, 0, true), -33.5);
  // 往復しても 6 桁の範囲で元に戻る
  const { deg, min, sec } = decimalToDms(TOKYO.lng, 4);
  assert.equal(roundCoord(dmsToDecimal(deg, min, sec)), '139.767125');
});

test('度分秒の表記に北緯、南緯、東経、西経を付ける', () => {
  assert.equal(formatDms(TOKYO), '北緯 35°40′52.45″ 東経 139°46′1.65″');
  assert.equal(formatDms({ lat: -33.5, lng: -70.25 }), '南緯 33°30′0″ 西経 70°15′0″');
});

test('「緯度, 経度」の文字列を読む', () => {
  assert.deepEqual(parseLatLng('35.681236, 139.767125'), TOKYO);
  assert.deepEqual(parseLatLng(' 35.681236 139.767125 '), TOKYO);
  assert.deepEqual(parseLatLng('３５．６８１２３６，１３９．７６７１２５'), TOKYO);
  assert.deepEqual(parseLatLng('-33.5,-70.25'), { lat: -33.5, lng: -70.25 });
});

test('読めない文字列と範囲の外の値は null', () => {
  assert.equal(parseLatLng(''), null);
  assert.equal(parseLatLng('35.68'), null);
  assert.equal(parseLatLng('35.68, 139.76, 10'), null);
  assert.equal(parseLatLng('東京駅'), null);
  assert.equal(parseLatLng('35.68, 139.76abc'), null);
  // [経度, 緯度] の順に貼ると緯度が 90 を超えるので読まない
  assert.equal(parseLatLng('139.767125, 35.681236'), null);
  assert.equal(parseLatLng('35, 181'), null);
});

test('1 度あたりの距離は、緯度 35 度で緯度方向が約 111 km、経度方向が約 91 km', () => {
  const m = metersPerDegree(35);
  assert.equal(Math.round(m.lat / 1000), 111);
  assert.equal(Math.round(m.lng / 1000), 91);
  // 赤道では経度 1 度も約 111 km、緯度が上がるほど経度 1 度は短くなる
  assert.equal(Math.round(metersPerDegree(0).lng / 1000), 111);
  assert.ok(metersPerDegree(45).lng < m.lng);
});
