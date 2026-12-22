# ドキュメントの書き方

docs.geolonia.com（リニューアル版）にページを足したり直したりするための手引きです。
仕組みを知らないと踏み抜くところがいくつかあるので、書き始める前に一度目を通してください。

## 目次

- [はじめに](#はじめに)
- [セットアップとコマンド](#セットアップとコマンド)
- [ブランチ運用](#ブランチ運用)
- [どこに何を書くか（Diátaxis）](#どこに何を書くかdiátaxis)
- [ページの作り方](#ページの作り方)
- [動くコードを載せる：LiveCode](#動くコードを載せるlivecode)
- [3つのライブラリを並べる：Lens](#3つのライブラリを並べるlens)
- [その他の部品](#その他の部品)
- [スタイル](#スタイル)
- [OGP 画像](#ogp-画像)
- [全文検索：Pagefind](#全文検索pagefind)
- [デプロイと配信ヘッダ](#デプロイと配信ヘッダ)
- [触ってはいけないもの](#触ってはいけないもの)
- [API リファレンスの再生成](#api-リファレンスの再生成)
- [API キーの扱い](#api-キーの扱い)
- [地図のスタイルの指定](#地図のスタイルの指定)
- [文章の書き方](#文章の書き方)

## はじめに

このサイトは Astro で作った静的サイトです。中身は Markdown で書き、動く地図やタブなど
コンポーネントが必要になったときだけ MDX に切り替えます。

大事な考え方がひとつあります。**ドキュメントに載っているコードは、実際に動いているコードと
同じものにする**、というルールです。手で書き写したコードは必ずいつかズレるので、
このリポジトリでは「載せるコード」と「動かすコード」を同じ1つの文字列から作る仕組みに
してあります（後述の [LiveCode](#動くコードを載せるlivecode)）。

## セットアップとコマンド

Node.js は **22.23.4 以上**が必要です。

```bash
npm install
npm run dev       # 開発サーバー http://localhost:4321
npm run build     # ./dist/ に静的サイトを書き出し、検索インデックスも作る
npm run preview   # ビルド結果をローカルで確認する
npm run cf:dev    # dist/ を wrangler で動かす（配信環境の再現。_headers も効きます）
npm run lint:text # 手書きページの文章を検査する（後述の[文章の書き方](#文章の書き方)）
npm test          # tests/ の単体テスト（textlint のカスタムルール、Markdown プラグインなど）
```

**手でデプロイするコマンドはありません。** 配信は GitHub 連携で自動的に行われます
（後述の[デプロイと配信ヘッダ](#デプロイと配信ヘッダ)）。

単体テストは `tests/` にありますが、ページそのものは対象にしていません。**ページが正しく作られていることの
確認は `npm run build` が通ることで代用**します。後述のとおり、載せたコードに誤りがあると
ビルドが落ちるようになっています。

CI は `npm test` → `npm run lint:text` → `npm run build` → `npm run check:links` →
`npm run check:emphasis` の順で
実行します。手元で同じ順に流せば、CI と同じ範囲を確認できます。

`npm run check:links` は `dist/` の HTML を読み、3 つの点で落ちます。1 つ目はリンク切れです。2 つ目は、ページを指すのに末尾スラッシュの無いサイト内リンク（`/howto/` ではなく `/howto`）です。ページの URL はスラッシュ付きが正規形で、付けないリンクは毎回 308 の転送を経由します。ファイル（`.xml` や `.png` など）へのリンクと、`public/_redirects` でだけ解決するリンクは、スラッシュの検査の対象外です。本文だけでなく、レイアウトやコンポーネントが組み立てるリンクもこの検査で見ます。3 つ目は、`og:image` が `dist/` に無い画像を指しているページです（[OGP 画像](#ogp-画像)）。

地図が実際に描画されるかは、ビルドだけでは分かりません。地図を含むページを足したときは
`npm run preview` でブラウザまで確認してください。

全文検索も同じです。インデックスは `dev` では作られないので、検索の確認は
`npm run build` → `npm run preview` で行います（[全文検索](#全文検索pagefind)）。

## ブランチ運用

作業ブランチは `main` から作り、PR の宛先も `main` にします。

```bash
git switch main
git pull
git switch -c なにをするか
# 作業して commit
git push -u origin なにをするか
```

`main` は保護されているので直接 push できません。PR には approve が1件必要です。

## どこに何を書くか（Diátaxis）

`src/pages/` の下は Diátaxis という枠組みで4つに分かれています。ファイル名がそのまま
URL になります（`src/pages/howto/clustering.mdx` → `/howto/clustering/`）。

| ディレクトリ | 役割 | 読者の状態 | 書くもの |
|---|---|---|---|
| `tutorials/` | 学ぶ | まだ何も分からない | 実際に動く一本道の手順。Step 0 から順に積む |
| `howto/` | 解決する | 目的がはっきりしている | 「〜するには」のレシピ。最短で答えに着く |
| `reference/` | 引く | 仕様を確認したい | 属性・API の正確な一覧。**自動生成**（後述） |
| `explanation/` | 理解する | 背景を知りたい | 概念・なぜそうなっているか・使い分け |

迷ったら「読者は何をしている最中か」で決めてください。手を動かしている最中なら
チュートリアルかハウツー、椅子に座って考えているならリファレンスか解説です。

**混ぜないこと。** チュートリアルに仕様の全列挙を書くと初学者が迷子になりますし、
ハウツーに背景の解説を挟むと目的に着くのが遅くなります。書きたくなったら、
その象限のページを別に立ててリンクします。

このほかに次のものがあります。

- `src/pages/index.mdx` … トップページ
- `src/pages/pricing/` … Geolonia Maps の料金。4つの象限には入れず、グローバルナビの「料金」から開きます。金額と段階は `src/lib/pricing.mjs` にあり、表と計算例はそこから作ります
- `src/pages/pricing/cost-reduction.astro` … コスト削減診断。Google Maps と Mapbox の請求額から Geolonia Maps の月額を試算します。計算は `src/lib/cost-reduction/`、見た目は `components.css` の `.cr-*` です。次の2つは手で更新します
  - **為替**（`src/data/usdjpy-monthly.json`）：半年に1回ほど `npm run update:usdjpy` を実行してコミットします。FRED のドル円の月平均を直近60か月分取り直します
  - **他社の料金**（`src/lib/cost-reduction/calc.mjs` の `PROVIDERS`）：各社の料金表を確認し、変わっていれば段階と単価を直して、確認した日を `PRICES_CHECKED` に書きます
- `src/pages/pricing/[provider].astro` … 他社の料金のページ（`/pricing/google-maps/`、`/pricing/mapbox/`）。どの社のページもこの 1 つから `PROVIDERS` をもとに作ります。料金表と前提はコスト削減診断と同じ部品（`ProviderPriceTable.astro`、`PricingAssumptions.astro`）で出し、上の **為替** と **他社の料金** を更新すれば、こちらにも反映されます
- `src/pages/howto/migrate-from-{slug}.mdx` … 他社からの移行の手順のページ。`PROVIDERS` に社を足すときは、この名前のページも足します（`providerMigrationPages()` が全社分のページを求め、テストが無ければ落とします）。どの社のページも同じ見出しの構成にします
- `src/pages/pricing/estimate-budget.astro` … 料金の目安。月間 PV と地図のあるページの割合から月額の目安を出し、表示回数と月額の関係をグラフで示します。計算は `src/lib/estimate-budget/`、見た目は `components.css` の `.eb-*` と、入力欄の `.cr-*` です
- `src/pages/demos/inline/[id].astro` … LiveCode が使うデモページの生成元。**手で触りません**

## ページの作り方

拡張子は原則 `.md` です。コンポーネント（動くコード・タブ・Callout など）を使いたく
なったときだけ `.mdx` にします。

すべてのページは frontmatter でレイアウトを指定します。

```markdown
---
layout: ../../layouts/DocLayout.astro
title: クリックでポップアップを出すには
page: howto
kicker: 基本
badge: howto
---
```

| キー | 必須 | 意味 |
|---|---|---|
| `layout` | ○ | `DocLayout.astro` への相対パス。階層に応じて `../` の数が変わります |
| `title` | ○ | H1 になり、ブラウザのタブにも出ます |
| `page` | | ヘッダーナビのどれを光らせるか。`home` `tutorial` `howto` `reference` `explanation` `pricing` |
| `kicker` | | H1 の上に出る小さな見出し |
| `badge` | | H1 の頭に付く象限バッジ。`tutorial` `howto` `reference` `explanation` |
| `embed` | | `true` にすると Geolonia embed の CDN スクリプトを読み込みます |
| `description` | | `<meta name="description">` と OGP に使う一文。省略するとサイト共通の文言になります（[OGP 画像](#ogp-画像)） |
| `search` | | `false` にするとそのページを全文検索の対象から外します（[全文検索](#全文検索pagefind)） |

`embed: true` は、そのページで `<GeoloniaMap />` を使うときだけ付けます。CDN スクリプトは
ページ全体を走査して `.geolonia` を地図に変える副作用があるので、必要なページだけに
限定しています。**LiveCode のデモは iframe の中で動くので、`embed: true` は要りません。**

MDX でコンポーネントを使うときは、frontmatter の直後に import を書きます。

```mdx
import Callout from '../../components/Callout.astro'
import LiveCode from '../../components/LiveCode.astro'
```

### ページを追加・リネームしたら

チュートリアル・ハウツー・解説・料金の左サイドバーは、`src/lib/doc-nav.ts` に**手で書いた
リンク一覧**から作っています。ページ構造から自動生成はしていません（並び順と分類が
意味を持つので、ファイル名からは導出できないためです）。

そのため、ページを増やしたり `title` を変えたりしたときは**3か所**を直します。

| 場所 | 何を |
|---|---|
| ページの frontmatter | `title` |
| セクションの索引ページ（`tutorials/index.mdx`、`howto/index.md`、`explanation/index.md`、`pricing/index.mdx`） | 本文のリンク一覧 |
| `src/lib/doc-nav.ts` | サイドバーのラベルと並び |

3つのうち1つを忘れると表記がズレます。リネームしたときは `grep` で**旧い語がリポジトリに
残っていないこと**を確認してください（置換した側だけ見ていると、置換されなかった側は
視界に入りません）。

ハウツーと解説は、載せ忘れを `npm test` で検出します。ハウツーは `tests/doc-nav.test.mjs` が、サイドバーと索引ページの分類と並びが一致するかを見ます。解説は `tests/explanation-nav.test.mjs` が、`src/pages/explanation/` のページがすべてサイドバーに載り、索引ページからリンクされているかを見ます（`embed-migration/v1-to-v5` と `v1-to-v6` は `/explanation/embed-migration/` からリンクするので、索引ページの検査からは外しています）。

リファレンス（`/reference/`）のサイドバーだけは例外で、TypeDoc が出すファイル名から
`src/lib/api-nav.ts` が機械的に組むので、手で維持する一覧はありません。

他社の料金のページ（`/pricing/google-maps/`、`/pricing/mapbox/`）も例外です。1 社だけを取り上げないよう、どの社のページも `src/pages/pricing/[provider].astro` から作ります。サイドバーの「他のサービスの料金」のグループと、`/pricing/`、`/pricing/cost-reduction/` のリンクは、`src/lib/cost-reduction/calc.mjs` の `PROVIDERS` から `providerPages()` で作ります。社を足すときは `PROVIDERS` に足すだけで、どのリンクにも載ります。料金を直したときは、同じファイルの `PRICES_CHECKED`（料金を確認した日）も直してください。

## 動くコードを載せる：LiveCode

**このリポジトリでいちばん独特な部分です。**

`<LiveCode>` の中にコードブロックを書くと、そのコードが「ページに表示されるコード」と
「その下で実際に動くデモ」の両方になります。

````mdx
<LiveCode title="embed で地図を出す" height={400}>

```html
<!doctype html>
<html>
  <head>
    <meta charset="UTF-8">
    <style>
      .geolonia { width: 100%; height: 400px; }
    </style>
  </head>
  <body>
    <div class="geolonia" data-lat="35.681236" data-lng="139.767125" data-zoom="14"></div>
    <script src="https://cdn.geolonia.com/embed/v6/embed?geolonia-api-key=YOUR-API-KEY"></script>
  </body>
</html>
```

</LiveCode>
````

デモ用に別のファイルを用意する必要はありません。**書いたコードがそのまま動きます。**

### 書くときの決まり

- **コードブロックはちょうど1つ**にしてください。0個でも2個でもビルドが落ちます。
  複数見せたいときは `<LiveCode>` を分けるか、動かさないほうを素のコードブロックで書きます。
- コードブロックには**言語名を必ず付けます**。実行方式が言語で決まります。
- 動かせない言語（`bash` など）を入れるときは `demo={false}` を付けてください。
  付けないとビルドが落ちます（後述）。

フェンスの書き方そのものは Markdown の作法に任せてあるので、次はどれも通ります。

- バッククォート3つでも、チルダ3つ（`~~~js`）でも構いません
- `` ```js title="main.js" `` のように後ろに情報を付けても構いません
- 手順リストの項目の中にインデントして置いても構いません

`<LiveCode>` とコードブロックの間の空行も、あってもなくても動きます。既存のページは
読みやすさのために空けているので、それに合わせてください。

なお、**使い方の説明としてコードブロックの中に `<LiveCode>` を書いても問題ありません**。
コードブロックの中身は実行対象として拾われないので、動かすつもりのない例からデモページが
生えることはありません（このページの上にある例のような書き方です）。

### 言語ごとの動き

| 言語 | 実行のされ方 | 書き手が用意するもの |
|---|---|---|
| `html` | そのままページとして出力されます。`<!doctype html>` から始まる完全な HTML なら、丸ごとその HTML がページになります | 高さなどの CSS も自分で書いてください |
| `js` `mjs` `ts` | モジュールとして読み込まれます。描画先の `<div id="map">` は用意済みです | `document.getElementById("map")` に描画するコード |
| `jsx` `tsx` | 同上。描画先は `<div id="root">` です | `createRoot(...).render(...)` まで含めた全体 |
| それ以外 | 動かせません。`demo={false}` を付けるか、素のコードブロックで書いてください | — |

`js` 系は**実際にビルドされます**。つまり構文を間違えたり、存在しないパッケージを
import したりすると、その場でビルドが落ちます。読者に動かないコードを見せずに済む、
というのがこの仕組みの主目的です。

`html` はビルド対象にならないので、構文の誤りは検出されません。プレビューで目視してください。

### 「動く1本」の型

`<LiveCode>` に入れるコードは、**それ単体で完結している**必要があります。ライブラリごとに、
最低限これだけは要る、という形が決まっています。断片をそのまま入れても地図は出ません。

embed（`html`）— 高さの CSS と CDN スクリプトまで含めます。

````mdx
```html
<style>
  .geolonia { width: 100%; height: 100vh; }
</style>

<div class="geolonia" data-lat="35.68" data-lng="139.75" data-zoom="11"></div>

<script src="https://cdn.geolonia.com/embed/v6/embed?geolonia-api-key=YOUR-API-KEY"></script>
```
````

maps-suite（`js`）— CSS を2つ import して、`#map` に描きます。

````mdx
```js
import "maplibre-gl/dist/maplibre-gl.css";
import "@geolonia/maps-core/css";
import { geolonia } from "@geolonia/maps-suite";

const map = new geolonia.maps.Map(document.getElementById("map"), {
  apiKey: "YOUR-API-KEY",
});
```
````

maps-react（`jsx`）— 同じ CSS に加えて、`createRoot(...).render(...)` まで書きます。

````mdx
```jsx
import "maplibre-gl/dist/maplibre-gl.css";
import "@geolonia/maps-core/css";
import { createRoot } from "react-dom/client";
import { Map } from "@geolonia/maps-react";

createRoot(document.getElementById("root")).render(
  <Map apiKey="YOUR-API-KEY" containerStyle={{ width: "100%", height: "100vh" }} />,
);
```
````

デモ枠は既定 360px なので、`100vh` を指定すると枠にちょうど収まります。地図の上に
ボタンなどを置くときは、外側を `display: flex; flex-direction: column; height: 100vh`
にして地図側を `flex: 1` にすると、枠からはみ出しません。

### 断片は素のコードブロックで

チュートリアルのように段階を追って足していくページでは、途中のコードは前の Step の続きです。
そういう**断片は `<LiveCode>` にせず素のコードブロックで書き**、そのページの最終形だけを
`<LiveCode>` にします。1ページに動く1本があれば、そのページの成果物は検証されています。

逆に、**完全なプログラムに見えて動かないコード**は載せないでください。読者はそれを
コピーします。動かないものを見せる必要があるとき（`YOUR-REAL-API-KEY` に差し替える例など）は、
動かない理由を本文に必ず書いてください。

### ビルドが落ちるとき

いずれもメッセージに原因と次の一手が書いてあります。

| メッセージ | 原因 |
|---|---|
| `コードブロックはちょうど1つにしてください（見つかった数: N）` | `<LiveCode>` の中が0個か2個以上 |
| `bash は動かせません（動かせるのは …）` | 実行できない言語。`demo={false}` を付ける |
| `demo は真偽値で書いてください` | `demo="false"` と書いている。正しくは `demo={false}` |
| `このコードに対応するデモページが生成されていません` | LiveCode 側の不具合の可能性が高いので、メッセージのコードを添えて報告してください |

### CSS の扱い

「コードに書けるものは、コードに書かせる」方針です。`html` のスニペットは地図の高さを
自分の `<style>` で指定してください。そうすることで、**表示されている CSS が実際に
効いている CSS** になります。

`js` / `jsx` はスタイルを持てないので、描画先（`#map` / `#root`）の大きさだけは
`src/styles/demo.css` が与えています。

### オプション

| プロパティ | 意味 |
|---|---|
| `title` | iframe のタイトル（読み上げ用）。付けてください |
| `height` | デモ枠の高さ(px)。既定は 360。コード側で高さを宣言しているならそれに合わせます |
| `demo={false}` | デモを出さず、コード表示だけにします。単体では動かない断片や、`bash` など動かせない言語に使います |

`demo={false}` は**波かっこで書いてください**。`demo="false"` は JSX では文字列なので
真として扱われ、意図と逆になります（ビルドが落ちるので気づけます）。

### 仕組み（知らなくても書けますが、落ちたとき用に）

ビルドの前に `integrations/livecode.mjs` が `src/pages/**/*.mdx` を **MDX パーサで読み**、
`<LiveCode>` の中のコードブロックを集めます。言語と本文から SHA-256 のハッシュを計算し、
それを ID にして `/demos/inline/<ID>/` というページを ID の数だけ生成します。

ページを描画するときは `LiveCode` コンポーネントが、表示用に渡されたコードから同じ
ハッシュを計算して、そのデモページを iframe で読み込みます。走査するときも描画するときも
同じ文字列を見ているので、ID は必ず一致します。ズレたときはビルドが落ちます。

正規表現ではなく本物の MDX パーサを使っているのがポイントです。フェンスの記法、
リストの中でのインデント、JSX 属性の解釈をパーサに任せているので、
「Markdown としては正しいのに LiveCode だけ落ちる」という状態が起きません。
ハッシュの計算規則は `integrations/livecode-shared.mjs` に1つだけ置き、
走査側と描画側の両方が読んでいます（ここがずれると全ページのデモが一斉に外れます）。

**`.md` は対象外です。** JSX を解釈しないので、`.md` に `<LiveCode>` と書いても
コンポーネントとしては動きません。動くコードを載せたいページは `.mdx` にしてください。

デモが iframe になっているのは、3つのライブラリ（embed の CDN、maps-suite、maps-react）を
同じページで同時に動かすと初期化がぶつかるからです。iframe で分ければ互いに影響しません。
読み込みはスクロールして見えたときに始まるので、ページを開いた時点で全部の地図が
動き出すことはありません。

## 3つのライブラリを並べる：Lens

Geolonia Maps には embed / maps-suite / maps-react の3つのライブラリがあります。同じことを
3通りで見せたいときは `<Lens>` で包みます。

```mdx
import Lens from '../../components/Lens.astro'
import LiveCode from '../../components/LiveCode.astro'

<Lens name="embed">
HTML の属性だけで書けます。

<LiveCode title="embed">
…
</LiveCode>
</Lens>

<Lens name="suite">
…
</Lens>

<Lens name="react">
…
</Lens>
```

`name` に使えるのは `embed` `suite` `react` です。

**連続して並べた `<Lens>` が自動的にひとつのタブ群になります。** タブの見出しは
ページを開いたときに JavaScript が作るので、自分で書く必要はありません。間に段落などを
挟むと別のタブ群として扱われるので、3つは続けて並べてください。

`<Lens>` がひとつだけのときはタブが付かず、そのまま表示されます。1通りしか書けない
ときは `<Lens>` で包まず、素直に本文として書いてしまって構いません。

選んだ実装方式は `localStorage` に保存され、**サイト全体で同期します**。embed を選んだ読者は
他のページに移動しても embed のままです。ページ内に複数のタブ群があるときも連動します。

その群に存在しない実装方式が選ばれている場合は、先頭のものが表示されます（保存された
選択は変わりません）。たとえば embed の例しかないページを react の読者が開いても、
何も表示されない状態にはなりません。

## その他の部品

### Callout

補足や注意を目立たせます。

```mdx
<Callout kind="warning" title="うまく出ないとき">
`.geolonia` の高さが 0 になっていないか確認してください。
</Callout>
```

`kind` は `info` `success` `warning` `danger`。省略すると色の付かない枠になります。
`title` も省略できます。

### GeoloniaMap

コードを見せる必要がなく、**地図だけ**を置きたいときに使います。使うページの frontmatter に
`embed: true` が必要です。

```mdx
<GeoloniaMap lat={35.68} lng={139.75} zoom={11} marker="off"
             geojson="/data/sample-spots.geojson" cluster="on"
             tall={true} caption="東京の5スポット" />
```

| プロパティ | 既定 | 意味 |
|---|---|---|
| `lat` / `lng` | 東京駅 | 中心の緯度・経度 |
| `zoom` | `14` | 拡大率 |
| `marker` | `'on'` | 中心のマーカー |
| `geojson` | | 重ねる GeoJSON の URL |
| `cluster` | | 点をクラスタリングするか（`'on'` / `'off'`） |
| `pitch` / `bearing` | | 傾き・方角 |
| `threeD` | | 3D 表示（`data-3d` になります） |
| `tall` | `false` | `true` で高さ 460px（既定は 360px） |
| `caption` | | 地図の下に出す説明 |

座標は緯度・経度を別々のプロパティで渡します。生の embed 属性や MapLibre を直接
扱うときは **`[経度, 緯度]` の順**なので注意してください。

### Tag / QuadBadge

`<Tag k="embed" />` でライブラリ名のバッジ、`<QuadBadge kind="howto">ハウツー</QuadBadge>` で
象限バッジが出ます。

`<Tag>` は、3つのライブラリ名を**まだ知らない読者に紹介する**ときのものです（トップページなど）。
`<Lens>` の中では使わないでください。どの実装方式を表示しているかはタブが示しているので、
ブロックの先頭に同じ名前のバッジを置くと語が重複します。

### QuadGrid

トップページのセクション案内カードです。中身は固定なので、増やすときは
`src/components/QuadGrid.astro` を直接編集します。

## スタイル

CSS は `src/styles/` にまとまっていて、`BaseLayout` がこの順で読み込みます。

| ファイル | 役割 |
|---|---|
| `ds-tokens.css` | Geolonia デザインシステム本体。**編集しないでください**（外部から持ち込んだもの） |
| `tokens.css` | このサイト用の別名。DS のトークンに `--brand` などの名前を付け直しています |
| `base.css` | 素の HTML 要素（見出し・段落・表・コードブロック）の見た目 |
| `layout.css` | ヘッダー・フッター・本文幅などページの骨格 |
| `components.css` | 部品の見た目（Callout・バッジ・地図枠・LiveCode など） |
| `demo.css` | iframe の中のデモページ専用。`DemoLayout` だけが読み込みます |

**`.astro` ファイルの中に `<style>` を書かないでください。** 新しいコンポーネントを
作るときも、CSS は上のいずれか（部品なら `components.css`）に足します。見た目の調整を
する人が CSS だけを見れば済むようにするためです。

色や余白は、できるだけデザインシステムの CSS 変数を使ってください。

## OGP 画像

SNS やチャットにページの URL を貼ったときに出るカード画像は、ビルド時に自動生成されます。ページを足すだけで付いてくるので、書き手が用意するものはありません。

生成しているのは `src/pages/og/[...route].ts` です。`src/pages/**/*.{md,mdx}` を走査して、1 ページにつき 1 枚の PNG（1200×630）を `/og/<ページのパス>.png` に書き出します。画像に載るのは frontmatter の `title` と、`description`（無ければ `kicker`）です。描画は [astro-og-canvas](https://github.com/delucis/astro-og-canvas) が Skia の Canvas API で行います。

`.astro` で書いたページは、コンポーネントの中の値を外から読めないので走査では拾えません。代わりに `title` や `description` を `src/lib/astro-page-meta.mjs` に置き、ページ（`DocLayout` に渡す値）と画像の生成の両方がそこから読みます。`.astro` のページを足すときは、このファイルの `astroOgPages()` にも載せてください。載せ忘れは `tests/astro-page-meta.test.mjs` が見つけます。ビルドした後は、`npm run check:links` がすべての `og:image` について `dist/` に画像があるかを確かめます。

| ページ | 画像 |
|---|---|
| `/` | `/og/index.png` |
| `/howto/` | `/og/howto.png` |
| `/howto/3d/` | `/og/howto/3d.png` |

この規約は生成側と `BaseLayout` の `og:image` の両方が使うので、`src/lib/og.ts` に 1 か所だけ置いてあります。**片方だけ変えると `og:image` が 404 になります。**

知っておくと踏み抜かないところが 3 つあります。

- **日本語のフォントを明示的に読ませています。** CanvasKit は woff2 を読めず、既定のフォントに日本語の字も入っていないため、指定しないと本文が豆腐（□）になります。DS の `--font-family-base` に合わせて Noto Sans JP の TTF を使っていて、TTF の供給元が `@expo-google-fonts/noto-sans-jp` です（Expo 用のパッケージですが、中身は Google Fonts の TTF そのものです。`@fontsource` は woff/woff2 しか配っていないので使えません）。
- **絶対 URL のために `astro.config.mjs` の `site` が要ります。** クローラは相対パスの `og:image` を解決できません。`site` を消すとカード画像が出なくなります。
- **カード上のロゴは PNG です。** `src/assets/og-logo.png` に置いてあり、`public/logo-docs.svg` から `rsvg-convert -w 600` で書き出したものです。CanvasKit は SVG を読めないので、ロゴを差し替えるときは PNG も作り直してください。

生成済みの画像は `node_modules/.astro-og-canvas/` にキャッシュされ、内容が変わったページだけ描き直されます。

## 全文検索：Pagefind

ヘッダの検索ボタン（⌘K / Ctrl+K でも開きます）から、サイト内の全文検索ができます。
検索は [Pagefind](https://pagefind.app/) で、**サーバーもサービスも使いません**。
ビルドが作った静的ファイルをブラウザが読んで検索します。

```bash
npm run build   # astro build && pagefind --site dist
```

`pagefind` は **`astro build` が書き出した `dist/` の HTML を読んで** `dist/pagefind/` に
インデックスを作ります。ソースではなく成果物を見るので、ページを増やしても設定は要りません。

日本語は分割（形態素解析）されます。`npx pagefind` が既定で使う extended リリースに
日本語が入っているためで、`html` の `lang="ja"` から言語が決まります。
そのため「住所検索」で `/howto/address-search/` が、「マーカーを複数」で
`/howto/multiple-markers/` が引けます。

### 何が索かれるか

`data-pagefind-body` を持つ要素だけです。**この属性がサイト内に1つでもあると、
Pagefind は持たないページを索きません。** 付けてあるのは本文（`DocLayout` と
`ApiLayout` の `<main class="content">`）だけなので、次のものは自動的に外れます。

- ヘッダ・左サイドバー・フッタ … 全ページに同じ文字列が入るので、索くと結果が濁ります
- `/demos/inline/<ID>/`（`DemoLayout`）… LiveCode のデモ。本文のコードと重複します

個別のページを外したいときは frontmatter に `search: false` と書きます（`404.md` がこれです）。
本文の一部だけ外したいときは、その要素に `data-pagefind-ignore` を付けます
（`QuadBadge` に付けてあります。h1 の中にあるため、付けないと検索結果の見出しが
「ハウツー クリックで…」のように象限名込みになります）。

### 開発サーバーでは検索できません

`npm run dev` は `dist/` を作らないので、インデックスがありません。検索ボタンを押すと
その理由が出ます。**確認は `npm run build` → `npm run preview`** で行ってください。

### UI

`@pagefind/default-ui` をそのまま使い、色とフォントだけ `--pagefind-ui-*` 変数で
サイトに寄せています（`components.css` の「全文検索」の節）。UI は**初めて開いた時に
読み込みます**（`import()`）。検索しない読者に JS と wasm を配らないためです。

文言は日本語を明示的に渡しています。default-ui は日本語訳を同梱していますが、それを
選ぶのは `html` の `lang` を見る自動判定で、npm から import した UI では効きません。
インデックスの位置（`bundlePath`）も同じ理由で明示が必要です。

## デプロイと配信ヘッダ

**本番の配信先は Cloudflare Pages です。** GitHub と連携してあるので、push すれば
ビルドとデプロイが自動で実行されます。手でデプロイするコマンドは置いていません。

いまは移行期で、**旧 Cloudflare Workers（`docs-geolonia-com.geolonia.workers.dev`）も
並行して動いています。** 動作確認の URL として使われているため、急に止めません。
`docs.geolonia.com` を Pages に向けたあと（Route 53 の CNAME 差し替え）、Workers 側の
Git 連携を切って Worker を削除します。**それまでは両方が同じコミットから配信されます。**

Workers ではなく Pages を本番に選んだのは、独自ドメインの当て方が理由です。
`docs.geolonia.com` の DNS は Route 53 にあり、`geolonia.com` は Cloudflare の
ゾーンではありません。Workers の Custom Domain は対象が自アカウントの Cloudflare
ゾーンであることを要求するので、この構成では当てられません。Pages は Cloudflare 外の
DNS で管理されたサブドメインにカスタムドメインを当てられるため、Route 53 に CNAME を
1本置くだけで済みます。ゾーンごと Cloudflare へ移す案は、`geolonia.com` に CloudFront や
S3 を向いたレコードが同居していて影響範囲が docs に収まらないため採っていません。

配信ヘッダは `public/_headers` にあります（`dist/` にそのままコピーされ、Cloudflare
Pages と Workers のどちらも設定として読みます）。Pages でのヘッダルールの上限は 100 で、
無料プランでも同じです。

**GitHub Pages には移せません。** カスタムレスポンスヘッダを設定する仕組みがないため、
次に書く `frame-ancestors` を配れなくなります。`<meta http-equiv>` での代替もできません
（`frame-ancestors` は meta 経由では仕様上無視されます）。

ここにひとつ、**踏み抜きやすい制約**があります。

LiveCode の動くデモは、ページが同じオリジンの `/demos/inline/<ID>/` を iframe で
読み込む作りです。そのため **`X-Frame-Options: DENY` は使えません**。`DENY` は
同一オリジンの iframe も止めるので、サイト中の地図が一斉に表示されなくなります。
しかも LiveCode 由来のエラーはコンソールに出ないため、原因にたどり着きにくいです。

いまは `Content-Security-Policy: frame-ancestors 'self'` にしてあります。自オリジン
からの iframe は通し、第三者による埋め込みは塞ぐ設定です。旧サイト（Netlify）は
`DENY` だったので、**移行のときにそのまま持ち込まないでください**。

## 触ってはいけないもの

- **`src/styles/ds-tokens.css`** … デザインシステムをそのまま持ち込んだファイルです。
  調整したいときは `tokens.css` 側で上書きします。
- **`src/pages/reference/embed/`, `suite/`, `core/`** … `@geolonia/embed`、
  `@geolonia/maps-suite`、`@geolonia/maps-core` の型定義から TypeDoc で生成した
  Markdown です。手で直しても次の生成で消えます。内容を直したいときは、
  各パッケージ側の JSDoc を直してください。`reference/index.md` は手書きなので編集できます。
  再生成の手順は次の節にあります。

## API リファレンスの再生成

```bash
npm run docs:sync:suite   # @geolonia/maps-suite
npm run docs:sync:core    # @geolonia/maps-core
npm run docs:sync:embed   # @geolonia/embed
```

生成元のリポジトリは `scripts/vendor.sh` が `vendor/` に `git clone --depth 1` します。
`vendor/` は gitignore してあるので、コミットに含まれることはありません。

`@geolonia/embed` は pnpm で依存を入れるので、`docs:sync:embed` は `npx` で pnpm を取ってきて使います。pnpm のメジャーバージョンは `package.json` の `docs:build:embed` で `pnpm@12` に固定しているので、embed の `packageManager` のメジャーが上がったら合わせて変えてください。asdf で Node を管理している場合、`vendor/maps-embed/.tool-versions` の Node が入っていないと pnpm が起動しないので、`ASDF_NODEJS_VERSION` で手元の Node 22 を指定してください。

取り込み（`docs:import:*`）は、取り込み先の `src/pages/reference/<pkg>/` にある `.md` をいったんすべて消してから書き出します。上流で削除されたシンボルのページも、これで一緒に消えます。ただし取り込み元に `.md` が1件も無いときは、既存のページを消さずにエラーで止まります。

バージョンを指定して生成したいときは ref を渡します。

```bash
sh scripts/vendor.sh maps-suite v1.2.0
npm run docs:import:suite
```

**submodule にはしていません。** ビルド（`npm run build`）が読むのは生成済みで
コミットされた `src/pages/reference/` なので、生成元はここを再生成するときしか要りません。
一方 submodule はチェックアウトのたびに更新されるため、ビルドに要らないものが常に
足を引っ張ります。実際に Cloudflare Pages のビルドは、private な `maps-suite` の
submodule を clone できずに失敗していました（Pages は submodule に認証情報を渡しません）。
- **`src/pages/demos/inline/[id].astro`** … LiveCode のデモページを生成する仕掛けです。

## API キーの扱い

サンプルコードのキーは `YOUR-API-KEY` で統一してください。これは Geolonia が用意した
デモキーで、キーを発行しなくても地図が出ます。

**動く環境は決まっています。** `localhost` のほか、GitHub Pages、CodePen、CodeSandbox、
Netlify、Vercel、Cloudflare Pages / Workers などです。

ここで大事なのは、**この一覧を記憶や推測で書かない**ことです。許可されているドメインの
正しい一覧は [`geolonia/free-referers` の `referers.json`](https://github.com/geolonia/free-referers/blob/master/referers.json)
にあります。ドキュメントに書くときは必ずこのファイルを見てください。
過去に「`localhost` と `*.github.io` でしか動かない」と書いてしまい、実際にはもっと広く
動くのに読者に諦めさせていた、という失敗があります。

読者向けの説明ページは [`/explanation/free-referers/`](src/pages/explanation/free-referers.mdx)
にあるので、各ページからはそこへリンクしてください。

## 地図のスタイルの指定

サンプルコードでスタイルを明示的に指定するときは、**`geolonia/basic-v2` を使ってください**。
これが標準のスタイルで、`data-style` や `style` を省略したときに使われるものでもあります。

次の3つは**すべて非推奨**です。新しく書くページでは使わないでください。

| 論理名 | 状況 |
|---|---|
| `geolonia/basic` | 初期の標準スタイル。`basic-v2` とは別のベクトルタイルを参照します |
| `geolonia/basic-v1` | 一世代前の標準スタイル |
| `geolonia/basic-world` | `basic-v1` の旧名。中身は `basic-v1` と同一です |

配信は続いているので指定すれば動きますが、参照先のベクトルタイルが `basic-v2` と異なり、
ここに起因する不具合が実際に起きています。`geolonia/basic` を使っていたハウツーのデモは、
参照先の障害でしばらく真っ白なまま気付かれずにいました。

**`geolonia/basic-world` はドキュメントのどこにも書かないでください。** 非推奨として
注意書きを添えるのも避けてください。この名前は `styles.json` から外れた旧名なので、
ドキュメントで案内しなければ読者がその存在を知る手段はありません。「使ってはいけないもの」
として紹介すると、知らずに済んだ選択肢を増やして迷わせるだけになります。
`basic` と `basic-v1` の2つは、既存のコードで見かけた読者が調べに来るので、
[`/explanation/styles/`](src/pages/explanation/styles.mdx) の「非推奨のスタイル」の節に
だけ置いてあります。例外として、Embed v1 からの移行ガイド
（[`/explanation/embed-migration/`](src/pages/explanation/embed-migration/)）では、v1 の見た目を
保つ方法として `geolonia/basic-v1` の指定を案内しています。

提供しているスタイルの一覧は
[`/explanation/styles/`](src/pages/explanation/styles.mdx) にあります。
ここは `cdn.geolonia.com` の `styles.json`（[`geolonia/cdn.geolonia.com`](https://github.com/geolonia/cdn.geolonia.com)
の `public/style`）が正で、記憶で書き足さずに必ずそちらを見てください。

## 文章の書き方

- 日本語で書きます。読者に対しては「ですます」。
- 事実は必ず確かめてから書いてください。**動作や既定値を推測で書かないこと。** 迷ったら
  実際に動かすか、ライブラリのソースを読んでください。旧ドキュメントは内容が古くなって
  いることがあるので、根拠にはしません。
- 強調は `**〜**`。強調の内側の端が全角の記号（」や）など）で、外側に文字が続くと、
  強調として認識されず `**` が文字のまま表示されます。`**「一覧データ＋ループ」**で`
  は効かず、`**「一覧データ＋ループ」** で` のように外側へ半角スペースを入れると効きます。
  取り消し線の `~~〜~~` も同じです。残っていれば `npm run check:emphasis` が落ちます。
- `.md` の中の `<!-- コメント -->` はビルド時に取り除かれるので、書きかけのメモを
  残しておけます（`.mdx` では `{/* コメント */}`）。
- 画面上の位置で案内しないでください（「右上のタブ」など）。実装方式のタブは記事の中に
  出るので、「上のタブで切り替えられます」のように書きます。
- チュートリアルの進行は `Step 0` から `Step 5` と呼びます。ページの `title` は
  `'Step 3: 地図スタイルの適用'` のように、`Step 番号` + 半角コロン + 名詞句で書きます
  （コロンを含むので frontmatter では引用符が要ります）。サイドバーのラベルは
  `src/lib/doc-nav.ts` にあり、ページの `title` と揃える必要があります。

### 機械で検査している言い回し

`npm run lint:text` は3つの層で文章を検査します。エラーが出たら、メッセージが示す
書き方に直してください。

| 層 | 実体 | 見ているもの |
|---|---|---|
| 表記揺れ | `.textlint.prh.yml`（prh） | 製品名・技術用語の表記（`GeoJSON`、`MapLibre GL JS` など） |
| 言い回し | `textlint-rules/no-ai-tone.js`（自作） | 比喩・話し言葉・講義調・対話的な主語といった文体 |
| 語彙 | `preset-ai-words-ja` | AI が書いた文章に多い単語（形態素解析と辞書による判定） |

自作ルールの `no-ai-tone` が検出するのは次の4種類です。

<!-- 表の「例」列は検出対象そのものなので、この表だけ検査から外す。 -->
<!-- textlint-disable no-ai-tone, ai-words-ja/no-ai-words -->

| 種類 | 例 | 直し方 |
|---|---|---|
| 独自の比喩 | レンズ、段0、入口、梯子、横棒（─） | 実装方式、Step 0、はじめに、といった一般的な語にする |
| 話し言葉 | とりあえず、〜ましょう、〜ですね、大丈夫、！ | 事実を述べる敬体の文にする |
| 講義調のまとめ | 〜できるようになりました | 「以上で〜は完了です。次は〜へ進みます」にする |
| 対話的な主語・メタ発言 | あなた、私たち、このセクションでは〜を解説します | 機能や仕様を主語にし、前置きを省いて本題から書く |

<!-- textlint-enable no-ai-tone, ai-words-ja/no-ai-words -->

検査の対象は本文のテキストだけです。コードブロックとインラインコードは別のノードとして
扱われるため、コード例の中の語は検出されません。

### 語彙の検査（preset-ai-words-ja）

[preset-ai-words-ja](https://github.com/p1ass/textlint-rule-preset-ai-words-ja) は、AI が
書いた文章に多い単語を辞書で検出します。技術文書としては曖昧な語が対象です。指摘されたら、
何が起きるかを具体的に書き直してください。

<!-- 例として挙げる語は検出対象そのものなので、この段落だけ検査から外す。 -->
<!-- textlint-disable ai-words-ja/no-ai-words -->

対象になるのは「土台」「構図」「定番」「黙って」「事故」のような語です。たとえば
「間違った属性名は黙って無視されます」は「エラーを出さずに無視されます」に直します。

<!-- textlint-enable ai-words-ja/no-ai-words -->

辞書には、このドキュメントでは正確に使っている語も含まれます。次の5語は `.textlintrc.json`
の `allows` で除外してあります。

| 語 | 除外する理由 |
|---|---|
| 既定 | 「既定では」は本ドキュメントが採用している表記そのもの |
| 効く | 「キャッシュが効く」「属性が効かない」は技術文書として正確 |
| 漏れ | 「CSS のインポート漏れ」「`id` の指定漏れ」は原因を正確に指す |
| 部品 | 「UI の部品」として使っている |
| 検査 | 「リンクの検査」「文章の検査」として使っている |

除外を足すときは、その語がこのドキュメントで何を指しているかを上の表に書いてください。
言い換えられる語を `allows` に逃がすと、辞書を入れた意味がなくなります。

ルールを足す・ゆるめるときは、`tests/no-ai-tone.test.mjs` に「検出すべき文」と
「誤検出してはいけない文」を1件ずつ足してから `textlint-rules/no-ai-tone.js` を直し、
`npm test` で確かめてください。誤検出の例（助詞の「〜でも、」など）を残しておかないと、
正しい日本語まで弾くルールに育ちます。
