/**
 * TypeDoc の出力（typedoc-plugin-markdown）を、このサイトのページとして取り込む。
 *
 *   1. 各 SDK のリポジトリで `npm run docs` を実行し api-docs/ を生成する
 *   2. このスクリプトで src/pages/reference/<pkg>/ へ変換コピーする
 *
 * やること:
 *   - frontmatter を付ける（layout / title / page）。title は H1 から取る
 *   - 相対 .md リンクをサイト内の絶対パス（末尾スラッシュ付き）へ書き換える
 *   - README.md は index.md にリネームする
 *   - 取り込み先（destDir）の既存の .md を消してから書き出す。上流で削除された
 *     シンボルのページを残さないため。destDir の外（reference/index.md など）は触らない
 *
 * やらないこと:
 *   - TypeDoc が本文冒頭に出すパンくずの除去。
 *     手でコピーされた場合にも効くよう、ビルド時に Sätteri のプラグイン（markdown/plugins.mjs の
 *     stripTypedocBreadcrumb）で落とす。取り込んだ .md は TypeDoc 出力の
 *     忠実なミラーのままにしておき、上流との差分を取りやすくする。
 *
 * 使い方:
 *   node scripts/to-reference.mjs <srcDir> <destDir> <routeBase> [--skip a.md,b.md]
 *
 * --skip は取り込まないファイル名（カンマ区切り）。
 * maps-suite は名前空間ごとに中継ページを吐くが、中身が次のページへの1リンクしか
 * ないため取り込まない。実体は geolonia.Namespace.maps.md 側にある。
 *
 * ただしスキップは「書き出さない」だけであり、他ページからスキップ対象への
 * リンクは残ったままだと宛先の無いリンクになる（実例: reference/suite で150箇所）。
 * そこでスキップされた各ファイル自身の本文（見出し行より後、パンくずを除く）から
 * 「次のページへのリンク」を辿り、スキップされていない実体ページに解決してから
 * リンクを書き換える。連鎖してスキップ対象を跨ぐ場合（README.md → Namespace.
 * geolonia.md → geolonia.Namespace.maps.md）も辿る。
 */
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const positional = [];
let skip = new Set();

for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--skip') {
    skip = new Set(
      (argv[++i] ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    );
  } else {
    positional.push(argv[i]);
  }
}

const [srcDir, destDir, routeBase] = positional;
if (!srcDir || !destDir || !routeBase) {
  console.error('args: <srcDir> <destDir> <routeBase> [--skip a.md,b.md]');
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });

// title: H1 のテキストから Markdown のエスケープ（\_ \< \> \* など）を外す。
// title は frontmatter に入り、<title> へそのまま出るので Markdown として解釈されない。
// CommonMark でバックスラッシュによるエスケープの対象になるのは ASCII の記号だけ。
const titleFromH1 = (body) => {
  const m = body.match(/^#\s+(.+?)\s*$/m);
  if (!m) return null;
  return m[1].replace(/\\([!-/:-@[-`{-~])/g, '$1');
};

// スキップされたファイルの本文（見出し行より後）から「次のページへのリンク」を
// 1件だけ取り出す。パンくず（見出し行より前）は行き先の解決に使わない。
const resolveForwardLink = (fileName) => {
  const filePath = path.join(srcDir, fileName);
  if (!fs.existsSync(filePath)) return null;
  const body = fs.readFileSync(filePath, 'utf8');
  const afterHeading = body.replace(/^[\s\S]*?^#\s+.+$/m, '');
  const links = [...afterHeading.matchAll(/\]\(([^)]+?)\)/g)]
    .map((m) => m[1])
    .filter((l) => !l.startsWith('#') && !l.startsWith('/') && !/^[a-z]+:\/\//.test(l))
    .map((l) => l.split('#')[0])
    .filter((l) => l.endsWith('.md'));
  return links.pop() ?? null;
};

// スキップされた各ファイルを、スキップされていない実体ページまで解決する。
// 連鎖してスキップ対象を跨ぐ場合（中継ページから中継ページへ）も辿る。
const resolveSkipTarget = (fileName, seen = new Set()) => {
  if (seen.has(fileName)) {
    throw new Error(`--skip の解決で循環参照を検出: ${[...seen, fileName].join(' -> ')}`);
  }
  seen.add(fileName);
  const next = resolveForwardLink(fileName);
  if (!next) return null;
  return skip.has(next) ? resolveSkipTarget(next, seen) : next;
};

const skipRedirect = new Map();
for (const f of skip) {
  const target = resolveSkipTarget(f);
  if (target) {
    skipRedirect.set(f, target);
  } else {
    console.log(`${f} -> skip (次ページを解決できず。参照リンクは従来どおり残ります)`);
  }
}

// リンク書き換え: 相対 .md リンクを route 絶対パスへ。README.md は route ルートへ。
// スキップされたファイルへのリンクは skipRedirect で解決した実体ページへ差し替える。
const rewriteLinks = (body) =>
  body.replace(/\]\(([^)]+)\)/g, (whole, target) => {
    // 同一ページ内アンカーや外部/絶対リンクは据え置き
    if (target.startsWith('#') || target.startsWith('/') || /^[a-z]+:\/\//.test(target)) {
      return whole;
    }
    const [file, anchor] = target.split('#');
    if (!file.endsWith('.md')) return whole;
    const resolved = skipRedirect.get(file) ?? file;
    const name = resolved.slice(0, -3); // strip .md
    // 末尾にスラッシュを付ける。サイトのページの URL はスラッシュ付きが正規形で、
    // 付けないと毎回 308 のリダイレクトを経由し、検索エンジンにも両方の形が知られる。
    const routePath = name === 'README' ? `${routeBase}/` : `${routeBase}/${name}/`;
    return `](${routePath}${anchor ? `#${anchor}` : ''})`;
  });

const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.md'));
if (files.length === 0) {
  // 上流の生成に失敗した状態で取り込み先を空にしないよう、ここで止める。
  console.error(`${srcDir} に .md がありません。先に docs:build:* を実行してください。`);
  process.exit(1);
}

let removed = 0;
for (const f of fs.readdirSync(destDir)) {
  if (!f.endsWith('.md')) continue;
  fs.rmSync(path.join(destDir, f));
  removed++;
}

let written = 0;

for (const f of files) {
  if (skip.has(f)) {
    console.log(`${f} -> skip (リンクは ${skipRedirect.get(f) ?? '解決できず据え置き'} へ付け替え)`);
    continue;
  }
  const body = fs.readFileSync(path.join(srcDir, f), 'utf8');
  const title = titleFromH1(body) ?? f.replace(/\.md$/, '');
  const destName = f === 'README.md' ? 'index.md' : f;
  const frontmatter =
    '---\n' +
    'layout: ../../../layouts/ApiLayout.astro\n' +
    `title: '${title.replace(/'/g, "''")}'\n` +
    'page: reference\n' +
    '---\n\n';
  fs.writeFileSync(path.join(destDir, destName), frontmatter + rewriteLinks(body));
  console.log(`${f} -> ${destName}  (title: ${title})`);
  written++;
}

console.log(`\n${destDir} の既存の .md ${removed} 件を消し、${written} 件を書き出しました（skip: ${skip.size} 件）。`);
