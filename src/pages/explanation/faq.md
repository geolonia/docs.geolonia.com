---
layout: ../../layouts/DocLayout.astro
title: よくある質問
description: サポートの範囲、出典の表示、地図の画面写真、課金されない場合、開発環境での API キーなど、よく聞かれる質問への答えです。
page: explanation
badge: explanation
---

よく聞かれる質問に短く答えます。詳しくはそれぞれのリンク先を参照してください。

## 公式のライブラリ以外から使っても、サポートを受けられますか

受けられません。サポートの対象は、公式のライブラリ（embed、maps-suite、maps-react、maps-core）から使う場合です。MapLibre GL JS などのほかのライブラリやツールから、Geolonia のスタイルやタイルを直接読み込む使い方は、サポートの対象外です（[利用のルール](/explanation/usage-rules/#サポートの範囲)）。MapLibre GL JS の API を使いたいときは、`@geolonia/maps-core` の `GeoloniaMap` で地図を作ります（[MapLibre GL JS で Geolonia Maps の地図を使うには](/howto/migrate-from-maplibre/)）。

## 出典として何を表示すればよいですか

Geolonia のスタイルを使う地図では、右下に出典が自動で表示されます（標準のスタイルなら「© Geolonia」「© OpenStreetMap」など）。消さずにそのまま表示してください。自分で書き足す必要はありません。自分のデータを重ねたときは、そのデータの出典をソースの `attribution` に書きます（[利用のルール](/explanation/usage-rules/#出典の表示)）。

## 地図の画面写真を記事に載せてもよいですか

載せてかまいません。商用の目的でも申請は要りません。出典を示すことが条件で、地図の右下の出典が写っていれば、それが出典の表示になります。写っていない場合は、キャプションなど画像の近くに、右下に出ていた出典をすべて書いてください。出典が「i」のボタンに折りたたまれているときは、開いて確かめます。地図に OpenStreetMap のデータが使われているとき（右下の出典に OpenStreetMap があるときや、自分で重ねたデータが OpenStreetMap から取ったものであるとき）は、あわせて、OpenStreetMap のライセンスの情報にたどり着ける手段も必要です。たとえば Web の記事では、画像の近くの「© OpenStreetMap」を `https://www.openstreetmap.org/copyright` へのリンクにします。印刷物、PDF、電子書籍では `openstreetmap.org/copyright` の URL を印字してください（[利用のルール](/explanation/usage-rules/#地図の画面写真を載せる)）。

## `https://cdn.geolonia.com/v1/embed` を使い続けてもよいですか

いまも配信は続いていて地図は表示されますが、v5 か v6 に移ってください。v1 が使っている MapLibre GL JS の 3 系は更新が止まっていて、3 系で今後見つかる不具合やセキュリティの問題は修正されません。特に理由がなければ v6 に移ります。v6 は WebGL 2 を使えない環境でも地図を表示します。ただしその環境では、`<script>` タグに `type="module"` を付けると地図を表示しません。`async` や `defer` を付けると、後に続くスクリプトより後に実行されることがあります。v1 で使えた `data-*` 属性もすべて使えます。一方、`new geolonia.Map()` で作る地図は、v6 ではコンテナの `data-api-url` を読みません。オプションの `apiUrl` で渡す書き換えが要ります。v6 で加わった `data-choropleth` などの属性は v5 では使えません。多くの場合、`<script>` タグの URL を置き換えるだけで移れます（[Embed v1 からの移行](/explanation/embed-migration/)）。

## 外部の地図だけを表示するときも課金されますか

課金されません。地図表示回数は、地図が Geolonia のタイルを読み込んだときに数えます。外部のスタイルだけで表示し、Geolonia のタイルを読み込まない地図は数えません。外部のスタイルでも、その中で Geolonia のタイルを読み込んでいれば数えます（[料金の「地図表示回数とは」](/pricing/#地図表示回数とは)）。

## 開発環境（localhost）では、デモキーと発行した API キーのどちらを使えばよいですか

どちらでも構いません。発行した API キーは、キーに登録した URL のほかに、[デモキーが使える環境](/explanation/free-referers/)（`http://localhost:<ポート番号>` など）でも地図を表示します。そのため、本番と同じキーを開発環境でもそのまま使えます。

## 開発環境で表示した地図も、地図表示回数に数えますか

[デモキーが使える環境](/explanation/free-referers/)で表示した地図は、発行した API キーを使っていても数えず、料金もかかりません。`localhost` は、`http://` で始まり、ポート番号の付いた URL だけが対象です。たとえば `http://localhost:8000` で表示した地図は数えませんが、`https://localhost:8000` やポート番号の無い `http://localhost`（80 番で開いた場合も含みます）は、キーに登録しない限り地図が表示されず、登録して表示した地図は数えます（[数えない条件](/explanation/free-referers/#地図表示回数に数えない環境)）。

## すべての環境で発行した API キーを使うと、不都合はありますか

デモキーが使える環境で使う限り、不都合はありません。本番と開発で同じキーを使えば、公開するときにキーを差し替える必要が無く、`YOUR-API-KEY` のまま公開して地図が表示されない、という失敗も防げます。ただし、独自ドメインのステージング環境（`https://staging.my-company.co.jp` など）をキーに登録して使うと、そこで表示した地図は数えます。
