---
layout: ../../../layouts/ApiLayout.astro
title: 'Interface: GeocoderGeometry'
page: reference
---

[**@geolonia/maps-suite**](/reference/suite/geolonia.Namespace.maps/)

***

[@geolonia/maps-suite](/reference/suite/geolonia.Namespace.maps/) / [geolonia](/reference/suite/geolonia.Namespace.maps/) / [maps](/reference/suite/geolonia.Namespace.maps/) / GeocoderGeometry

# Interface: GeocoderGeometry

結果の位置情報です。

## Properties

### location

> **location**: [`LatLng`](/reference/suite/geolonia.maps.Class.LatLng/)

位置。

***

### location\_type

> **location\_type**: [`GeocoderLocationType`](/reference/suite/geolonia.maps.TypeAlias.GeocoderLocationType/)

`location` の正確さ。

***

### viewport

> **viewport**: [`LatLngBounds`](/reference/suite/geolonia.maps.Class.LatLngBounds/)

結果を表示するのに適した範囲。`location` を中心に、緯度と経度に同じ度数だけ広げた範囲で、
`location` の正確さに応じて広さが変わります。
