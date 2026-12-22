/**
 * scripts/check-links.mjs が、ページを指すのに末尾スラッシュの無いサイト内リンクで
 * 落ちることの検査。
 *
 * 本文のリンクは internal-link-slash.test.mjs が、リファレンスのサイドバーは
 * api-nav.test.mjs が見ている。レイアウトやコンポーネントが組み立てるリンクは
 * ビルド結果にしか現れないので、dist/ を読む check-links.mjs で見る。
 * ここでは小さな dist/ を一時ディレクトリに作り、スクリプトをそこで動かす。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const script = fileURLToPath(new URL('../scripts/check-links.mjs', import.meta.url));

const page = (body) => `<!DOCTYPE html><html><body>${body}</body></html>`;

/** files: dist/ からの相対パス → 中身。スクリプトの終了コードと出力を返す。 */
const check = async (files) => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'check-links-'));
  try {
    for (const [rel, body] of Object.entries(files)) {
      const full = path.join(root, 'dist', rel);
      await mkdir(path.dirname(full), { recursive: true });
      await writeFile(full, body);
    }
    try {
      const { stdout, stderr } = await run(process.execPath, [script], { cwd: root });
      return { code: 0, out: stdout + stderr };
    } catch (e) {
      return { code: e.code, out: String(e.stdout) + String(e.stderr) };
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
};

const site = (body) => ({
  'index.html': page(body),
  'guide/index.html': page(''),
  'feed.xml': '<rss/>',
  'data/points.geojson': '{}',
  'images/logo.png': '',
  '_redirects': '/old /guide/ 301\n',
});

test('スラッシュ付きのリンクだけなら通る', async () => {
  const r = await check(site('<a href="/guide/">x</a><a href="/guide/#a">y</a><a href="/guide/?q=1">z</a>'));
  assert.equal(r.code, 0, r.out);
});

test('ページを指すのにスラッシュの無いリンクで落ち、ページとリンクを示す', async () => {
  const r = await check(site('<a href="/guide">x</a>'));
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /\/guide\b/);
  assert.match(r.out, /index\.html/);
});

test('フラグメントやクエリが付いていても、スラッシュが無ければ落ちる', async () => {
  for (const href of ['/guide#a', '/guide?q=1']) {
    const r = await check(site(`<a href="${href}">x</a>`));
    assert.equal(r.code, 1, `${href}: ${r.out}`);
  }
});

test('ファイルへのリンクは対象外', async () => {
  const r = await check(
    site('<a href="/feed.xml">x</a><a href="/data/points.geojson">y</a><img src="/images/logo.png">'),
  );
  assert.equal(r.code, 0, r.out);
});

test('_redirects でだけ解決するリンクは意図したものなので対象外', async () => {
  const r = await check(site('<a href="/old">x</a>'));
  assert.equal(r.code, 0, r.out);
});

test('href 以外（src）は対象外', async () => {
  const r = await check(site('<iframe src="/guide"></iframe>'));
  assert.equal(r.code, 0, r.out);
});

test('スラッシュの検査は属性名が href ちょうどのものだけ（data-href や xlink:href は対象外）', async () => {
  const r = await check(
    site('<button data-href="/guide">x</button><svg><a xlink:href="/guide">y</a></svg><iframe data-src="/guide"></iframe>'),
  );
  assert.equal(r.code, 0, r.out);
});

test('リンク切れの検査は data-src や xlink:href も見る', async () => {
  for (const html of ['<iframe data-src="/missing/"></iframe>', '<svg><a xlink:href="/missing/">x</a></svg>']) {
    const r = await check(site(html));
    assert.equal(r.code, 1, `${html}: ${r.out}`);
    assert.match(r.out, /\/missing\//);
  }
});

test('リンク切れの検査はこれまでどおり効く', async () => {
  const r = await check(site('<a href="/missing/">x</a>'));
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /\/missing\//);
});

test('リンク切れの検査は dist/ の外を指すパスを認めない', async () => {
  const r = await check({ ...site('<a href="/%2e%2e/package.json">x</a>'), '../package.json': '{}' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /package\.json/);
});
