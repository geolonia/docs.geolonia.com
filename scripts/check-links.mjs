/**
 * ビルド出力（dist/）の内部リンクが実在するかを確かめる。
 *
 * ソースの .md / .mdx ではなく dist/ の HTML を見るのが要点である。理由は2つ。
 *
 *   1. 描画されないリンクを数えてしまわない。src/pages/reference/ 配下には
 *      TypeDoc のパンくずが残っているが、markdown/plugins.mjs の
 *      stripTypedocBreadcrumb が H1 より前を落とすので読者には出ない。
 *      ソースを grep すると、踏めないリンクを不具合として報告してしまう。
 *   2. レイアウトやコンポーネントが組み立てたリンクも対象になる。サイドバーや
 *      パンくずはソースに文字列として存在しない。
 *
 * public/_redirects も読む。実体のページが無くても転送先があるなら健全とみなす。
 * 転送先はさらに解決するので、転送先が404なら落ちる。
 *
 * もう1つ、ページを指すのに末尾スラッシュの無い href でも落とす。ページの URL は
 * スラッシュ付きが正規形で、付けないリンクは毎回 308 の転送を経由する。対象は
 * dist/ に `<path>/index.html` があるものだけで、ファイル（.xml や .png など）と、
 * _redirects でだけ解決するリンクは対象にしない。後者は意図して書いた転送である。
 *
 * 3つ目に、og:image（自サイトの絶対 URL）が dist/ のファイルを指していないページでも
 * 落とす。SNS のクローラーが転送を追う保証は無いので、転送は追わない。
 *
 * 使い方:
 *   npm run build && npm run check:links
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';

if (!fs.existsSync(DIST)) {
  console.error(`${DIST}/ がありません。先に npm run build を実行してください。`);
  process.exit(1);
}

// ── dist/_redirects を読む ──────────────────────────────────
// 書式は `<from> <to> [status]` の空白区切り。# 始まりと空行は無視する。
const readRedirects = () => {
  const p = path.join(DIST, '_redirects');
  if (!fs.existsSync(p)) return new Map();
  const map = new Map();
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const s = line.trim();
    if (!s || s.startsWith('#')) continue;
    const [from, to] = s.split(/\s+/);
    if (from && to && !map.has(from)) map.set(from, to);
  }
  return map;
};

const redirects = readRedirects();

// ── dist/ の HTML を集める ────────────────────────────────
const htmlFiles = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name.endsWith('.html')) htmlFiles.push(full);
  }
};
walk(DIST);

// ── パスがビルド出力に存在するか ───────────────────────────
// 末尾スラッシュ無しでも index.html があれば存在するとみなす（配信側が
// スラッシュ付きへ転送する）。スラッシュの有無は別の検査で見る。
const DIST_ROOT = path.resolve(DIST);
// デコード後の `..` で dist/ の外に出るパスは、外に同名のファイルがあっても認めない。
const insideDist = (full) => path.resolve(full).startsWith(DIST_ROOT + path.sep);
const existsAsFile = (p) => {
  const rel = p.replace(/^\/+/, '');
  const candidates = p.endsWith('/')
    ? [path.join(DIST, rel, 'index.html')]
    : [path.join(DIST, rel), path.join(DIST, `${rel}.html`), path.join(DIST, rel, 'index.html')];
  return candidates.some((c) => insideDist(c) && fs.existsSync(c) && fs.statSync(c).isFile());
};

// 転送を追って解決する。循環は打ち切って未解決とする。
const resolves = (p) => {
  let cur = p;
  for (let hop = 0; hop < 10; hop++) {
    if (existsAsFile(cur)) return true;
    const to = redirects.get(cur);
    if (!to) return false;
    if (/^https?:\/\//.test(to)) return true; // 外部への転送は追わない
    cur = to;
  }
  return false;
};

// ページ（`<path>/index.html`）を指すのに末尾スラッシュが無いか。
const isSlashlessPage = (p) => {
  if (p.endsWith('/')) return false;
  const index = path.join(DIST, p.replace(/^\//, ''), 'index.html');
  return fs.existsSync(index) && fs.statSync(index).isFile();
};

// ── リンクを抽出する ──────────────────────────────────────
// href と src のうち、`/` 始まりのサイト内絶対パスだけを対象にする。
// `//example.com` はプロトコル相対の外部リンクなので除く。
// `data-src`（遅延読み込みのデモ）なども、リンク切れの検査には含める。末尾スラッシュの
// 検査は、属性名が `href` ちょうどのものだけを見る（`data-href` や `xlink:href` は除く）。
const targets = new Map(); // path -> Set(参照元)
const hrefTargets = new Map(); // 属性名が href の path -> Set(参照元)
const ogImages = new Map(); // og:image のサイト内パス -> Set(参照元)

// og:image は SNS が取りに来る絶対 URL なので、上の `/` 始まりの抽出には掛からない。
// 自サイト（astro.config.mjs の site）の URL だけをパスに直して、dist/ にファイルがあるかを見る。
// 転送は追わない（SNS のクローラーが転送を追う保証は無いため）。
const SITE_ORIGIN = 'https://docs.geolonia.com';

const add = (map, p, from) => {
  if (!map.has(p)) map.set(p, new Set());
  map.get(p).add(from);
};

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const m of html.matchAll(/([\w:-]*(?:href|src))="(\/[^"]*)"/g)) {
    const [, attr, raw] = m;
    if (raw.startsWith('//')) continue;
    let p = raw.split('#')[0].split('?')[0];
    if (!p) continue;
    try {
      p = decodeURIComponent(p);
    } catch {
      // 不正なエスケープはそのまま扱う
    }
    const from = path.relative(DIST, file);
    add(targets, p, from);
    if (attr === 'href') add(hrefTargets, p, from);
  }
  for (const m of html.matchAll(/<meta\s[^>]*>/g)) {
    const tag = m[0];
    if (!/\sproperty=["']og:image["']/.test(tag)) continue;
    const content = tag.match(/\scontent=["']([^"']*)["']/)?.[1];
    if (!content) continue;
    let url;
    try {
      url = new URL(content, SITE_ORIGIN);
    } catch {
      continue;
    }
    if (url.origin !== SITE_ORIGIN) continue;
    let p = url.pathname;
    try {
      p = decodeURIComponent(p);
    } catch {
      // 不正なエスケープはそのまま扱う（そういう名前のファイルは無いので、画像が無いと報告される）
    }
    add(ogImages, p, path.relative(DIST, file));
  }
}

// ── 判定 ──────────────────────────────────────────────────
const broken = [...targets.keys()].filter((p) => !resolves(p)).sort();
const slashless = [...hrefTargets.keys()].filter(isSlashlessPage).sort();
// 画像はパスと同じ名前の通常ファイルだけを認める。ページ用の .html や /index.html の補完はしない。
const isExactFile = (p) => {
  const full = path.join(DIST, p.replace(/^\/+/, ''));
  return !p.endsWith('/') && insideDist(full) && fs.existsSync(full) && fs.statSync(full).isFile();
};
const missingOg = [...ogImages.keys()].filter((p) => !isExactFile(p)).sort();

console.log(`dist/ の HTML ${htmlFiles.length} 件から内部リンク ${targets.size} 種類を検査しました。`);
console.log(`_redirects の規則: ${redirects.size} 件`);

const report = (title, paths, map) => {
  console.error(`\n${title} ${paths.length} 件:`);
  for (const p of paths) {
    const refs = [...map.get(p)].sort();
    const shown = refs.slice(0, 5);
    console.error(`\n  ${p}`);
    console.error(`    参照元 ${refs.length} 件: ${shown.join(', ')}${refs.length > shown.length ? ' ほか' : ''}`);
  }
};

if (broken.length === 0) console.log('リンク切れはありません。');
else report('リンク切れ', broken, targets);

if (slashless.length === 0) console.log('末尾スラッシュの無いページへのリンクはありません。');
else report('末尾スラッシュの無いページへのリンク（`/` を付けてください）', slashless, hrefTargets);

if (missingOg.length === 0) console.log(`og:image ${ogImages.size} 種類はすべて dist/ にあります。`);
else report('og:image の画像が dist/ にありません', missingOg, ogImages);

process.exit(broken.length || slashless.length || missingOg.length ? 1 : 0);
