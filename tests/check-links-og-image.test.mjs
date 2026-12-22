/**
 * scripts/check-links.mjs が、og:image が dist/ に無い画像を指しているページで落ちることの検査。
 * og:image は絶対 URL なので、サイト内リンクの検査（`/` 始まり）には掛からない。
 * 小さな dist/ を一時ディレクトリに作り、スクリプトをそこで動かす。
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

const page = (head) => `<!DOCTYPE html><html><head>${head}</head><body></body></html>`;
const og = (url) => `<meta property="og:image" content="${url}" />`;

/** files: dist/ からの相対パス → 中身。スクリプトの終了コードと出力を返す。 */
const check = async (files) => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'check-links-og-'));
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

test('og:image の画像が dist/ にあれば通る', async () => {
  const r = await check({
    'index.html': page(og('https://docs.geolonia.com/og/index.png')),
    'og/index.png': '',
  });
  assert.equal(r.code, 0, r.out);
});

test('og:image の画像が dist/ に無ければ落ち、画像とページを示す', async () => {
  const r = await check({
    'pricing/cost-reduction/index.html': page(og('https://docs.geolonia.com/og/pricing/cost-reduction.png')),
  });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /og:image/);
  assert.match(r.out, /\/og\/pricing\/cost-reduction\.png/);
  assert.match(r.out, /pricing\/cost-reduction\/index\.html/);
});

test('属性の順序が逆でも、引用符が単一でも検出する', async () => {
  for (const tag of [
    `<meta content="https://docs.geolonia.com/og/a.png" property="og:image">`,
    `<meta property='og:image' content='https://docs.geolonia.com/og/a.png'>`,
  ]) {
    const r = await check({ 'index.html': page(tag) });
    assert.equal(r.code, 1, `${tag}: ${r.out}`);
    assert.match(r.out, /\/og\/a\.png/);
  }
});

test('他のサイトの og:image と、og:image:width などは対象外', async () => {
  const r = await check({
    'index.html': page(
      og('https://example.com/og/x.png') +
        '<meta property="og:image:width" content="1200" /><meta property="og:url" content="https://docs.geolonia.com/nothing.png" />',
    ),
  });
  assert.equal(r.code, 0, r.out);
});

test('画像はパスと同じ名前のファイルだけを認める（.html や /index.html の補完はしない）', async () => {
  for (const rel of ['og/a.png.html', 'og/a.png/index.html']) {
    const r = await check({
      'index.html': page(og('https://docs.geolonia.com/og/a.png')),
      [rel]: '<html></html>',
    });
    assert.equal(r.code, 1, `${rel}: ${r.out}`);
    assert.match(r.out, /\/og\/a\.png/);
  }
});

test('dist/ の外を指すパスや、デコードできないパスは画像が無いものとして落とす', async () => {
  for (const url of ['https://docs.geolonia.com/%2e%2e%2fpackage.json', 'https://docs.geolonia.com/og/100%.png']) {
    const r = await check({
      'index.html': page(og(url)),
      // dist/ の外（一時ディレクトリの直下）に実在するファイル
      '../package.json': '{}',
    });
    assert.equal(r.code, 1, `${url}: ${r.out}`);
    assert.match(r.out, /og:image の画像が dist\/ にありません/, url);
  }
});
