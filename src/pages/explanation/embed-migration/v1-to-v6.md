---
layout: ../../../layouts/DocLayout.astro
title: Embed v1 から v6 に移る
description: Embed API v1 で作った地図を v6 に移す手順と、移ったあとに変わる点です。
page: explanation
badge: explanation
---

Embed API v1 で作った地図を v6 に移す手順です。v5 と v6 のどちらに移るかは、[Embed v1 からの移行](/explanation/embed-migration/)で決めてください。

v6 は WebGL 2 を使えないブラウザでも、MapLibre GL JS 5 系で動く別のファイル（`embed-webgl1.js`）を読み込んで、WebGL 1 で地図を表示します。このとき、`<script>` タグに `type="module"` を付けていると地図を表示しません。`async` や `defer` を付けたときと、JavaScript で `<script>` 要素を足したときは、地図を表示するファイルは、後に続くスクリプトより後に実行されることがあります。注意点は [Embed v1 からの移行](/explanation/embed-migration/)にあります。

## 1. script タグの URL を置き換える

Embed API を読み込んでいる `<script>` タグの URL を置き換えます。`geolonia-api-key=` に続く API キーの部分は、発行したキーならそのまま残します。

変更前:

```html
<script src="https://cdn.geolonia.com/v1/embed?geolonia-api-key=YOUR-API-KEY"></script>
```

変更後:

```html
<script src="https://cdn.geolonia.com/embed/v6/embed?geolonia-api-key=YOUR-API-KEY"></script>
```

URL の形が v1 と違います。`https://cdn.geolonia.com/v6/embed` ではないので注意してください。

API キーの部分が `YOUR-API-KEY` のままなら、[Geolonia のダッシュボード](https://app.geolonia.com/)で API キーを発行し、地図を表示するサイトの URL を登録してから置き換えてください。`YOUR-API-KEY` は、キーを発行せずに地図を試すためのデモキーです。地図が表示されるのは、[デモキーが使える環境](/explanation/free-referers/)に限られます。それ以外のサイトでは、`YOUR-API-KEY` のままだと地図が表示されません。キーの発行から置き換えまでの手順は、[embed の Step 5: API キーの設定と本番公開](/tutorials/embed/publish/)にあります。

地図を表示する要素（`class="geolonia"` の要素）と `data-*` 属性は、書き換えなくてかまいません。v1 で使えた `data-*` 属性は、v6 でもすべて使えます。`data-api-url` で Geolonia API の接続先を変えている地図も、v6 で同じ接続先を使います。ただし、`new geolonia.Map()` で作る地図は、v6 では `data-api-url` を読みません。書き換えは「3. JavaScript から操作している場合」の表にあります。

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

`new geolonia.Map()` で地図を作り、JavaScript からマーカーやレイヤーを追加しているときは、そのコードも確かめてください。v6 の Embed API が使う MapLibre GL JS は 6 系で、v1 の 3 系から大きく上がっています。

次の書き方は、v1 のコードを書き換えずに v6 で動くことを確かめています。

- `new geolonia.Map()` で地図を作り、`load` イベントで処理を始める
- `geolonia.Marker` と `geolonia.Popup` でマーカーとポップアップを置く
- `map.addSource()` と `map.addLayer()` で GeoJSON を重ねる
- `map.loadImage()` をコールバックの形で呼ぶ

次の書き方は、v6 では書き換えが必要です。いずれも v1 と v6 で実際に動かして確かめています。

| v1 での書き方 | v6 で起きること | 書き換え |
| --- | --- | --- |
| `getClusterExpansionZoom`、`getClusterChildren`、`getClusterLeaves` にコールバックを渡す | コールバックが呼ばれない。エラーも出ない | 戻り値の `Promise` を `then` で受け取る |
| `geolonia.setRTLTextPlugin()` にコールバックを渡す | コールバックが呼ばれない。エラーも出ない | 戻り値の `Promise` を `then` で受け取る |
| `map.on()` の戻り値に続けて `.on()` を呼ぶ | `map.on(...).on is not a function` のエラーになる | `map.on()` を 1 回ずつ呼ぶ |
| 地図のオプションに `preserveDrawingBuffer` を直接書く | 無視される | `canvasContextAttributes: { preserveDrawingBuffer: true }` の中に書く |
| `map.setCooperativeGestures()`、`map.getCooperativeGestures()` を呼ぶ | メソッドが無い | 切り替えは `map.cooperativeGestures.enable()`、`disable()`、状態の確認は `map.cooperativeGestures.isEnabled()` を使う |
| `GeoJSONSource.setData()` の戻り値に続けて別のメソッドを呼ぶ | 戻り値が `Promise` になり、エラーになる | `setData()` を 1 回ずつ呼ぶ |
| `map.transform` を読む | `undefined` になる | `map.getZoom()`、`map.getCenter()` などの公開メソッドを使う |
| `new geolonia.Map()` に渡すコンテナに `data-api-url` を書く | 属性が無視され、既定の接続先を使う | オプションのオブジェクトで地図を作り、`apiUrl` に同じ URL を渡す（下の例） |

`data-api-url` の書き換えは、たとえば次のとおりです。`new geolonia.Map()` にオプションのオブジェクトを渡すと、コンテナの `data-*` 属性は読まれません。`data-lat` と `data-lng` は `center`、`data-zoom` は `zoom`、`data-style` は `style` のように、使っていた属性をすべてオプションに移してください。`data-key` は `apiKey` です。ほかの属性は、属性名をキャメルケースにした名前のオプションになります（`data-marker-color` は `markerColor`）。`"on"` と `"off"` は `true` と `false` にします。マーカーは、属性のときは既定で表示されますが、オプションのときは既定で表示されません。表示していたなら `marker: true` を足します。

```html
<div id="map" data-lat="34.7" data-lng="135.5" data-zoom="11"
     data-style="geolonia/basic-v1" data-api-url="https://example.com/v1"></div>
```

```js
// 変更前（v1）
// const map = new geolonia.Map('#map');

// 変更後
const map = new geolonia.Map({
  container: '#map',
  center: [135.5, 34.7], // [経度, 緯度]
  zoom: 11,
  style: 'geolonia/basic-v1',
  marker: true,
  apiUrl: 'https://example.com/v1',
});
```

クラスタをクリックして拡大する処理の書き換えは、たとえば次のとおりです。クラスタを描くレイヤーの ID を `clusters`、GeoJSON のソースの ID を `points` としています。

```js
map.on('click', 'clusters', (e) => {
  const feature = e.features[0];
  const clusterId = feature.properties.cluster_id;
  const source = map.getSource('points');

  // 変更前（v1）
  // source.getClusterExpansionZoom(clusterId, (err, zoom) => {
  //   map.easeTo({ center: feature.geometry.coordinates, zoom });
  // });

  // 変更後
  source.getClusterExpansionZoom(clusterId).then((zoom) => {
    map.easeTo({ center: feature.geometry.coordinates, zoom });
  });
});
```

このほか v6 では、`styleimagemissing` イベントのリスナーで画像を追加しても、足りない画像は補われなくなりました。代わりに `map.setMissingStyleImageResolver()` を使います（MapLibre GL JS の変更履歴による）。

WebGL 2 を使えないブラウザでは、地図は MapLibre GL JS 5 系で動きます。上の表の書き換えは 5 系でもそのまま動きますが、`map.setMissingStyleImageResolver()` のような 6 系で加わったメソッドは 5 系にはありません。そうしたメソッドは、あるかを確かめてから呼んでください。`map.setMissingStyleImageResolver()` が無いときは、v1 と同じく `styleimagemissing` イベントのリスナーで画像を追加します。

これ以外の MapLibre GL JS の機能を使っている場合は、MapLibre GL JS の[変更履歴](https://github.com/maplibre/maplibre-gl-js/blob/main/CHANGELOG.md)で、4.0.0、5.0.0、6.0.0 の「⚠️」の付いた項目を確かめてください。

## 4. 移ったあとに確かめる

ページを開いて、次の点を確かめます。

- 地図が表示され、拡大と縮小、移動ができる
- マーカー、ポップアップ、GeoJSON のデータが v1 のときと同じ場所に出る
- クリックやクラスタの拡大など、JavaScript で書いた操作が v1 のときと同じように動く
- ブラウザの開発者ツールのコンソールに、エラーが出ていない

コールバックが呼ばれなくなる変更のように、エラーを出さずに動かなくなるものがあります。コンソールを見るだけでなく、操作して確かめてください。

地図を見る人が使うブラウザと端末でも、同じように確かめてください。
