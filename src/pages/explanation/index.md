---
layout: ../../layouts/DocLayout.astro
title: 解説
description: Geolonia Maps の背景にある考え方や概念を解説します。
page: explanation
quadrant: Diátaxis / 学習 × 認知
---

<!-- OUTLINE（構成=Claude / 本文=人が執筆。書けた項目は行ごと消す）
- [ ] 解説セクションの位置づけを1〜2文で（手順ではなく理解のための章）
- [ ] 「MapLibre GL JS 互換」とは何か・なぜ嬉しいかを書く（標準的な地図APIの知識が通用／移行しやすい）
- [ ] 3つのライブラリ（embed / maps-suite / maps-react）の使い分けを書く（任意）
- [ ] 各概念は「何か→なぜ大事か→仕組み」の順で、たとえも添える
- [ ] 関連（tutorial / howto / reference）へ繋ぐ
-->

「解説」セクションでは、Geolonia Maps を使う際に知っておくとよい概念や、ある部分がなぜそうなっているのかといった背景をまとめています。

## 地図 API とは

Web サイトやアプリに地図を載せるために、地図の配信元が開発者向けに提供する仕組みです。できること、地図を作る部品、使い始めるのに必要なもの、料金の決まり方、選ぶときに確かめることは [地図 API とは](/explanation/map-api/) を参照してください。

## なぜ MapLibre GL JS 互換なのか

独自の閉じた API を覚えるのではなく、**世界中で使われている標準的な地図 API の知識がそのまま通用する**ということです。公式ドキュメントも読め、知識が無駄にならず、移行もしやすい。詰まったら「MapLibre ではどう書くか」で検索する。これが、互換がもたらす学び方の指針です。

## ベクトルタイルとは

地図のデータを正方形のタイルに分け、道路や建物の形とその情報を、画像ではなくデータのまま配信する仕組みです。Geolonia Maps が提供しているスタイルは、どれもベクトルタイルを使っています。ラスタタイルとの違い、できること、タイルの中身とファイル形式は [ベクトルタイルとは](/explanation/vector-tiles/) を参照してください。

## 地図のスタイルとは

地図の見た目を決めているのがスタイルです。データと見た目が分かれているので、同じデータから明るい地図も暗い地図も作れます。仕組みは [地図のスタイルとは](/explanation/map-style/)、Geolonia が提供しているスタイルは [Geolonia Maps のスタイル一覧](/explanation/styles/) を参照してください。

## 地図のズームレベルとは

embed の `data-zoom` や maps-suite と maps-react の `zoom` に書く数値です。1 大きくすると地図が縦横 2 倍に拡大されます。同じ範囲を表示するとき、maps-suite の値は embed と maps-react の値より 1 大きくなります。画面に入る範囲とズームレベルの関係、縮尺との違い、用途ごとの値の選び方は [地図のズームレベルとは](/explanation/zoom-level/) を参照してください。

## 緯度経度とは（調べ方とコピー）

地図に地点を置くときに指定する緯度と経度の意味と、ライブラリによって書く順序が違う理由を説明しています。地図や住所、現在地から地点を選んで、その緯度経度をコピーするツールもあります。詳しくは [緯度経度とは（調べ方とコピー）](/explanation/latlng/) を参照してください。

## GeoJSON とは

地理データ（地図上の場所や形と、その場所に関する情報）を JSON で書くためのファイル形式です。embed、maps-suite、maps-react のどれでも、地図にデータを重ねるときに使います。構造と座標を書く順序、ファイルの開き方は [GeoJSON とは](/explanation/geojson/) を参照してください。

## SimpleStyle とは

GeoJSON のフィーチャーに色やサイズを書き込むと、そのとおりに地図が描かれます。スタイルファイルを別に用意せずに済む仕組みで、何が書けるかは [SimpleStyle とは](/explanation/simplestyle/) を参照してください。

## marker-symbol で使えるアイコン

GeoJSON の `marker-symbol` に書ける名前は、型定義ではなく地図スタイルに含まれるアイコンで決まります。スタイルによって使える名前が変わるので、一覧は [marker-symbol で使えるアイコン](/explanation/marker-symbol/) にあります。

## デモキーで無料で試せる環境

サンプルに出てくる `YOUR-API-KEY` が何で、どんな環境ならキーを発行せずに地図が動くのかは [デモキーで無料で試せる環境](/explanation/free-referers/) を参照してください。

## Geolonia CLI とは

API キーを、管理画面ではなくコマンドラインから操作するための公式ツールです。何ができて何に向いているかは [Geolonia CLI とは](/explanation/cli/) を参照してください。

## Geolonia Agent Skills とは

Geolonia Maps を使った開発を AI コーディングエージェントに手伝わせるための Claude Code 用プラグインです。何が入っていて、どう入れて使うのかは [Geolonia Agent Skills とは](/explanation/agent-skills/) を参照してください。

## Embed v1 からの移行

以前のドキュメントで案内していた `https://cdn.geolonia.com/v1/embed` を使っているサイトは、v5 か v6 に移ってください。どちらを選ぶかと移る手順は [Embed v1 からの移行](/explanation/embed-migration/) を参照してください。

## OpenStreetMap の地図を商用のサイトで使うには

OpenStreetMap の「データ」と、OpenStreetMap 財団が運営する「タイルサーバー」は別のもので、それぞれに別の決まりがあります。2 つの違いと、利用者の多いサイトで地図の配信元が必要になる理由は [OpenStreetMap の地図を商用のサイトで使うには](/explanation/openstreetmap/) を参照してください。条件そのものは OpenStreetMap の公式の文書で確かめてください。

## React の地図ライブラリの選び方

React で地図を表示するライブラリを、同じ項目と同じ例で比べています。`@geolonia/maps-react` のほかに、`@vis.gl/react-maplibre`、`@vis.gl/react-google-maps`、`@vis.gl/react-mapbox`、`react-leaflet` を並べています。目的ごとの選び方は [React の地図ライブラリの選び方](/explanation/react-map-libraries/) を参照してください。

## 利用のルール

サポートの範囲、地図に表示する出典、地図の画面写真を記事などに載せるときの決まりは [利用のルール](/explanation/usage-rules/) を参照してください。

## よくある質問

よく聞かれる質問への短い答えは [よくある質問](/explanation/faq/) にまとめています。
