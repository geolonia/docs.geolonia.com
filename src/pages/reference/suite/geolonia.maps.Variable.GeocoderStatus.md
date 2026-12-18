---
layout: ../../../layouts/ApiLayout.astro
title: 'Variable: GeocoderStatus'
page: reference
---

[**@geolonia/maps-suite**](/reference/suite/geolonia.Namespace.maps/)

***

[@geolonia/maps-suite](/reference/suite/geolonia.Namespace.maps/) / [geolonia](/reference/suite/geolonia.Namespace.maps/) / [maps](/reference/suite/geolonia.Namespace.maps/) / GeocoderStatus

# Variable: GeocoderStatus

> `const` **GeocoderStatus**: `object`

[Geocoder.geocode](/reference/suite/geolonia.maps.Class.Geocoder/#geocode) の結果の状態を表す値です。

失敗した場合、`geocode()` が返す Promise はこの値を `code` に持つ
[MapsRequestError](/reference/suite/geolonia.maps.Class.MapsRequestError/) で reject されます。

## Type Declaration

### ERROR

> `readonly` **ERROR**: `"ERROR"` = `"ERROR"`

住所データの取得に失敗しました。

### INVALID\_REQUEST

> `readonly` **INVALID\_REQUEST**: `"INVALID_REQUEST"` = `"INVALID_REQUEST"`

リクエストが不正です。`address` が無い場合や、未対応の指定がある場合です。

### OK

> `readonly` **OK**: `"OK"` = `"OK"`

結果が見つかりました。

### OVER\_QUERY\_LIMIT

> `readonly` **OVER\_QUERY\_LIMIT**: `"OVER_QUERY_LIMIT"` = `"OVER_QUERY_LIMIT"`

互換のために定義していますが、返すことはありません。

### REQUEST\_DENIED

> `readonly` **REQUEST\_DENIED**: `"REQUEST_DENIED"` = `"REQUEST_DENIED"`

互換のために定義していますが、返すことはありません。

### UNKNOWN\_ERROR

> `readonly` **UNKNOWN\_ERROR**: `"UNKNOWN_ERROR"` = `"UNKNOWN_ERROR"`

予期しない例外が起きました（コールバックにだけ渡します）。

### ZERO\_RESULTS

> `readonly` **ZERO\_RESULTS**: `"ZERO_RESULTS"` = `"ZERO_RESULTS"`

住所を特定できませんでした。
