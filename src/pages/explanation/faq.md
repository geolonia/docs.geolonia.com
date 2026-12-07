---
layout: ../../layouts/DocLayout.astro
title: よくある質問
description: サポートの範囲、出典の表示、地図の画面写真、課金されない場合など、よく聞かれる質問への答えです。
page: explanation
badge: explanation
---

よく聞かれる質問に短く答えます。詳しくはそれぞれのリンク先を参照してください。

## 公式のライブラリ以外から使っても、サポートを受けられますか

受けられません。サポートの対象は、公式のライブラリ（embed、maps-suite、maps-react）から使う場合です。MapLibre GL JS などのほかのライブラリやツールから、Geolonia のスタイルやタイルを直接読み込む使い方は、サポートの対象外です（[利用のルール](/explanation/usage-rules/#サポートの範囲)）。

## 出典として何を表示すればよいですか

Geolonia のスタイルを使う地図では、右下に出典が自動で表示されます（標準のスタイルなら「© Geolonia」「© OpenStreetMap」など）。消さずにそのまま表示してください。自分で書き足す必要はありません。自分のデータを重ねたときは、そのデータの出典をソースの `attribution` に書きます（[利用のルール](/explanation/usage-rules/#出典の表示)）。

## 地図の画面写真を記事に載せてもよいですか

載せてかまいません。商用の目的でも申請は要りません。出典を示すことが条件で、地図の右下の出典が写っていれば、それが出典の表示になります。写っていない場合は、キャプションなど画像の近くに、右下に出ていた出典をすべて書いてください。出典が「i」のボタンに折りたたまれているときは、開いて確かめます。地図に OpenStreetMap のデータが使われているとき（右下の出典に OpenStreetMap があるときや、自分で重ねたデータが OpenStreetMap から取ったものであるとき）は、あわせて、OpenStreetMap のライセンスの情報にたどり着ける手段も必要です。たとえば Web の記事では、画像の近くの「© OpenStreetMap」を `https://www.openstreetmap.org/copyright` へのリンクにします。印刷物、PDF、電子書籍では `openstreetmap.org/copyright` の URL を印字してください（[利用のルール](/explanation/usage-rules/#地図の画面写真を載せる)）。

## `https://cdn.geolonia.com/v1/embed` を使い続けてもよいですか

いまも配信は続いていて地図は表示されますが、v5 か v6 に移ってください。v1 が使っている MapLibre GL JS の 3 系は更新が止まっていて、3 系で今後見つかる不具合やセキュリティの問題は修正されません。WebGL 2 を使えない環境から見られる可能性があるときと、`data-api-url` で指定した接続先を使い続ける必要があるときは v5、そうでなければ v6 に移ります。v6 で加わった `data-choropleth` などの属性は v5 では使えません。多くの場合、`<script>` タグの URL を置き換えるだけで移れます（[Embed v1 からの移行](/explanation/embed-migration/)）。

## 外部の地図だけを表示するときも課金されますか

課金されません。地図表示回数は、地図が Geolonia のタイルを読み込んだときに数えます。外部のスタイルだけで表示し、Geolonia のタイルを読み込まない地図は数えません。外部のスタイルでも、その中で Geolonia のタイルを読み込んでいれば数えます（[料金の「地図表示回数とは」](/pricing/#地図表示回数とは)）。
