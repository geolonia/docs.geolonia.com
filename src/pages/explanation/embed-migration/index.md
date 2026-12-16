---
layout: ../../../layouts/DocLayout.astro
title: Embed v1 からの移行
description: Embed API v1 を使っているサイトを v5 または v6 に移す理由と、どちらを選ぶかの決め方です。
page: explanation
badge: explanation
---

以前のドキュメントでは、Embed API の読み込み先として `https://cdn.geolonia.com/v1/embed` を案内していました。この URL からの配信はいまも続いていますが、使っているサイトは v5 か v6 に移ってください。

## v1 を使っているかを確かめる

HTML の中で Embed API を読み込んでいる `<script>` タグを探します。`src` が次の形なら v1 です。

```html
<script src="https://cdn.geolonia.com/v1/embed?geolonia-api-key=YOUR-API-KEY"></script>
```

## 移る理由

v1 の Embed API は、地図の描画に MapLibre GL JS の 3 系を使っています。MapLibre GL JS の 3 系は更新が止まっていて、3 系で今後見つかる不具合やセキュリティの問題は修正されません。v5 と v6 は、更新が続いている MapLibre GL JS を使っています。

## v5 と v6 のどちらを選ぶか

特に理由がなければ、v6 を選んでください。このドキュメントのハウツーの例は v6 で書いてあり、v6 で加わった属性も使っています。

| | v5 | v6 |
| --- | --- | --- |
| WebGL 2 を使える環境 | 地図を表示する | 地図を表示する（MapLibre GL JS 6 系で動く） |
| WebGL 1 しか使えない環境 | 地図を表示する | 地図を表示する（MapLibre GL JS 5 系で動く） |
| `data-api-url`（Geolonia API の接続先を変える） | 効く | `class="geolonia"` の要素から作る地図では効く。`new geolonia.Map()` で作る地図では効かず、`apiUrl` オプションで渡す |
| v6 で加わった属性（`data-choropleth`、`data-heatmap`、`data-extrusion`、`data-mask`、`data-raster-tiles`、`data-projection` など） | 使えない | 使える |

v6 は WebGL 2 を使えない環境で、MapLibre GL JS 5 系で作った別のファイル（`embed-webgl1.js`）を読み込んで地図を表示します。`<script>` タグの URL は変わりません。ただし、次の点に注意してください。

- `<script type="module">` で読み込むと、WebGL 2 を使えない環境では地図を表示しません。`type="module"` を付けずに読み込んでください。
- `async` や `defer` を付けて読み込んだときと、JavaScript で `<script>` 要素を追加して読み込んだときは注意が必要です。WebGL 2 を使えない環境では、地図を表示するファイルの実行が、後に続くスクリプトより遅れることがあります。後に続くスクリプトから `geolonia.Map` を使うページは、HTML に書いた `<script>` タグで、`async` や `defer` を付けずに読み込んでください。
- JavaScript から地図を操作するときは、WebGL 2 を使えない環境では MapLibre GL JS 5 系で動くことを前提にします。6 系で加わったメソッドは、その環境では使えません。

WebGL 1 も使えない環境では、v5 でも v6 でも地図を表示できません。

## 移行の手順

- [Embed v1 から v5 に移る](/explanation/embed-migration/v1-to-v5/)
- [Embed v1 から v6 に移る](/explanation/embed-migration/v1-to-v6/)

どちらも、`<script>` タグの URL を置き換えるのが中心です。`data-*` 属性で作った地図は、多くの場合そのまま動きます。JavaScript から地図を操作している場合は、コードを書き換える必要があることもあります。
