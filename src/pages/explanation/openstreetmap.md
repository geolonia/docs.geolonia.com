---
layout: ../../layouts/DocLayout.astro
title: OpenStreetMap の地図を商用のサイトで使うには
description: OpenStreetMap の「データ」と、OpenStreetMap 財団が運営する「タイルサーバー」の違いと、利用者の多いサイトで地図の配信元が必要になる理由を説明します。条件は OpenStreetMap の公式の文書で確かめてください。
page: explanation
badge: explanation
---

OpenStreetMap の地図を、会社のサイトやアプリで使いたい人に向けて書いています。たとえば Leaflet などで `tile.openstreetmap.org` のタイルを表示していて、商用のサイトでもこのまま使ってよいのかを知りたい場合です。

> このページは、OpenStreetMap および OpenStreetMap 財団とは関係のない Geolonia が、地図の配信元を選ぶ手がかりとして書いたものです。OpenStreetMap の公式の説明でも、法的な助言でもありません。データのライセンスとタイルサーバーの利用条件は、下に挙げる OpenStreetMap の公式の文書で確かめてください。判断に迷う場合は、OpenStreetMap 財団や専門家に相談してください。

## OpenStreetMap の「データ」と「タイルサーバー」は別のもの

OpenStreetMap という名前は、次の 2 つを指すことがあります。2 つは別のもので、それぞれに別の決まりがあります。

| | データ | タイルサーバー |
| --- | --- | --- |
| 何か | 世界中の協力者が作っている地図のデータ（道路、建物、地名など） | OpenStreetMap 財団が運営する、地図の画像（タイル）を配信するサーバー（`tile.openstreetmap.org`） |
| 決まり | ODbL（Open Database License）というライセンス | タイルの利用ポリシー（Tile Usage Policy） |
| 公式の文書 | [著作権とライセンス](https://www.openstreetmap.org/copyright)、[出典の表示のガイドライン](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) | [タイルの利用ポリシー](https://operations.osmfoundation.org/policies/tiles/) |

データについて、公式の著作権とライセンスのページは、OpenStreetMap とその協力者の出典を表示することを条件に、データを複製、配布、加工できると説明しています。加工したデータを配布する場合などの条件もあるので、データそのものを扱う場合は、著作権とライセンスのページと [ODbL の本文](https://opendatacommons.org/licenses/odbl/1-0/)を読んでください。

タイルの利用ポリシーの冒頭に、「データは誰でも無料で使えるが、タイルサーバーはそうではない」という趣旨の 1 文があります（原文: "OpenStreetMap (OSM) data is free for everyone to use. Our tile servers are not"）。ポリシーによると、可用性はベストエフォートで、SLA（サービスの品質の保証）はありません。サービスに負荷をかける使い方は、予告なくアクセスを止められることがあります。条件を満たせない場合は、別の配信サービスを使うか、自分でタイルを配信するよう勧めています。ここに挙げたのは、2026 年 12 月 22 日に確かめた時点の要点です。ポリシーは改訂されることがあり、細かな条件も多いので、使う前に原文を読んでください。

## 利用者の多いサイトで、地図の配信元が必要になる理由

タイルの利用ポリシーでは、可用性は保証されず、使い方によってはアクセスを予告なく止められます。地図がサイトの機能の一部になっていると、地図が表示されなくなることは、そのままサイトの障害になります。

このため、利用者の多いサイトや、地図が止まると困るサイトでは、次のどちらかを選ぶのが一般的です。

- OpenStreetMap のデータを使った地図を配信するサービスを使う。商用のものも、非商用のものもあります。
- 自分でタイルを作り、自分のサーバーから配信する。

どちらを選んでも、地図のデータが OpenStreetMap のものであれば、OpenStreetMap の出典の表示が求められます。

## Geolonia Maps を使う場合

Geolonia Maps は、OpenStreetMap のデータなどから作った地図を配信しています。地図の配信元の選択肢の 1 つとして、次の点が OpenStreetMap 財団のタイルサーバーと違います。

- Geolonia のスタイルの地図のタイルは、Geolonia のサーバーから配信します。OpenStreetMap 財団のタイルサーバーには、リクエストを送りません。ただし、自分で別のタイルを重ねた場合は、そのタイルの配信元の決まりに従います。
- 料金は地図の表示回数で決まります。詳しくは[料金](/pricing/)を参照してください。
- 出典は、Geolonia の公式のライブラリが地図の右下に自動で表示します。標準のスタイルでは「© Geolonia」「© OpenStreetMap」などが表示され、それぞれ提供元の著作権のページにリンクします。自分で書き足す必要はありませんが、消したり隠したりしないでください。詳しくは[利用のルール](/explanation/usage-rules/#出典の表示)と[よくある質問](/explanation/faq/)にあります。

### MapLibre GL JS を使っている場合

MapLibre GL JS で OpenStreetMap のタイルを表示している場合は、地図を作るクラスを `@geolonia/maps-core` の `GeoloniaMap` に置き換えます。`GeoloniaMap` は MapLibre GL JS の `Map` を拡張したものなので、地図のメソッドとイベントはそのまま使えます。手順は [MapLibre GL JS で Geolonia Maps の地図を使うには](/howto/migrate-from-maplibre/)にあります。

### Leaflet を使っている場合

Geolonia Maps のライブラリは MapLibre GL JS を使っていて、Leaflet には対応していません。Leaflet と MapLibre GL JS は API がまったく違うので、Leaflet から Geolonia Maps に移るには、地図を表示する部分のコードを書き直す必要があります。地図の作り方は[チュートリアル](/tutorials/)、マーカーやデータの重ね方は[ハウツー](/howto/)にあります。

## 次に読むページ

- 新しく地図を作る場合は、[チュートリアル](/tutorials/)から始めてください。ライブラリを選んで、地図を表示するところから順に進めます。
- 地図にマーカーやデータを重ねる手順は、[ハウツー](/howto/)にあります。
- 出典の表示と、地図の画面写真を記事に載せるときの決まりは、[利用のルール](/explanation/usage-rules/)にあります。
