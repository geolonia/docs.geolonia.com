---
layout: ../../layouts/DocLayout.astro
title: 利用のルール
description: サポートの範囲、地図に表示する出典、地図の画面写真を記事などに載せるときの決まりです。
page: explanation
badge: explanation
---

Geolonia Maps を使うときに知っておいてほしい決まりをまとめます。料金と地図表示回数の数え方は[料金](/pricing/)を参照してください。

## サポートの範囲

サポートの対象は、公式のライブラリ（embed、maps-suite、maps-react、maps-core）から Geolonia Maps を使う場合です。

MapLibre GL JS などのほかのライブラリやツールから、Geolonia のスタイルやタイルを直接読み込む使い方は、サポートの対象外です。動作を保証せず、問い合わせにもお答えできません。MapLibre GL JS の API を使いたいときは、`@geolonia/maps-core` の `GeoloniaMap` で地図を作ってください。`GeoloniaMap` は MapLibre GL JS の `Map` を継承しているので、地図のメソッドとイベントをそのまま使えます（[MapLibre GL JS で Geolonia Maps の地図を使うには](/howto/migrate-from-maplibre/)）。embed、maps-suite、maps-react で作った地図からも、`GeoloniaMap` を取り出せます（[地図インスタンスに直接アクセスする方法](/howto/maps-core-access/)）。

## 出典の表示

Geolonia のスタイルを使う地図には、右下に出典が表示されます。表示される出典は、スタイルと、地図に写っているデータによって変わります。たとえば標準のスタイルでは「© Geolonia」「© OpenStreetMap」が表示され、ズームによって国土地理院の標高データの出典（© GSI Japan）も加わります。公式のライブラリが地図を作るときに自動で表示するので、自分で書き足す必要はありません。

- この出典は消したり隠したりしないでください。地図データの提供元の利用条件で、表示が求められています。
- それぞれの出典は、各提供元の著作権のページにリンクしています。地図に使っているデータの一覧は、[著作権情報](https://geolonia.com/credit/)のページにあります。
- 自分のデータやほかの配信元のタイルを重ねたときは、そのデータの出典をソースの `attribution` に書きます。同じ右下の場所に並んで表示されます（[ハザードマップを重ねる方法の「出典はどこに出るか」](/howto/overlay-hazardmap/#出典はどこに出るか)）。

## 地図の画面写真を載せる

地図の画面写真は、記事、資料、印刷物などに載せてかまいません。商用の目的でも、申請は要りません。

条件は、出典を示すことです。地図の右下の出典が写っていれば、それが出典の表示になります。写っていない場合は、画像の近く（キャプションなど）に、撮ったときに地図の右下に出ていた出典をすべて書いてください。たとえば「© Geolonia © OpenStreetMap」のように書きます。自分で重ねたデータの出典も、右下に出ていればそのまま含まれます。

地図を幅 640px 以下で表示すると、出典は右下の「i」のボタンに折りたたまれ、文字は見えなくなることもあります。ボタンを押して出典を開いてから撮るか、開いてすべての項目を確かめてから書いてください。

地図に OpenStreetMap のデータが使われているとき（右下の出典に OpenStreetMap があるときや、自分で重ねたデータが OpenStreetMap から取ったものであるとき）は、そのうえで、OpenStreetMap のライセンスの情報にたどり着ける手段を用意することも条件です。写真の中の出典はクリックできないので、それだけでは足りません。媒体ごとの方法の例は次のとおりです。OpenStreetMap の[帰属表示のガイドライン](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)による決まりです。

- **Web の記事**：画像の近くに「© OpenStreetMap」と書き、`https://www.openstreetmap.org/copyright` へのリンクにします。
- **印刷物、PDF、電子書籍**：`openstreetmap.org/copyright` の URL を印字します。ガイドラインはこの媒体では URL の印字を求めています。書く場所は、画像の近く、または脚注や謝辞など、ほかの出典を書いている場所です。
