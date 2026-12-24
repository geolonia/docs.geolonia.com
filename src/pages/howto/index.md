---
layout: ../../layouts/DocLayout.astro
title: ハウツー
description: 「〜するには」から引ける、具体的な目的別の逆引きレシピ集です。
page: howto
quadrant: Diátaxis / 仕事 × 行動
---

<!-- OUTLINE（構成=Claude / 本文=人が執筆。書けた項目は行ごと消す）
- [ ] ハウツーの位置づけを1〜2文で（目的別に最短で解決するレシピ集）
- [ ] レシピ一覧をリンクで並べる（各1行説明。現在: マーカーを複数置く。今後: スタイル変更・外部データ読み込み 等）
- [ ] 目的のレシピの探し方／無いときの導線（チュートリアルで基礎、リファレンスで仕様）
-->

「〜するには」を最短で解決するレシピ集です。「これがしたい」といった目的ベースで読み進めることができます。なお、各レシピでは、特定のライブラリで対応していないものもあります。

## 基本

- [ホームページに地図を埋め込むには](/howto/embed-on-website/)
- [住所を指定して地図を表示するには](/howto/show-address/)
- [マーカーを複数置くには](/howto/multiple-markers/)
- [クリックでポップアップを出すには](/howto/popup-on-click/)
- [外部データ（GeoJSON）を地図に読み込むには](/howto/geojson-data/)
- [現在地を表示するには](/howto/current-location/)
- [全地点が画面に収まるように表示するには](/howto/fit-bounds/)
- [指定した範囲に地図を移動するには](/howto/fit-bounds-to-area/)
- [ドラッグできるマーカーで座標を取得するには](/howto/draggable-marker/)

## 見た目の制御

- [地図の見た目（スタイル）を切り替えるには](/howto/change-style/)
- [地図の表示言語を切り替えるには](/howto/switch-language/)
- [地図のコントロールの表示を切り替えるには](/howto/map-controls/)
- [建物や地形を3Dで表示するには](/howto/3d/)
- [地図を地球儀（グローブ）で表示するには](/howto/globe/)

## データの可視化

- [大量の点をクラスタリングするには](/howto/clustering/)
- [日本の行政区域（都道府県や市区町村）のGeoJSONを取得・表示するには](/howto/admin-boundaries/)
- [値に応じてエリアを色分けするには（コロプレス）](/howto/choropleth/)
- [ヒートマップで密度を可視化するには](/howto/heatmap/)
- [エリアを値に応じた高さで立体的に描くには](/howto/extrusion/)
- [範囲の外側を暗くして、地域を目立たせるには](/howto/mask/)

## 高度な応用

- [地図インスタンス（maps-core）に直接アクセスし、MapLibre GL JS の機能を利用するには](/howto/maps-core-access/)
- [地方から都道府県を選ぶ地図を作るには](/howto/region-select/)
- [独自のデータソース（ベクトルタイル等）を追加するには](/howto/custom-source/)
- [地理院タイルを地図に重ねるには](/howto/gsi-tiles/)
- [ハザードマップを地図に重ねるには](/howto/overlay-hazardmap/)
- [住所から緯度経度を求めて地図に表示するには（ジオコーディング）](/howto/address-search/)
- [JavaScript を使わずに HTML 属性のみで地図を設置するには（maps-suite）](/howto/web-component/)

## 他の地図サービスからの移行

すでに使っている地図を、Geolonia Maps に移す手順です。Google Maps と Mapbox のページは同じ構成で、移行先の選び方、移行前後のコード、まだ無い機能をまとめています。MapLibre GL JS のページは、地図のクラスを `GeoloniaMap` に置き換える手順です。

- [Google Maps から移行するには](/howto/migrate-from-google-maps/)
- [Mapbox から移行するには](/howto/migrate-from-mapbox/)
- [MapLibre GL JS で Geolonia Maps の地図を使うには](/howto/migrate-from-maplibre/)

## CLI（コマンドライン）

地図を描くコードではなく、その手前の準備をコマンドラインから行うレシピです。詳しくは [Geolonia CLI とは](/explanation/cli/) を参照してください。

- [API キーを YAML でまとめて管理するには](/howto/cli-map-keys/)
