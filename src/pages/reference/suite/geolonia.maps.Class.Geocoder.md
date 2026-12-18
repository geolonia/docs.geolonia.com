---
layout: ../../../layouts/ApiLayout.astro
title: 'Class: Geocoder'
page: reference
---

[**@geolonia/maps-suite**](/reference/suite/geolonia.Namespace.maps/)

***

[@geolonia/maps-suite](/reference/suite/geolonia.Namespace.maps/) / [geolonia](/reference/suite/geolonia.Namespace.maps/) / [maps](/reference/suite/geolonia.Namespace.maps/) / Geocoder

# Class: Geocoder

住所から位置を求めるジオコーダーです。

日本の住所に対応しています。住所の解釈には
[@geolonia/normalize-japanese-addresses](https://github.com/geolonia/normalize-japanese-addresses)
を使い、住所データは検索のたびに Geolonia の住所データ API から必要な分だけ取得します。
逆ジオコーディング（位置から住所）には対応していません。

## Example

```typescript
const geocoder = new geolonia.maps.Geocoder();
const { results } = await geocoder.geocode({ address: "東京都台東区上野公園7-7" });
map.setCenter(results[0].geometry.location);
map.fitBounds(results[0].geometry.viewport);
```

## Constructors

### Constructor

> **new Geocoder**(): `Geocoder`

#### Returns

`Geocoder`

## Methods

### geocode()

> **geocode**(`request`, `callback?`): `Promise`\<[`GeocoderResponse`](/reference/suite/geolonia.maps.Interface.GeocoderResponse/)\>

住所を検索します。

#### Parameters

##### request

[`GeocoderRequest`](/reference/suite/geolonia.maps.Interface.GeocoderRequest/)

検索するリクエスト。`address` が必要です。

##### callback?

(`results`, `status`) => `void`

指定すると、結果（失敗時は `null`）と [GeocoderStatus](/reference/suite/geolonia.maps.Variable.GeocoderStatus/) を渡して呼び出します。

#### Returns

`Promise`\<[`GeocoderResponse`](/reference/suite/geolonia.maps.Interface.GeocoderResponse/)\>

結果に解決される Promise。失敗した場合は [MapsRequestError](/reference/suite/geolonia.maps.Class.MapsRequestError/) で reject されます。
  `fulfillOnZeroResults` が `true` なら、住所を特定できなかった場合も空の `results` で解決します。
  `callback` を指定した場合、Promise を扱わなくても未処理の reject にはなりません。
