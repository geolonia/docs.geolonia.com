---
layout: ../../../layouts/ApiLayout.astro
title: 'Interface: MarkerOptions'
page: reference
---

[**@geolonia/maps-suite**](/reference/suite/geolonia.Namespace.maps/)

***

[@geolonia/maps-suite](/reference/suite/geolonia.Namespace.maps/) / [geolonia](/reference/suite/geolonia.Namespace.maps/) / [maps](/reference/suite/geolonia.Namespace.maps/) / MarkerOptions

# Interface: MarkerOptions

[Marker](/reference/suite/geolonia.maps.Class.Marker/) を構築するためのオプションです。

## Properties

### icon?

> `optional` **icon?**: [`MarkerIcon`](/reference/suite/geolonia.maps.TypeAlias.MarkerIcon/)

カスタムアイコンです。画像 URL (`{ url }`) またはベクター記号 ([Symbol](/reference/suite/geolonia.maps.Interface.Symbol/)) を指定します。

***

### label?

> `optional` **label?**: `string` \| [`MarkerLabel`](/reference/suite/geolonia.maps.Interface.MarkerLabel/)

マーカー上に表示するラベルです。文字列、または [MarkerLabel](/reference/suite/geolonia.maps.Interface.MarkerLabel/) を指定します。
ラベルはアイコンの中心（既定のピンではピンの円の中心）に重ねて表示されます。

***

### map?

> `optional` **map?**: [`Map`](/reference/suite/geolonia.maps.Class.Map/) \| `null`

マーカーを追加する地図です。省略する（または `null` を渡す）と、取り外した状態で作成します。

***

### position?

> `optional` **position?**: [`LatLngLiteralOrLatLng`](/reference/suite/geolonia.maps.TypeAlias.LatLngLiteralOrLatLng/)

マーカーを配置する位置です。

***

### title?

> `optional` **title?**: `string`

マーカーにポインターをホバー時に表示されるツールチップのテキストです。

***

### zIndex?

> `optional` **zIndex?**: `number`

重なり順です。値が大きいマーカーほど手前に表示されます。
省略した場合は、他のマーカーと同じ既定の重なり順になります。
