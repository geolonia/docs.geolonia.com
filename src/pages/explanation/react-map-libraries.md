---
layout: ../../layouts/DocLayout.astro
title: React の地図ライブラリの選び方
description: React で地図を表示する 5 つのライブラリ（@geolonia/maps-react、@vis.gl/react-maplibre、@vis.gl/react-google-maps、@vis.gl/react-mapbox、react-leaflet）を、同じ項目と同じ例で比べます。
page: explanation
badge: explanation
---

React で地図を表示するライブラリを選ぶ人に向けて、5 つのライブラリを同じ項目で比べます。どのライブラリにも「向いている場合」と「ほかのライブラリが向いている場合」があり、1 つに決まるものではありません。目的に合うものを選んでください。

> このページは、比べるライブラリの 1 つである `@geolonia/maps-react` を開発している Geolonia が書いたものです。ほかのライブラリの開発元とは関係がありません。書いてある事実は、2026 年 12 月 23 日に npm レジストリと各ライブラリの公式の文書で確かめたもので、確かめたバージョンは下の表のとおりです。ライブラリもサービスも更新されるので、使う前にリンク先の公式の文書を確かめてください。

| パッケージ | 確かめたバージョン | npm に公開された日（日本時間） |
| --- | --- | --- |
| [`@geolonia/maps-react`](https://www.npmjs.com/package/@geolonia/maps-react) | 0.10.1 | 2026 年 12 月 17 日 |
| [`@vis.gl/react-maplibre`](https://www.npmjs.com/package/@vis.gl/react-maplibre) | 8.1.3 | 2026 年 9 月 3 日 |
| [`@vis.gl/react-google-maps`](https://www.npmjs.com/package/@vis.gl/react-google-maps) | 1.10.2 | 2026 年 10 月 30 日 |
| [`@vis.gl/react-mapbox`](https://www.npmjs.com/package/@vis.gl/react-mapbox) | 8.1.3 | 2026 年 9 月 3 日 |
| [`react-map-gl`](https://www.npmjs.com/package/react-map-gl) | 8.1.3 | 2026 年 9 月 3 日 |
| [`react-leaflet`](https://www.npmjs.com/package/react-leaflet) | 5.0.0 | 2024 年 12 月 14 日 |

下の例を動かしたりビルドしたりするときは、地図を描くライブラリ（地図エンジン）に `maplibre-gl` 6.23.1、`mapbox-gl` 3.37.1、`leaflet` 1.9.4 を使い、React は 19.3.1、ビルドには Vite 8.4.5 を使いました。

## 目的から選ぶ

目的ごとに、まず候補になるライブラリを挙げます。順位ではありません。

- Geolonia Maps の地図を使いたい場合や、日本の住所を指定して地図を動かしたい場合は、`@geolonia/maps-react` が候補です。
- MapLibre GL JS の API で地図を扱いたい場合は、`@vis.gl/react-maplibre` が候補です。
- Google Maps Platform の地図と、Places などの Google Maps Platform のサービスを使いたい場合は、`@vis.gl/react-google-maps` が候補です。
- Mapbox の地図と、Mapbox Search JS などの Mapbox のサービスを使いたい場合は、`@vis.gl/react-mapbox` が候補です。
- 画像のタイル（ラスタータイル）の地図で足りる場合や、Leaflet のプラグインを使いたい場合は、`react-leaflet` が候補です。

## 同じ項目で比べる

表の中の事実はリンク先の npm レジストリと公式の文書から取りました。公式の文書で確かめられなかった項目は空欄にしています。「対応する React」の行は npm の宣言のままの値です。実際に動く React のバージョンは、各ライブラリの文書で確かめてください。

| 項目 | `@geolonia/maps-react` | `@vis.gl/react-maplibre` | `@vis.gl/react-google-maps` | `@vis.gl/react-mapbox` | `react-leaflet` |
| --- | --- | --- | --- | --- | --- |
| 地図エンジン | MapLibre GL JS（`@geolonia/maps-core` を通して使う） | [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) | [Google Maps JavaScript API](https://developers.google.com/maps/documentation/javascript/overview) | [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/guides/) | [Leaflet](https://leafletjs.com/) |
| 地図のデータと提供元 | 既定は Geolonia が配信する Geolonia Maps の地図。`style` にスタイルの URL を渡せば、ほかの配信元の地図も使える | 地図のスタイルで指定した配信元 | Google の地図 | Mapbox の地図（`mapbox://` で始まるスタイル）や、スタイルで指定したほかの配信元 | タイルの URL で指定した配信元 |
| API キー | Geolonia Maps の地図を使うときは、Geolonia Maps の API キーが要る | ライブラリには要らない。配信元の決まりによる | Google Maps Platform の API キーが要る（[公式の説明](https://visgl.github.io/react-google-maps/docs/get-started)） | Mapbox のアクセストークンが要る（[公式の説明](https://visgl.github.io/react-map-gl/docs/get-started/mapbox-tokens)） | ライブラリには要らない。配信元の決まりによる |
| ライセンス（npm の記載） | [MIT](https://www.npmjs.com/package/@geolonia/maps-react) | [MIT](https://www.npmjs.com/package/@vis.gl/react-maplibre) | [MIT](https://www.npmjs.com/package/@vis.gl/react-google-maps) | [MIT](https://www.npmjs.com/package/@vis.gl/react-mapbox) | [Hippocratic-2.1](https://www.npmjs.com/package/react-leaflet) |
| 対応する React（npm の `peerDependencies`） | `>=18` | `>=16.3.0` | `>=16.8.0`、`^19.0`、`^19.0.0-rc` のいずれか | `>=16.3.0` | `^19.0.0` |
| TypeScript の型 | パッケージに含まれる | パッケージに含まれる | パッケージに含まれる | パッケージに含まれる | パッケージに含まれる。Leaflet の型は `@types/leaflet` を別に入れる（[公式の説明](https://react-leaflet.js.org/docs/start-installation/)） |
| ベクトルタイル | 対応（[ベクトルタイルとは](/explanation/#ベクトルタイルとは)） | 対応（[公式の説明](https://maplibre.org/maplibre-gl-js/docs/)） | ベクターマップに対応（[公式の説明](https://developers.google.com/maps/documentation/javascript/vector-map)） | 対応（[公式の説明](https://docs.mapbox.com/mapbox-gl-js/guides/)） | プラグインで表示する（[プラグインの一覧](https://leafletjs.com/plugins.html)） |
| 3D | 3D の建物（[建物や地形を3Dで表示するには](/howto/3d/)） | 地形（[公式の例](https://maplibre.org/maplibre-gl-js/docs/examples/3d-terrain/)）、3D の建物（[公式の例](https://maplibre.org/maplibre-gl-js/docs/examples/display-buildings-in-3d/)） | ベクターマップの傾きと 3D の建物（[公式の説明](https://developers.google.com/maps/documentation/javascript/vector-map)）、`Map3D` コンポーネント（[公式の説明](https://visgl.github.io/react-google-maps/docs/api-reference/components/map-3d)） | 地形（[公式の例](https://docs.mapbox.com/mapbox-gl-js/example/add-terrain/)）、3D のモデル（[公式の説明](https://docs.mapbox.com/mapbox-gl-js/guides/)） | |
| 住所の検索 | 日本の住所から位置を求める `<GeocoderControl>`、`geocode()`、`Map` の `address`（[住所から緯度経度を求めて地図に表示するには（ジオコーディング）](/howto/address-search/)） | ライブラリには無い | Google Maps Platform の Geocoding や Places を `useMapsLibrary` で読み込む（[公式の説明](https://visgl.github.io/react-google-maps/docs/api-reference/hooks/use-maps-library)） | Mapbox Search JS を別のパッケージとして入れる（[公式の説明](https://docs.mapbox.com/mapbox-search-js/guides/)） | ライブラリには無い。プラグインで追加する（[プラグインの一覧](https://leafletjs.com/plugins.html)） |
| 料金を決めるもの | Geolonia Maps の料金表（[料金](/pricing/)） | 地図のデータの配信元の料金表 | Google Maps Platform の料金表（[Google Maps の料金](/pricing/google-maps/)、[公式の料金のページ](https://developers.google.com/maps/billing-and-pricing/pricing)） | Mapbox の料金表（[Mapbox の料金](/pricing/mapbox/)、[公式の料金のページ](https://www.mapbox.com/pricing)） | 地図のデータの配信元の料金表 |
| サポートの窓口 | Geolonia（[サポートの範囲](/explanation/usage-rules/#サポートの範囲)） | [GitHub の Issue](https://github.com/visgl/react-map-gl/issues) | ライブラリは [GitHub の Issue](https://github.com/visgl/react-google-maps/issues)、Google Maps Platform は[公式のサポート](https://developers.google.com/maps/support) | ライブラリは [GitHub の Issue](https://github.com/visgl/react-map-gl/issues)、Mapbox は[公式のサポート](https://www.mapbox.com/support) | [GitHub の Issue](https://github.com/PaulLeCam/react-leaflet/issues) |

## 同じ地図を描くコード

この先の各ライブラリの節では同じ地図を描くコードを載せています。東京駅の位置にマーカーを 1 つ立て、クリックすると「東京駅」と書いたポップアップが開く地図です。コードは各ライブラリの公式の例に合わせて書きました。コードを並べると、地図の中心とマーカーの位置の渡し方の違いが分かります。たとえば、緯度と経度の順番や、ポップアップの開き方がライブラリによって違います。

## `@geolonia/maps-react`

Geolonia が開発している、Geolonia Maps の地図を React のコンポーネントとして扱うライブラリです。地図エンジンは MapLibre GL JS で、`@geolonia/maps-core` を通して Geolonia の地図のスタイルとタイルを読み込みます。

### 最小の例

```bash
npm install @geolonia/maps-react maplibre-gl
```

```jsx
import "maplibre-gl/dist/maplibre-gl.css";
import "@geolonia/maps-core/css";
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { Map, Marker } from "@geolonia/maps-react";

setWorkerUrl(workerUrl);

export default function App() {
  return (
    <Map
      apiKey="YOUR-API-KEY"
      center={[139.767125, 35.681236]}
      zoom={15}
      containerStyle={{ width: "100%", height: "400px" }}
    >
      <Marker lat={35.681236} lng={139.767125}>
        東京駅
      </Marker>
    </Map>
  );
}
```

`Marker` の子要素が、マーカーをクリックしたときに開くポップアップの中身になります。`setWorkerUrl` の 2 行は MapLibre GL JS 6 をバンドラーと使うときに要る設定で、上のコードは Vite の書き方です（[Step 0: 地図を表示する](/tutorials/maps-react/first-map/)）。このコードは Vite でビルドし、ブラウザで地図とポップアップが表示されることを確かめました。`YOUR-API-KEY` はデモ用のキーです。地図が表示されるのは、`http://localhost:5173` のように `http://` で始まり、80 番以外のポート番号が付いた URL など、許可された環境に限られます（[デモキーで無料で試せる環境](/explanation/free-referers/)）。

### 向いている場合

- Geolonia Maps の地図を、React のコンポーネントとして使いたい場合。
- 日本の住所を指定して地図を動かしたい場合。`Map` の `address` に住所を渡すと、その場所へ地図が移動します。
- GeoJSON のデータを、`SimpleStyle` などのコンポーネントで地図に重ねたい場合。
- 使い方の問い合わせを、地図の提供元と同じ Geolonia にしたい場合。

### ほかのライブラリが向いている場合

- React 18 より前のバージョンを使っている場合。npm の `peerDependencies` は `react` の `>=18` です。
- Google Maps Platform や Mapbox のサービスを、地図と一緒に使いたい場合。

## `@vis.gl/react-maplibre`

vis.gl のプロジェクトが開発している、MapLibre GL JS を React のコンポーネントとして扱うライブラリです。地図のデータは含まず、地図のスタイルの URL で配信元を指定します。同じプロジェクトの `react-map-gl` に含まれる `react-map-gl/maplibre` は、このパッケージのコンポーネントを書き出しています（[`react-map-gl` の npm の依存](https://www.npmjs.com/package/react-map-gl?activeTab=dependencies)）。

### 最小の例

```bash
npm install @vis.gl/react-maplibre maplibre-gl
```

```jsx
import "maplibre-gl/dist/maplibre-gl.css";
import { useState } from "react";
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { Map, Marker, Popup } from "@vis.gl/react-maplibre";

setWorkerUrl(workerUrl);

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <Map
      initialViewState={{ longitude: 139.767125, latitude: 35.681236, zoom: 15 }}
      style={{ width: "100%", height: "400px" }}
      mapStyle="https://demotiles.maplibre.org/style.json"
    >
      <Marker
        longitude={139.767125}
        latitude={35.681236}
        anchor="bottom"
        onClick={(e) => {
          e.originalEvent.stopPropagation();
          setOpen(true);
        }}
      />
      {open && (
        <Popup
          longitude={139.767125}
          latitude={35.681236}
          anchor="top"
          onClose={() => setOpen(false)}
        >
          東京駅
        </Popup>
      )}
    </Map>
  );
}
```

ポップアップは開いているかどうかを `useState` で持ち、マーカーのクリックで開きます。`stopPropagation()` は、クリックが地図に伝わってポップアップがすぐ閉じるのを防ぎます（[公式の例](https://github.com/visgl/react-map-gl/tree/master/examples/maplibre/controls)）。`mapStyle` の URL は MapLibre のデモ用のスタイルで、国の境界くらいの粗いデータしかありません。実際のサイトでは使う配信元のスタイルの URL を指定します。`setWorkerUrl` の 2 行は、maps-react の例と同じく MapLibre GL JS 6 をバンドラーと使うときの設定です。このコードは Vite でビルドし、ブラウザで地図とポップアップが表示されることを確かめました。

### 向いている場合

- 地図のデータの配信元を、自分で選びたい場合。自分でタイルを配信する場合も含みます。
- MapLibre GL JS の API で地図を扱いたい場合。
- React 16.8 や 17 など、React 18 より前のバージョンを使っている場合。npm の `peerDependencies` は `react` の `>=16.3.0` です。

### ほかのライブラリが向いている場合

- 配信元を決めずに、すぐ地図を出したい場合。地図のデータと API キーがひとまとまりになったライブラリのほうが、決めることが少なくて済みます。
- 住所の検索を、ライブラリの機能として使いたい場合。
- Geolonia Maps の地図を使いたい場合は、`@geolonia/maps-react` を使ってください。Geolonia のスタイルやタイルをほかのライブラリから直接読み込む使い方は、Geolonia のサポートの対象外です（[利用のルール](/explanation/usage-rules/#サポートの範囲)）。

## `@vis.gl/react-google-maps`

vis.gl のプロジェクトが開発している、Google Maps JavaScript API を React のコンポーネントとして扱うライブラリです。地図のデータは Google の地図で、Google Maps Platform の API キーが要ります。

### 最小の例

```bash
npm install @vis.gl/react-google-maps
```

```jsx
import { useState } from "react";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  InfoWindow,
  useAdvancedMarkerRef,
} from "@vis.gl/react-google-maps";

const position = { lat: 35.681236, lng: 139.767125 };

function MarkerWithInfoWindow() {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);
  return (
    <>
      <AdvancedMarker ref={markerRef} position={position} onClick={() => setOpen(true)} />
      {open && (
        <InfoWindow anchor={marker} onClose={() => setOpen(false)}>
          東京駅
        </InfoWindow>
      )}
    </>
  );
}

export default function App() {
  return (
    <APIProvider apiKey="YOUR_GOOGLE_MAPS_API_KEY">
      <Map
        mapId="YOUR_MAP_ID"
        defaultCenter={position}
        defaultZoom={15}
        style={{ width: "100%", height: "400px" }}
      >
        <MarkerWithInfoWindow />
      </Map>
    </APIProvider>
  );
}
```

ポップアップは `InfoWindow` で、開いているかどうかを `useState` で持ち、マーカーのクリックで開きます（[公式の説明](https://visgl.github.io/react-google-maps/docs/api-reference/components/info-window)）。`AdvancedMarker` は、`Map` に `mapId` を指定した地図でだけ使えます（[公式の説明](https://visgl.github.io/react-google-maps/docs/api-reference/components/advanced-marker)）。このコードは Google Maps Platform の API キーとマップ ID が無いと地図を表示しないため、Vite でビルドが通ることだけを確かめました。

### 向いている場合

- Google の地図を、React のコンポーネントとして使いたい場合。
- Places などの Google Maps Platform のサービスを、地図と一緒に使いたい場合。
- `Map3D` コンポーネントで、Google の 3D の地図を使いたい場合。

### ほかのライブラリが向いている場合

- Google 以外の配信元の地図を使いたい場合。
- MapLibre GL JS や Leaflet の API で地図を扱いたい場合。
- Google Maps Platform の API キーを発行せずに地図を出したい場合。

## `@vis.gl/react-mapbox`

vis.gl のプロジェクトが開発している、Mapbox GL JS を React のコンポーネントとして扱うライブラリです。地図のデータは Mapbox の地図で、Mapbox のアクセストークンが要ります。同じプロジェクトの `react-map-gl` に含まれる `react-map-gl/mapbox` は、このパッケージのコンポーネントを書き出しています（[`react-map-gl` の npm の依存](https://www.npmjs.com/package/react-map-gl?activeTab=dependencies)）。

### 最小の例

```bash
npm install @vis.gl/react-mapbox mapbox-gl
```

```jsx
import "mapbox-gl/dist/mapbox-gl.css";
import { useState } from "react";
import { Map, Marker, Popup } from "@vis.gl/react-mapbox";

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <Map
      initialViewState={{ longitude: 139.767125, latitude: 35.681236, zoom: 15 }}
      style={{ width: "100%", height: "400px" }}
      mapStyle="mapbox://styles/mapbox/streets-v12"
      mapboxAccessToken="YOUR_MAPBOX_ACCESS_TOKEN"
    >
      <Marker
        longitude={139.767125}
        latitude={35.681236}
        anchor="bottom"
        onClick={(e) => {
          e.originalEvent.stopPropagation();
          setOpen(true);
        }}
      />
      {open && (
        <Popup
          longitude={139.767125}
          latitude={35.681236}
          anchor="top"
          onClose={() => setOpen(false)}
        >
          東京駅
        </Popup>
      )}
    </Map>
  );
}
```

ポップアップは `Popup` で、開いているかどうかを `useState` で持ち、マーカーのクリックで開きます（[公式の説明](https://visgl.github.io/react-map-gl/docs/api-reference/mapbox/popup)）。`mapboxAccessToken` には、Mapbox のアクセストークンを渡します（[公式の説明](https://visgl.github.io/react-map-gl/docs/get-started/mapbox-tokens)）。このコードは Mapbox のアクセストークンが無いと地図を表示しないため、Vite でビルドが通ることだけを確かめました。

### 向いている場合

- Mapbox の地図を、React のコンポーネントとして使いたい場合。
- Mapbox Search JS などの Mapbox のサービスを、地図と一緒に使いたい場合。
- 地形や 3D のモデルを、Mapbox GL JS の機能で地図に重ねたい場合。

### ほかのライブラリが向いている場合

- Mapbox 以外の配信元の地図だけを使い、Mapbox の地図やサービスを使わない場合。
- Google Maps JavaScript API や Leaflet の API で地図を扱いたい場合。
- Mapbox のアクセストークンを発行せずに地図を出したい場合。

## `react-leaflet`

Leaflet を React のコンポーネントとして扱うライブラリです。地図のデータは含まず、タイルの URL で配信元を指定します。

### 最小の例

```bash
npm install react-leaflet leaflet
```

```jsx
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl });

export default function App() {
  return (
    <MapContainer
      center={[35.681236, 139.767125]}
      zoom={15}
      style={{ width: "100%", height: "400px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[35.681236, 139.767125]}>
        <Popup>東京駅</Popup>
      </Marker>
    </MapContainer>
  );
}
```

`Marker` の子要素に置いた `Popup` が、マーカーのクリックで開きます。`center` と `position` は `[緯度, 経度]` の順です。Vite でビルドして確かめたところ、既定のマーカーの画像が読み込まれなかったので、画像を import して `L.Icon.Default.mergeOptions` で指定しています。タイルの URL は OpenStreetMap 財団のタイルサーバーで、利用のポリシーがあります（[OpenStreetMap の地図を商用のサイトで使うには](/explanation/openstreetmap/)）。このコードは Vite でビルドし、ブラウザで地図とポップアップが表示されることを確かめました。

### 向いている場合

- 画像のタイル（ラスタータイル）の地図で足りる場合。
- Leaflet のプラグインを使いたい場合。
- 地図のデータの配信元を、自分で選びたい場合。

### ほかのライブラリが向いている場合

- ベクトルタイルの地図を、プラグインを使わずに表示したい場合。
- React 19 より前のバージョンを使っている場合。npm の `peerDependencies` は `react` の `^19.0.0` です。
- 住所の検索を、ライブラリの機能として使いたい場合。

## 次に読むページ

- `@geolonia/maps-react` で地図を作る手順は、[maps-react チュートリアル](/tutorials/maps-react/)にあります。
- Google Maps や Mapbox から Geolonia Maps に移る手順は、[Google Maps から移行するには](/howto/migrate-from-google-maps/)と[Mapbox から移行するには](/howto/migrate-from-mapbox/)にあります。
- 料金は [料金](/pricing/)、[Google Maps の料金](/pricing/google-maps/)、[Mapbox の料金](/pricing/mapbox/)のページで比べられます。
