---
layout: ../../../layouts/ApiLayout.astro
title: 'Interface: MapOptions'
page: reference
---

[**@geolonia/maps-suite**](/reference/suite/geolonia.Namespace.maps/)

***

[@geolonia/maps-suite](/reference/suite/geolonia.Namespace.maps/) / [geolonia](/reference/suite/geolonia.Namespace.maps/) / [maps](/reference/suite/geolonia.Namespace.maps/) / MapOptions

# Interface: MapOptions

[Map](/reference/suite/geolonia.maps.Class.Map/) を構築するためのオプションです。

## Properties

### apiKey?

> `optional` **apiKey?**: `string`

あなたの Geolonia API キーです。

***

### center?

> `optional` **center?**: [`LatLngLiteralOrLatLng`](/reference/suite/geolonia.maps.TypeAlias.LatLngLiteralOrLatLng/)

地図の初期中心です。デフォルトは `{ lat: 0, lng: 0 }` (経度 0 / 緯度 0)
です。

***

### disableDefaultUI?

> `optional` **disableDefaultUI?**: `boolean`

デフォルトの UI コントロール（ナビゲーション・ジオロケート・フルスクリーン・
スケール・Geolonia ロゴ）を一括で非表示にするかどうかです。デフォルトは
`false` で、地図の既定 UI が表示されます。`true` の場合はすべての既定
コントロールが表示されません。互換対象の地図 SDK の
`disableDefaultUI` に相当します。

***

### gestureHandling?

> `optional` **gestureHandling?**: `"auto"` \| `"cooperative"` \| `"greedy"` \| `"none"`

地図の操作に対するジェスチャーの扱いです。互換対象の地図 SDK の
`gestureHandling` に相当します。

- `"cooperative"`: スクロールや 1 本指のスワイプはページをスクロールし、地図は
  動きません。地図は 2 本指の操作や、Ctrl キー（macOS では ⌘）を押しながらの
  スクロールで操作します
- `"greedy"`: すべてのスクロールやドラッグに地図が直接反応します
- `"none"`: 地図へのユーザー操作をすべて無効にします
- `"auto"`: ページがスクロール可能な場合と、地図が iframe の中にある場合は
  `"cooperative"`、それ以外は `"greedy"` と同じ挙動です

デフォルトは `"auto"` です。`"cooperative"` の挙動は、地図を全画面表示にしている
あいだは `"greedy"` と同じになります。

***

### heading?

> `optional` **heading?**: `number`

初期の方位角（度単位）です。北から時計回りの角度で、`0` が北向きです。
デフォルトは `0` です。内部的には MapLibre の bearing にマッピングされます。

***

### maxZoom?

> `optional` **maxZoom?**: `number`

ズームレベルの上限です。これより拡大できなくなります。
数え方は [zoom](#zoom) と同じです。
省略した場合は MapLibre の既定値に当たる `23` です。

***

### minZoom?

> `optional` **minZoom?**: `number`

ズームレベルの下限です。これより縮小できなくなります。
数え方は [zoom](#zoom) と同じです。
省略した場合は MapLibre の既定値に当たる `-1` です。

***

### style?

> `optional` **style?**: `string`

使用する地図のスタイルです。Geolonia のスタイル識別子（例:
`"geolonia/basic-v2"`）またはスタイル URL で指定します。

***

### threeDimensional?

> `optional` **threeDimensional?**: `boolean`

3D 建物（対応スタイルの建物の立体表示）を有効にするかどうかです。
一般的なベクター地図 SDK の挙動に合わせ、デフォルトは `true`（有効）です。
地図を傾ける（[tilt](#tilt) や [setTilt](/reference/suite/geolonia.maps.Class.Map/#settilt)）と
建物が立体で表示されます。立体表示を無効にしたい場合は `false` を指定します。

***

### tilt?

> `optional` **tilt?**: `number`

初期チルト角度（度単位）です。`0` で真上から見下ろす状態です。
デフォルトは `0` です。

***

### zoom?

> `optional` **zoom?**: `number`

初期ズームレベルです。数値が大きいほどより拡大します。
デフォルトは `1` で、世界全体が 512 px 四方になります。

ズームレベル 0 の世界全体を 256 px 四方として数えます。512 px 四方として数える
MapLibre GL JS では、同じ範囲を表すズームレベルが 1 小さくなります。
