/**
 * 本文のサイト内リンクが末尾スラッシュ付きの URL を指していることの検査。
 *
 * ページの URL はスラッシュ付きが正規形で、付けないリンクは毎回 308 の
 * リダイレクトを経由する。検索エンジンには同じページの 2 つの形が知られ、
 * Search Console で「リダイレクトがあるページ」として数えられる。
 *
 * src/pages/reference/ は scripts/to-reference.mjs が書き出したもので、
 * スラッシュはそのスクリプトが付ける。ここで落ちたら、手で直さずに
 * スクリプトを直して取り込み直す。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pagesDir = fileURLToPath(new URL('../src/pages/', import.meta.url));

const listMarkdown = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((e) => e.isFile() && /\.mdx?$/.test(e.name))
    .map((e) => path.join(e.parentPath ?? e.path, e.name));
};

/**
 * Markdown のリンク先のうち、サイト内のページを指すのにスラッシュで終わらない
 * ものを返す。拡張子の付いたファイル（/llms.txt、/og/*.png など）は対象外。
 * @param {string} body
 * @returns {string[]}
 */
export const slashlessLinks = (body) =>
  [...body.matchAll(/\]\((\/[^)\s]*)\)/g)]
    .map((m) => m[1])
    .filter((href) => {
      const pathname = href.split(/[?#]/)[0];
      if (pathname.endsWith('/')) return false;
      // リファレンスのページ名（TypeAlias.ColorMap）にも . が入るので、拡張子は列挙する。
      if (/\.(txt|xml|json|png|svg|ico|jpg|jpeg|webp|pdf|geojson|html|js|css)$/i.test(pathname)) return false;
      return true;
    });

test('判定: スラッシュの無いページへのリンクだけを拾う', () => {
  assert.deepEqual(slashlessLinks('[a](/reference/core/TypeAlias.ColorMap)'), ['/reference/core/TypeAlias.ColorMap']);
  assert.deepEqual(slashlessLinks('[a](/reference/core/TypeAlias.CircleOptions#color)'), ['/reference/core/TypeAlias.CircleOptions#color']);
  assert.deepEqual(slashlessLinks('[a](/reference/core/TypeAlias.CircleOptions/#color)'), []);
  assert.deepEqual(slashlessLinks('[a](/tutorials/)'), []);
  assert.deepEqual(slashlessLinks('[a](/llms.txt)'), []);
  assert.deepEqual(slashlessLinks('[a](/og/reference/suite/x.png)'), []);
  assert.deepEqual(slashlessLinks('[a](https://example.com/x)'), []);
  assert.deepEqual(slashlessLinks('[a](#anchor)'), []);
});

test('src/pages の本文のサイト内リンクは末尾スラッシュ付き', async () => {
  const files = await listMarkdown(pagesDir);
  assert.ok(files.some((f) => f.includes(`${path.sep}reference${path.sep}`)), 'リファレンスの .md が見つからない');
  const offenders = [];
  for (const file of files) {
    for (const href of slashlessLinks(await readFile(file, 'utf8'))) {
      offenders.push(`${path.relative(pagesDir, file)}: ${href}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test('to-reference.mjs はリンクを末尾スラッシュ付きで書き出す', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'to-reference-'));
  const src = path.join(tmp, 'src');
  const dest = path.join(tmp, 'dest');
  await mkdir(src);
  await mkdir(dest);
  await writeFile(path.join(src, 'README.md'), '# Top\n\n[A](Class.A.md)\n');
  await writeFile(path.join(src, 'Class.A.md'), '# A\n\n[top](README.md) [B](TypeAlias.B.md#color) [same](#x)\n');
  await writeFile(path.join(src, 'TypeAlias.B.md'), '# B\n');
  const script = fileURLToPath(new URL('../scripts/to-reference.mjs', import.meta.url));
  await promisify(execFile)(process.execPath, [script, src, dest, '/reference/x']);
  const top = await readFile(path.join(dest, 'index.md'), 'utf8');
  const a = await readFile(path.join(dest, 'Class.A.md'), 'utf8');
  assert.match(top, /\[A\]\(\/reference\/x\/Class\.A\/\)/);
  assert.match(a, /\[top\]\(\/reference\/x\/\)/);
  assert.match(a, /\[B\]\(\/reference\/x\/TypeAlias\.B\/#color\)/);
  assert.match(a, /\[same\]\(#x\)/);
  assert.deepEqual(slashlessLinks(top + a), []);
  await rm(tmp, { recursive: true, force: true });
});
