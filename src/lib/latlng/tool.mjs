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
import { centerMoved, centerWasClamped, createGeneration, isFromMarker, loadWithDeadline } from './state.mjs';

const INITIAL = { lat: 35.681236, lng: 139.767125 }; // 東京駅
// maps-suite の Map に渡す値。maps-suite 3 は、同じ範囲を MapLibre GL JS より 1 大きい数で表す
const INITIAL_ZOOM = 16;
// 基盤の地図（MapLibre GL JS）に渡す値
const LOCATE_ZOOM = 17;
// 地図の読み込みを待って「読み込めませんでした」と伝えるまでの時間。maps-suite の whenReady() は
// 失敗しても reject しないため。読み込みそのものは打ち切らず、あとで読み込めたら通常の動作に戻す。
const MAP_TIMEOUT_MS = 15000;
const MAP_FAILED = '地図を読み込めませんでした。ページを読み込み直してください。';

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

  const say = (text) => {
    status.textContent = text;
  };

  const render = (p) => {
    const point = normalizeLatLng(p);
    for (const [key, format] of Object.entries(FORMATS)) {
      if (outputs[key]) outputs[key].textContent = format(point);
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

  // 読み込めた地図。慣性で動いている途中の移動を、新しい操作の前に止めるために持つ
  let liveMap = null;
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
    liveMap = gl;
    return { geolonia, maplibregl, gl };
  };

  // 地点を選ぶ操作の世代。どの操作も始めるときに進め、待ちから戻ったら照合して、古ければ捨てる。
  // これで、遅れて届いた住所の検索結果や現在地が、後から行った操作を上書きしない。
  const gen = createGeneration();

  // 地図が読み込めたら、マーカーと操作の受け口を付ける。期限を過ぎてから読み込めた場合も同じ。
  const setup = ({ maplibregl, gl }) => {
    const marker = new maplibregl.Marker({ draggable: true }).setLngLat(gl.getCenter()).addTo(gl);
    // 読み込みのあいだに地図が動いていることがあるので、その時点の中心で値を描き直す
    let last = gl.getCenter();
    render({ lat: last.lat, lng: last.lng });

    // ダブルクリック（ダブルタップ）での拡大は使わない。クリックで中心をその地点へ動かすので、
    // 2 回目のクリックの位置を軸に拡大すると、中心がクリックした地点からずれる。
    // 拡大と縮小は、ボタン、修飾キーを押しながらのスクロール、2 本指、キーボードで行える。
    gl.doubleClickZoom.disable();

    // 拡大と縮小は地図の中心を軸にする。既定のようにカーソルや指の位置を軸にすると、
    // 拡大しただけで中心（選んだ地点）がずれてしまう。
    // 地図のライブラリが enable() を引数なしで呼び直すと軸の指定が消えるので、enable() の側で毎回付ける
    // （maps-suite 2.2 までのスクロールの扱いは scrollZoom.enable() を引数なしで呼び直していた）。
    for (const handler of [gl.scrollZoom, gl.touchZoomRotate]) {
      const enable = handler.enable.bind(handler);
      handler.enable = (options) => enable({ ...options, around: 'center' });
      if (handler.isEnabled()) {
        handler.disable();
        handler.enable();
      }
    }

    // 読者の操作（ドラッグ、矢印キー）で中心が実際に動いたら、新しい操作として世代を進め、
    // 住所の検索結果などの案内を消す。動かした先は検索した住所ではないため。
    // 拡大縮小と回転は中心を動かさないので数えない。jumpTo などプログラムからの移動には
    // originalEvent が無いので、これも数えない。
    gl.on('move', (e) => {
      const c = gl.getCenter();
      if (e.originalEvent && centerMoved(last, c)) {
        gen.next();
        say('');
      }
      last = c;
      marker.setLngLat(c);
      render({ lat: c.lat, lng: c.lng });
    });
    gl.on('click', (e) => {
      // マーカーの上のクリックは地図にも届く。そのまま中心にすると、ピンの高さの分だけ地点がずれる
      if (isFromMarker(e.originalEvent?.target)) return;
      // ダブルクリックの 2 回目は、1 回目の移動の途中の座標になるので使わない
      if ((e.originalEvent?.detail ?? 1) > 1) return;
      gen.next();
      say('');
      gl.easeTo({ center: e.lngLat });
    });
    marker.on('dragstart', () => {
      gen.next();
      say('');
    });
    marker.on('dragend', () => {
      gl.easeTo({ center: marker.getLngLat() });
    });
  };

  // setup を済ませてから値を渡すので、地図を受け取った操作は、マーカーと値が連動した状態で動かせる。
  const load = loadWithDeadline(
    loadMap().then((loaded) => {
      setup(loaded);
      return loaded;
    }),
    MAP_TIMEOUT_MS,
  );
  load.timedOut.then(() => say(MAP_FAILED));
  load.loaded.then(
    () => {
      // 期限を過ぎてから読み込めたときは、「読み込めませんでした」の案内を消す
      if (status.textContent === MAP_FAILED) say('');
    },
    (error) => {
      console.error(error);
      say(MAP_FAILED);
    },
  );

  // 地図を待つ。読み込めていないとき（失敗、または期限を過ぎてまだ読み込み中）は、案内を出して null を返す。
  const waitMap = async () => {
    const loaded = await load.wait();
    if (!loaded) say(MAP_FAILED);
    return loaded;
  };

  // 住所で探す。/howto/address-search/ の suite タブと同じ maps-suite の Geocoder を使う。
  addressForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    // 慣性で動いている途中だと、その move が新しい操作を古い世代にしてしまう
    liveMap?.stop();
    const token = gen.next();
    const address = addressForm.elements.namedItem('address').value.trim();
    say('検索しています…');
    const loaded = await waitMap();
    if (!loaded || !gen.isCurrent(token)) return;
    const { geolonia, gl } = loaded;
    let results;
    try {
      ({ results } = await new geolonia.maps.Geocoder().geocode({ address }));
    } catch (error) {
      if (!gen.isCurrent(token)) return;
      if (!GEOCODER_MESSAGES[error.code]) console.error(error);
      say(GEOCODER_MESSAGES[error.code] ?? GEOCODER_MESSAGES.ERROR);
      return;
    }
    if (!gen.isCurrent(token)) return;
    const { geometry } = results[0];
    // formatted_address は先頭に国名（「日本、」）が付くので外す
    const formattedAddress = results[0].formatted_address.replace(/^日本、/, '');
    const sw = geometry.viewport.getSouthWest();
    const ne = geometry.viewport.getNorthEast();
    gl.fitBounds([[sw.lng(), sw.lat()], [ne.lng(), ne.lat()]], { animate: false });
    gl.jumpTo({ center: [geometry.location.lng(), geometry.location.lat()] });
    say(
      geometry.location_type === 'ROOFTOP'
        ? `${formattedAddress} に移動しました。`
        : `${formattedAddress} の代表点に移動しました。番地の位置ではありません。`,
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
    liveMap?.stop();
    const token = gen.next();
    const loaded = await waitMap();
    if (!loaded || !gen.isCurrent(token)) return;
    const { gl } = loaded;
    gl.jumpTo({ center: [p.lng, p.lat] });
    // 地図は、極に近い緯度や、縮小した状態で地図の外が見えてしまう緯度を中心に置かず、
    // 置ける範囲の端で止める。そのときは、表示される値が入力と違うことを伝える。
    say(
      centerWasClamped(p.lat, gl.getCenter().lat)
        ? '入力した緯度は地図の中心に置けないので、置ける範囲の端に移動しました。表示している値は、入力した緯度とは違います。'
        : '入力した緯度経度に移動しました。',
    );
  });

  // 現在地を使う。位置情報はボタンを押したときだけ求める。
  locateButton.addEventListener('click', () => {
    // 慣性で動いている途中だと、その move が新しい操作を古い世代にしてしまう
    liveMap?.stop();
    const token = gen.next();
    if (!('geolocation' in navigator)) {
      say('このブラウザでは現在地を取得できません。');
      return;
    }
    say('現在地を取得しています…');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        if (!gen.isCurrent(token)) return;
        const loaded = await waitMap();
        if (!loaded || !gen.isCurrent(token)) return;
        loaded.gl.jumpTo({ center: [coords.longitude, coords.latitude], zoom: LOCATE_ZOOM });
        say(`現在地に移動しました。誤差はおよそ ${Math.round(coords.accuracy).toLocaleString('ja-JP')} m です。`);
      },
      (error) => {
        if (!gen.isCurrent(token)) return;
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
