/**
 * 「OpenStreetMap の地図を商用のサイトで使うには」（#329）の検査。
 * 規約は公式の文書を引いて書き、確かめた日を残す。商用の利用を禁じているとは書かない。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/pages/explanation/openstreetmap.md', import.meta.url), 'utf8');

test('OpenStreetMap のページは、公式の 3 つの文書にリンクし、ポリシーを確かめた日を書く', () => {
  for (const url of [
    'https://www.openstreetmap.org/copyright',
    'https://osmfoundation.org/wiki/Licence/Attribution_Guidelines',
    'https://operations.osmfoundation.org/policies/tiles/',
  ]) {
    assert.ok(source.includes(`](${url})`), url);
  }
  assert.match(source, /\d{4} 年 \d{1,2} 月 \d{1,2} 日に確かめた/);
});

test('OpenStreetMap のページは、商用の利用が禁止だとは書かない', () => {
  assert.doesNotMatch(source, /商用[^。]*(禁止|禁じられ|禁じて(?!は)|できません|使えません)/);
});

test('OpenStreetMap のページは、ほかの地図の配信元を名指ししない', () => {
  for (const name of ['Mapbox', 'MapTiler', 'Stadia', 'Thunderforest', 'OpenFreeMap', 'Google']) {
    assert.ok(!source.includes(name), name);
  }
});

test('OpenStreetMap のページは、出典の決まりとして利用のルールとよくある質問にリンクする', () => {
  assert.ok(source.includes('](/explanation/usage-rules/'));
  assert.ok(source.includes('](/explanation/faq/)'));
  assert.ok(source.includes('](/tutorials/)'));
});
