/**
 * CTA のクリックで Mixpanel に送る値の検査。
 *
 * data-cta を付けたリンクはその値で送る。付いていなくても、本文から
 * app.geolonia.com（ダッシュボード）へ出るリンクは content-app-link として送る。
 * それ以外のリンクは送らない。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ctaClick from '../src/lib/cta-click.mjs';

const BASE = 'https://docs.geolonia.com/tutorials/embed/publish/';

test('data-cta があればその値を cta に使う', () => {
  const result = ctaClick('header-signup', 'https://app.geolonia.com/?lang=ja&utm_source=docs.geolonia.com#/signup', BASE);
  assert.equal(result.cta, 'header-signup');
});

test('data-cta の無い app.geolonia.com へのリンクは content-app-link', () => {
  const result = ctaClick(null, 'https://app.geolonia.com/', BASE);
  assert.equal(result.cta, 'content-app-link');
});

test('data-cta の無い他のリンクは送らない', () => {
  assert.equal(ctaClick(null, '/explanation/free-referers/', BASE), null);
  assert.equal(ctaClick(null, 'https://github.com/geolonia/embed', BASE), null);
  assert.equal(ctaClick(null, 'https://app-dev.geolonia.com/', BASE), null);
  assert.equal(ctaClick('', 'https://github.com/geolonia/embed', BASE), null);
});

test('遷移先はクエリを落として送る', () => {
  // utm_* が付いても付かなくても同じ遷移先として集計できるようにする。
  const result = ctaClick('header-signup', 'https://app.geolonia.com/?lang=ja&utm_source=docs.geolonia.com#/signup', BASE);
  assert.equal(result.destination, 'https://app.geolonia.com/#/signup');
});

test('data-cta があれば外部サイトへのリンクも送る', () => {
  const result = ctaClick('cost-reduction-migrate', 'https://github.com/geolonia/geolonia-agent-skills?tab=readme', BASE);
  assert.deepEqual(result, { cta: 'cost-reduction-migrate', destination: 'https://github.com/geolonia/geolonia-agent-skills' });
});

test('解釈できない href は送らない', () => {
  assert.equal(ctaClick(null, 'http://[', BASE), null);
});

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('ヘッダの 2 つの導線と移行ボタンに data-cta が付いている', async () => {
  const layout = await read('../src/layouts/BaseLayout.astro');
  assert.match(layout, /class="site-cta__link site-cta__signin" data-cta="header-signin"/);
  assert.match(layout, /class="site-cta__link site-cta__signup" data-cta="header-signup"/);
  const costReduction = await read('../src/pages/pricing/cost-reduction.astro');
  assert.match(costReduction, /data-cr="cta" data-cta="cost-reduction-migrate"/);
});

test('クリックは別オリジンへ移っても届くように sendBeacon ですぐ送る', async () => {
  const mixpanel = await read('../src/components/Mixpanel.astro');
  assert.match(mixpanel, /mixpanel\.track\('CTA Click', \{[\s\S]*?\}, \{ transport: 'sendBeacon', send_immediately: true \}\);/);
});
