---
layout: ../../../layouts/ApiLayout.astro
title: 'Type Alias: GeocoderStatus'
page: reference
---

[**@geolonia/maps-suite**](/reference/suite/geolonia.Namespace.maps/)

***

[@geolonia/maps-suite](/reference/suite/geolonia.Namespace.maps/) / [geolonia](/reference/suite/geolonia.Namespace.maps/) / [maps](/reference/suite/geolonia.Namespace.maps/) / GeocoderStatus

# Type Alias: GeocoderStatus

> **GeocoderStatus** = *typeof* [`GeocoderStatus`](/reference/suite/geolonia.maps.Variable.GeocoderStatus/)\[keyof *typeof* [`GeocoderStatus`](/reference/suite/geolonia.maps.Variable.GeocoderStatus/)\]

[Geocoder.geocode](/reference/suite/geolonia.maps.Class.Geocoder/#geocode) の結果の状態を表す値です。

失敗した場合、`geocode()` が返す Promise はこの値を `code` に持つ
[MapsRequestError](/reference/suite/geolonia.maps.Class.MapsRequestError/) で reject されます。
