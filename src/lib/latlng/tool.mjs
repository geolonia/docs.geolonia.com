// 緯度経度とは（/explanation/latlng/）のツール。地図の中心にマーカーを置き、その位置の
// 緯度経度を 4 つの形式と度分秒で表示してコピーさせる。整形と変換は format.mjs。
//
// 地点の決め方は 4 つあり、どれも「地図の中心を動かす」ことに揃えている。
// 中心が変わると move でマーカーと値が付いてくるので、値の出どころは地図の中心の 1 つだけになる。
//   - 地図をドラッグする、矢印キーで動かす、クリックする、マーカーをドラッグして離す
//   - 住所で探す（/howto/address-search/ と同じ maps-suite の Geocoder）
//   - 緯度経度を入力する
//   - 現在地を使う（ボタンを押したときだけ位置情報を求める）
//
// 選んだ地点、入力した住所、現在地は計測（Mixpanel、GA4）に送らない。そのため値を
// URL（クエリやハッシュ）にも書かない。どちらの計測もページの URL を送るため。
import {
  formatDms,
  formatEmbedAttrs,
  formatLatLng,
  formatLngLatArray,
  formatSuiteLiteral,
  normalizeLatLng,
  parseLatLng,
} from './format.mjs';

const INITIAL = { lat: 35.681236, lng: 139.767125 }; // 東京駅
const INITIAL_ZOOM = 15;
const LOCATE_ZOOM = 17;

const FORMATS = {
  latlng: formatLatLng,
  lnglat: formatLngLatArray,
  embed: formatEmbedAttrs,
  suite: formatSuiteLiteral,
  dms: formatDms,
};

const GEOCODER_MESSAGES = {
  ZERO_RESULTS: '住所を特定できませんでした。都道府県名から入力してください。',
  INVALID_REQUEST: '住所を入力してください。',
  ERROR: '住所データを取得できませんでした。時間をおいて試してください。',
};

const root = document.querySelector('[data-ll="tool"]');

if (root) {
  const body = root.querySelector('[data-ll="body"]');
  const mapEl = root.querySelector('[data-ll="map"]');
  const status = root.querySelector('[data-ll="status"]');
  const addressForm = root.querySelector('[data-ll="address-form"]');
  const coordForm = root.querySelector('[data-ll="coord-form"]');
  const locateButton = root.querySelector('[data-ll="locate"]');
  const outputs = Object.fromEntries(
    Object.keys(FORMATS).map((key) => [key, root.querySelector(`[data-ll-format="${key}"]`)]),
  );

  body.hidden = false;
  let current = INITIAL;

  const say = (text) => {
    status.textContent = text;
  };

  const render = (p) => {
    current = normalizeLatLng(p);
    for (const [key, format] of Object.entries(FORMATS)) {
      if (outputs[key]) outputs[key].textContent = format(current);
    }
  };
  render(INITIAL);

  // コピー。Clipboard API が使えないとき（権限や古いブラウザ）は、値を選択状態にして手でコピーしてもらう。
  for (const button of root.querySelectorAll('[data-ll-copy]')) {
    const key = button.dataset.llCopy;
    const label = button.textContent;
    let timer;
    button.addEventListener('click', async () => {
      const node = outputs[key];
      const text = node.textContent;
      try {
        await navigator.clipboard.writeText(text);
        say(`${text} をコピーしました。`);
        button.textContent = 'コピーしました';
        clearTimeout(timer);
        timer = setTimeout(() => {
          button.textContent = label;
        }, 2000);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(node);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        say('コピーできませんでした。値を選択したので、Ctrl+C（macOS では ⌘+C）でコピーしてください。');
      }
    });
  }

  const loadMap = async () => {
    const [{ geolonia }, maplibregl] = await Promise.all([
      import('@geolonia/maps-suite'),
      import('maplibre-gl'),
      import('maplibre-gl/dist/maplibre-gl.css'),
      import('@geolonia/maps-core/css'),
    ]);
    const map = new geolonia.maps.Map(mapEl, {
      apiKey: 'YOUR-API-KEY',
      center: INITIAL,
      zoom: INITIAL_ZOOM,
    });
    await map.whenReady();
    const gl = map.getGeoloniaMap();
    return { geolonia, maplibregl, gl };
  };

  const ready = loadMap();

  ready.then(({ maplibregl, gl }) => {
    const marker = new maplibregl.Marker({ draggable: true }).setLngLat(gl.getCenter()).addTo(gl);

    // 拡大と縮小は地図の中心を軸にする。既定のようにカーソルや指の位置を軸にすると、
    // 拡大しただけで中心（選んだ地点）がずれてしまう。
    // スクロールで地図を動かさない仕組み（@geolonia/maplibre-gesture-handling）が
    // scrollZoom.enable() を引数なしで呼び直すと軸の指定が消えるので、enable() の側で毎回付ける。
    for (const handler of [gl.scrollZoom, gl.touchZoomRotate]) {
      const enable = handler.enable.bind(handler);
      handler.enable = (options) => enable({ ...options, around: 'center' });
      if (handler.isEnabled()) {
        handler.disable();
        handler.enable();
      }
    }

    gl.on('move', () => {
      const c = gl.getCenter();
      marker.setLngLat(c);
      render({ lat: c.lat, lng: c.lng });
    });
    // 読者が地図を動かし始めたら、住所の検索結果などの案内は消す。動かした先は検索した住所ではないため。
    gl.on('movestart', (e) => {
      if (e.originalEvent) say('');
    });
    gl.on('click', (e) => {
      say('');
      gl.easeTo({ center: e.lngLat });
    });
    marker.on('dragstart', () => say(''));
    marker.on('dragend', () => {
      gl.easeTo({ center: marker.getLngLat() });
    });
  }).catch((error) => {
    console.error(error);
    say('地図を読み込めませんでした。ページを読み込み直してください。');
  });

  // 住所で探す。/howto/address-search/ の suite タブと同じく、続けて検索したら最後の結果だけを使う。
  let latest = 0;
  addressForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = ++latest;
    const address = addressForm.elements.namedItem('address').value.trim();
    say('検索しています…');
    let geolonia;
    let gl;
    try {
      ({ geolonia, gl } = await ready);
    } catch {
      return;
    }
    let results;
    try {
      ({ results } = await new geolonia.maps.Geocoder().geocode({ address }));
    } catch (error) {
      if (id !== latest) return;
      if (!GEOCODER_MESSAGES[error.code]) console.error(error);
      say(GEOCODER_MESSAGES[error.code] ?? GEOCODER_MESSAGES.ERROR);
      return;
    }
    if (id !== latest) return;
    const { geometry } = results[0];
    // formatted_address は先頭に国名（「日本、」）が付くので外す
    const formatted_address = results[0].formatted_address.replace(/^日本、/, '');
    const sw = geometry.viewport.getSouthWest();
    const ne = geometry.viewport.getNorthEast();
    gl.fitBounds([[sw.lng(), sw.lat()], [ne.lng(), ne.lat()]], { animate: false });
    gl.jumpTo({ center: [geometry.location.lng(), geometry.location.lat()] });
    say(
      geometry.location_type === 'ROOFTOP'
        ? `${formatted_address} に移動しました。`
        : `${formatted_address} の代表点に移動しました。番地の位置ではありません。`,
    );
  });

  // 緯度経度を入力する。「緯度, 経度」の順だけを読む。
  coordForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const p = parseLatLng(coordForm.elements.namedItem('coord').value);
    if (!p) {
      say('「35.681236, 139.767125」のように、緯度、経度の順に数を 2 つ入力してください。緯度は -90〜90、経度は -180〜180 です。');
      return;
    }
    try {
      const { gl } = await ready;
      gl.jumpTo({ center: [p.lng, p.lat] });
      say('入力した緯度経度に移動しました。');
    } catch {
      // 地図を読み込めなかったときの案内は loadMap の catch で出している
    }
  });

  // 現在地を使う。位置情報はボタンを押したときだけ求める。
  locateButton.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
      say('このブラウザでは現在地を取得できません。');
      return;
    }
    say('現在地を取得しています…');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { gl } = await ready;
          gl.jumpTo({ center: [coords.longitude, coords.latitude], zoom: LOCATE_ZOOM });
          say(`現在地に移動しました。誤差はおよそ ${Math.round(coords.accuracy).toLocaleString('ja-JP')} m です。`);
        } catch {
          // 同上
        }
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          say('位置情報の利用が許可されていません。ブラウザの設定で、このサイトに位置情報の利用を許可してください。');
        } else if (error.code === error.TIMEOUT) {
          say('時間内に現在地を取得できませんでした。もう一度試してください。');
        } else {
          say('現在地を取得できませんでした。端末の位置情報の設定を確かめてください。');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });
}
