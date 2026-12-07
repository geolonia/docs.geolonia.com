---
layout: ../../../layouts/DocLayout.astro
title: Embed v1 から v6 に移る
description: Embed API v1 で作った地図を v6 に移す手順と、移ったあとに変わる点です。
page: explanation
badge: explanation
---

Embed API v1 で作った地図を v6 に移す手順です。v5 と v6 のどちらに移るかは、[Embed v1 からの移行](/explanation/embed-migration/)で決めてください。

v6 は WebGL 2 を使えないブラウザでは地図を表示せず、「地図を表示できませんでした」という案内を出します。地図を見る人の環境に WebGL 2 を使えないものが含まれるなら、[v5 に移って](/explanation/embed-migration/v1-to-v5/)ください。選び方は [Embed v1 からの移行](/explanation/embed-migration/)にあります。

## 1. script タグの URL を置き換える

Embed API を読み込んでいる `<script>` タグの URL を置き換えます。API キーの部分はそのまま残します。

変更前:

```html
<script src="https://cdn.geolonia.com/v1/embed?geolonia-api-key=YOUR-API-KEY"></script>
```

変更後:

```html
<script src="https://cdn.geolonia.com/embed/v6/embed?geolonia-api-key=YOUR-API-KEY"></script>
```

URL の形が v1 と違います。`https://cdn.geolonia.com/v6/embed` ではないので注意してください。

地図を表示する要素（`class="geolonia"` の要素）と `data-*` 属性は、書き換えなくてかまいません。v1 で使えた `data-*` 属性は、`data-api-url` を除いて v6 でも使えます。`data-api-url` を指定していても、v6 は既定の接続先を使います。

## 2. 地図の見た目の変化を確かめる

`data-style` を指定していない地図は、見た目が変わります。v1 の既定のスタイルは `geolonia/basic-v1`、v6 の既定のスタイルは `geolonia/basic-v2` です。配色は同じですが、参照しているベクトルタイルが違うため、表示される施設のアイコンやラベルが変わります。

v1 と同じ見た目を保ちたいときは、`data-style="geolonia/basic-v1"` を指定します。

```html
<div class="geolonia" data-lat="35.681236" data-lng="139.767125" data-zoom="14"
     data-style="geolonia/basic-v1"></div>
```

ただし `geolonia/basic-v1` は非推奨のスタイルです。特に理由がなければ、指定せずに `geolonia/basic-v2` を使ってください。スタイルの違いは [Geolonia Maps のスタイル一覧](/explanation/styles/)で見比べられます。

`data-style` にスタイルを指定している地図は、指定したスタイルのまま表示されます。

## 3. JavaScript から操作している場合

`new geolonia.Map()` で地図を作り、JavaScript からマーカーやレイヤーを追加しているときは、そのコードも動くかを確かめてください。

v6 の Embed API が使う MapLibre GL JS は 6 系で、v1 の 3 系から大きく上がっています。次の書き方は、v1 のコードを書き換えずに v6 で動くことを確かめています。

- `new geolonia.Map()` で地図を作り、`load` イベントで処理を始める
- `geolonia.Marker` と `geolonia.Popup` でマーカーとポップアップを置く
- `map.addSource()` と `map.addLayer()` で GeoJSON を重ねる
- `map.loadImage()` をコールバックの形で呼ぶ

これ以外の MapLibre GL JS の機能を使っている場合は、移ったあとにブラウザの開発者ツールのコンソールにエラーが出ていないかを見てください。エラーが出たら、MapLibre GL JS の[変更履歴](https://github.com/maplibre/maplibre-gl-js/blob/main/CHANGELOG.md)で、使っている機能の変更点を確かめてください。

## 4. 移ったあとに確かめる

ページを開いて、次の点を確かめます。

- 地図が表示され、拡大と縮小、移動ができる
- マーカー、ポップアップ、GeoJSON のデータが v1 のときと同じ場所に出る
- ブラウザの開発者ツールのコンソールに、`[Geolonia]` で始まるエラーが出ていない

地図を見る人が使うブラウザと端末でも、同じように確かめてください。
