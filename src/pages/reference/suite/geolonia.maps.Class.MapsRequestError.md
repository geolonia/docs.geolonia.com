---
layout: ../../../layouts/ApiLayout.astro
title: 'Class: MapsRequestError'
page: reference
---

[**@geolonia/maps-suite**](/reference/suite/geolonia.Namespace.maps/)

***

[@geolonia/maps-suite](/reference/suite/geolonia.Namespace.maps/) / [geolonia](/reference/suite/geolonia.Namespace.maps/) / [maps](/reference/suite/geolonia.Namespace.maps/) / MapsRequestError

# Class: MapsRequestError

[Geocoder.geocode](/reference/suite/geolonia.maps.Class.Geocoder/#geocode) が失敗したときに reject される Error です。

## Extends

- `Error`

## Constructors

### Constructor

> **new MapsRequestError**(`message`, `code`): `MapsRequestError`

#### Parameters

##### message

`string`

##### code

[`GeocoderStatus`](/reference/suite/geolonia.maps.TypeAlias.GeocoderStatus/)

#### Returns

`MapsRequestError`

#### Overrides

`Error.constructor`

## Properties

### code

> `readonly` **code**: [`GeocoderStatus`](/reference/suite/geolonia.maps.TypeAlias.GeocoderStatus/)

失敗の状態。

***

### endpoint

> `readonly` **endpoint**: `"GEOCODER_GEOCODE"` = `"GEOCODER_GEOCODE"`

失敗したリクエストの種類。
