---
layout: ../../../layouts/ApiLayout.astro
title: 'Interface: GeocoderRequest'
page: reference
---

[**@geolonia/maps-suite**](/reference/suite/geolonia.Namespace.maps/)

***

[@geolonia/maps-suite](/reference/suite/geolonia.Namespace.maps/) / [geolonia](/reference/suite/geolonia.Namespace.maps/) / [maps](/reference/suite/geolonia.Namespace.maps/) / GeocoderRequest

# Interface: GeocoderRequest

[Geocoder.geocode](/reference/suite/geolonia.maps.Class.Geocoder/#geocode) に渡すリクエストです。

対応しているのは `address` による住所の検索だけです。`location`（逆ジオコーディング）や
`placeId` を指定すると `INVALID_REQUEST` になります。

## Properties

### address?

> `optional` **address?**: `string` \| `null`

検索する住所。

***

### bounds?

> `optional` **bounds?**: `unknown`

互換のために受け付けますが、結果には影響しません。

***

### componentRestrictions?

> `optional` **componentRestrictions?**: `unknown`

互換のために受け付けますが、結果には影響しません。

***

### fulfillOnZeroResults?

> `optional` **fulfillOnZeroResults?**: `boolean` \| `null`

`true` にすると、住所を特定できなかった場合に reject せず、
`results` が空の [GeocoderResponse](/reference/suite/geolonia.maps.Interface.GeocoderResponse/) で解決します。

***

### language?

> `optional` **language?**: `string` \| `null`

互換のために受け付けますが、結果には影響しません。

***

### location?

> `optional` **location?**: [`LatLngLiteralOrLatLng`](/reference/suite/geolonia.maps.TypeAlias.LatLngLiteralOrLatLng/) \| `null`

未対応です。指定すると `INVALID_REQUEST` になります。

***

### placeId?

> `optional` **placeId?**: `string` \| `null`

未対応です。指定すると `INVALID_REQUEST` になります。

***

### region?

> `optional` **region?**: `string` \| `null`

互換のために受け付けますが、結果には影響しません。
