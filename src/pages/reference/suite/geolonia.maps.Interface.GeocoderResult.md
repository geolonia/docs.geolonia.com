---
layout: ../../../layouts/ApiLayout.astro
title: 'Interface: GeocoderResult'
page: reference
---

[**@geolonia/maps-suite**](/reference/suite/geolonia.Namespace.maps/)

***

[@geolonia/maps-suite](/reference/suite/geolonia.Namespace.maps/) / [geolonia](/reference/suite/geolonia.Namespace.maps/) / [maps](/reference/suite/geolonia.Namespace.maps/) / GeocoderResult

# Interface: GeocoderResult

[Geocoder.geocode](/reference/suite/geolonia.maps.Class.Geocoder/#geocode) の結果のひとつです。

## Properties

### address\_components

> **address\_components**: [`GeocoderAddressComponent`](/reference/suite/geolonia.maps.Interface.GeocoderAddressComponent/)[]

細かい要素から順に並んだ、住所の構成要素。`geometry.location` が表す要素までを含みます。
たとえば位置が丁目・町字の代表点なら、番地は含みません。

***

### formatted\_address

> **formatted\_address**: `string`

`address_components` を並べた住所の文字列。

***

### geometry

> **geometry**: [`GeocoderGeometry`](/reference/suite/geolonia.maps.Interface.GeocoderGeometry/)

***

### partial\_match?

> `optional` **partial\_match?**: `boolean`

入力の住所全体には一致しなかった場合に `true` になります。
位置が入力より粗い代表点だった場合、住所として解釈できない文字列
（建物名など）が残った場合、都道府県を省いた市区町村名に同じ名前の
別の市区町村がある場合（`中央区`、`府中市` など）です。

同じ名前の市区町村があるかどうかは、住所データの API から取得する都道府県と
市区町村の一覧で調べます。一覧を取得できなかった場合はこの確認をせずに結果を返すため、
同じ名前の別の市区町村があっても、それを理由に `true` にはなりません。

***

### place\_id

> **place\_id**: `string`

場所の ID は提供しないため、常に空文字列です。

***

### types

> **types**: `string`[]

結果の種類。
